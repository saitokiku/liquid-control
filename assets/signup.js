// Progressive sign-up wiring for the Stick waitlist and beta tester list.
// Forms stay hidden until GET /api/signup/ answers 204 (private list configured).
// Zero external requests, zero cookies, zero stored examples.

const EMAIL_RE = /^[^\s@<>"\x00-\x1f]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*\.[a-z]{2,}$/;

export function validateEmail(raw) {
  const value = String(raw ?? "").trim().toLowerCase();
  return value.length > 0 && value.length <= 254 && EMAIL_RE.test(value);
}

export function messageFor(status, body, isRemove = false) {
  if (status === 200 && body?.ok) {
    return isRemove ? "You're off the list." : "You're on the list.";
  }
  if (status === 400) {
    if (body?.error && /iphone|android/i.test(body.error)) return "Choose iPhone or Android.";
    return "That address doesn't look complete.";
  }
  return "That didn't work. Try again in a minute.";
}

function wireBox(box, fetchFn) {
  const form = box.querySelector("form");
  if (!form) return;
  const emailInput = form.querySelector('input[name="email"]');
  const statusEl = box.querySelector("[data-signup-status]");
  const submitBtn = form.querySelector('button[type="submit"]');
  const leaveBtn = form.querySelector("[data-signup-leave]");
  const defaultLabel = submitBtn?.textContent?.trim() || "Join";

  let pending = false;

  async function submit(isRemove) {
    if (pending) return;
    const raw = emailInput?.value ?? "";
    if (!validateEmail(raw)) {
      if (statusEl) {
        statusEl.textContent = raw.trim() ? "That address doesn't look complete." : "Enter your email address first.";
        statusEl.dataset.state = "error";
      }
      emailInput?.focus();
      return;
    }

    pending = true;
    if (submitBtn) submitBtn.disabled = true;
    if (leaveBtn) leaveBtn.disabled = true;
    if (statusEl) {
      statusEl.textContent = isRemove ? "Removing…" : "Saving…";
      statusEl.dataset.state = "busy";
    }

    try {
      const fd = new FormData(form);
      fd.set("email", raw.trim());
      if (isRemove) fd.set("remove", "1");
      else fd.delete("remove");

      const res = await fetchFn("/api/signup/", {
        method: "POST",
        body: fd,
        cache: "no-store",
      });
      const body = await res.json().catch(() => null);
      const msg = messageFor(res.status, body, isRemove);
      if (statusEl) {
        statusEl.textContent = msg;
        statusEl.dataset.state = res.status === 200 ? "ok" : "error";
      }
      if (res.status === 200) {
        if (emailInput) emailInput.value = "";
        if (typeof window !== "undefined" && typeof window.__hsTrack === "function") {
          window.__hsTrack("waitlist_submitted", {
            list: String(fd.get("list") || ""),
            phone: String(fd.get("phone") || ""),
            action: isRemove ? "leave" : "join",
          });
        }
      }
    } catch {
      if (statusEl) {
        statusEl.textContent = "That didn't work. Try again in a minute.";
        statusEl.dataset.state = "error";
      }
    } finally {
      pending = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = defaultLabel;
      }
      if (leaveBtn) leaveBtn.disabled = false;
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    submit(false);
  });

  leaveBtn?.addEventListener("click", () => {
    submit(true);
  });
}

export async function initSignups(root = document, fetchFn = fetch) {
  const boxes = [...root.querySelectorAll("[data-signup-box]")];
  if (!boxes.length) return false;
  let open = false;
  try {
    const res = await fetchFn("/api/signup/", { method: "GET", cache: "no-store" });
    open = res?.status === 204;
  } catch {
    open = false;
  }
  if (!open) return false;
  for (const box of boxes) {
    box.hidden = false;
    wireBox(box, fetchFn);
  }
  if (typeof window !== "undefined" && typeof Event === "function") {
    window.dispatchEvent(new Event("resize"));
  }
  return true;
}

if (typeof document !== "undefined") {
  initSignups(document, fetch);
}
