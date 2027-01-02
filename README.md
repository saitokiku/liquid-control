# Open Controller

The website of Open Controller, at https://opencontroller.app/ (served by Vercel; handspan.io, its earlier address, forwards to it page by page). Its first
address, https://saitokiku.github.io/liquid-control/, forwards there too: apps already installed open it.

Open Controller turns your iPhone and Apple Watch, or your Android phone, into the trackpad, keyboard and voice typing for
the screens around you: free, with no ads and no account. This repository holds the site and, in its Releases, the
downloads. The apps' source code is private. The site names the devices Open Controller
supports, plainly, and never says tested, certified, official or endorsed (the owner's decision 20).

- Get it: https://opencontroller.app/get/
- Hardware: https://opencontroller.app/relay/
- Support and questions: https://github.com/saitokiku/liquid-control/issues/new/choose (issues are public)
- Security problems: report them privately, as https://github.com/saitokiku/liquid-control/security/policy says
- Privacy policy: https://opencontroller.app/privacy/

The site is plain HTML and CSS with a few lines of JavaScript, served with no build step by Vercel at the root of
opencontroller.app. It has no cookies and loads nothing from anywhere else. `assets/site.js` loads Vercel Web
Analytics from the site's own address (`/_vercel/insights/`, there once it's on in the Vercel project) to count visits. The `CNAME` file names the
domain to GitHub Pages, which then forwards every `saitokiku.github.io/liquid-control/…` address to it: **don't
delete that file, or rename this repository or its account**, because installed apps open those addresses for the
privacy policy and support. `vercel.json` sends a `/liquid-control/…` link on to the root as well, adds the trailing
slash, and sets the security headers (a Content-Security-Policy that allows only the site's own files, plus inline
`style=` for the TV tiles and the Stick's LED). Only a path of lowercase letters,
digits and `._/-` is sent on, so a made-up address such as `/liquid-control//example.com` can't send a visitor to
another site; name every file within those characters. Vercel matches `/stick/` and `/stick` as different paths, so
each redirect is written for the path with its trailing slash. The old Compare pages (`/compare/`, `/alternatives/…/`)
lead to the home page and the Trackpad page. `.vercelignore` keeps this README, `.github`,
Pages' `.nojekyll` and `CNAME` out of Vercel's copy.

Browsers can keep a file for a while, so the pages load `assets/site.css`, `site.js`, `demo.js` and `flash.js` with
`?v=` set to the first 8 hex digits of the file's SHA-256 (`sha256sum assets/site.css | cut -c1-8`).
When you change one of them, change its `?v=` on every page that loads it, so a changed page doesn't arrive with the
old file.

Nothing checks a push here: Vercel publishes its project's production branch as it is (Settings, Environments,
Production; keep it `main`), with every other branch a preview behind a Vercel login, and GitHub Pages rebuilds from
`main` too, which keeps its forwarding in place. The site's checks are in the apps' repository, so
before you commit, run them from its folder with this repository cloned beside it:

- `node tools/site-check.mjs ../liquid-control`: links and their anchors, alt text, what loads from where, no email
  address, the issue forms, and the FCC notice before the Stick's pre-order. `node tools/site-check.mjs --online
  ../liquid-control` also asks GitHub whether each release a page links to exists.
- `node --test Tests/site_tokens.test.mjs`: text stays readable on every background, in light and dark.
- `node --test Tests/site_marks.test.mjs`: every page's footer has the App Store text's trademark and "not affiliated"
  line word for word (the last paragraph of docs/APP-STORE.md's Description), so the two change together.
- `node --test Tests/site_claims.test.mjs`: words the site never says (tested, certified, official, endorsed, IP68,
  another maker's button glyphs, a game's name), and every maker's mark a page names credited in its footer.
- `node --test Tests/site_final.test.mjs`: an untried claim is hidden, groups and until-tried text follow their
  claims, nothing unfinished is in sight, no untried device in a title or a meta tag, the emulator beta on Support (and
  Privacy) only, and the flash page's files agree with its manifest.
- `node --test Tests/site_flash.test.mjs`: the flasher's pure part, `assets/flash-core.mjs`: what it writes, where, in
  what words.
- `node tools/site-render.mjs ../liquid-control`: every page fits a 360 px wide screen. It needs Microsoft Edge or
  Google Chrome, where the system keeps them or at `EDGE_PATH`.

The flash page's pieces are still claims (`data-claim`, with their rows in `data-rows`), `hidden` until the firmware is
published; the text after one in `class="until-tried"` says what's true until then, and goes when the claim shows.

`flash/` puts the Stick's firmware on a board from Chrome or Edge. Its flasher and every link to it are claims, hidden
until their rows have passed. `assets/vendor/esptool-js-0.7.1.mjs` is Espressif's esptool-js 0.7.1 as published
(Apache-2.0, its licence beside it, with those of pako and atob-lite, which it bundles): never edit it. The firmware is
published by hand: the files from a tagged run of the Stick firmware workflow go in `flash/firmware/<version>/`, and
`flash/firmware/manifest.json` names each one's file, size and SHA-256.

© 2026 Open Controller
