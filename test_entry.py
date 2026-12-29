"""Reproducible offline release checks for the Pack Rush entry."""
import runpy
import subprocess
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch

import event_build as build
import build as unified
import shutil


class BoothRelease(unittest.TestCase):
    def test_three_mode_release(self):
        with TemporaryDirectory() as folder:
            root = Path(folder)
            template = 'game.template.html'
            for name in ('menu.css', 'event.html', 'LICENSE', 'vendor/THREE-LICENSE.txt',
                         *set(unified.SCRIPTS + build.SOURCES)):
                (root / name).parent.mkdir(exist_ok=True, parents=True)
                shutil.copyfile(build.ROOT / name, root / name)
            src = build.ROOT / template
            shutil.copyfile(src if src.exists() else build.ROOT / 'index.html', root / template)
            unified.build_entry(root)
            output = root / 'index.html'
            self.assertEqual(output.read_bytes(), unified.combined().encode('utf-8'))
            if src.exists():
                self.assertEqual(output.read_bytes(), (build.ROOT / 'index.html').read_bytes())
                self.assertNotEqual(build.DEFAULT, build.ROOT / 'index.html')
            page = output.read_text()
            self.assertNotIn('<script src=', page)
            self.assertNotIn('<link rel="stylesheet"', page)
            for name in ('playStory', 'playWalk', 'playRush', 'packedRush'):
                self.assertEqual(page.count(f'id="{name}"'), 1)
            self.assertEqual(page.count('const pipMesh='), 1)
            with self.assertRaisesRegex(ValueError, 'overwrite'):
                unified.build_entry(root / 'missing')

    def test_game_rules_in_node(self):
        for suite in ('rush.test.cjs', 'booth.test.cjs', 'echo.test.cjs'):
            with self.subTest(suite=suite):
                run = subprocess.run(['node', '--test', '--test-reporter=tap', suite], cwd=build.ROOT,
                                     text=True, stdout=subprocess.PIPE, stderr=subprocess.STDOUT)
                self.assertEqual(0, run.returncode, run.stdout)
                self.assertRegex(run.stdout, r'# pass [1-9][0-9]*\b')
                self.assertIn('# fail 0', run.stdout)

    def test_standalone_release(self):
        with TemporaryDirectory() as folder:
            target = Path(folder) / 'dist' / 'index.html'
            length = build.build(target)
            raw = target.read_bytes()
            self.assertEqual(len(raw), length)
            self.assertEqual(build.render(), raw)
            html = raw.decode('utf-8')
            self.assertTrue(html.startswith('<!doctype html>'))
            self.assertEqual(html.count('<script>'), len(build.SOURCES))
            self.assertEqual(html.count('</script>'), len(build.SOURCES))
            self.assertIn('Pawcall contributors', html)
            self.assertIn('three.js authors', html)
            self.assertNotIn('<script src=', html)
            self.assertIn('lang="en"', html)

    def test_cli_build_is_reproducible(self):
        with TemporaryDirectory() as folder:
            output = Path(folder) / 'rush test with spaces.html'
            with patch.object(sys, 'argv', ['event_build.py', str(output)]):
                runpy.run_path(str(build.ROOT / 'event_build.py'), run_name='__main__')
            self.assertEqual(build.render(), output.read_bytes())

    def test_reject_missing_or_reordered_scripts(self):
        with patch.object(build, 'SOURCES', build.SOURCES[::-1]):
            with self.assertRaisesRegex(ValueError, 'order'):
                build.render()

    def test_reject_broken_script(self):
        for bad in ('', 'alert("</SCRIPT>")'):
            with self.subTest(bad=bad):
                with patch.object(Path, 'read_text', side_effect=['<script src="broken.js"></script>', bad]):
                    with patch.object(build, 'SOURCES', ('broken.js',)):
                        with self.assertRaisesRegex(ValueError, 'Invalid source'):
                            build.render()

    def test_reject_remote_artwork(self):
        with patch.object(Path, 'read_text',
                          side_effect=['<img src="https://example.invalid/a.png">', 'MIT', 'MIT']):
            with patch.object(build, 'SOURCES', ()):
                with self.assertRaisesRegex(ValueError, 'External resource'):
                    build.render()


if __name__ == '__main__':
    unittest.main()
