"""Verify practice, guided drawing, relay progress, handoffs and the optional staff report."""
import argparse
import base64
import json
import os
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from event_build import DEFAULT


def check(entry, engine, capture):
    errors = []
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        opts = ['--enable-gpu', '--use-angle=metal'] if engine == 'chromium' and os.getenv('METAL') else []
        browser = getattr(pw, engine).launch(executable_path=os.getenv('BINARY'), args=opts)
        print(engine, browser.version, flush=True)
        p = browser.new_page(offline=True, viewport={'width':1280,'height':720},
                             has_touch=True, timezone_id='UTC')
        p.on('pageerror',lambda error:errors.append(str(error)))
        p.set_default_timeout(5000)
        p.clock.install(time='2026-12-27T12:00:00Z')
        p.clock.pause_at('2026-12-27T12:00:02Z')
        p.goto(entry.resolve().as_uri())

        def snap(tag, subject=p):
            if capture:
                capture.mkdir(parents=True, exist_ok=True)
                subject.screenshot(path=capture/(tag+'.png'))

        def click(selector):
            p.locator(selector).evaluate('(el) => el.click()')

        def keys(sequence):
            for k in sequence:
                p.keyboard.press(k)
            p.keyboard.press('Enter')

        def tick(ms):
            p.clock.fast_forward(ms)

        def board():
            return p.evaluate("JSON.parse(localStorage.getItem('pawcall.rush.daily.v1'))")

        def report():
            with p.expect_download() as dl:
                click('#export')
            file = Path(tmp)/'station.json'
            dl.value.save_as(file)
            return json.loads(file.read_text())

        def bounds(selector):
            return p.evaluate("""s=>[...document.querySelectorAll(s)].filter(e=>{
            const r=e.getBoundingClientRect();
            return r.width && (r.left < -1 || r.right>innerWidth+1 || r.top< -1 || r.bottom>innerHeight+1)
            }).map(e=>e.id || e.className)""",selector)

        tick(320)
        assert board()['total']==0
        click('#warmups button[data-demo="go"]')
        assert 'Nice' in p.inner_text('#warmups')
        tick(1050)
        assert p.is_visible('#warmups [data-demo="stop"]')
        click('#warmups [data-demo="stop"]')
        assert 'Hands off' in p.inner_text('#warmups')
        tick(3200)
        assert board()['total']==0 and p.is_visible('#start')
        click('#stats')
        assert not p.is_visible('#observer')
        assert '0 / 0' in p.inner_text('#metrics')
        click('#opClose')
        print('PASS practice calls and decoys leave ranking and station counters untouched',flush=True)
        with p.expect_popup() as opening:
            click('#cast')
        live = opening.value
        live.set_viewport_size({'width':1280,'height':720})
        p.bring_to_front()
        for i,(sequence,lights) in enumerate([('729',1),('46',2),('26842',3)]):
            click('#start' if not i else '#again')
            tick(600)
            p.keyboard.press(p.inner_text('[data-light="go"] kbd').lower())
            tick(12500)
            assert p.locator('#examples button').count()==3
            assert p.locator('#examples [data-have=yes]').count()==i
            if i==1:
                click('#examples button:nth-child(3)')
            assert ' '.join(sequence) in p.inner_text('#status')
            if not i:
                for w,h in [(320,568),(390,844),(568,320),(844,390),(1280,720)]:
                    p.set_viewport_size({'width':w,'height':h})
                    tick(50)
                    bad=bounds('#lesson,#examples button,#status,#pad')
                    assert not bad,(w,h,bad)
                    if w in (320,568):
                        snap(f'pad-{w}')
            keys(sequence)
            assert 'learned' in p.inner_text('#prompt')
            tick(17000)
            assert p.is_visible('#pad') and not p.is_visible('#examples')
            assert ' '.join(sequence) in p.inner_text('#status')
            if i==0:
                keys('46')
                assert 'Try again' in p.inner_text('#status')
                assert '7 2 9' in p.inner_text('#status')
                assert p.is_visible('#pad')
            keys(sequence)
            assert '+300' in p.inner_text('#prompt')
            tick(14950)
            assert p.is_visible('#end')
            assert p.locator('#relaySummary .lit').count()==lights
            assert board()['relay']['bits']==[1,5,0][i]
            assert p.inner_text('#points')=='450 pts'
            assert live.locator('#tricks span.on').count()==lights
            if i==2:
                assert board()['relay']['shows']==1
                assert 'complete' in live.inner_text('#signal').lower()
                assert not live.locator('#pad,#metrics,#observer').count()
                snap('relay-live',live)
            tick(3800)
        assert p.locator('#board .line').count()==3
        click('#home')
        click('#stats')
        assert p.is_visible('#observer')
        snap('stats')
        if engine=='chromium':
            data = report()
            assert data['ranked']==3 and data['earlySuccess']==3 and data['repeated']==3
            assert data['handoffs']==2 and data['medianGapMs']==3800 and data['shows']==1
            assert data['solo']==0 and data['helped']==0
            assert all(isinstance(v,(int,float)) or k=='schema' for k,v in data.items())
            print('PASS numeric report, 3 ranked, 3 own signs, 1 show and 3800 ms median gap',flush=True)
        click('#solo')
        assert not p.is_visible('#observer')
        if engine=='chromium':
            marker=report()
            assert marker['solo']==marker['soloTricks']==1 and marker['helped']==0
        print('PASS simulated one-use observer control in an isolated tab. No human observations collected.',flush=True)
        click('#opClose')
        click('#lang')
        p.set_viewport_size({'width':320,'height':568})
        tick(120)
        snap('ko-small')
        if p.is_visible('#world'):
            # Check the browser's composed frame. A discarded WebGL buffer can be transparent.
            for w,h in [(568,320),(320,568),(844,390),(390,844),(320,568)]:
                p.set_viewport_size({'width':w,'height':h})
                tick(50)
                aspect=p.evaluate("world.width / world.height")
                assert abs(aspect-w/h)<.02,(w,h,aspect)
                middle=p.screenshot(clip={'x':w*.41,'y':h*.47,'width':w*.18,'height':h*.14})
                distinct=p.evaluate("""async url=>{
                  const img=new Image();img.src=url;await img.decode();
                  const c=document.createElement('canvas'); c.width=24;c.height=22;
                  const ctx=c.getContext('2d');
                  ctx.drawImage(img,0,0,24,22);
                  const data=ctx.getImageData(0,0,24,22).data;
                  const colors=new Set();
                  for(let j=0;j<data.length;j+=4)colors.add(data[j]>>3);
                  return colors.size;
                }""",'data:image/png;base64,'+base64.b64encode(middle).decode())
                assert distinct>=8,(w,h,distinct)
            print('PASS 5 rotation changes with rendered pixel checks',flush=True)
        assert not bounds('nav button,#rule,#start')
        click('#start')
        tick(13000)
        assert not bounds('#examples button,#lesson,#status,#pad')
        snap('ko-guide')
        tick(32200)
        assert board()['total']==3 and board()['relay']=={'bits':0,'shows':1}
        assert not bounds('#review,#board,#again,#home')
        p.reload()
        tick(100)
        assert board()['relay']['shows']==1
        click('#stats')
        assert '0 / 0' in p.inner_text('#metrics')
        assert not p.is_visible('#observer')
        assert not errors,errors
        print('PASS Korean compact layout, idle exclusion, relay persists, operator observations reset on reload')
        browser.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('entry', type=Path, nargs='?', default=DEFAULT)
    parser.add_argument('--engine', choices=['chromium','firefox','webkit'], default='chromium')
    parser.add_argument('--capture',type=Path)
    args=parser.parse_args()
    check(args.entry, args.engine, args.capture)
