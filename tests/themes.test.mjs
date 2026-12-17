import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, mkdtemp, cp, mkdir, writeFile, readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {renderSite, validateSite} from '../scripts/build.mjs';
import {listThemes, applyTheme} from '../scripts/theme.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const themes = await listThemes(root);

test('three sample themes ship with the kit', () => {
  assert.deepEqual(themes, ['capital', 'estate', 'haul']);
});

for (const name of themes) {
  test(`theme ${name}: sample is fictional, renders, and keeps the hooks the checks rely on`, async () => {
    const dir = join(root, 'themes', name);
    const site = JSON.parse(await readFile(join(dir, 'site.json'), 'utf8'));
    const template = await readFile(join(dir, 'index.html'), 'utf8');
    assert.equal(site.example, true);
    assert.equal(site.contactMode, 'demo');
    assert.doesNotThrow(() => validateSite(site));
    assert.throws(() => validateSite(site, true));
    const html = renderSite(site, template);
    assert.doesNotMatch(html, /\{\{/);
    for (const hook of ['class="skip"', 'class="hero"', 'id="services"', 'id="process"', 'id="contact"', 'class="faq"', '<dialog', 'id="demo-form"', 'id="close-dialog"', 'id="form-status"', 'href="#services"', 'href="#process"', 'href="#contact"'])
      assert.ok(html.includes(hook), `${name} is missing ${hook}`);
    const css = await readFile(join(dir, 'style.css'), 'utf8');
    for (const ref of css.matchAll(/url\((theme\/[^)]+)\)/g))
      await readFile(join(dir, 'assets', ref[1].slice('theme/'.length)));
    assert.doesNotMatch(css, /url\(\s*["']?(https?:|\/\/)/, 'themes must not load remote assets (the CSP blocks them)');
    const assets = await readdir(join(dir, 'assets'));
    assert.ok(assets.some(f => f.startsWith('FONT-LICENSE')), 'bundled fonts need their license');
  });
}

test('applying a theme swaps design and sample content, backs up, and can keep your content', async () => {
  const work = await mkdtemp(join(tmpdir(), 'theme-'));
  await cp(join(root, 'themes'), join(work, 'themes'), {recursive: true});
  await mkdir(join(work, 'src')); await mkdir(join(work, 'public'));
  await writeFile(join(work, 'src/index.html'), 'old'); await writeFile(join(work, 'public/style.css'), 'old');
  await writeFile(join(work, 'src/site.json'), '{"name":"Mine"}');
  const result = await applyTheme('estate', {root: work});
  assert.equal(await readFile(join(work, 'public/style.css'), 'utf8'), await readFile(join(work, 'themes/estate/style.css'), 'utf8'));
  assert.match(await readFile(join(work, 'src/site.json'), 'utf8'), /Juniper/);
  assert.ok((await readdir(join(work, 'public/theme'))).includes('hero.webp'));
  assert.ok((await readdir(result.backup)).length >= 3);
  await writeFile(join(work, 'src/site.json'), '{"name":"Mine"}');
  await applyTheme('capital', {root: work, keepContent: true});
  assert.equal(await readFile(join(work, 'src/site.json'), 'utf8'), '{"name":"Mine"}');
  assert.match(await readFile(join(work, 'src/index.html'), 'utf8'), /contact-art/);
  await assert.rejects(applyTheme('nope', {root: work}), /Unknown theme/);
});
