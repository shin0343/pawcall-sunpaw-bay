"""Play through the new activities offline using ordinary input and read-only pose data."""
import os
import subprocess
import tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parent
dist=root.parent/'dist'
record=os.getenv('FILM')
helpers=os.getenv('HELPERS')
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as api:
    opts={'executable_path':os.getenv('BINARY') or None}
    if os.getenv('METAL'):opts.update(args=['--enable-gpu','--use-angle=metal'])
    browser=getattr(api,os.getenv('ENGINE','chromium')).launch(**opts)
    size=dict(width=1200,height=750)
    ctx=browser.new_context(locale=os.getenv('LOCALE','ko-KR'),offline=True,viewport=size,
        **(dict(record_video_dir=tmp,record_video_size=size) if record else dict(has_touch=True)))
    page=ctx.new_page()
    page.set_default_timeout(9800)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('requestfailed',lambda r:errors.append(r.url))
    state=lambda:page.evaluate('pawView()')
    key=page.keyboard.press
    wait=page.wait_for_timeout
    click=page.click
    def shot(name):
        if os.getenv('SHOTS'):page.screenshot(path=root/(name+'.png'))
    def until(expr):
        try:page.wait_for_function('()=>'+expr)
        except Exception:
            print('Failed',expr,errors,page.evaluate('window.pawView?.()'),flush=True)
            page.screenshot(path='/tmp/paw-journey-error.png')
            raise
    def walk(control,goal):
        for k in control:page.keyboard.down(k)
        try:until('pawView().dogs[0].'+goal)
        finally:
            for k in control:page.keyboard.up(k)
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    def stage(i):
        until('pawView().story.stage==='+str(i))
        assert state()['story']['checkpoint']==i
        print('Epilogue' if i==19 else f'Mission {i+1}','region',state()['story']['region'],flush=True)
        wait(1300 if record else 215)
    def start(file='City'):
        entry=root/'index.html' if (root/'game.template.html').exists() else dist/('Pawcall-'+file+'.html')
        game=Path(os.getenv('TEST_FILE',entry))
        page.goto(game.resolve().as_uri())
        if page.locator('#mainMenu').is_visible():
            click('#playStory' if file=='Story' else '#playWalk')
        until('window.pawView?.()?.frames>0')
    def beat(keys,touch=False):
        until('pawView().leash.active')
        for i,k in enumerate(keys):
            until('pawView().leash.elapsed>=pawView().leash.step*'+str(i+3)+'-.036')
            if touch:page.tap('#hold3' if k=='j' else '#pull3')
            else:key(k)
            if i==2:shot('leash' if len(keys)==6 else 'story-dance')
        until('!pawView().leash.active')
        report=state()['leash']['report']
        assert report['passed'],report
        print('Rhythm',keys,report['hits'],report['best'],flush=True)
    def ask(i):
        assert page.is_visible('#buddy3')
        if i in [11,15]: page.tap('#buddy3')
        else: key('b')
        until('pawView().story.helped && document.querySelector("#buddy3").hidden')
        print('Friend joined on mission',i+1,flush=True)
        wait(420)
        if os.getenv('HELP_SHOTS'):page.screenshot(path=Path(os.environ['HELP_SHOTS'])/f'help{i}.png')
    def go(x,z,axis='zx',sprint=False):
        if sprint:page.keyboard.down('Shift')
        try:
            for a in axis:
                value=state()['dogs'][0][a]
                goal=x if a=='x' else z
                if abs(value-goal)<.32:continue
                lower=value>goal
                walk(('a' if lower else 'd') if a=='x' else ('w' if lower else 's'),
                    a+('<' if lower else '>')+str(goal+(.12 if lower else -.12)))
        finally:
            if sprint:page.keyboard.up('Shift')
    def interact():
        until('pawView().story.ready')
        wait(500 if record else 80)
        key('e')
    def draw(points):
        rect=page.locator('#citySign').bounding_box()
        for i,(x,y) in enumerate(points):
            page.mouse.move(rect['x']+x*rect['width'],rect['y']+y*rect['height'],steps=12 if i else 1)
            if i==0:page.mouse.down()
        page.mouse.up()
    mountain=[(.2,.8),(.5,.2),(.8,.8)]
    start('Story')
    wait(1300 if record else 230)
    shot('story-title')
    click('#cityBtns button:first-child')
    stage(0)
    key('r')
    until('pawView().scent>0')
    wait(600)
    shot('story-trail')
    key('v')
    until('pawView().story.eyes')
    wait(450)
    shot('story-eyes')
    key('v')
    go(.82,6.3)
    interact()
    stage(1)
    go(-2.22,-.58)
    interact()
    if not record:
        until('pawView().leash.active')
        for _ in range(8):key('j')
        assert state()['leash']['hits']==0
        until('document.querySelector("#bayBox").open')
        assert state()['story']['stage']==1 and state()['story']['fail']==1
        click('#cityBtns button:first-child')
        assert state()['leash']['bpm']==72
    beat('jjkkjk')
    stage(2)
    go(0,-16,'xz')
    interact()
    stage(3)
    if not record:
        page.reload()
        if page.locator('#mainMenu').is_visible():
            assert '4 / 19' in page.inner_text('#playStory')
            click('#playStory')
        click('#cityBtns button:nth-child(2)')
        assert page.locator('#cityBtns button').count()==2
        click('#cityBtns button:first-child')
        assert state()['story']['checkpoint']==3
        click('#cityBtns button:first-child')
        stage(3)
        key('m')
        assert page.locator('.region:enabled').count()==2
        click('#cityBtns button:first-child')
    shot('story-meadow')
    go(3.55,18)
    key('f')
    until('pawView().story.playing>0')
    wait(870)
    shot('story-fetch')
    stage(4)
    key('r')
    go(-4,4.66,'xz')
    shot('story-steps')
    for z in [2.04,.03,-1.83]:
        key('Space')
        walk('w','z<'+str(z))
        wait(840)
    until('pawView().story.ready')
    shot('story-ribbon')
    interact()
    stage(5)
    go(-8.6,-10.4)
    wait(340)
    shot('story-nori')
    key('q')
    wait(430)
    draw(mountain)
    wait(500)
    if not record:
        draw(mountain[::-1])
        assert state()['story']['stage']==5
    draw(mountain)
    stage(6)
    go(5.6,-21.55,'xz',True)
    key('f')
    until('Math.hypot(pawView().story.nori[0]-6,pawView().story.nori[1]+22)<3.6')
    shot('story-reunion')
    interact()
    stage(7)
    wait(560)
    shot('story-fair')
    go(0,19)
    go(-6,13)
    go(4,8,'xz')
    stage(8)
    go(0,3.1,'xz')
    interact()
    beat('jkkjjkjk',touch=not record)
    stage(9)
    go(-4,3)
    walk('w','z< -15.88 || pawView().story.split>0')
    until('pawView().story.split>1.32')
    shot('story-parade')
    until('pawView().story.split>3.78')
    shot('story-lost')
    stage(10)
    go(-4,-23.11)
    interact()
    stage(11)
    shot('story-woods')
    if not record:
        go(0,16)
        interact()
        assert state()['story']['stage']==11
    if helpers:ask(11)
    else:key('r')
    until('pawView().story.revealed')
    wait(380)
    shot('story-scent')
    go(8,16,'xz')
    interact()
    stage(12)
    go(-1,8,'xz')
    until('pawView().story.limit>0')
    if helpers:
        ask(12)
        assert state()['story']['limit']>23
    shot('story-fireflies')
    go(-1,-6)
    go(6,-13)
    go(-3,-20)
    stage(13)
    go(-3,-24.92)
    shot('story-bell')
    key('f')
    stage(14)
    shot('story-station')
    go(0,6.3,sprint=True)
    if not record and not state()['story']['safe']:
        page.keyboard.down('w')
        wait(350)
        page.keyboard.up('w')
        assert state()['dogs'][0]['z']>=5.47
    until('pawView().story.safe')
    go(0,-6.6)
    stage(15)
    go(0,-10)
    interact()
    until('pawView().story.lit===2')
    shot('story-signal')
    until('pawView().story.lit===0')
    until('pawView().story.lit===1')
    wait(1240)
    if helpers:ask(15)
    for x in [5,-5,0]:
        if helpers:until('pawView().story.lit==='+str(1+x//5))
        go(x,-12.24)
        go(x,-15)
    stage(16)
    go(5,-24.1,'xz')
    interact()
    stage(17)
    shot('story-lane')
    if helpers:
        ask(17)
        until('pawView().story.nori[1] < pawView().dogs[0].z-4')
        wait(680)
        s=state()
        gap=s['dogs'][0]['z']-s['story']['nori'][1]
        assert 4<gap<6.2, s
    else:key('r')
    go(0,-7,sprint=True)
    go(11,-12,'xz')
    interact()
    stage(18)
    go(11,-16)
    key('f')
    until('pawView().story.waitingSign')
    wait(980)
    shot('story-door')
    key('q')
    wait(720)
    draw(mountain)
    stage(19)
    until('pawView().story.finish>2.2')
    shot('story-embrace')
    until('pawView().story.finish>6.48')
    shot('story-cookie')
    until('pawView().story.finish>9.71')
    shot('story-finale')
    until('!document.querySelector("#epilogue").hidden')
    wait(760)
    assert state()['story']['region']==6 and state()['story']['friendCount']==4
    assert state()['story']['far']==19
    before=state()['dogs'][0]['wag']
    click('#homePet')
    wait(540)
    assert state()['dogs'][0]['wag']!=before
    if helpers:
        assert state()['story']['memories']==15
        for name in ['콩이','코코','단풍이','노리'] if os.getenv('LOCALE','ko-KR').startswith('ko') else ['Bean','Coco','Maple','Nori']:
            click('#homePet')
            assert name in page.inner_text('#storyLine')
    shot('story-home')
    if not record:
        click('#homeMap')
        assert page.locator('.region:enabled').count()==7
        shot('story-journal')
        click('[data-land="3"]')
        stage(11)
        click('#story3')
        click('#cityBtns button:first-child')
        until('pawView().story.stage===-1')
        assert state()['story']['region']==0
        if page.locator('#menu3').evaluate('el=>!el.hidden'):
            assert page.is_visible('#mainMenu')
    assert not errors,errors
    print('All 19 missions, six outdoor districts, home and journal passed',flush=True)
    if record:
        wait(1200)
        page.close()
        ctx.close()
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(page.video.path()),'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(dist/record)],check=True)
    else:page.goto('about:blank')
    browser.close()
