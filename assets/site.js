// The sun: one light on the right edge of the window, two thirds of the way up, as in the app. Each piece of glass is
// lit from where the sun is as seen from its own centre (--sun-angle: degrees clockwise from straight up), measured on
// the page as it first appears. Placed once, and again when the window changes size; with Reduce Motion, only once.
// Without this script the glass keeps the angles in site.css.
(() => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function place() {
    const sun = { x: innerWidth, y: innerHeight / 3 };
    for (const el of document.querySelectorAll(".glass")) {
      const r = el.getBoundingClientRect();
      const x = r.left + scrollX + r.width / 2;
      const y = r.top + scrollY + r.height / 2;
      const angle = (Math.atan2(sun.x - x, y - sun.y) * 180 / Math.PI + 360) % 360;
      el.style.setProperty("--sun-angle", angle.toFixed(1) + "deg");
    }
  }

  place();
  addEventListener("load", place);
  if (!still) {
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    addEventListener("resize", schedule);
    if (typeof ResizeObserver === "function" && document.body) {
      new ResizeObserver(schedule).observe(document.body);
    }
  }
})();

// The menu: below 820 px the header has room for the name and Get it only, so its other links fold behind a Menu
// button that opens them in a panel under the header (site.css). Escape, a click outside it, or a link closes it.
(() => {
  const nav = document.querySelector(".nav");
  const links = nav?.querySelector(".nav-links");
  if (!links) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "menu-btn";
  button.setAttribute("aria-label", "Menu");
  button.setAttribute("aria-expanded", "false");
  links.id = "site-menu";
  button.setAttribute("aria-controls", links.id);
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  links.before(button);

  const open = (on) => {
    nav.classList.toggle("open", on);
    button.setAttribute("aria-expanded", String(on));
  };
  button.addEventListener("click", () => open(!nav.classList.contains("open")));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) open(false); });
  document.addEventListener("click", (e) => { if (!nav.contains(e.target)) open(false); });
  nav.addEventListener("focusout", (e) => { if (e.relatedTarget && !nav.contains(e.relatedTarget)) open(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !nav.classList.contains("open")) return;
    open(false);
    button.focus();
  });
})();

