// Open Controller's own small timeline engine (createTimeline, stagger, spring).
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const NUM_RE = /-?\d*\.?\d+(?:e[-+]?\d+)?/gi;
const UNIT_RE = /^(-?\d*\.?\d+(?:e[-+]?\d+)?)([a-z%]*)$/i;
const TRANSFORMS = ['x', 'y', 'rotate', 'scale', 'scaleX', 'scaleY'];
const DEF_UNIT = { x: 'px', y: 'px', rotate: 'deg', scale: '', scaleX: '', scaleY: '' };
const DEF_VAL = { x: 0, y: 0, rotate: 0, scale: 1, scaleX: 1, scaleY: 1, opacity: 1 };

export function spring({ bounce = 0.5, duration = 628 } = {}) {
  const bn = clamp(bounce, -1, 1);
  const pd = clamp(duration, 10, 10000) / 1000;
  const s = clamp((2 * Math.PI / pd) ** 2, 1e-6, 10000);
  const d = clamp(bn >= 0 ? 4 * (1 - bn) * Math.PI / pd : 4 * Math.PI / (pd * (1 + bn)), 1e-6, 300);
  const w0 = Math.sqrt(s);
  const zeta = d / (2 * w0);
  const wd = zeta < 1 ? w0 * Math.sqrt(1 - zeta * zeta) : zeta > 1 ? w0 * Math.sqrt(zeta * zeta - 1) : 0;
  const b = zeta < 1 ? (zeta * w0) / wd : zeta === 1 ? w0 : (zeta * w0) / wd;
  const solve = (t) => {
    if (zeta < 1) return 1 - Math.exp(-t * zeta * w0) * (Math.cos(wd * t) + b * Math.sin(wd * t));
    if (zeta === 1) return 1 - (1 + b * t) * Math.exp(-t * w0);
    return 1 - ((1 + b) * Math.exp((-zeta * w0 + wd) * t) + (1 - b) * Math.exp((-zeta * w0 - wd) * t)) / 2;
  };
  let t = 0, rest = 0, settled = 0;
  for (let i = 0; i < 3000 && rest <= 10; i++) {
    if (Math.abs(1 - solve(t)) < 5e-4) rest++; else rest = 0;
    settled = t;
    t += 0.02;
  }
  const settlingDuration = Math.max(10, Math.round(settled * 1000));
  return {
    settlingDuration,
    ease: (u) => (u <= 0 ? 0 : u >= 1 ? 1 : solve(u * settled))
  };
}

export function stagger(step, { start = 0 } = {}) {
  return (_el, i) => start + i * step;
}

function parseEase(e) {
  if (!e || e === 'linear' || e === 'none') return (u) => u;
  if (typeof e === 'function') return e;
  if (typeof e === 'object' && typeof e.ease === 'function') return e.ease;
  const m = String(e).match(/^(inOut|out|in)\(([\d.]+)\)$/);
  if (m) {
    const p = +m[2] || 2;
    if (m[1] === 'in') return (u) => u ** p;
    if (m[1] === 'out') return (u) => 1 - (1 - u) ** p;
    return (u) => (u < 0.5 ? (2 * u) ** p / 2 : 1 - (-2 * u + 2) ** p / 2);
  }
  return (u) => 1 - (1 - u) ** 3;
}

function parseVal(v, prop) {
  if (typeof v === 'number') return { kind: 'num', n: v, unit: DEF_UNIT[prop] ?? '' };
  const s = String(v).trim();
  const um = UNIT_RE.exec(s);
  if (um) return { kind: 'num', n: +um[1], unit: um[2] || (DEF_UNIT[prop] ?? '') };
  const nums = [];
  const parts = s.split(NUM_RE);
  let m;
  NUM_RE.lastIndex = 0;
  while ((m = NUM_RE.exec(s))) nums.push(+m[0]);
  return { kind: 'complex', nums, parts };
}

function lerpVal(a, b, u) {
  if (a.kind === 'num' && b.kind === 'num') {
    const n = a.n + (b.n - a.n) * u;
    return { kind: 'num', n, unit: b.unit || a.unit };
  }
  if (a.kind === 'complex' && b.kind === 'complex' && a.nums.length === b.nums.length) {
    const nums = a.nums.map((v, i) => v + (b.nums[i] - v) * u);
    return { kind: 'complex', nums, parts: b.parts };
  }
  return u < 0.5 ? a : b;
}

function formatVal(v) {
  if (v.kind === 'num') {
    const n = Math.abs(v.n) < 1e-4 ? 0 : Math.round(v.n * 1000) / 1000;
    return v.unit ? `${n}${v.unit}` : String(n);
  }
  let out = v.parts[0] || '';
  for (let i = 0; i < v.nums.length; i++) {
    const n = Math.round(v.nums[i] * 1000) / 1000;
    out += n + (v.parts[i + 1] || '');
  }
  return out;
}

function resolveTargets(target, root) {
  if (!target) return [];
  if (typeof target === 'string') return [...(root || document).querySelectorAll(target)];
  if (Array.isArray(target) || target instanceof NodeList) return [...target].filter(Boolean);
  if (target.nodeType) return [target];
  return [];
}

