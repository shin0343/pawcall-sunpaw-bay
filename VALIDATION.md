# Validation record

Tests were run on December 27 and 28, 2026 on an Apple silicon Mac. The match footage uses scripted inputs in a real browser. Scores and latencies demonstrate the mechanics and do not measure a human player's performance.

## Integrated entry

The release opens on the three-mode menu. The public source builds index.html with build.py. A seventh release test checks that the published page can be rebuilt byte for byte with all three buttons, one copy of the dog mesh and the embedded arcade. Earlier six-test PyCharm and performance logs refer to Pack Rush. The 100% result covers only the measured event_build.py module in that run.

The English recording exercised the main menu, all 19 story missions through the reunion, four friend assists, all three walk activities, the three photo poses, and a three-run relay with a spectator window. [Integrated run notes](evidence/integrated.txt) distinguish this run from the earlier arcade checks. Use menu_test.py for mode changes and fallback checks, outing_test.py for the activities, and journey_test.py for the full story. The tests use isolated browser profiles and scripted input.

## Reproduction

Start from the [setup commands](README.md). The browser runs use Playwright 1.61.0. The recorded machine had local engine binaries. To select an installed executable set `BINARY` to its path. The Chromium measurements used `METAL=1` on macOS. With neither variable set the scripts use Playwright's installed browser and default renderer.

| Check | Observed result | Evidence |
|---|---|---|
| Rules | Nine Node tests passed, including 1,000 date seeds and 200 leaderboard inserts | [TAP output](evidence/rules.txt) |
| Recognition | 900 synthetic repeats accepted, zero cross-shape accepts in 1,800 fixed negative comparisons | [Counts](evidence/shapes.txt) |
| Geometry | Mesh, weights, paw and face checks for the shared rig | [Geometry checks](evidence/rig.txt) |
| Build | Six Python tests passed via PyCharm, including the Node suite and a byte comparison | [Launcher](evidence/tests.txt) |
| Packager coverage | 35 statements and 10 branches measured in event_build.py, all covered | [Report](evidence/coverage.txt) |
| Chromium 156 | Full input paths, then 100 accelerated game handoffs without reload and a final full run | [Browser output](evidence/browser.txt) |
| Firefox 157 and WebKit 26.5 | Full input paths and four accelerated handoffs on each engine | [Additional engines](evidence/engines.txt) |
| Relay rules | Six tests cover all six orders, repeats, skipped teaching, reloads, time windows and observer marks | [Node output](evidence/booth-rules.txt) |
| Practice and relay | Three browser engines, five rotations each, one complete shared finale per test and an isolated simulated observer action | [UI evidence](evidence/booth-ui.txt) |
| Echo Paws | Two rule checks and three browser engines. Nine first-try steps, one corrected miss, new sequences, touch, four sizes, automatic return and unchanged ranking | [Memory checks](evidence/echo.txt) |
| Live operation | Five consecutive 45-second games with an open spectator window and automatic return | [Frame intervals](evidence/live.txt) |
| IDE usage | Command-line formatting and inspection of release tools | [Formatter](evidence/formatter.txt) and [inspection](evidence/inspection.txt) |

The PyCharm launcher, inspection and coverage logs describe the earlier build-tool pass. The current Check Pack Rush configuration also exercises the relay and Echo Paws rule suites via test_entry.py. We ran the expanded check from the terminal and rebuilt the release. [Final regression output](evidence/release.txt) records the earlier standalone arcade byte count, game, sketch and relay checks.

## What the sign check measures

[shape_check.cjs](shape_check.cjs) generates 300 loops, 300 straight horizontal swipes and 300 peaks, changing scale, position, sample noise and loop start and direction. It compares each example separately to its own template and each of the two other templates. Plain cosine matching accepted 613 of 1,800 different-shape pairs. With the shape guard it accepted zero on that same set. This is an in-sample regression test of three synthetic shapes. Human accuracy and generalization to unfamiliar gestures remain unmeasured.

## What the browser checks do

