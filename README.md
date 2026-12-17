# Handspan

The website of Handspan, at https://www.handspan.io/ (served by Vercel; handspan.io forwards to it). Its first
address, https://saitokiku.github.io/liquid-control/, forwards there too: apps already installed open it.

Handspan turns your iPhone and Apple Watch, or your Android phone, into the trackpad, keyboard and voice typing for
the screens around you: free, with no ads and no account. This repository holds the site and, in its Releases, the
downloads. The apps' source code is private. The site names a device, a console or a game only once Handspan's bench
rows for it have passed (the apps' repository, `docs/TEST-PASS-*.md`).

- Get it: https://www.handspan.io/get/
- Compare: https://www.handspan.io/compare/
- Hardware: https://www.handspan.io/stick/
- Support and questions: https://github.com/saitokiku/liquid-control/issues/new/choose (issues are public)
- Security problems: report them privately, as https://github.com/saitokiku/liquid-control/security/policy says
- Privacy policy: https://www.handspan.io/privacy/

The site is plain HTML and CSS with a few lines of JavaScript, served with no build step by Vercel at the root of
handspan.io. It has no analytics and no cookies, and loads nothing from anywhere else. The `CNAME` file names the
domain to GitHub Pages, which then forwards every `saitokiku.github.io/liquid-control/…` address to it: **don't
delete that file, or rename this repository or its account**, because installed apps open those addresses for the
privacy policy and support. `vercel.json` sends a `/liquid-control/…` link on to the root as well, adds the trailing
slash, and sets the security headers (a Content-Security-Policy that allows only the site's own files, plus inline
`style=` for the TV tiles and the Stick's LED). Only a path of lowercase letters,
digits and `._/-` is sent on, so a made-up address such as `/liquid-control//example.com` can't send a visitor to
another site; name every file within those characters. Vercel matches `/stick/` and `/stick` as different paths, so
each redirect is written for the path with its trailing slash. `.vercelignore` keeps this README, `.github`,
Pages' `.nojekyll` and `CNAME` out of Vercel's copy.

Browsers can keep a file for a while, so the pages load `assets/site.css`, `site.js` and
`demo.js` with `?v=` set to the first 8 hex digits of the file's SHA-256 (`sha256sum assets/site.css | cut -c1-8`).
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
- `node --test Tests/site_claims.test.mjs Tests/site_final.test.mjs`: words the site never says, every maker's mark a
  page names credited in its footer, claims held to passed bench rows, nothing that reads unfinished, no untried device
  in a title or a meta tag, and the emulator beta on Support (and Privacy) only. `Tests/site_flash.test.mjs` tests the
  flasher's `assets/flash-core.mjs`, which arrives with the flash page.
- `node tools/site-render.mjs ../liquid-control`: every page fits a 360 px wide screen. It needs Microsoft Edge or
  Google Chrome, where the system keeps them or at `EDGE_PATH`.

© 2026 Handspan
