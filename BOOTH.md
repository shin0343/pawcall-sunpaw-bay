# Running Pack Rush at an event

## Before the door opens

Keep one active game window per station. Open the downloaded index.html, choose **Pack Rush** or press **3**, and enable **Live board**. Move the audience window to the attendee display and keep the game visible. Use the same device, origin, input type and time settings for comparisons. The rule is visible with sound off. Tap a marked pup at the title screen to check the controls without changing the leaderboard. Press **B** from the lobby for the report. The top bar also has a chart icon.

If the display is blocked, allow the popup or use the results on the primary display. If the 3D scene is unavailable, illustrated pups retain the same inputs. In that mode the audience sees score and text updates. If storage is blocked, the board lasts until reload. To abandon a run, switch the game tab out of view. The cancelled run earns no spot.

## Three people, one show

1. A fan has 45 seconds. They tap the pup marked **!** and leave **×** alone. The first input in a slot counts.
2. They draw a sign during the first break and repeat it during the second. A ranked run with a 300-point sign adds one trick to the relay.
3. The next fan gets a suggested missing shape. They can choose any trick and still challenge first place. Collect three different tricks to trigger the finale. The relay moves on to a fresh set while the score table stays in place.

The sign presets change the guide, never the answer. The keyboard equivalents are in the [play guide](README.md). A repeat of a collected trick still earns the normal points. The 150-point practice sign does not fill a relay slot. Ties retain the earlier score. No names are requested.

## Give a returning fan a different task

During a quiet stretch, choose **Echo Paws** or press **M** in the lobby. Let one fan watch the order and another tap it back. The challenge takes 20 seconds. The station awards one point per first-try step. A missed step reveals a hint. The score stays out of the daily top five. Use **Play 45 seconds** at the result to start a ranked turn or wait 12 seconds to return to the lobby.

Memory games do not add ranked starts, finishes, tricks or observer marks. When a memory game occurs between two ranked plays, the elapsed time still counts in the handoff interval. During a timed throughput check, go straight from one ranked turn to the next.

## Reading the report

Press **B** while the results are visible or in the Pack Rush lobby. The home button returns to the main menu and closes the spectator window. The report covers this open tab. Save it before a reload. It includes no identifiers, drawings, keys, exact timestamps or individual scores. The numbers describe runs. A visitor can play more than once.

| Field | Interpretation |
|---|---|
| Ranked / started | Runs with at least one correct tap out of all starts |
| Idle / interrupted | Completed runs with no accepted input attempt and runs cancelled while the page was hidden |
| Hit in first 3 / ranked | Ranked runs with a correct tap in one of the first three signal slots |
| Own tricks / taught | Successful 300-point repeats divided by accepted teaching attempts |
| Median handoff | Middle delay from one ranked finish to the next ranked start, including intervening waits. Recorded only when both adjacent runs qualify. The latest 100 gaps are retained in memory. |
| Group finales | Number of completed sets since opening the tab |
| No help / helped | Explicit staff observations of first visits in this tab |
| Solo with own trick | Marked unassisted runs with a 300-point repeat |

### Optional observation protocol

Watch one new visitor without prompting. If they request help, provide it. After a completed run with an input attempt, open the report before the next start. If the person confirmed this was their first visit, choose **No help** or **Needed help** once. Leave unknown cases and repeat visitors unmarked. The tool does not infer that someone is new. Record a walkaway with no input separately if evaluating abandonment. Use venue procedures for participant consent.

Use **Save anonymous report** for a local JSON file. For an observed sample, the number completing their own sign unaided is `soloTricks` out of `solo + helped` observations. The report's `elapsedMs` spans the first start through the last completed result. It includes time between starts and omits idle time before the first start and after the last result. Do not turn a scripted test into an attendance forecast.

## What was observed during development

A screen-led walkthrough used a fresh profile, an 800 × 450 window and a paused game clock. The reviewer selected controls from rendered frames and advanced time between decisions. A second pass repeated the actions after correcting a focus outline and a lost keyboard hint. The game accepted the visible sequence **2 6 8 4 2**, rejected an unrelated **4 6** swipe, displayed the original sequence for retry and awarded 300 for the correct repeat. The next player began at 45 seconds and zero points.

![The original keyboard guide stays visible after an incorrect sign](screens/retry.png)

This walkthrough evaluates the visible interface. The [separate real-time run](evidence/live.txt) evaluates timing. Neither involved recruiting visitors.
