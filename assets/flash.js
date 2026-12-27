// The flash page's flasher: puts the Stick's firmware on an ESP32-S3 board over Web Serial, with Espressif's esptool-js
// 0.7.1 (assets/vendor/, as published: never edit it). Every check and every word is ./flash-core.mjs. It reaches
// nothing but this site: the manifest and the firmware under flash/firmware/. It runs before site.js, so the page's
// layout is settled before the glass is lit.
import {
  STATUS, ERRORS, parseManifest, ended, imageFor, checkFile, md5, percent, errorFor, canFlash, boardWarning,
} from "./flash-core.mjs";

const form = document.querySelector("[data-flasher]");

if (form) {
  const status = form.querySelector("[data-flasher-status]");
  const warning = form.querySelector("[data-flasher-warning]");
  const unsupported = form.querySelector("[data-flasher-unsupported]");
  const bar = form.querySelector(".flasher-bar");
  const button = form.querySelector('button[type="submit"]');
  const say = (words) => { status.textContent = words; };
  // The bar takes every percent; the status line, which is read aloud, every fifth, so it isn't a stream of numbers.
  let said = -5;
  const progress = (n) => {
    bar.style.setProperty("--p", String(n / 100));
    bar.setAttribute("aria-valuenow", String(n));
    if (n - said >= 5 || n === 100) {
      said = n;
      say(STATUS.installing(n));
    }
  };

  // A browser without Web Serial, or a phone's, gets the words for it at once, and no button to press.
  if (!canFlash(navigator)) {
    form.classList.add("no-serial");
    unsupported.hidden = false;
    button.disabled = true;
    say(ERRORS.noSerial);
  } else {
    say(STATUS.ready);
  }

  // Only while the board is being erased or written does leaving the page ask first.
  let writing = false;
  addEventListener("beforeunload", (event) => {
    if (!writing) return;
    event.preventDefault();
    event.returnValue = "";
  });

  const fetchOk = async (path) => {
    const response = await fetch(new URL(path, location.href), { cache: "no-cache" });
    if (!response.ok) throw new Error(`${path}: ${response.status}`);
    return response;
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    const board = form.elements.board?.value;
    const mode = form.elements.mode?.value === "update" ? "update" : "fresh";
    button.disabled = true;
    warning.hidden = true;
    warning.textContent = "";
    bar.hidden = true;
    let stage = "pick";
    let transport = null;
    try {
      say(STATUS.picking);
      // First, inside the click itself: the browser lists only Espressif's chips (USB vendor 0x303A).
      const port = await navigator.serial.requestPort({ filters: [{ usbVendorId: 0x303a }] });

      stage = "download";
      say(STATUS.downloading);
      const manifest = parseManifest(await (await fetchOk("firmware/manifest.json")).json());
      if (ended(manifest.until)) {
        stage = "ended";
        throw new Error("Beta Stick downloads have ended.");
      }
      const entry = manifest.boards[board];
      if (!entry) throw new Error(`No firmware for ${board} in the manifest.`);
      const bytes = new Uint8Array(await (await fetchOk(`firmware/${entry.file}`)).arrayBuffer());

      stage = "check";
      say(STATUS.checking);
      if (!(await checkFile(bytes, entry))) throw new Error("The file isn't the one the manifest names.");
      const files = imageFor(bytes, mode, manifest.nvs);

      stage = "open";
      say(STATUS.connecting);
      const { ESPLoader, Transport } = await import("./vendor/esptool-js-0.7.1.mjs");
      transport = new Transport(port, false);
      stage = "connect";
      // The boards use the chip's own USB, so the rate doesn't matter, and an equal ROM rate skips reopening the port.
      const loader = new ESPLoader({
        transport, baudrate: 921600, romBaudrate: 921600, debugLogging: false,
        terminal: { clean() {}, writeLine() {}, write() {} },
      });
      await loader.main();

      stage = "chip";
      if (loader.chip.CHIP_NAME !== "ESP32-S3") throw new Error(loader.chip.CHIP_NAME);
      const note = boardWarning(board, await loader.chip.getChipFeatures(loader).catch(() => null));
      if (note) {
        warning.textContent = note;
        warning.hidden = false;
      }

      stage = "write";
      writing = true;
      if (mode === "fresh") {
        say(STATUS.erasing);
        await loader.eraseFlash();
      }
      const sizes = files.map((file) => file.data.length);
      const whole = sizes.reduce((sum, size) => sum + size, 0);
      bar.hidden = false;
      said = -5;
      progress(0);
      await loader.writeFlash({
        fileArray: files, flashMode: "keep", flashFreq: "keep", flashSize: "keep", eraseAll: false, compress: true,
        reportProgress: (index, sent, total) => {
          const before = sizes.slice(0, index).reduce((sum, size) => sum + size, 0);
          progress(percent(before + (total > 0 ? (sent / total) * sizes[index] : 0), whole));
        },
        calculateMD5Hash: md5,
      });
      writing = false;
      progress(100);
      say(mode === "fresh" ? STATUS.doneFresh : STATUS.doneUpdate);
      // Done once it's written: what the board says while it restarts, or as the port closes, changes nothing.
      try { await loader.after("hard_reset"); } catch { /* the board is already restarting */ }
      try { await transport.disconnect(); } catch { /* the port is already closed */ }
    } catch (error) {
      writing = false;
      try { await transport?.disconnect(); } catch { /* the port is already closed */ }
      say(errorFor(stage, error));
    } finally {
      button.disabled = false;
    }
  });
}
