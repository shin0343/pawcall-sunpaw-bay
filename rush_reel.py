"""Assemble real footage with English captions and a replay of the spectator window."""
import argparse
import json
import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


def cut(folder, output):
    timing = json.loads((folder / 'timing.json').read_text())
    film = folder / 'match.webm'
    view = folder / 'screen.webm'
    start = timing['title']
    report = timing['report']
    timing = {k:t-start for k,t in timing.items()}
    length = timing['again']+5.5
    begin = start+timing['end']-1.8
    echo = start + timing['echo'] + 5.2
    secs = length+25.0
    marks = [
        (0, "PACK RUSH", "A busy booth. One minute per fan. Turn the queue into a team."),
        (timing['start'], "45 SECONDS", "Choose the calling pup by tapping, clicking or pressing A, S or D."),
        (timing['stop']-.2, "RESTRAINT", "Hold still on a cross. A wrong pick breaks the streak."),
        (timing['teach']-4.2, "TRICK RELAY", "Two earlier runs unlocked Leap and Wave. One Spin will unite the pack."),
        (timing['teach'], "TEACH", "One stroke trains the team. A loop teaches all three pups to spin."),
        (timing['teach']+6, "FAIR PLAY", "One answer per signal. Everyone races the same daily course."),
        (timing['recall']-5.3, "MEMORY", "The game compares 32 points along the sign, entirely on this device."),
        (timing['recall'], "RECALL", "Repeat your shape to earn 300 points and add your trick to the relay."),
        (timing['recall']+6, "FINAL ROUND", "Each decision now takes just 1.175 seconds, including the wait for the signal."),
        (timing['end']-4.8, "THE CHASE", "Quick taps earn speed points. Staying accurate builds a streak bonus."),
        (timing['end'], "FINALE", "Three different tricks across three turns unlock a group performance."),
        (timing['end']+3.5, "RESULTS", "Compare accuracy and median reaction time. Your drawing has been cleared."),
        (timing['again'], "NEXT PLAYER", "One tap resets the game. Race the leader at every split."),
        (length, "SCREEN TWO   /   REPLAY", "The crowd sees the relay and the top five without Wi-Fi."),
        (length+5.5, "BOOTH TEST", "100 accelerated handoffs and five full games at real speed passed offline."),
        (length+11.5, "STAFF VIEW", "This earlier report covers two automated plays. A PyCharm run checks the release."),
        (length+18, "ECHO PAWS", "Returning fans can try a new sequence. Watch the paws, then repeat the order."),
        (length+21.9, "PRACTICE", "A 20-second memory game keeps the daily ranking fair."),
    ]
    with TemporaryDirectory() as tmp, sync_playwright() as pw:
        root = Path(tmp)
        b = pw.chromium.launch(executable_path=os.getenv('BINARY'))
        page = b.new_page(offline=True, viewport=dict(width=1440, height=810))
        page.set_content("""<!doctype html><style>
          body{margin:0;background:#0c2445;color:#fff9ea;font:700 27px/1.18 Arial}
          main{height:720px;display:flex;justify-content:space-between}
          aside{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;width:80px}
          i{display:block;width:14px;height:33px;border-radius:12px;transform:skewY(-24deg);background:#21496c}
          footer{box-sizing:border-box;display:flex;gap:29px;align-items:center;justify-content:center;
          border-top:5px solid #ffc938;height:90px;max-width:1440px}
          b{font-size:22px;color:#ffc938;letter-spacing:1px;border-right:2px solid #5580a2;padding:6px 28px 6px 0}
          span{max-width:1150px;text-align:center}</style><main><aside></aside><aside></aside></main>
          <footer><b></b><span></span></footer>""")
        manifest = []
        for i, (t, tag, line) in enumerate(marks):
            page.evaluate("""([i,n,tag,line])=>{
            document.querySelector('b').textContent=tag;
            document.querySelector('span').textContent=line;
            for(const a of document.querySelectorAll('aside')){
              a.innerHTML='';
              for(let k=0;k<n;k++){
                const mark=document.createElement('i');
                mark.style.background=k===i?'#ffcb34':k<i?'#28dbbb':'#21496c';a.append(mark)
              }
            }}""", [i, len(marks), tag, line])
            assert page.evaluate("document.querySelector('span').offsetHeight<65")
            page.screenshot(path=root / f'card{i}.png')
            stop = marks[i + 1][0] if i + 1 < len(marks) else secs + .1
            manifest.extend([f"file 'card{i}.png'", f"duration {stop - t:.3f}"])
        manifest.append(f"file 'card{len(marks) - 1}.png'")
        (root / 'list.txt').write_text('\n'.join(manifest) + '\n')
        b.close()
        graph = ('[0:v]fps=25,setpts=PTS-STARTPTS[a];[1:v]fps=25,setpts=PTS-STARTPTS[b];'
                 '[2:v]fps=25,setpts=PTS-STARTPTS[d];[3:v]fps=25,setpts=PTS-STARTPTS[e];[a][b][d][e]concat=n=4:v=1:a=0[m];'
                 '[4:v]fps=25[c];[c][m]overlay=80:0,format=yuv420p[out]')
        output.parent.mkdir(exist_ok=True, parents=True)
        subprocess.run(
            ['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(start+1.2), '-t', str(length), '-i', str(film),
             '-ss', str(begin), '-t', '11.5', '-i', str(view),
             '-ss', str(report+1.35), '-t', '6.5', '-i', str(film),
             '-ss', str(echo+1.2), '-t', '7.0', '-i', str(film), '-f', 'concat', '-safe', '0', '-i',
             str(root / 'list.txt'),
             '-filter_complex', graph, '-map', '[out]', '-an', '-t', str(secs), '-c:v', 'libx264', '-crf',
             '16',
             '-movflags', '+faststart', str(output)], check=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    cut(args.folder, args.output)
