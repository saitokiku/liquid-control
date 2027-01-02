// The flash page's pure part (no DOM, no esptool-js): which file it writes, where, after which checks, and every word
// it shows. The apps' repository holds it to Tests/site_flash.test.mjs. Stick/partitions.csv puts NVS, where a Stick
// keeps its pairings, at 0x9000..0xF000, so an update writes the image around it and the pairings stay.

/** The boards the firmware is built for, as the manifest names them. */
export const BOARDS = ["geek", "tdongle", "xiao"];

/** NVS's first byte and the first byte after it (Stick/partitions.csv): 0x9000 and 0xF000. */
export const NVS = [36864, 61440];

/** What the page says at each step (the copy deck's words). */
export const STATUS = {
  ready: "Ready when you are.",
  picking: "Choose your board in the list.",
  downloading: "Getting the firmware…",
  checking: "Checking the file…",
  connecting: "Connecting to the board…",
  erasing: "Erasing the board. This takes about half a minute.",
  installing: (n) => `Installing… ${n}%`,
  doneFresh: "Done. Unplug the board and plug it back in: it starts as a Handspan Stick. Then in Open Controller, tap + and " +
    "add an Open Controller Relay.",
  doneUpdate: "Done. Unplug the Stick and plug it back in. Its pairings are still there.",
};

/** What went wrong, and what to do (the copy deck's words). */
export const ERRORS = {
  noSerial: "This browser can’t reach a USB board. Open this page in Chrome or Edge on a computer.",
  noBoard: "No board was chosen. Hold BOOT, plug the board in again, and choose Connect and install.",
  inUse: "Another tab or app is using the board. Close it, then try again.",
  noAnswer: "The board didn’t answer. Unplug it, hold BOOT while you plug it back in, and try again. Another USB port " +
    "or cable can help.",
  wrongChip: "This board isn’t an ESP32-S3, so Open Controller can’t run on it. Nothing was written.",
  badDownload: "The firmware didn’t arrive whole, so nothing was written. Reload the page and try again.",
  stopped: "Installing stopped part way. The board isn’t harmed: unplug it, hold BOOT while you plug it back in, and " +
    "start again.",
  ended: "Beta Stick firmware downloads have ended.",
};

const sameNvs = (nvs) => Array.isArray(nvs) && nvs.length === 2 && nvs[0] === NVS[0] && nvs[1] === NVS[1];
const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

function validDay(raw) {
  if (typeof raw !== "string") return false;
  const m = ISO_DAY.exec(raw);
  if (!m) return false;
  const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

/** Whether the beta firmware's end-of-support day has arrived (true on or after `until`). */
export function ended(until, today = new Date().toISOString().slice(0, 10)) {
  if (until === null || until === undefined) return false;
  if (!validDay(until) || !validDay(today)) return false;
  return today >= until;
}

/**
 * The manifest (stick/beta/firmware/manifest.json), checked: NVS where Stick/partitions.csv puts it, optional `until`
 * day (`null` or `YYYY-MM-DD`), and for each board the file (a path under firmware/), its size and its SHA-256 in
 * lowercase hex. Anything else throws.
 */
export function parseManifest(json) {
  if (!json || typeof json !== "object" || Array.isArray(json)) throw new Error("The manifest isn't an object.");
  if (!sameNvs(json.nvs)) throw new Error("The manifest's nvs isn't [36864, 61440].");
  const until = json.until ?? null;
  if (until !== null && !validDay(until)) throw new Error("The manifest's until isn't null or YYYY-MM-DD.");
  const boards = json.boards;
  if (!boards || typeof boards !== "object" || Array.isArray(boards)) throw new Error("The manifest has no boards.");
  const out = {};
  for (const [board, entry] of Object.entries(boards)) {
    if (!BOARDS.includes(board)) throw new Error(`The manifest names an unknown board: ${board}.`);
    const { file, size, sha256 } = entry ?? {};
    if (typeof file !== "string" || !file || file.startsWith("/") || file.includes("..") || /[\\:]/.test(file)) {
      throw new Error(`${board}: the file isn't a path under firmware/.`);
    }
    if (!Number.isInteger(size) || size <= 0) throw new Error(`${board}: the size isn't a whole number of bytes.`);
    if (typeof sha256 !== "string" || !/^[0-9a-f]{64}$/.test(sha256)) {
      throw new Error(`${board}: the SHA-256 isn't 64 lowercase hex digits.`);
    }
    out[board] = { file, size, sha256 };
  }
  return { version: json.version ?? null, tag: json.tag ?? null, built: json.built ?? null, until, nvs: [...NVS], boards: out };
}

/**
 * What to write, and where: a fresh install writes the whole image at 0; an update writes it around NVS (the bytes
 * before 0x9000 at 0, and from 0xF000 to the end at 0xF000), so the Stick's pairings stay.
 */
export function imageFor(bytes, mode, nvs) {
  if (!sameNvs(nvs)) throw new Error("NVS isn't where Stick/partitions.csv puts it.");
  if (mode === "fresh") return [{ address: 0, data: bytes }];
  if (mode === "update") {
    const [start, end] = nvs;
    if (bytes.length <= end) throw new Error("The image ends before the firmware after NVS.");
    return [{ address: 0, data: bytes.subarray(0, start) }, { address: end, data: bytes.subarray(end) }];
  }
  throw new Error(`Unknown mode: ${mode}.`);
}

/** Lowercase hex of the bytes of an ArrayBuffer or a typed array. */
export function hex(buffer) {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}

/** Whether the bytes are the file the manifest names: its size, and its SHA-256. */
export async function checkFile(bytes, entry) {
  if (!(bytes instanceof Uint8Array) || !entry || bytes.length !== entry.size) return false;
  return hex(await crypto.subtle.digest("SHA-256", bytes)) === entry.sha256;
}

// MD5 (RFC 1321), only so esptool-js can read back what it wrote and compare (its calculateMD5Hash). Not a security
// check: the SHA-256 above is that.
const SHIFT = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
const SINE = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0);

