"""Play each invitation through normal controls, then recover the exact walk."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
entry=root/'index.html' if (root/'game.template.html').exists() else root.parent/'dist/Pawcall.html'
game=Path(os.getenv('TEST_FILE',entry)).resolve()
with sync_playwright() as api:
    b=api.chromium.launch(executable_path=os.getenv('BINARY'),args=['--enable-gpu','--use-angle=metal'] if os.getenv('METAL') else [])
    p=b.new_page(offline=True,has_touch=True,locale='ko-KR',viewport=dict(width=1240,height=760))
    p.set_default_timeout(6000)
    errors=[]
    p.on('pageerror',lambda e:errors.append(e.stack))
    blocked=os.getenv('DENY_STORAGE')=='1'
    if blocked:
        p.add_init_script("""Object.defineProperty(window,'localStorage',{get(){throw Error('Storage disabled')}})""")
    p.goto(game.as_uri())
    key=p.keyboard.press
    def state():
        return p.evaluate('pawView()')
    def wait(condition):
        try:p.wait_for_function(condition)
        except Exception:
            print(errors,state(),flush=True)
            raise
    def visible_targets():
        for x,y,z in state()['outing']['projection']:
            assert abs(x)<.94 and abs(y)<.88 and -1<z<1,(x,y,z)
    def walk(k,until):
        p.keyboard.down(k)
        try:wait(until)
        finally:p.keyboard.up(k)
    def shot(tag):
        if os.getenv('SHOTS'):p.screenshot(path=Path(os.environ['SHOTS'])/(tag+'.png'))
    key('2')
    wait('pawView()?.clock>.25')
    shot('walk')
    walk('w','pawView().canMeet===1')
    key('e')
    wait('pawView().met===1')
    snap=state()
    # Let the dash expire before earning a stamp. A retry must start with an empty clock.
    if not blocked:
        key('g')
        p.tap('[data-game="2"]')
        wait('pawView().outing?.type===2')
        walk('w','pawView().outing.slot===1')
        p.wait_for_selector('#bayBox[open]',timeout=20500)
        assert '✓' not in p.inner_text('#cityTitle') and '0/3' in p.inner_text('#cityHelp')
        p.tap('#cityBtns button:last-child')
        wait('pawView().outing?.type===2')
        assert state()['outing']['remaining']==0 and state()['outing']['slot']==0
        key('Escape')
        assert not state()['outing'] and state()['score']==snap['score']
        print('PASS timeout, no free stamp, retry and Escape')
    for i,amount in enumerate((3,3,5)):
        if i==0:key('g')
        else:p.tap('#games3')
        p.wait_for_selector('#inviteList')
        if not i:shot('invitations')
        p.tap('[data-game="'+str(i)+'"]')
        wait('pawView().outing?.type==='+str(i))
        p.wait_for_timeout(430)
        shot('play'+str(i))
        visible_targets()
        if i==1:
            for dx,word in ((-224,'오른쪽'),(448,'왼쪽'),(-224,None)):
                p.mouse.move(600,385)
                p.mouse.down()
                p.mouse.move(600+dx,385,steps=4)
                p.mouse.up()
                if word:
                    key('r')
                    assert word in p.inner_text('#toast'), (word,p.inner_text('#toast'),state()['heading'])
            assert abs(state()['heading'])<.01
            print('PASS shell hints follow camera rotation')
        if i==2:p.keyboard.down('Shift')
        for j in range(amount):
            wait(f'pawView().outing?.slot==={j}')
            if i==1:
                key('r')
                p.wait_for_timeout(1050 if j else 370)
            s=state()
            x,z=s['outing']['target']
            for axis,goal,keys in (('x',x,'ad'),('z',z,'ws')):
                delta=goal-state()['dogs'][0][axis]
                if abs(delta)<.4:continue
                walk(keys[delta>0],'pawView().dogs[0].'+axis+('>'+str(goal-.31) if delta>0 else '<'+str(goal+.31)))
            if i==0:key('Space')
            if i==1:
                key('r')
                assert '지금 조개' in p.inner_text('#toast')
                p.tap('#dig3')
            if j==1:shot('action'+str(i))
            if i==0:p.wait_for_timeout(930)
            if i==1:p.wait_for_timeout(980)
        if i==2:p.keyboard.up('Shift')
        p.wait_for_selector('#bayBox[open]')
        shot('won'+str(i))
        assert '✓' in p.inner_text('#cityTitle'), p.inner_text('#cityHelp')
        now=state()
        for attr in ('met','score','health','bond'):
            assert now[attr]==snap[attr],attr
        assert all(now['dogs'][0][k]==snap['dogs'][0][k] for k in ('x','z'))
        if i==2:
            p.get_by_role('button',name='단체 사진').click()
            p.wait_for_selector('#print3')
            shot('album')
            prints=set()
            for n in range(3):
                with p.expect_download() as download:
                    p.click('#savePhoto')
                assert download.value.suggested_filename==f'Pawcall-Friends-0{n+1}.png'
                content=download.value.path().read_bytes()
                assert content.startswith(b'\x89PNG') and len(content)>120000
                assert int.from_bytes(content[16:20],'big')==1400 and int.from_bytes(content[20:24],'big')==980
                prints.add(content)
                if os.getenv('SHOTS'):download.value.save_as(Path(os.environ['SHOTS'])/f'portrait{n}.png')
                p.tap('#nextPose')
            assert len(prints)==3
            assert state()['dogs'][0]['x']==snap['dogs'][0]['x'] and state()['dogs'][0]['z']==snap['dogs'][0]['z']
            print('PASS three different group photos and download, walk restored')
        p.click('#cityBtns button:first-child')
        print('Won',i+1,'walk restored',now['met'],now['score'],flush=True)
    p.set_viewport_size(dict(width=360,height=740))
    shot('phonewalk')
    p.tap('#games3')
    shot('phoneinvite')
    p.tap('[data-game="1"]')
    p.wait_for_timeout(650)
    shot('phonepearl')
    visible_targets()
    p.tap('#quitOuting')
    assert not state()['outing']
    p.tap('#games3')
    p.get_by_role('button',name='단체 사진').tap()
    shot('phonephoto')
    p.tap('#cityBtns button:first-child')
    p.tap('#menu3')
    p.tap('#cityBtns button:last-child')
    p.wait_for_selector('#mainMenu')
    assert '3 / 3' in p.inner_text('#playWalk')
    p.reload()
    assert ('3 / 3' in p.inner_text('#playWalk')) is not blocked
    assert not errors,errors
    print('PASS 3 activities, stamps, touch, keyboard, exit, menu, reload, storage', 'disabled' if blocked else 'enabled')
    b.close()
