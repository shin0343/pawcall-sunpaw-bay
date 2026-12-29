"""Record live, timed inputs in an offline browser. No changes to game state."""
import argparse
import json
import math
import os
from pathlib import Path
from time import monotonic
from playwright.sync_api import sync_playwright

SIZE = {"width": 1280, "height": 720}


def record(entry, out):
    out.mkdir(parents=True, exist_ok=True)
    opts = ['--enable-gpu', '--use-angle=metal'] if os.getenv("METAL") else []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("BINARY"), args=opts)
        ctx = browser.new_context(offline=True, locale="en-US", viewport=SIZE, record_video_dir=out,
                                  record_video_size=SIZE)
        page = ctx.new_page()
        page.set_default_timeout(4000)
        page.on("pageerror", lambda e: print(e, flush=True))
        page.goto(entry.resolve().as_uri())
        host = page
        def arcade():
            if not host.locator('#playRush').count():
                return host
            host.wait_for_timeout(1700)
            host.click('#playRush')
            return host.locator('#packRush').element_handle().content_frame()

        page = arcade()
        host.wait_for_timeout(900)
        assert page.is_visible('#world')
        start = monotonic()
        marks = {}

        def mark(tag):
            marks[tag] = round(monotonic() - start, 2)
            print(tag, marks[tag], flush=True)

        def snap(tag, window=host):
            mark(tag)
            window.screenshot(path=out / (tag + '.png'))

        snap("first-title")
        with host.expect_popup() as opened:
            page.click("#cast")
        board = opened.value
        board.set_viewport_size(SIZE)
        host.bring_to_front()
        # Complete the first two legs by playing from the visible cues at real speed.
        # No scores, drawings or relay state are inserted into browser storage.
        for i,code in enumerate(('729','46')):
            page.click('#again' if i else '#start')
            n=0
            begin=monotonic()
            while monotonic()-begin<49:
                mode,draw,lane = page.evaluate("""()=>[document.body.dataset.mode,
                  !document.querySelector('#drawing').hidden,
                  [...document.querySelectorAll('.lane')].findIndex(b=>b.dataset.light==='go')]""")
                if mode=='end':
                    break
                if draw:
                    for k in code:
                        host.keyboard.press(k)
                        host.wait_for_timeout(150)
                    host.keyboard.press('Enter')
                elif lane>=0:
                    n+=1
                    host.wait_for_timeout(300+30*(n%3))
                    chosen=(lane+1)%3 if n%(5+i*2)==0 else lane
                    host.keyboard.press('asd'[chosen])
                else:
                    host.wait_for_timeout(25)
            assert page.locator('#relaySummary .lit').count()==i+1
            print('Leg',i+1,page.inner_text('#points'),flush=True)
            host.wait_for_timeout(2300)
        host.keyboard.press('b')
        host.wait_for_timeout(400)
        snap('report')
        host.wait_for_timeout(7000)
        page.click('#opClose')
        page.click('#lang')
        page.click('#lang')
        host.wait_for_timeout(400)
        snap('title')
        host.wait_for_timeout(1050)
        host.keyboard.press('a')
        host.wait_for_timeout(250)
        snap('practice')
        host.wait_for_timeout(3200)
        page.click("#start")
        mark("start")
        count = 0
        sign = 0
        last_warn = False
        while monotonic() - start < marks['start'] + 49:
            mode, draw, lane, warn = page.evaluate("""() => [
              document.body.dataset.mode, !document.querySelector('#drawing').hidden,
              [...document.querySelectorAll('.lane')].findIndex(b => b.dataset.light==='go'),
              !!document.querySelector('[data-light=warn]')]""")
            if mode == 'end':
                break
            if draw:
                sign += 1
                assert sign <= 2
                name = 'teach' if sign == 1 else 'recall'
                mark(name)
                host.wait_for_timeout(1250)
                r = page.locator("#pad").bounding_box()
                for k in range(41):
                    theta = math.pi * (1.0 + k / 20)
                    x = .5 + .205 * math.cos(theta)
                    y = .5 + (.364 if sign == 1 else .34) * math.sin(theta) + .018 * math.sin(
                        5 * theta + sign)
                    host.mouse.move(r["x"] + x * r["width"], r["y"] + y * r["height"])
                    if not k:
                        host.mouse.down()
                    host.wait_for_timeout(21)
                    if k == 31:
                        snap(name + '-ink')
                host.mouse.up()
                host.wait_for_timeout(450)
                snap(name + '-reward')
            elif lane >= 0:
                count += 1
                if count == 1:
                    snap("call")
                host.wait_for_timeout([180, 290, 365, 215][count % 4])
                if count == 5:
                    host.keyboard.press('asd'[(lane + 1) % 3])
                elif count % 2:
                    host.keyboard.press('asd'[lane])
                else:
                    btn = page.locator('.lane').nth(lane).bounding_box()
                    host.mouse.click(btn['x'] + btn['width'] * .5, btn['y'] + btn['height'] * .54)
                host.wait_for_timeout(110)
                if count == 3:
                    snap("react")
            elif warn and not last_warn:
                if "stop" not in marks:
                    snap("stop")
                last_warn = True
            else:
                last_warn = warn
                host.wait_for_timeout(22)
        mark("end")
        host.wait_for_timeout(660)
        snap("encore")
        snap("encore-live",board)
        host.wait_for_timeout(2150)
        snap("result")
        snap("audience", board)
        print(page.inner_text('#review'), page.inner_text('#points'), flush=True)
        assert 'Trick +300' in page.inner_text('#review')
        assert page.locator('#relaySummary .lit').count()==3
        host.wait_for_timeout(3800)
        page.click('#again')
        mark('again')
        assert page.inner_text('#score') == '0'
        host.wait_for_timeout(180)
        snap('fresh')
        for _ in range(4):
            target = page.locator('.lane[data-light=go]')
            target.wait_for(timeout=3500)
            host.wait_for_timeout(185)
            target.click(timeout=1500)
            host.wait_for_timeout(250)
            if _ == 1:
                snap('race')
                snap('race-live', board)
        host.wait_for_timeout(550)
        # Demonstrate the unranked alternative in a fresh lobby.
        host.reload()
        page = arcade()
        host.wait_for_timeout(1300)
        page.click('#echoStart')
        mark('echo')
        for rnd in range(3):
            expected = []
            for step in range(rnd+2):
                lamp = page.locator('.lane[data-light="go"] kbd')
                lamp.wait_for(timeout=6000)
                expected.append(lamp.inner_text().lower())
                if rnd==1 and step==1:
                    snap('echo-watch')
                lamp.wait_for(state='hidden',timeout=1800)
            page.wait_for_selector('#prompt[data-tone="go"]')
            host.wait_for_timeout(300)
            for j,letter in enumerate(expected):
                host.keyboard.press(letter)
                host.wait_for_timeout(300)
                if rnd==1 and j==0:
                    snap('echo-repeat')
        page.wait_for_selector('#echoAgain',timeout=5000)
        assert page.inner_text('#points')=='9 / 9'
        host.wait_for_timeout(600)
        snap('echo-result')
        host.wait_for_timeout(2950)
        main_video = host.video
        board_video = board.video
        ctx.close()
        main_video.save_as(out / 'match.webm')
        board_video.save_as(out / 'screen.webm')
        main_video.delete()
        board_video.delete()
        browser.close()
        (out / 'timing.json').write_text(json.dumps(marks, indent=2), encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('entry', type=Path)
    parser.add_argument('out', type=Path)
    args = parser.parse_args()
    record(args.entry, args.out)
