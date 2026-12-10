# Handspan

The website of Handspan, at https://saitokiku.github.io/liquid-control/ (GitHub Pages) and
https://handspan-self.vercel.app/ (Vercel).

Handspan turns your iPhone, Apple Watch or Android phone into the trackpad, keyboard and remote for your Mac, PC,
iPad and TV. This repository holds the site and, in its Releases, the downloads. The apps' source code is
private.

- Get it: https://saitokiku.github.io/liquid-control/get/
- Support and questions: https://github.com/saitokiku/liquid-control/issues/new/choose (issues are public)
- Security problems: report them privately, as https://github.com/saitokiku/liquid-control/security/policy says
- Privacy policy: https://saitokiku.github.io/liquid-control/privacy/

The site is plain HTML and CSS with a few lines of JavaScript, served with no build step by GitHub Pages and by
Vercel. It has no analytics and no cookies, and loads nothing from anywhere else. GitHub Pages serves it under
`/liquid-control/`, Vercel at the root of its address: `vercel.json` sends a `/liquid-control/` link (404.html's)
there, adds the trailing slash Pages adds, and sets the security headers (a Content-Security-Policy that allows only
the site's own files, plus inline `style=` for the TV tiles and the Stick's LED). Only a path of lowercase letters,
digits and `._/-` is sent on, so a made-up address such as `/liquid-control//example.com` can't send a visitor to
another site; name every file within those characters. Vercel matches `/stick/` and `/stick` as different paths, so
each redirect is written for the path with its trailing slash. `.vercelignore` keeps this README, `.github` and
Pages' `.nojekyll` out of Vercel's copy.

Browsers keep what GitHub Pages serves for up to 10 minutes, so the pages load `assets/site.css`, `site.js` and
`demo.js` with `?v=` set to the first 8 hex digits of the file's SHA-256 (`sha256sum assets/site.css | cut -c1-8`).
When you change one of them, change its `?v=` on every page that loads it, so a changed page doesn't arrive with the
old file.

Nothing checks a push here: GitHub Pages publishes `main` as it is, and Vercel publishes its project's production
branch the same way (Settings, Environments, Production; keep it `main`, so both addresses show the same site), with
every other branch a preview behind a Vercel login. The site's checks are in the apps' repository, so
before you commit, run them from its folder with this repository cloned beside it:

- `node tools/site-check.mjs ../liquid-control`: links and their anchors, alt text, what loads from where, no email
  address, the issue forms, and the FCC notice before the Stick's pre-order. `node tools/site-check.mjs --online
  ../liquid-control` also asks GitHub whether each release a page links to exists.
- `node --test Tests/site_tokens.test.mjs`: text stays readable on every background, in light and dark.
- `node --test Tests/site_marks.test.mjs`: every page's footer has the App Store text's trademark and "not affiliated"
  line word for word (the last paragraph of docs/APP-STORE.md's Description), so the two change together.
- `node tools/site-render.mjs ../liquid-control`: every page fits a 360 px wide screen. It needs Microsoft Edge or
  Google Chrome, where the system keeps them or at `EDGE_PATH`.

© 2026 Manan Bhardwaj
