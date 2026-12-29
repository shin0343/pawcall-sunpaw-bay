"""Exercise the offline release through the menu. All gameplay input is via the UI."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
RELEASE = ROOT / 'index.html' if (ROOT / 'game.template.html').exists() else ROOT.parent / 'dist' / 'Pawcall.html'
GAME = Path(os.getenv('TEST_FILE', RELEASE)).resolve().as_uri()
SIZES = [(1280, 720), (320, 568), (390, 844), (844, 390), (640, 360),
         (768, 1024), (1024, 768), (1366, 768), (1920, 1080)]
SHOTS = os.getenv('MENU_SHOTS')


def check_screen(page, selectors, name):
    for w, h in SIZES:
        page.set_viewport_size({'width': w, 'height': h})
        page.wait_for_timeout(75)
        bad = page.evaluate("""selectors => {
          const out=[], rects = [];
          for (const sel of selectors) {
            const el = document.querySelector(sel);
            if (!el || !el.offsetWidth) { out.push(sel); continue }
            const r = el.getBoundingClientRect();
            if (r.left < -1 || r.right > innerWidth+1 || r.top < -1 || r.bottom > innerHeight+1)
              out.push([sel,r.x,r.y,r.right,r.bottom]);
            for (const [prev,p] of rects)
              if (r.left<p.right && p.left<r.right && r.top<p.bottom && p.top<r.bottom) out.push([prev,sel]);
            rects.push([sel,r]);
          }
          return out
        }""", selectors)
        assert not bad, (name, w, h, bad)
        if SHOTS and w in (320, 390, 844, 1280):
            page.screenshot(path=Path(SHOTS) / f'{name}-{w}.png')
    page.set_viewport_size({'width': 1280, 'height': 720})


def navigation(p):
    p.goto(GAME)
    state = lambda: p.evaluate('pawView()')
    key = p.keyboard.press
    assert not p.query_selector('#packRush')
    check_screen(p, ['#menuLogo','#menuLang','#playStory','#playWalk','#playRush'], 'menu')
    assert state()['clock'] == 0
    key('Enter')
    p.wait_for_selector('#bayBox .stages')
    key('Escape')
    p.wait_for_selector('#mainMenu')
    key('ArrowDown')
    assert p.evaluate("document.activeElement.id") == 'playWalk'
    key('Enter')
    p.wait_for_selector('#menu3')
    check_screen(p, ['#zones','#hud','#cityActions','#walkPad'], 'walk')
    p.tap('#menu3')
    p.tap('#playStory')
    p.tap('#cityBtns button:first-child')
    assert state()['story']['stage'] == 0
    check_screen(p, ['#zones','#hud','#cityActions','#walkPad'], 'story')
    for direction, condition in [('w','z<6.4'),('d','x>.72')]:
        p.keyboard.down(direction)
        try:
            p.wait_for_function('pawView().dogs[0].' + condition)
        finally:
            p.keyboard.up(direction)
    p.wait_for_function('pawView().story.ready')
    key('e')
    p.wait_for_function('pawView().story.checkpoint===1')
    p.click('#story3')
    p.get_by_role('button', name='메인 메뉴', exact=True).last.click()
    assert '2 / 19' in p.inner_text('#playStory')
    key('2')
    p.keyboard.down('w')
    p.wait_for_function('pawView().canMeet===1')
    p.keyboard.up('w')
    key('e')
    p.wait_for_function('pawView().met===1')
    key('Escape')
    p.locator('#cityBtns button').filter(has_text='메인 메뉴').click()
    p.locator('#cityBtns button').filter(has_text='메인 메뉴').click()
    p.wait_for_selector('#mainMenu')
    assert '2 / 19' in p.inner_text('#playStory')
    p.click('#menuLang')
    assert 'Free walk' in p.inner_text('#playWalk')
    p.reload()
    assert 'Continue' in p.inner_text('#playStory')
    p.click('#playRush')
    rush = p.frame_locator('#packRush')
    rush.locator('#start').wait_for()
    assert '45 seconds' in rush.locator('#start').inner_text()
    p.set_viewport_size({'width': 320,'height': 568})
    rush.locator('#lang').tap()
    rush.locator('#echoStart').tap()
    rush.locator('#echoTrack').wait_for()
    key('Escape')
    rush.locator('#start').tap()
    rush.locator('#cancelRush').tap()
    rush.locator('#rushBack').tap()
    p.wait_for_selector('#mainMenu')
    assert '자유 산책' in p.inner_text('#playWalk')
    p.set_viewport_size({'width': 1280,'height': 720})
    for i in range(3):
        key('3')
        rush.locator('#start').click()
        key('Escape')
        key('Escape')
        p.wait_for_selector('#mainMenu')
        assert len(p.frames) == 2
    p.reload()
    assert '2 / 19' in p.inner_text('#playStory')
    p.click('#playStory')
    assert '이어하기' in p.inner_text('#cityBtns button:first-child')
    p.click('#cityBtns button:first-child')
    assert state()['story']['stage'] == 1
    p.click('#menu3')
    print('Menu, keyboard, touch, language, play, reload and checkpoint 2/19 passed', flush=True)


def rush_round(p):
    p.clock.install(time='2026-12-27T13:00:00Z')
    p.clock.pause_at('2026-12-27T13:00:03Z')
    p.goto(GAME)
    step = p.clock.fast_forward
    step(50)
    key = p.keyboard.press
    key('3')
    rush = p.frame_locator('#packRush')
    rush.locator('#start').wait_for()
    step(75)
    rush.locator('#start').evaluate('b=>b.click()')
    before = p.evaluate('pawView()?.frames')
    for i, period in enumerate((1600, 1350, 1175)):
        for _ in range(8):
            step(570)
            lane = rush.locator('.lane[data-light=go] kbd')
            step(220)
            if lane.count():
                key(lane.inner_text().lower())
            else:
                assert rush.locator('[data-light=warn]').is_visible()
            step(period - 790)
        if i < 2:
            assert rush.locator('#pad').is_visible()
            for k in ('7','2','9','Enter'):
                key(k)
            step(6000)
    report = rush.locator('#review').inner_text()
    assert all(t in report for t in ('20/20','4/4','+300')), report
    assert p.evaluate('pawView()?.frames') == before
    points = rush.locator('#points').inner_text().split('점')[0]
    rush.locator('#home').evaluate('b=>b.click()')
    p.wait_for_selector('#mainMenu')
    assert points in p.inner_text('#playRush'), points
    key('3')
    step(100)
    assert points in rush.locator('#daily').inner_text()
    rush.locator('#rushBack').evaluate('b=>b.click()')
    p.wait_for_selector('#mainMenu')
    if 'Pawcall.html' in GAME:
        p.reload()
        step(100)
        assert points in p.inner_text('#playRush')
        saved = json.loads(p.evaluate("localStorage.getItem('pawcall.rush.daily.v1')"))
        assert str(saved['ranks'][0]['score']) == points
        assert '2 / 19' in p.inner_text('#playStory')
    print('Pack Rush, 45s simulated, all inputs, menu best and re-entry passed', report, points, flush=True)


def test():
    with sync_playwright() as api:
        engine = os.getenv('ENGINE','chromium')
        args = ['--enable-gpu','--use-angle=metal'] if os.getenv('METAL') and engine=='chromium' else []
        b = getattr(api,engine).launch(executable_path=os.getenv('BINARY') or None,args=args)
        context = b.new_context(offline=True,locale='ko-KR',has_touch=True,timezone_id='UTC')
        errors = []
        context.on('request',lambda req: errors.append(req.url) if req.url.startswith(('https:', 'http:')) else None)
        def new():
            p = context.new_page()
            p.set_default_timeout(6200)
            p.on('pageerror',lambda e: errors.append(str(e)))
            return p
        page = new()
        navigation(page)
        # Retain one tab and its storage across mode switches and reloads.
        page.goto('about:blank')
        rush_round(page)
        page.clock.resume()
        page.goto('about:blank')
        page.add_init_script("""(()=>{const ctx=HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext=function(name,...args){
              return name.includes('webgl')?null:ctx.call(this,name,...args)};
            Object.defineProperty(window,'localStorage',{get(){throw Error('disabled')}})})();""")
        page.goto(GAME)
        assert page.locator('#playStory').is_disabled(), errors
        page.click('#menuLang')
        page.click('#playRush')
        frame = page.frame_locator('#packRush')
        frame.locator('#start').click()
        page.keyboard.press('Escape')
        frame.locator('#rushBack').click()
        page.set_viewport_size({'width': 390, 'height': 844})
        page.click('#noGL button')
        assert page.locator('#park').is_visible()
        page.click('#visit')
        assert page.locator('#mainMenu').is_visible()
        assert not errors, errors
        print('WebGL/storage fallback and offline checks passed', flush=True)
        page.goto('about:blank')
        b.close()


if __name__ == '__main__':
    test()
