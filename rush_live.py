"""Real clock booth soak with an active audience window. No simulation of game time."""
import os
import json
import statistics
import sys
from pathlib import Path
from time import monotonic

from playwright.sync_api import sync_playwright

from event_build import DEFAULT


def test(entry, rounds=5, gap_ms=4000):
    errors = []
    with sync_playwright() as pw:
        opts = ['--enable-gpu', '--use-angle=metal'] if os.getenv("METAL") else []
        browser = pw.chromium.launch(executable_path=os.getenv("BINARY"), args=opts)
        size = {'width': 1280, 'height': 720}
        p = browser.new_page(offline=True, viewport=size)
        p.on('pageerror', lambda error: errors.append(str(error)))
        p.goto(entry.resolve().as_uri())
        with p.expect_popup() as popup:
            p.click('#cast')
        live = popup.value
        live.on('pageerror', lambda error: errors.append(str(error)))
        live.set_viewport_size(size)
        p.bring_to_front()
        p.wait_for_timeout(1200)
        print(browser.version, '1280x720, secondary window, real clock, WebGL', p.is_visible('#world'),
              flush=True)
        p.evaluate("""()=>{window.samples=[];let last;
        function measure(t){if(last && document.body.dataset.mode==='play')samples.push(t-last);
        last=t;requestAnimationFrame(measure)}requestAnimationFrame(measure)}""")
        first_start = monotonic()
        for i in range(rounds):
            p.evaluate('window.samples=[]')
            p.click('#again' if i else '#start')
            begin = monotonic()
            calls = 0
            while monotonic() - begin < 50:
                mode, draw, lane = p.evaluate("""()=>[document.body.dataset.mode,
                !document.querySelector('#drawing').hidden,
                [...document.querySelectorAll('.lane')].findIndex(el=>el.dataset.light==='go')]""")
                if mode == 'end':
                    break
                if draw:
                    for key in [('7', '2', '9'), ('1', '3'), ('2', '6', '8', '4', '2')][i % 3] + ('Enter',):
                        p.keyboard.press(key)
                        p.wait_for_timeout(90)
                elif lane >= 0:
                    p.wait_for_timeout(180 + (calls % 3) * 40)
                    p.keyboard.press('asd'[lane])
                    calls += 1
                else:
                    p.wait_for_timeout(28)
            taken = monotonic() - begin
            frames = p.evaluate('window.samples')
            p.wait_for_timeout(200)
            review = p.inner_text('#review')
            print(
                f'Run {i + 1}   {taken:.2f}s   {len(frames) / taken:.1f} frames/s   RAF p95 {statistics.quantiles(frames, n=100)[94]:.1f}ms   largest gap {max(frames):.1f}ms   {review}',
                flush=True)
            assert all(part in review for part in ['20/20', '4/4', '+300']), review
            assert p.inner_text('#points').split()[0] == live.inner_text('#points')
            assert 44.5 < taken < 46 and calls == 20
            assert p.locator('#relaySummary .lit').count() == i % 3 + 1
            if i % 3 == 2:
                assert 'complete' in live.inner_text('#signal').lower()
            if i + 1 < rounds:
                p.wait_for_timeout(gap_ms - 200)
        print('Elapsed between first start and last result', round(monotonic()-first_start-.2, 2),
              's. Scripted delay after each result',gap_ms,'ms',flush=True)
        p.wait_for_selector('#start', state='visible', timeout=13500)
        assert live.locator('#rows .line').count() == min(rounds, 5)
        p.click('#stats')
        with p.expect_download() as saved:
            p.click('#export')
        report = json.loads(saved.value.path().read_text())
        print('Anonymous station report (automated run)', report, flush=True)
        assert report['ranked'] == rounds and report['repeated'] == rounds
        assert report['handoffs'] == rounds-1 and report['shows'] == rounds//3
        assert report['solo'] == report['helped'] == 0
        if rounds > 1:
            assert gap_ms-100 < report['medianGapMs'] < gap_ms+700
        assert not errors, errors
        print('PASS every call, stop and trick, scoreboard agreement and automatic reset', flush=True)
        browser.close()


if __name__ == '__main__':
    test(Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT)