export function createTimeline(opts = {}) {
  const loop = !!opts.loop;
  const defs = { ease: 'out(4)', duration: 700, ...(opts.defaults || {}) };
  const onUpdate = opts.onUpdate || (() => {});
  const onComplete = opts.onComplete || (() => {});
  const root = opts.root || null;
  const tracks = new Map();
  const calls = [];
  let duration = 0;
  let currentTime = 0;
  let paused = true;
  let completed = false;
  let rafId = 0;
  let lastTs = 0;
  let prevEval = -1;

  function ensureTrack(el, prop) {
    let m = tracks.get(el);
    if (!m) { m = new Map(); tracks.set(el, m); }
    let list = m.get(prop);
    if (!list) { list = []; m.set(prop, list); }
    return list;
  }

  function addRaw(target, props, at, isSet) {
    const startBase = at == null ? duration : +at;
    const els = resolveTargets(target, root);
    const rawEase = props.ease ?? defs.ease;
    const easeFn = parseEase(rawEase);
    const baseDur = isSet ? 0 : (typeof rawEase === 'object' && rawEase.settlingDuration ? rawEase.settlingDuration : (props.duration ?? defs.duration));
    if (!els.length) {
      duration = Math.max(duration, startBase + baseDur);
      return tl;
    }
    const propKeys = Object.keys(props).filter(k => !['duration', 'delay', 'ease', 'composition'].includes(k));
    els.forEach((el, idx) => {
      const del = typeof props.delay === 'function' ? props.delay(el, idx, els.length) : (props.delay || 0);
      const start = startBase + del;
      const end = start + baseDur;
      duration = Math.max(duration, end);
      for (const prop of propKeys) {
        const list = ensureTrack(el, prop);
        const spec = props[prop];
        let from, to;
        if (Array.isArray(spec) && spec.length >= 2) {
          from = parseVal(spec[0], prop);
          to = parseVal(spec[1], prop);
        } else {
          to = parseVal(spec, prop);
          let prev = null;
          for (const tw of list) {
            if (tw.start <= start && (!prev || tw.start >= prev.start)) prev = tw;
          }
          from = isSet ? to : (prev ? prev.to : parseVal(DEF_VAL[prop] ?? 0, prop));
        }
        list.push({ start, end, dur: baseDur, from, to, ease: easeFn, isSet });
      }
    });
    return tl;
  }

  function applyAt(t) {
    for (const [el, propMap] of tracks) {
      let hasTransform = false;
      const tf = {};
      for (const [prop, list] of propMap) {
        let chosen = null;
        let first = null;
        for (const tw of list) {
          if (!first || tw.start < first.start) first = tw;
          if (tw.start <= t) {
            if (!chosen || tw.start >= chosen.start) chosen = tw;
          }
        }
        let val;
        if (!chosen) {
          val = first.from;
        } else if (chosen.dur <= 0 || t >= chosen.end) {
          val = chosen.to;
        } else {
          const u = chosen.ease(clamp((t - chosen.start) / chosen.dur, 0, 1));
          val = lerpVal(chosen.from, chosen.to, u);
        }
        if (TRANSFORMS.includes(prop)) {
          hasTransform = true;
          tf[prop] = val;
        } else if (prop === 'opacity') {
          el.style.opacity = formatVal(val);
        } else {
          el.style[prop] = formatVal(val);
        }
      }
      if (hasTransform) {
        let s = '';
        if (tf.x !== undefined) s += `translateX(${formatVal(tf.x)}) `;
        if (tf.y !== undefined) s += `translateY(${formatVal(tf.y)}) `;
        if (tf.rotate !== undefined) s += `rotate(${formatVal(tf.rotate)}) `;
        if (tf.scale !== undefined) s += `scale(${formatVal(tf.scale)}) `;
        if (tf.scaleX !== undefined) s += `scaleX(${formatVal(tf.scaleX)}) `;
        if (tf.scaleY !== undefined) s += `scaleY(${formatVal(tf.scaleY)}) `;
        el.style.transform = s.trim();
      }
    }
    for (const c of calls) {
      if (prevEval < c.at && t >= c.at) c.fn(tl);
    }
    prevEval = t;
    onUpdate(tl);
  }

  function step(ts) {
    if (paused) return;
    if (!lastTs) lastTs = ts;
    const dt = Math.min(80, Math.max(0, ts - lastTs));
    lastTs = ts;
    currentTime += dt;
    if (duration > 0 && currentTime >= duration) {
      if (loop) {
        currentTime = currentTime % duration;
        prevEval = -1;
      } else {
        currentTime = duration;
        applyAt(currentTime);
        paused = true;
        completed = true;
        rafId = 0;
        onComplete(tl);
        return;
      }
    }
    applyAt(currentTime);
    rafId = requestAnimationFrame(step);
  }

  const tl = {
    get currentTime() { return currentTime; },
    get duration() { return duration; },
    get paused() { return paused; },
    get completed() { return completed; },
    add(target, props, at) { return addRaw(target, props, at, false); },
    set(target, props, at) { return addRaw(target, props, at, true); },
    call(fn, at) { calls.push({ fn, at: at == null ? duration : +at }); return tl; },
    seek(ms) {
      const targetT = duration > 0 ? clamp(+ms, 0, duration) : Math.max(0, +ms);
      if (targetT < prevEval) prevEval = -1;
      currentTime = targetT;
      completed = !loop && duration > 0 && currentTime >= duration;
      applyAt(currentTime);
      return tl;
    },
    play() {
      if (!paused) return tl;
      if (completed && !loop) { currentTime = 0; prevEval = -1; completed = false; }
      paused = false;
      lastTs = 0;
      rafId = requestAnimationFrame(step);
      return tl;
    },
    pause() {
      paused = true;
      if (rafId) { cancelAnimationFrame(rafId); rafId = 0; }
      return tl;
    },
    restart() {
      this.pause();
      currentTime = 0;
      prevEval = -1;
      completed = false;
      applyAt(0);
      return this.play();
    }
  };

  if (opts.autoplay) tl.play();
  return tl;
}