/** The MD5 of the bytes, in lowercase hex. */
export function md5(bytes) {
  const n = bytes.length;
  const size = Math.ceil((n + 9) / 64) * 64;
  const block = new Uint8Array(size);
  block.set(bytes);
  block[n] = 0x80;
  const view = new DataView(block.buffer);
  view.setUint32(size - 8, (n * 8) >>> 0, true);
  view.setUint32(size - 4, Math.floor(n / 0x20000000), true);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  const word = new Uint32Array(16);
  for (let at = 0; at < size; at += 64) {
    for (let i = 0; i < 16; i++) word[i] = view.getUint32(at + i * 4, true);
    let a = a0, b = b0, c = c0, d = d0;
    for (let i = 0; i < 64; i++) {
      let f, g;
      if (i < 16) { f = (b & c) | (~b & d); g = i; }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      f = (f + a + SINE[i] + word[g]) >>> 0;
      a = d;
      d = c;
      c = b;
      const s = SHIFT[(i >> 4) * 4 + (i % 4)];
      b = (b + ((f << s) | (f >>> (32 - s)))) >>> 0;
    }
    a0 = (a0 + a) >>> 0;
    b0 = (b0 + b) >>> 0;
    c0 = (c0 + c) >>> 0;
    d0 = (d0 + d) >>> 0;
  }
  const out = new DataView(new ArrayBuffer(16));
  [a0, b0, c0, d0].forEach((v, i) => out.setUint32(i * 4, v, true));
  return hex(out.buffer);
}

/** How far along, in whole percent from 0 to 100. */
export function percent(written, total) {
  if (!(total > 0)) return 0;
  return Math.max(0, Math.min(100, Math.floor((written / total) * 100)));
}

const busy = (error) => error?.name === "InvalidStateError" || error?.name === "NetworkError";

/** The words for what went wrong at a stage: pick, download, check, open, connect, chip or write. */
export function errorFor(stage, error) {
  switch (stage) {
    case "pick": return ERRORS.noBoard;
    case "open":
    case "connect": return busy(error) ? ERRORS.inUse : ERRORS.noAnswer;
    case "chip": return ERRORS.wrongChip;
    case "ended": return ERRORS.ended;
    case "download":
    case "check": return ERRORS.badDownload;
    default: return ERRORS.stopped;
  }
}

/** Whether this browser can flash a board: Web Serial, on a computer. A phone's browser can expose Web Serial and
 *  still can't reach a board plugged into it the way a computer's can, so a phone gets the no-serial words. */
export function canFlash(nav) {
  if (!nav || !("serial" in nav) || !nav.serial) return false;
  if (nav.userAgentData?.mobile === true) return false;
  return !/\b(?:Android|iPhone|iPad|iPod|Mobile)\b/i.test(nav.userAgent ?? "");
}

/** Each board's PSRAM, from Stick/README.md's board table: the GEEK's ESP32-S3R2 has 2 MB, the T-Dongle-S3 none, the
 *  XIAO's ESP32-S3R8 8 MB. */
const PSRAM_MB = { geek: 2, tdongle: 0, xiao: 8 };
const BOARD_NAMES = { geek: "Waveshare ESP32-S3-GEEK", tdongle: "LilyGO T-Dongle-S3", xiao: "Seeed Studio XIAO ESP32S3" };

/**
 * A warning when the chip's features (esptool-js's getChipFeatures) don't match the board picked, or null. It never
 * stops the install: a size the chip doesn't report, or no features at all, gives no warning.
 */
export function boardWarning(board, features) {
  if (!Array.isArray(features) || !(board in PSRAM_MB)) return null;
  let found = 0;
  for (const feature of features) {
    if (!/PSRAM/i.test(feature)) continue;
    const size = /PSRAM\s*(\d+)\s*MB/i.exec(feature);
    if (!size) return null;
    found = Number(size[1]);
  }
  const want = PSRAM_MB[board];
  if (found === want) return null;
  const chip = found ? `has ${found} MB of PSRAM` : "has no PSRAM";
  const named = want ? `has ${want} MB` : "has none";
  return `This board’s chip ${chip}, and a ${BOARD_NAMES[board]} ${named}, so check the board you chose. If it doesn’t ` +
    "start as a Stick, install again with the right one.";
}
