"""Create the standalone release. Only allow the expected local scripts."""
import json
from pathlib import Path
import event_build
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parent
OUT = ROOT.parent / 'dist'
SCRIPTS = ('memory.js', 'club.js', 'game.js', 'motion.js', 'puppet.js', 'walk.js', 'playground.js', 'life.js', 'audience.js',
           'vendor/three.min.js', 'pip_mesh.js', 'coat.js', 'faces.js', 'coast.js', 'seaside.js', 'gardens.js', 'harbor.js', 'walker.js', 'rhythm.js', 'leash.js', 'scenery_mesh.js', 'scenery.js', 'atlas.js', 'home.js', 'postcards.js', 'story.js', 'lens.js', 'rush_logic.js', 'outings.js', 'menu.js', 'city.js')


CAST = ('vendor/three.min.js', 'pip_mesh.js', 'coat.js', 'faces.js', 'coast.js', 'walker.js')


def render(root=ROOT, template='index.html', scripts=SCRIPTS):
    # The public checkout keeps its editable source separate from its generated index.
    path = root / template
    if template == 'index.html' and (root / 'game.template.html').is_file():
        path = root / 'game.template.html'
    page = path.read_text(encoding='utf-8')
    if template == 'index.html':
        style = '<link rel="stylesheet" href="menu.css">'
        if page.count(style) != 1:
            raise ValueError('Missing or duplicate menu stylesheet')
        page = page.replace(style, '<style>' + (root / 'menu.css').read_text() + '</style>')
    for name in scripts:
        tag = f'<script src="{name}"></script>'
        if page.count(tag) != 1:
            raise ValueError(f'Missing or duplicate {name}')
        code = (root / name).read_text()
        page = page.replace(tag, f'<script>{code}</script>')
    if '<script src=' in page:
        raise ValueError('Unbundled script')
    return page


def combined(root=ROOT):
    """Package the arcade lazily. Store shared meshes and libraries only once."""
    game = render(root)
    arcade = event_build.render(root).decode('utf-8')
    for index, name in enumerate(event_build.SOURCES):
        if name not in SCRIPTS:
            continue
        src = (root / name).read_text()
        common = f'<script>{src}</script>'
        embedded = f'<script>\n{src}\n</script>'
        if game.count(common) != 1 or arcade.count(embedded) != 1:
            raise ValueError(f'Missing or duplicate shared asset {name}')
        label = f'asset-{index}'
        game = game.replace(common, f'<script id="{label}">{src}</script>')
        arcade = arcade.replace(embedded, f'<!--shared:{label}-->')
    # A literal </script> in a JSON string still closes a script element in HTML.
    payload = json.dumps(arcade, ensure_ascii=False).replace('<', r'\u003c')
    marker = '<script type="application/json" id="packedRush">null</script>'
    if game.count(marker) != 1:
        raise ValueError('Missing or duplicate Pack Rush payload')
    return game.replace(marker, marker.replace('null', payload))


def build():
    OUT.mkdir(exist_ok=True)
    single = OUT / 'Pawcall.html'
    page = render()
    single.write_text(combined())
    with ZipFile(OUT / 'Pawcall-site.zip', 'w', compression=ZIP_DEFLATED) as site:
        site.write(single, 'index.html')
    (OUT / 'Pawcall-City.html').write_text(page.replace('<html lang="en">', '<html lang="en" data-edition="bay">', 1))
    (OUT / 'Pawcall-Story.html').write_text(page.replace('<html lang="en">', '<html lang="en" data-edition="story">', 1))
    animated = OUT / 'Pawcall-Animated.html'
    animated.write_text(page.replace('<html lang="en">', '<html lang="en" data-edition="animated">', 1))
    cast = render(ROOT, 'friends.html', CAST)
    (OUT / 'Pawcall-Friends.html').write_text(cast.replace('href="index.html"', 'href="Pawcall-City.html"'))
    with ZipFile(OUT / 'Pawcall-source.zip', 'w', compression=ZIP_DEFLATED) as bundle:
        for item in ('*.js', '*.css', '*.cjs', '*.md', '*.py', '*.png', 'LICENSE', 'index.html', 'friends.html', 'event.html', 'event_docs/*.md', 'event_docs/evidence/*.txt',
                     'event_docs/screens/*.png', 'event_docs/*.pdf', 'event_docs/.gitignore', 'event_docs/*.txt', '.idea/inspectionProfiles/*.xml', 'vendor/*.js', 'vendor/*.txt',
                     '.idea/runConfigurations/*.xml', '.idea/modules.xml', '.idea/Pawcall.iml',
                     'evidence/*.txt'):
            for source in sorted(ROOT.glob(item)):
                bundle.write(source, source.relative_to(ROOT))
    print('Ready', single.stat().st_size, 'bytes')


def build_entry(root=ROOT):
    target = root / 'index.html'
    if not (root / 'game.template.html').is_file():
        raise ValueError('Refusing to overwrite the editable index template')
    page = combined(root)
    for mode in ('playStory', 'playWalk', 'playRush'):
        if page.count(f'id="{mode}"') != 1:
            raise ValueError(f'Missing or duplicate mode {mode}')
    target.write_bytes(page.encode('utf-8'))
    print('Built Pawcall with three modes', target.stat().st_size, 'bytes')


if __name__ == '__main__':
    if (ROOT / 'game.template.html').is_file():
        build_entry()
    else:
        build()
