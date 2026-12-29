# Pawcall · Sunpaw Bay

[Play Pawcall in your browser](https://pawcall-sunpaw-bay.pages.dev/) · [Watch the 2:57 gameplay demo on YouTube](https://www.youtube.com/watch?v=Viz33Jm8fis)

**One puppy, three ways to play.** Open [index.html](index.html) in a desktop browser. Select English or Korean in the upper corner. Press a number on the main menu or select the matching button.

![The main menu with three playable modes](screens/menu.png)

| Key | Mode | How to begin |
|---|---|---|
| 1 | Story mode | Select **Begin** or **Continue**. Guide Pip through 19 missions in seven places. |
| 2 | Free walk | Explore the harbor. Press **G** to pick a friend's game. |
| 3 | Pack Rush | Choose **Play 45 seconds**. The booth challenge is ready immediately. |

## The Way Home

Walk with **WASD** or the arrow keys, follow scents with **R**, and interact with **E**. **V** changes the viewpoint. At the cafe, match the **J** and **K** beats. Draw a sign with **Q** when prompted. Remember it for the final door. Press **B** when a friend offers help. Use the travel journal to return to unlocked places. At the harbor, greet Bean to save the first checkpoint.

![Matching the walking rhythm at the fair](screens/story-dance.png)
![Following a friend home](screens/story-lane.png)

## Free walk

Jump in Bean's bubble circles with Space. Follow Coco's scent hints with **R**, then open a shell with **E**. Sprint through Maple's five rings. Earn three stamps to pose together and save a group portrait. The walk resumes when you finish a challenge.

![A group photo after all three challenges](screens/walk-photo.png)

Story and Free walk require WebGL. If 3D rendering is unavailable, the main menu still offers illustrated Pack Rush. Progress belongs to this browser and origin. For a booth with a queue, keep Pack Rush open and select **Next player** between fans. Leave the main menu available for longer visits.

## Pack Rush at the booth

![Bean, Pip and Maple at the starting line](screens/title.png)

1. Open [index.html](index.html) in a current desktop Chromium browser from a local copy. For hosting, serve this file at the site root. For a local server, run `python3 -m http.server 8080 --bind 127.0.0.1` here and open [the local site](http://127.0.0.1:8080/). No account, API key, download at runtime or server logic is required.
2. Select **Pack Rush** or press **3**. Optionally select **Live board**, allow the new window and move it to a second display. Keep the main game visible. Try the marked pup before starting. These practice taps have no effect on the leaderboard. Click **Play 45 seconds** or press Enter.
3. Tap a pup marked **!** or press **A**, **S**, **D** from left to right. **×** means hold still. You get one answer per cue. Hit the wrong lane or tap before the cue and the streak breaks.
4. After eight calls, draw a single shape on the pad. A loop teaches a spin, a peak teaches a leap and a horizontal line teaches a wave. Repeat the stroke after the next eight calls. On a keyboard try **7 2 9 Enter** twice, once at each break. Backspace edits a shape.
5. Read the score after the last eight calls. **Next player** resets the game immediately. Leave the results alone for 12 seconds to return to the start screen. The next player can race the leader's cumulative score at each split.

![An active cue](screens/call.png)
![A successful recall](screens/recall-reward.png)

## Three turns, one finale

The crowd is collecting a leap, a spin and a wave. Each successful 300-point trick in a ranked run lights up its symbol at the station. An existing trick stays lit. A house sign earns a smaller bonus and leaves the relay untouched. The next player's guide suggests a missing trick, and they can choose any shape. Complete the trio to see Bean wave, Pip spin and Maple leap together. Another set begins automatically. The contest and the shared goal have separate scores.

| Shape | Choose or draw | Keyboard path at both breaks |
|---|---|---|
| Peak | Leap | 7 → 2 → 9 → Enter |
| Closed loop | Spin | 2 → 6 → 8 → 4 → 2 → Enter |
| Sideways stroke | Wave | 4 → 6 → Enter |

![The crowd can follow the three tricks and leaderboard](screens/encore-live.png)

## Returning for a second game

A missed call, a premature press and a tap on a cross each need a different adjustment. After a run with a successful trick the results screen picks the most common input mistake and suggests one thing to try next.

Select **Echo Paws** or press **M** at the title to switch to a 20-second memory challenge. Watch the paws light up, then repeat the order with the same three buttons. The sequences grow from two steps to three and four. A wrong choice reveals the next pup and costs that step's point. All nine steps count on the first try. Choose a fresh sequence, take a ranked turn or leave the station to return automatically. The score out of nine stays separate from leaderboard points and relay progress.

![Watch the pups in order](screens/echo-watch.png)
![The order is hidden until you repeat it](screens/echo-repeat.png)

## Why it works in a line

The person waiting can read a pup's raised paw from the audience window. A player has to choose when to act, when to hold, and what sign they want the team to remember. A fresh sign changes the trick without changing the daily reaction course. The score gives the next player a specific target. The game shows only anonymous player numbers. A single 45-second station has a theoretical ceiling of 80 starts per hour. Allowing 15 seconds between players gives a planning estimate of 60. Actual traffic still needs to be measured at an event.

## Scoring and local memory

- Three rounds have eight slots each. Durations decrease from 1,600 to 1,350 to 1,175 ms. The wait within each slot is 285–499 ms. The game measures response time from the first frame that displays the cue. This is a gameplay metric and includes device latency.
- Each of 20 correct presses earns 100 points plus 50 at up to 350 ms or 25 at up to 550 ms. Each preceding correct response in the streak adds 10 more, capped at 50. Each of four successful holds earns 100. No valid tap means no leaderboard entry. Ties favor the earlier run.
- Both drawing breaks last six seconds. [The recognizer](memory.js) samples 32 equally spaced points along the stroke, centers and normalizes the 64 coordinates, and compares by cosine similarity at a 0.72 cutoff. A repeat that crosses a trick category requires at least 0.96 similarity. Closed loops allow a different starting point or direction. Open strokes keep their direction. A good repeat earns 300. Skip teaching and the suggested house sign can still earn 150.
- No vector database or cloud inference is needed for one target. The guide and comparison vector stay in memory during the run. The score summary retains no drawing. Storage key `pawcall.rush.daily.v1` holds the local calendar date, ranked run count, five leading identifiers with scores and splits, three relay flags and a show count. A run crossing midnight belongs to its start date. A new date starts a new board.
- Use one active game per browser profile. The spectator window is a read-only view. Separate stations have separate scores. Browser storage is editable and local rankings are intended for supervised play.

## Booth operation

Preload the standalone file and keep a downloaded copy if Wi-Fi fails. Opening a hosted URL for the first time requires connectivity. Keep the same origin and browser profile for persistent scores. Local file storage varies by browser. With storage blocked the board lasts until reload. If a popup is blocked the main results still work. A hidden game tab cancels the run. This helps the operator clear an abandoned attempt. Blocking WebGL enables illustrated play. The second window then shows text and scores. Sound effects are optional and off by default. A reduced-motion preference limits jumps, spins and particles. English is the default and the language button switches to Korean.

![The audience sees the chase from a second window](screens/race-live.png)

### Read the booth report

Return to the lobby and press **B** or select the bar-chart icon. The report lives only in the open tab. **Save anonymous report** downloads aggregate counts and timing as JSON. A reload clears this report while the daily ranking and shared tricks can persist. The [operator guide](BOOTH.md) defines what each counter measures and explains the optional first-visit observation buttons.

![Report after two automated games](screens/report.png)

## Build, reproduce and review

Use Python 3.11 and Node 22 for the build checks. No package install is needed to play. From the root of this repository run the following commands.

```sh
python3 build.py
python3 event_build.py
python3 -m unittest -v test_entry
node --test rush.test.cjs booth.test.cjs echo.test.cjs
node shape_check.cjs
node coat.test.cjs
python3 -m pip install -r requirements.txt
python3 -m playwright install chromium
python3 menu_test.py
python3 outing_test.py
HELPERS=1 python3 journey_test.py
python3 rush_test.py
python3 booth_check.py
python3 echo_test.py
python3 rush_live.py
```

The first command rebuilds the complete **index.html** from [the main template](game.template.html), [the arcade](event.html) and the shared assets. The second creates **arcade-test.html** for isolated Pack Rush tests. The shipped site only needs index.html. In PyCharm select a local Python SDK, then use **Build standalone game** for all modes, **Build Pack Rush** for the test fixture, **Check Pack Rush**, **Soak Pack Rush**, **Live Pack Rush**, **Check Booth** or **Check Echo Paws**. The browser checks require Playwright. [Validation](VALIDATION.md) covers the evidence, platform details and limits. [Workflow](AI_SHOWCASE.md) describes the IDE commands, test reports and AI assistance. [Submission](SUBMISSION.md) gives the pitch and methodology.

The Blender source scripts [sculpt.py](sculpt.py) and [landscape.py](landscape.py) are optional. Their generated meshes are already checked in. Running them with Blender in an isolated checkout with factory startup replaces the respective mesh files and writes artist files under the sibling `dist` directory. Camera, character motion and environment geometry are defined in the JavaScript sources.

## Credits and license

The original game code, puppy geometry, procedural scenery and game captures are distributed under the [MIT license](LICENSE). The included Three.js runtime is distributed under its [own MIT notice](vendor/THREE-LICENSE.txt). Both notices are embedded in the standalone release. No game franchise assets, external fonts, recordings or music are bundled.