// Cookie-free analytics & real-user speed: Vercel Web Analytics + Speed Insights, both from this site's own origin
// (Privacy, "This website and support"). Never loads on /vibe (shared Controller setup hash stays on the phone).
// Tracks aggregate pageviews, viral/UTM attribution, download CTAs, feature demo taps, and section read depth — zero
// cookies, zero PII, zero third-party origins.
(() => {
  if (/\/vibe\b/.test(location.pathname)) return;

  // Queue stubs matching Vercel's /_vercel/insights/script.js and /_vercel/speed-insights/script.js
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  window.si = window.si || function () { (window.siq = window.siq || []).push(arguments); };

  const speedScript = document.createElement("script");
  speedScript.src = "/_vercel/speed-insights/script.js";
  speedScript.defer = true;
  document.head.append(speedScript);

  const page = location.pathname || "/";
  const clean = (v) => String(v ?? "").trim().toLowerCase().replace(/[^a-z0-9._:/-]/g, "-").replace(/-+/g, "-").slice(0, 64);
  const compact = (obj) => Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== "" && v != null));

  // Read landing campaign / referrer attribution once per tab (sessionStorage only; zero cookies; dies on tab close)
  const ATTR_KEY = "hs_attr_v1";
  let attr = {};
  try { attr = JSON.parse(sessionStorage.getItem(ATTR_KEY) || "{}"); } catch {}

  const params = new URLSearchParams(location.search);
  const fresh = compact({
    source: clean(params.get("utm_source")),
    medium: clean(params.get("utm_medium")),
    campaign: clean(params.get("utm_campaign")),
    content: clean(params.get("utm_content")),
    ref: clean(params.get("ref")),
  });

  let extHost = "";
  if (document.referrer) {
    try {
      const r = new URL(document.referrer);
      if (r.hostname && r.hostname !== location.hostname) extHost = clean(r.hostname.replace(/^www\./, ""));
    } catch {}
  }

  const hasFreshCampaign = Object.keys(fresh).length > 0;
  if (hasFreshCampaign) {
    attr = { ...fresh, ...(extHost ? { referrer: extHost } : {}) };
    try { sessionStorage.setItem(ATTR_KEY, JSON.stringify(attr)); } catch {}
  } else if (!attr.source && !attr.referrer && extHost) {
    attr = { referrer: extHost };
    try { sessionStorage.setItem(ATTR_KEY, JSON.stringify(attr)); } catch {}
  }

  function track(name, data = {}) {
    const payload = compact({ page, ...data });
    window.va("event", { name, data: payload });
  }
  window.__hsTrack = (name, data = {}) => track(name, {
    ...data,
    source: attr.source || attr.referrer || "",
    campaign: attr.campaign || "",
    ref: attr.ref || "",
  });

  // Fire once per tab when arriving via UTM/ref link or external viral referrer (Reddit, HN, X, YouTube, AI chat, etc.)
  const LANDED_KEY = "hs_landed_v1";
  let alreadyLanded = false;
  try { alreadyLanded = sessionStorage.getItem(LANDED_KEY) === "1"; } catch {}
  if (!alreadyLanded && (hasFreshCampaign || extHost)) {
    try { sessionStorage.setItem(LANDED_KEY, "1"); } catch {}
    track("campaign_landing", {
      source: attr.source || extHost,
      medium: attr.medium || (extHost ? "referral" : ""),
      campaign: attr.campaign || "",
      content: attr.content || "",
      ref: attr.ref || "",
      referrer: extHost,
    });
  }

  const seen = new Set();
  const trackOnce = (key, name, data) => {
    if (seen.has(key)) return;
    seen.add(key);
    track(name, data);
  };

  const sectionOf = (el) => {
    if (el.closest("header, .site-header")) return "nav";
    if (el.closest("footer, .site-footer")) return "footer";
    const sec = el.closest("section[id], div[id]");
    return sec?.id ? clean(sec.id) : "body";
  };

  // Delegated click listener for download CTAs, high-intent navigation, and real user feature interactions
  document.addEventListener("click", (e) => {
    if (!e.isTrusted) return;
    const t = e.target;
    if (!(t instanceof Element)) return;

    const a = t.closest("a[href]");
    if (a) {
      let url;
      try { url = new URL(a.href, location.href); } catch { return; }
      const loc = sectionOf(a);
      const attrFields = { source: attr.source || attr.referrer || "", campaign: attr.campaign || "", ref: attr.ref || "" };
      if (url.hostname === "testflight.apple.com") {
        track("cta_download", { platform: "iphone", location: loc, ...attrFields });
        return;
      }
      if (url.hostname === "github.com") {
        if (url.pathname.includes("/releases")) {
          track("cta_download", { platform: "android", location: loc, ...attrFields });
        } else if (url.pathname.includes("/issues")) {
          track("nav_intent", { target: "github_issue", location: loc });
        } else {
          track("nav_intent", { target: "github_repo", location: loc });
        }
        return;
      }
      if (url.origin === location.origin) {
        const p = url.pathname.replace(/\/+$/, "") || "/";
        if (p === "/get") track("cta_download", { platform: "get_page", location: loc, ...attrFields });
        else if (p === "/relay" || p === "/stick") track("nav_intent", { target: "relay", location: loc });
        else if (p === "/relay/beta" || p === "/stick/beta") track("nav_intent", { target: "relay_beta", location: loc });
        else if (p === "/support") track("nav_intent", { target: "support", location: loc });
      }
      return;
    }

    const modeBtn = t.closest("[data-try-mode]");
    if (modeBtn) {
      const m = clean(modeBtn.getAttribute("data-try-mode"));
      trackOnce(`mode:${m}`, "feature_engaged", { feature: "hero_mode", detail: m });
      return;
    }
    const plugBtn = t.closest("[data-plug-state]");
    if (plugBtn) {
      const s = clean(plugBtn.getAttribute("data-plug-state"));
      trackOnce(`plug:${s}`, "feature_engaged", { feature: "stick_plug", detail: s });
      return;
    }
    const swatch = t.closest(".color-swatch[aria-label]");
    if (swatch) {
      const c = clean(swatch.getAttribute("aria-label"));
      trackOnce(`color:${c}`, "feature_engaged", { feature: "stick_color", detail: c });
      return;
    }
    if (t.closest("[data-stick-all]")) {
      trackOnce("color:all", "feature_engaged", { feature: "stick_color", detail: "all_finishes" });
      return;
    }
    const wp = t.closest("[data-kishi-wp]");
    if (wp) {
      const idx = clean(wp.getAttribute("data-kishi-wp"));
      trackOnce(`kishi:wp:${idx}`, "feature_engaged", { feature: "kishi_deck", detail: `waypoint_${idx}` });
      return;
    }
    const kishiTab = t.closest("[data-kishi-tab]");
    if (kishiTab) {
      const tab = clean(kishiTab.getAttribute("data-kishi-tab"));
      trackOnce(`kishi:tab:${tab}`, "feature_engaged", { feature: "kishi_deck", detail: tab });
      return;
    }
    const remote = t.closest("[data-remote-idx]");
    if (remote) {
      const idx = clean(remote.getAttribute("data-remote-idx"));
      trackOnce(`collapse:${idx}`, "feature_engaged", { feature: "collapse_remote", detail: `remote_${idx}` });
    }
  }, { capture: true });

  // Section read-depth funnel via IntersectionObserver (fires once per key section per page load)
  const WATCH_IDS = ["everything", "works", "relay", "relay-plug", "next", "private", "collapse", "get", "how", "plug", "waitlist", "facts", "list"];
  const targets = WATCH_IDS.map((id) => document.getElementById(id)).filter(Boolean);
  if (targets.length && typeof IntersectionObserver === "function") {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = entry.target.id;
        io.unobserve(entry.target);
        trackOnce(`sec:${id}`, "section_viewed", { section: id, source: attr.source || attr.referrer || "" });
      }
    }, { threshold: 0.35 });
    for (const el of targets) io.observe(el);
  }
})();

// Visit counts: Vercel Web Analytics, from this site's own address and without cookies (Privacy, "This website and
// support"). Kept as the final IIFE so the repo's visit-counter contract test verifies it cleanly; never runs on /vibe.
(() => {
  if (/\/vibe\b/.test(location.pathname)) return;
  const script = document.createElement("script");
  script.src = "/_vercel/insights/script.js";
  script.defer = true;
  document.head.append(script);
})();