On a fixed UTC date, a complete run advances the browser clock to the rendered signal, then presses the correct key 220 ms later. The next run uses touchscreen taps and mouse strokes. Both scored 4,570 with all 20 calls, four holds and a 300-point trick. The audience window showed both players. The three engines agreed.

The faster soak repeatedly starts a game, answers a call, teaches and repeats a sign, skips other intervals and verifies the 450-point result. It alternates direct handoff, return to lobby and a 12-second timeout. The final full run must have the same score as before the soak. The tests check for a bounded top five, midnight rollover, persistence after a reload, no idle entries, tab cancellation, unavailable storage, blocked popups and fallback rendering. They also check visible control bounds across seven viewport sizes from 320 × 568 to 1920 × 1080. No external HTTP requests or uncaught page exceptions were recorded during the file-based runs.

The real-time test uses the browser clock without an override. It plays five games at 1280 × 720 with a secondary window active. They took 45.00, 45.04, 45.02, 45.02 and 45.02 seconds. Their averages ranged from 59.9 to 60.0 animation callbacks per second. The 95th percentile callback interval ranged from 16.7 to 16.8 ms. These measurements describe browser scheduling on one machine.

The test waits about four seconds after each result. The operator report registered five ranked games, four handoffs at a median 4.053 seconds, five learned signs, five repeats and one completed set. The automatically driven run made zero first-visit observations. The script measured 241.35 seconds overall and the in-page report recorded 241.285 seconds between its start and finish events. This exercise measures reset behavior under a scripted schedule. Human reaction times, queue throughput and physical display latency remain unmeasured.

The [separate walkthrough](BOOTH.md) used decisions from visible screens, with the clock paused for review. The 177.20-second English demonstration uses a separate capture with real-time scripted controls. The full 45-second match runs at normal speed. The first two games in that session earned 3,190 and 3,665 points. The recorded third game earned 4,070. The spectator replay shows the end of the third game. The motion graphics summarize the linked gesture and arcade coverage reports.

The [memory test](echo_test.py) reads the visible lane labels, waits for the order to disappear and plays it back. Keyboard and touch runs each score 9/9. One intentional mistake produces 8/9 even after a correct retry. The test checks that the daily storage value and ranked game counters remain unchanged. It then waits for automatic return, cancels a new attempt and starts a ranked game. After scoring 450 points and contributing a trick, it lets a memory round expire. The stored board and trick flags stay byte-for-byte identical and the station still counts one ranked run. Reproduce with `python3 echo_test.py`. Set `ENGINE=firefox` or `ENGINE=webkit` to check another installed engine.

## Optional tests and recording

```sh
python3 -m playwright install firefox webkit
python3 booth_check.py --engine firefox
python3 booth_check.py --engine webkit
python3 rush_test.py --engine firefox --rounds 4
python3 rush_test.py --engine webkit --rounds 4
python3 rush_film.py index.html capture
python3 rush_reel.py capture silent-preview.mp4
```

The recorder expects a WebGL-capable desktop browser and FFmpeg. It plays the first two games before recording the featured third leg from the same session. All three scores come from real-time inputs. The operator window comes from the end of the first two games. Use an empty capture directory. The optional rush_reel.py command assembles a silent preview for checking the capture.

The final video is a separate edit with a short opening, a continuous run, the handoff, a replay from the audience window, a technical walkthrough, all three Free walk challenges and excerpts from the full Story run. The English voiceover was synthesized locally from the creator's own voice with Qwen3-TTS. The edit includes timed captions and short feedback effects based on the game's Web Audio cues. The voice reference and production audio are private. Neither is a game dependency.

## On-site checks still worth performing

Choose a fixed station and allow a popup. Keep the main game visible and the audience display readable from the queue. Try the marked controls in the room's lighting. Ask first-time players to attempt a match unaided and measure time until the next person starts. Use the same device for comparisons. Scores are local and suitable for casual supervised competitions. There is no cross-station synchronization or prize-grade identity validation.
