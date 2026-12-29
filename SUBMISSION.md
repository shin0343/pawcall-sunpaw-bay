# Pawcall · Sunpaw Bay

## Tagline

Beat the fan ahead of you, finish a puppy show together, then help a lost dog find his way home.

## Category

Category 3 · Event Mini Game

## The idea

What if the person you're trying to beat is also your teammate? At an esports booth, a high score gives the next fan a rival. Pack Rush gives them a reason to root for that rival, too. Two people ahead of you have taught the puppies to leap and wave. You have 45 seconds to beat 3,665 points and teach the missing spin.

Pawcall began with a question. Could a dog remember a sign I invented? I kept that moment and turned the queue into a team. Everyone competes on the same daily course. Strangers also work together, one turn at a time, to unlock a group performance.

## One game, three ways to play

The main menu offers a quick match for a busy booth and two longer experiences for returning players. Each opens from the same offline file. A hand-drawn sign has two different roles. In Pack Rush, it helps a line of strangers put on a show. In Story mode, it becomes a way for a lost puppy to tell his person that he has made it home.

**Story mode** follows Pip through 19 missions in seven places. Learn the rhythm of a walk together, teach a sign near a windmill and chase a runaway ball at a fair. When the crowd separates Pip from his person, four friends repay his kindness. Follow a scent through the woods, read the tram signals and draw the familiar sign at the door.

**Free walk** opens the harbor for a slower visit. Pop bubbles with Bean, sniff out a pearl with Coco and race through Maple's rings. Three stamps unlock a group portrait to take away.

## Pack Rush at the event

Try a glowing pup before starting. In the match, tap the raised paw, click its lane or press A, S or D. Hold still on ×. One early tap or wrong choice breaks the streak. Three rounds get faster and test reaction speed, target selection and restraint.

Between rounds, draw a sign in one stroke. Eight decisions later, repeat it to earn 300 points. A peak makes the dogs leap, a loop teaches a spin and a swipe gets them waving. The next player sees which tricks the crowd still needs. When three different signs have succeeded across ranked turns, each pup performs a different move. The relay resets for the next group without changing anybody's score.

A repeat visitor can also try Echo Paws. Watch two, then three, then four paw signals and play them back from memory. This 20-second game has a fresh sequence and its own score out of nine. The daily competition stays comparable.

## How it works

A date-seeded JavaScript state machine runs on a monotonic clock. Each signal accepts one response. Timing begins on the frame that displays the cue. The previous leader's cumulative score provides a live comparison after every split.

The sign becomes 32 equally spaced points along the stroke. Centering and normalizing the 64 coordinates makes location and scale less important. Closed loops can start at different places. A shape check stops a broad peak from passing as a horizontal swipe. Pack Rush clears the drawing at the end of the match and keeps the day's anonymous ranking, score splits, run count and relay progress locally. Story checkpoints, learned signs and walk progress are saved separately in the browser. A shared station can retain those saves between visitors.

The three dogs share original Blender-generated geometry with individualized coats and expressions. Procedural animation, symbols and text carry the rules without sound. A single HTML file includes the assets and Three.js. The two exploration modes need WebGL. Pack Rush also offers an illustrated fallback.

## Methodology and impact

I designed for a visitor with one minute and an operator without a reliable network. The game lasts 45 seconds. One tap passes the station to the next fan. An unattended result returns to the lobby after 12 seconds. A second window carries the action and local leaderboard. The operator can inspect anonymous counts, sign completion and median handoff time. First-time assistance is recorded only if an observer explicitly marks a run.

I tested 100 accelerated handoffs on one page and five consecutive games at real speed with a second window. The latter included a scripted four-second wait between turns. All five games finished, the station recorded four handoffs, and three distinct tricks unlocked one group performance. These are browser tests. Venue traffic and human learning rates remain open questions.

## Development workflow

PyCharm Community 2025.2.4 formatted the Python release tools, inspected the code and ran the Python release tests through its test launcher and coverage runner. The inspection led to changes in the test and capture scripts. The coverage run exposed an untested command-line path, which prompted a byte-for-byte rebuild test. Shared run configurations, the inspection profile and logs are included.

Codex assisted with code, test design, visual review and iteration. Playwright exercised real browser controls and recorded the demonstration. I used local Qwen3-TTS speech synthesis with my own voice for the English narration and checked the result with Whisper. The game runs offline without an AI service.

## What changed after testing

The first matcher accepted 613 of 1,800 mismatched synthetic pairs. The shape guard removed these false accepts on the same set and retained 900 positive examples. In a separate screen walkthrough, an incorrect sign hid the number sequence needed to retry. The hint now stays visible. A rotation test also exposed a blank canvas, so resizing and drawing now happen in the same frame.

## Built with

JavaScript, Three.js, WebGL, Canvas 2D, Web Audio, Blender, Python, Node.js, PyCharm, Playwright, FFmpeg and Codex.

## Testing instructions

Open the playable link in a WebGL-capable desktop browser. The main menu has a language switch and three numbered choices. No sign-in is needed.

1. Press **1** for Story mode. Select **Begin** or **Continue**. Use WASD to walk, R to track a scent, E to greet Bean and V to change the view. Return to the main menu to see the checkpoint.
2. Press **2** for Free walk. Press G for the three invitations. After a game, use the home icon to return to the main menu.
3. Press **3** for Pack Rush. Select **Live board** for a spectator window. Try the pup with the **!** and select **Play 45 seconds**. Use A, S or D for the marked pup and wait on ×. Make at least one correct tap in each game.

Use **7 2 9 Enter** at both sign breaks for a leap. Start the next run and use **4 6 Enter** twice for a wave. In the third run use **2 6 8 4 2 Enter** twice for a spin. Watch the finale and press **B** at the results for the anonymous report. Select **Next player** to start a new run or **Main menu** to switch modes. No credentials are required.

For a different challenge, press **M** in the Pack Rush lobby. During **Watch the order**, wait. When **Your turn!** appears, repeat the sequence. Pick **New sequence** to try again or **Play 45 seconds** to return to competition.

## Video title

Pawcall | One puppy. Three ways to play.

## Video description

Can a sign you draw in five seconds help a lost puppy find his way home? Watch the entire 45-second booth match, meet the friends of Sunpaw Bay and follow Pip from the fair to his front door.

00:00 One puppy, three ways to play
00:11 Pack Rush and the missing trick
00:30 Teach a sign and repeat it
01:01 A shared show, a new player and the spectator view
01:21 Testing the gesture recognizer and the build in PyCharm
01:43 Free walk and the group photo
02:00 Story mode and the sign at the windmill
02:21 Lost at the fair
02:42 The way home

All three modes were recorded from the same offline build with scripted browser controls. The featured match runs in real time after two earlier turns. Its 4,070 points and group finale come from play. The spectator replay shows the same finish. Free walk and Story mode use excerpts, including the ending. Gesture accuracy figures describe a fixed synthetic test. The six-test PyCharm report covers the earlier arcade build workflow.

I synthesized the English narration locally from my own voice. The video includes English captions and edited game feedback sounds.
