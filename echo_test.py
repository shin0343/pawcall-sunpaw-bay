"""Play by reading the visible A S D cues. No internal game state access."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from event_build import DEFAULT


def main():
    with sync_playwright() as api:
        engine = os.getenv('ENGINE', 'chromium')
        args = ['--enable-gpu', '--use-angle=metal'] if engine == 'chromium' and os.getenv('METAL') else []
        b = getattr(api, engine).launch(executable_path=os.getenv('BINARY') or None, args=args)
        p = b.new_page(locale='en-US', offline=True, has_touch=True, viewport=dict(width=1280,height=720))
        p.set_default_timeout(5000)
        issues = []
        p.on('pageerror', lambda e: issues.append(str(e)))
        p.on('request', lambda r: issues.append(r.url) if r.url.startswith('http') else None)
        p.clock.install(time='2026-12-27T12:00:00Z')
        p.clock.pause_at('2026-12-27T12:00:02Z')
        p.goto(Path(os.getenv('ENTRY',DEFAULT)).resolve().as_uri())
        step = p.clock.fast_forward
        step(50)

        def shot(tag):
            if os.getenv('SHOTS'):
                p.screenshot(path=Path(os.environ['SHOTS'])/(tag+'.png'))

        def click(selector):
            p.locator(selector).evaluate('el=>el.click()')

        def check(tag, selectors):
            for w,h in [(320,568),(844,390),(390,844),(1280,720)]:
                p.set_viewport_size(dict(width=w,height=h))
                step(20)
                for sel in selectors:
                    rect=p.locator(sel).bounding_box()
                    assert rect and rect['x'] >= -1 and rect['y'] >= -1 and rect['x']+rect['width'] <= w+1 and rect['y']+rect['height'] <= h+1, (tag,sel,rect,w)
                shot(tag+str(w))
        check('lobby', ['#daily','#echoStart','#start'])
        store="localStorage.getItem('pawcall.rush.daily.v1')"
        before=p.evaluate(store)
        previous=None
        for turn in range(3):
            click('#echoStart' if not turn else '#echoAgain')
            t=0
            def advance(until):
                nonlocal t
                step(until-t)
                t=until
            for i,base in enumerate([0,5200,11800]):
                answer=[]
                for j in range(i+2):
                    advance(base+500+j*670)
                    lit=p.locator('.lane[data-light="go"] kbd')
                    answer.append(lit.inner_text().lower())
                    p.keyboard.press('a')
                    if not turn and i==1 and j==1:
                        check('echo', ['#echoTrack','#prompt','#cancelRush'])
                        t+=80
                if i==0:
                    assert previous!=answer[0]
                    previous=answer[0]
                advance(base+600+len(answer)*670)
                assert not p.locator('.lane[data-light="go"]').count()
                if turn==2 and i==0:
                    p.keyboard.press('s' if answer[0]=='a' else 'a')
                    assert p.locator('.lane[data-light="go"] kbd').inner_text().lower()==answer[0]
                for k in answer:
                    if turn==1:
                        lane=p.locator('.lane').nth('asd'.index(k)).bounding_box()
                        p.touchscreen.tap(lane['x']+lane['width']/2,lane['y']+lane['height']*.55)
                    else:
                        p.keyboard.press(k)
                    advance(t+165)
            advance(20010)
            assert p.inner_text('#points')==('8 / 9' if turn==2 else '9 / 9'),p.inner_text('#points')
            if not turn:check('echo-result',['#echoAgain','#points','#again','#home'])
            assert p.evaluate(store)==before
        step(12200)
        assert p.is_visible('#start')
        p.keyboard.press('m')
        step(450)
        p.keyboard.press('Escape')
        assert p.is_visible('#start')
        click('#stats')
        assert p.locator('#metrics b').first.inner_text()=='0 / 0'
        click('#opClose')
        click('#start')
        step(580)
        assert p.is_visible('.lane[data-light="go"]')
        assert not p.is_visible('#echoTrack')
        # Keep a real daily entry while playing another memory game at this station.
        p.keyboard.press(p.inner_text('.lane[data-light="go"] kbd').lower())
        for delay in (12500,18000):
            step(delay)
            for key in ('7','2','9','Enter'):
                p.keyboard.press(key)
        step(14300)
        assert p.inner_text('#points')=='450 pts'
        assert 'Missed calls' in p.inner_text('#coach')
        ranked=p.evaluate(store)
        assert ranked and ranked!=before
        click('#home')
        click('#echoStart')
        step(20040)
        assert p.inner_text('#points')=='0 / 9'
        assert p.evaluate(store)==ranked
        click('#home')
        assert '450' in p.inner_text('#daily')
        click('#stats')
        assert p.locator('#metrics b').first.inner_text()=='1 / 1'
        click('#opClose')
        print(engine, 'PASS ranked result coaching, 450 points, trick progress and one completed turn retained through a memory timeout')
        assert not issues,issues
        print(engine, 'PASS 3 memory rounds, key + touch, correction, clean ranking, 4 viewports, automatic reset and return to ranked play')
        p.goto('about:blank')
        b.close()


if __name__=='__main__':
    main()
