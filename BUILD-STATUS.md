# Build status

Version 0.1: working editable homepage, demo inquiry dialog, guided setup, optional sections, public business details and Cloudflare Worker Static Assets. Preview and production use separate commands; production requires approved content and a real contact destination.

## Plug-and-play onboarding

- `/start/` provides a browser questionnaire, personalized business brief and first Codex prompt.
- Users can copy the complete kit or download one complete Markdown kit. Answers stay in page memory; there is no server submission or storage.
- Packaged guides and a Cloudflare preview setup button explain the account, repository, build and domain steps.
- `npm run deploy` explicitly targets preview. Production builds exclude onboarding and packaged guides.
- Reusable UI/UX prompts guide improvements without forcing a fixed design preset.

## Verification

24 unit tests cover configuration, escaping, setup/backups, questionnaire validation, private-information scanning, watcher recovery and Worker behavior. GitHub Actions runs these checks plus Chromium desktop/phone browser checks on the actual Wrangler Worker.

The clean-copy rehearsal installs dependencies, customizes a fictional business, verifies output, performs a Cloudflare dry run and builds production. It checks the sitemap and onboarding exclusion. This exposed a production sitemap variable error, now fixed. No actual deployment occurs during rehearsal.

Local Wrangler startup is blocked in this build environment by `uv_interface_addresses`; actual Worker browser checks run in GitHub Actions. Human usability review, Safari checks and account-backed Cloudflare deployment remain separate acceptance steps.

## Remaining launch work

No hosted website or Cloudflare account resources are provisioned. GitHub's template-repository setting requires an owner action; ZIP/fork paths are documented. No custom database, CRM, server intake or live integrations are implemented. A Cloudflare setup button does not prove an owner completed deployment.

Next prompt: Read START-HERE.md and BUSINESS-BRIEF.md. Customize this repo for my business, run checks and give me a local preview before deploying.

## UX hardening pass — 2026-09-30

Live homepage and onboarding were verified at https://xovion-website-preview.metastone-account.workers.dev/ and /start/. Generation, copying and the business brief download succeeded; the separate prompt download did not complete in the cloud browser. The cause was not proven. This pass replaces the two-file flow with a single complete kit download and explicit manual-copy fallback, without assuming that a click proves a saved file.

The form now shows four essentials first, expandable optional details, completion progress, field-specific errors with focus, stale-kit prevention and a clear next action. Inputs have length/control-character checks. Preview homepages link to onboarding; production still excludes it. Automated browser coverage includes clipboard rejection, field focus and invalid contact recovery. Human usability and Safari review remain unperformed.

Light UI polish: consistent surface/button/input radii, calmer heading sizing, three clear step cards, a completion badge, a defined optional-details panel and cleaner phone navigation. Existing generation, copy, download and validation behavior is preserved. Browser and live deployment checks accompany this pass.

## Tightening pass — 2026-12-17

- README leads with the positioning: real code in your own GitHub, hosted on your own Cloudflare account, edited by any AI coding agent (not a drag-and-drop builder). Added `CLAUDE.md` pointing at `AGENTS.md` so Claude Code picks up the same rules as Codex.
- The /start/ questionnaire now speaks to any AI coding agent instead of Codex only (the kit heading in the download is "First AI agent prompt").
- Browser checks now also run in WebKit (the Safari engine) at desktop and phone sizes in GitHub Actions. The clipboard read-back assertion stays Chromium-only because WebKit does not support clipboard permissions in Playwright; the copy status is still checked in both. This is not real Safari/iPhone hardware testing.
- Deploy-button path rehearsed without an account: clean copy with no Git index, `npm ci`, `npm run build`, then the button's deploy script (`npm run verify` and `wrangler deploy --dry-run --env ""`) all passed on Node 22. Workers Builds honors `.nvmrc` (22). An account-backed run is still unrecorded.
- Template repository setting still needs the owner (GitHub refuses settings writes from the agent).
- The September workers.dev preview no longer appears in the connected Cloudflare accounts; a hosted demo now lives on xovion.app (`/builds/custom-website/`).
- Sample site redesigned (Dec 17): the fictional business is now "Cedar & Co.", a home repair crew, with a modern layout (sticky header, hero with a plan card built from `copy.heroSteps`, dark featured service card, dark process panel, two-column FAQ, gradient contact panel) and a new favicon. Same placeholders, selectors and demo behavior; no images or third-party assets.

## Sample themes — 2026-12-17

The single sample is replaced by three themes, each rebuilt from one of the owner's real business sites and de-identified: `haul` (dumpster rental style, default), `estate` (landscape design style) and `capital` (investment firm style). New fictional names, copy and marks; no real phone numbers, emails, addresses, domains, reviews, people, city references or property photos. The few photos kept are generic images from the owner's own sites that show no real property or brand. Fonts (Inter, Playfair Display, DM Sans) are bundled from Fontsource with their OFL licenses. `npm run theme` switches themes with backups; `tests/themes.test.mjs` checks each theme renders, keeps the test hooks, bundles every referenced asset and loads nothing remote. CI runs the browser suite against all three themes.

## Windows and Safari-engine fixes — 2026-12-17

Found in a recorded Windows run of a copy of this template:
- `tests/themes.test.mjs` built its root from `URL.pathname`, which gives `/C:/...` on Windows and became `C:\C:\...`. It now uses `fileURLToPath`, so `npm run verify` no longer fails there.
- `npm run build` emptied `dist/` by deleting the folder, which fails with EBUSY on Windows while `npm run dev` holds it open. It now empties the folder's contents and retries briefly locked files.
- WebKit on macOS and Windows leaves links out of Tab order by default (Linux WebKit does not). There the skip-link check confirms the skip link is the first focusable element and focuses it directly. The FAQ check taps on touch devices and reads the `open` property, and the FAQ and dialog checks wait for smooth scrolling to stop before clicking.
- The preview Worker name is now `my-business-website-preview`.
Checked here on Linux (unit tests, Chromium browser checks). Austin's Windows run then confirmed the path and FAQ fixes; the skip-link and dialog-reopen changes followed from that run. Rerun `npm run verify` and `npm run test:browser` on Windows to confirm.
