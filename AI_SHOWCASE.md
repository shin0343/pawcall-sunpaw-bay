# How a hand-drawn sign became a 45-second booth game

The earliest design asked you to teach a dog a gesture it could remember. That worked in a longer adventure, where the player has time to wander and meet other dogs. A fan halfway down an event queue needs to discover the rules just by watching. The challenge was keeping the personal part of that experience in a much shorter game.

## Putting the time limit into code

I used Codex to implement a dedicated event edition and generate tests for the assumptions behind the pitch. Eight decisions at each of three speeds leave exactly twelve seconds of a 45-second match for two drawing breaks. The timing rules live in [rush_logic.js](rush_logic.js), outside the renderer. [Nine tests](rush.test.cjs) exercise 1,000 daily courses, first-input locking, early taps, gestures, scoring and rankings.

The build needed to work the same way every time it was copied to an offline station. The Python builder checks script order, rejects empty files, catches dependencies on external media and embeds both license notices. PyCharm's Python test launcher runs the six checks in [test_entry.py](test_entry.py), including the Node rules. The initial coverage run showed the command-line entry point had never been executed by those checks. I added a real CLI test that rebuilds into a temporary path containing spaces and compares the resulting bytes. The [new coverage report](evidence/coverage.txt) covers all measured statements and branches of **event_build.py**. This metric applies only to the Python packager.

## The surprising false match

A correct repeat was easy to demonstrate. To ask the harder question, Codex generated a deterministic [contrast test](shape_check.cjs). It draws 900 perturbed loops, swipes and peaks. The first version compared each one to one wrong target. A broad peak could still look like a swipe to the cosine test. Extending the test to both wrong targets gave 613 false accepts in 1,800 comparisons. The final matcher requires very high similarity when the shape categories differ. On this fixed synthetic set it retained all 900 genuine repeats and accepted zero wrong targets. [The counts](evidence/shapes.txt) describe only the three generated families. They cannot establish performance with people or other signs.

## The IDE work that changed the release

I ran PyCharm Community 2025.2.4, build PC-252.27397.106, in command-line mode. Its formatter standardized the Python files. The Booth inspection profile reported a redundant loop index and three shadowed names in the browser and film scripts. Using an unused index marker and separate names for keys and capture windows cleared those findings in a fresh inspection copy. The isolated copy still reports missing local interpreter configuration and spelling alerts on names and command options. Each developer selects their own SDK.

- [Formatter output](evidence/formatter.txt)
- [Inspection findings before and after the edits](evidence/inspection.txt)
- [PyCharm test launcher output](evidence/tests.txt)
- [Shared PyCharm configurations](.idea/runConfigurations)

## What browser footage caught

A correct rule test could still leave a red decoy lit behind the winner. Reviewing real frames uncovered that problem. The game now clears the lane indicators on every exit from play. A small-screen pass also revealed that the round label could drift to one side. The viewport checks now measure the bounds of the main controls.

In one WebKit automation run the score had reached both windows, but the harness stalled while closing the popup under a paused clock. A trace located the exact call. I kept the spectator display open across two players and asserted that the second score arrived there. This better models a booth operator's workflow. I also separated [accelerated handoff checks](evidence/browser.txt) from [real-time rendering measurements](evidence/live.txt) so that fast-forwarded tests could never be mistaken for a frame-rate benchmark.

## A pass from the player's seat

I walked through a clean 800 × 450 profile with the game clock paused between decisions. I chose the Spin sample and followed its numbered guide. Entering a swipe on purpose cleared the sequence needed for a retry. I kept the original sequence visible on an error and moved the focus outline inside the drawing pad. The [retry screenshot](screens/retry.png) shows the exact sequence the next attempt needs.

A separate resize pass caught a blank frame, then a stretched puppy. The game now resizes the WebGL drawing buffer and updates the camera immediately before the next render. [The browser check](booth_check.py) inspects both the aspect ratio and pixel variation in the rendered puppy area after five rotations. The station tests run in isolated browser contexts and never count as visitor observations.

## Keeping return visits interesting

Two fans can compare scores more easily if they play the same course. I kept the daily course common and used Codex to implement a separate memory challenge. In the first capture the numbers were covering the puppies and an old celebration made two lanes look active at once. Moving the cue onto the key, resetting the poses at each new round and checking [the watch phase](screens/echo-watch.png) made the order easier to follow. The [browser test](echo_test.py) now reads the displayed cues, waits for them to disappear, and reproduces them by keyboard and touch. It also checks a wrong answer and the transition back into the ranked game. The shared **Check Echo Paws** configuration runs this script in PyCharm.

## One release for all three modes

An early handoff sent players to a booth-only page. They could play the short game but could not find the story. I replaced the entry with one menu, shared the puppy assets between modes and added a regression test that rebuilds the three-mode entry. The original PyCharm run covered six checks for the arcade build. The current suite includes a seventh check for the unified release. The separate arcade builder writes to a test fixture, so running it cannot remove the menu from the default release.

## What runs at the event

The recognizer uses a local shape vector and cosine similarity. A single retained example is enough to recognize a sign, and there is no inference service. The AI assistance was in development. The JetBrains contribution was PyCharm's inspection, formatting, testing and coverage workflow. No use of Junie or Air is claimed.

To reproduce the development loop, open the repository in PyCharm, select Python 3.11, put Node on PATH and follow the [setup instructions](README.md). Run **Check Pack Rush**, inspect with the **Booth** profile, then run **Build standalone game**, **Build Pack Rush**, **Soak Pack Rush** and **Live Pack Rush**. The repository includes the browser capture script and a silent preview tool. For the final edit, I used local Qwen3-TTS with my own voice to narrate the English script. I checked automatic transcriptions of the result against the script and replaced unclear instructions. The voice reference stays outside the repository.
