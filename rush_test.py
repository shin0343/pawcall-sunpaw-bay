"""Browser regressions against a real release. Virtual time is explicit in the soak test."""
import argparse
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

from event_build import DEFAULT

KEY = 'pawcall.rush.daily.v1'
SECONDS = '2026-12-27T23:59:'
STATES = {'lobby': ['header', '#start', '#rule', '#daily', 'h1'],
          'play': ['#prompt', '#phase', '#hint', '.key', '#progress'], 'draw': ['#pad', '#status', '#lesson'],
          'end': ['#title', '#points', '#board', '#again', '#home', '#review']}
SIZES = [(1280, 720), (320, 568), (390, 844), (844, 390), (640, 360), (1024, 768), (1920, 1080)]


def verify(entry, rounds, engine='chromium'):
    errors, connections = [], []
    args = ['--enable-gpu', '--use-angle=metal'] if os.getenv('METAL') else []
    with sync_playwright() as pw:
        b = getattr(pw, engine).launch(executable_path=os.getenv("BINARY"),
                                       args=args if engine == 'chromium' else [])
        print(engine, b.version, flush=True)

        def new(when='13:00:', fallback=False):
            p = b.new_page(viewport={'width': 1280, 'height': 720}, offline=True, timezone_id="UTC",
                           has_touch=True)
            p.set_default_timeout(3500)
            p.on('pageerror', lambda err: errors.append(str(err)))
            p.on('request',
                 lambda req: connections.append(req.url) if req.url.startswith(('https:', 'http:')) else None)
            p.clock.install(time=SECONDS[:11] + when + '00Z')
            p.clock.pause_at(SECONDS[:11] + when + '02Z')
            if fallback:
                p.add_init_script("""const original=HTMLCanvasElement.prototype.getContext;
                  HTMLCanvasElement.prototype.getContext=function(type,...args){
                  return type.startsWith('webgl')?null:original.call(this,type,...args)};
                  Object.defineProperty(window,'localStorage',{get(){throw Error("disabled")}});
                  window.open=()=>null;""")
            p.goto(entry.resolve().as_uri())
            p.clock.fast_forward(50)
            return p

        page = new()

        def state():
            return page.evaluate('document.body.dataset.mode')

        def read():
            return json.loads(page.evaluate('(k)=>localStorage.getItem(k)', KEY))

        def check(layout):
            for w, h in SIZES:
                page.set_viewport_size({'width': w, 'height': h})
                bad = page.evaluate("""selectors=>selectors.flatMap(s=>[...document.querySelectorAll(s)].map(el=>{
                const r=el.getBoundingClientRect();
                return !r.width || r.x < -1 || r.right>innerWidth+1 || r.y < -1 || r.bottom>innerHeight+1 ? [s,r.x,r.y,r.width,r.height]:null
                })).filter(Boolean)""", STATES[layout])
                assert not bad, (layout, w, h, bad)
            page.set_viewport_size({'width': 1280, 'height': 720})

        def click(name):
            page.evaluate("name=>document.getElementById(name).click()", name)

        def key_for_call():
            return page.evaluate(
                """() => [...document.querySelectorAll('.lane')].findIndex(b=>b.dataset.light==='go')""")

        def full(pointer=False):
            step = page.clock.fast_forward
            count = 0
            for n, period in enumerate([1600, 1350, 1175]):
                for _ in range(8):
                    step(570)
                    lane = key_for_call()
                    step(220)
                    if lane >= 0:
                        count += 1
                        if pointer:
                            r = page.locator('.lane').nth(lane).bounding_box()
                            page.touchscreen.tap(r['x'] + r['width'] * .5, r['y'] + r['height'] * .55)
                        else:
                            page.keyboard.press('asd'[lane])
                        assert '+' in page.inner_text('#prompt')
                    else:
                        assert page.is_visible('[data-light=warn]')
                    step(period - 790)
                if n < 2:
                    assert page.is_visible('#pad')
                    if pointer:
                        r = page.locator('#pad').bounding_box()
                        page.mouse.move(r['x'] + r['width'] * .15, r['y'] + r['height'] * .8)
                        page.mouse.down()
                        for x, y in [(.5, .2), (.85, .8)]:
                            page.mouse.move(r['x'] + r['width'] * x, r['y'] + r['height'] * y, steps=5)
                        page.mouse.up()
                    else:
                        for digit in ['7', '2', '9', 'Enter']:
                            page.keyboard.press(digit)
                    assert not page.is_visible('#pad')
                    step(6000)
            assert count == 20 and state() == 'end', (count, state())
            summary = page.inner_text('#review')
            for part in ['20/20', '4/4', '+300', '220 ms']:
                assert part in summary, summary
            return int(page.inner_text('#points').split()[0])

        assert page.is_visible('#world') or page.is_visible('#backdrop')
        print('Renderer', 'illustrated' if page.is_visible('#backdrop') else 'WebGL', flush=True)
        check('lobby')
        click('lang')
        assert page.evaluate('document.documentElement.lang') == 'ko'
        check('lobby')
        click('lang')
        with page.expect_popup() as opened:
            click('cast')
        monitor = opened.value
        monitor.on('pageerror', lambda err: errors.append(str(err)))
        page.clock.fast_forward(130)
        click('start')
        score = full()
        page.clock.fast_forward(110)
        assert str(score) == monitor.inner_text('#points')
        assert 'Player 1' in monitor.inner_text('#rows')
        assert not monitor.locator('#pad').count()
        # Keep the display open through handoff. Game pagehide closes its popup on reload.
        click('again')
        assert page.inner_text('#seconds') == '45s' and page.inner_text('#score') == '0'
        assert full(True) == score
        page.clock.fast_forward(12100)
        assert state() == 'lobby'
        assert read()['total'] == 2
        assert 'Player 2' in monitor.inner_text('#rows')
        print(
            'PASS two complete 45s games at 220ms input latency, touch, mouse, keyboard, second display, handoff, auto-return, score',
            score, flush=True)
        page.reload()
        page.clock.fast_forward(64)
        assert str(score) in page.inner_text('#daily')
        click('start')
        page.clock.fast_forward(570)
        check('play')
        page.clock.fast_forward(12400)
        check('draw')
        page.clock.fast_forward(33000)
        assert read()['total'] == 2
        click('home')
        click('start')
        page.evaluate("""() => {Object.defineProperty(document,'hidden',{value:true,configurable:true});
        document.dispatchEvent(new Event('visibilitychange'));delete document.hidden}""")
        assert state() == 'lobby'
        print('PASS persisted score, unattended exclusion and hidden-tab cancellation', flush=True)
        for i in range(rounds):
            click('start' if state() == 'lobby' else 'again')
            assert page.inner_text('#score') == '0'
            page.clock.fast_forward(610)
            page.keyboard.press('asd'[key_for_call()])
            page.clock.fast_forward(12400)
            assert page.is_visible('#pad')
            for k in ('1', '3', 'Enter'):
                page.keyboard.press(k)
            assert not page.is_visible('#pad')
            page.clock.fast_forward(18000)
            assert page.is_visible('#pad')
            for k in ('1', '3', 'Enter'):
                page.keyboard.press(k)
            page.clock.fast_forward(14050)
            assert state() == 'end' and page.inner_text('#points') == '450 pts', (i,
                                                                                  page.inner_text('#points'))
            if i % 3 == 1:
                click('home')
            elif i % 3 == 2:
                page.clock.fast_forward(12100)
            if i % 10 == 9:
                print(i + 1, 'accelerated handoffs', flush=True)
        board = read()
        assert board['total'] == rounds + 2 and len(board['ranks']) == min(5, rounds + 2)
        assert all(set(row) == {'id', 'score', 'splits'} for row in board['ranks'])
        if state() != 'end':
            click('start')
            page.clock.fast_forward(45100)
        check('end')
        click('home')
        assert page.locator('.lane').count() == 3
        click('start')
        assert full() == score
        print('PASS', rounds,
              'accelerated handoffs without reload, top five, stable score after soak, viewport checks',
              SIZES, flush=True)
        page.close()
        page = new('23:59:')
        page.clock.fast_forward(30000)
        click('start')
        score = full()
        assert read()['day'] == '2026-12-27' and read()['total'] == 1
        click('again')
        assert read()['day'] == '2026-12-28' and read()['total'] == 0
        assert page.inner_text('#score') == '0'
        page.close()
        page = new(fallback=True)
        click('cast')
        assert page.is_visible('#liveNotice')
        assert page.is_visible('#backdrop')
        click('start')
        assert full(True) == score
        assert 'Session top 5' in page.inner_text('#board')
        print('PASS midnight crossover, denied popup, disabled storage and illustrated mode', flush=True)
        page.close()
        b.close()
        assert not connections, connections
        assert not errors, errors
        print('PASS zero external requests and zero uncaught page errors', flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('entry', type=Path, nargs='?', default=DEFAULT)
    parser.add_argument('--rounds', type=int, default=100)
    parser.add_argument('--engine', choices=['chromium', 'firefox', 'webkit'], default='chromium')
    opt = parser.parse_args()
    verify(opt.entry, opt.rounds, opt.engine)
