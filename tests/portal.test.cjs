const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { test } = require("node:test");
const { JSDOM } = require("jsdom");

const root = process.env.PORTAL_TEST_ROOT || path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const script = fs.readFileSync(path.join(root, "assets/zion.js"), "utf8");
const storageKey = "zion-portal-tickets";

function openPortal(t, { saved, setup, javascript = true } = {}) {
  // Do not load remote fonts, scripts, images or submit any data.
  const dom = new JSDOM(html, {
    url: "https://portal.test/",
    runScripts: "outside-only"
  });
  t.after(() => dom.window.close());
  if (saved !== undefined) dom.window.localStorage.setItem(storageKey, saved);
  if (setup) setup(dom.window);
  if (javascript) dom.window.eval(script);
  return dom.window;
}

function save(window, title, body = "") {
  const form = window.document.getElementById("ticket");
  form.elements.namedItem("title").value = title;
  form.elements.namedItem("body").value = body;
  form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  return form;
}

test("note markup is displayed literally on first save and after reload", (t) => {
  const window = openPortal(t);
  const title = '<img src="invalid" onerror="window.noteExecuted=true">';
  const body = '<a href="javascript:alert(1)">Follow up</a>\nKeep this line.';
  const form = save(window, title, body);
  const saved = window.localStorage.getItem(storageKey);
  assert.equal(form.elements.namedItem("title").value, "");
  for (const page of [window, openPortal(t, { saved })]) {
    const notes = page.document.getElementById("tickets");
    assert.equal(notes.querySelector("h3").textContent, title);
    assert.equal(notes.querySelector("p").textContent, body);
    assert.equal(notes.querySelectorAll("img, a, script, iframe").length, 0);
    assert.equal(page.noteExecuted, undefined);
  }
});

test("existing notes remain in order when another note is saved", (t) => {
  const original = { title: "Existing visit", body: "Access pending", created: "2026-01-01T12:00:00.000Z" };
  const window = openPortal(t, { saved: JSON.stringify([original]) });
  save(window, "Next visit", "Confirm the proposed window");
  const notes = JSON.parse(window.localStorage.getItem(storageKey));
  assert.equal(notes.length, 2);
  assert.deepEqual(notes[1], original);
  assert.equal(notes[0].title, "Next visit");
  assert.equal(window.document.querySelectorAll("#tickets article").length, 2);
  assert.match(window.document.getElementById("ticket-status").textContent, /saved on this device/i);
});

for (const saved of ["{broken", "{}", "null", '[{"title":"Keep this","created":42}]']) {
  test(`unreadable stored notes are preserved (${saved})`, (t) => {
    const window = openPortal(t, { saved });
    assert.match(window.document.getElementById("ticket-status").textContent, /could not be opened/i);
    const form = save(window, "Unsaved note", "Keep this draft");
    assert.equal(window.localStorage.getItem(storageKey), saved);
    assert.equal(form.elements.namedItem("title").value, "Unsaved note");
    assert.equal(form.elements.namedItem("body").value, "Keep this draft");
    assert.match(window.document.getElementById("ticket-status").textContent, /could not be saved/i);
  });
}

test("a write failure preserves the existing notes and the new form text", (t) => {
  const saved = JSON.stringify([{ title: "Original", created: "2026-01-01" }]);
  const window = openPortal(t, {
    saved,
    setup(window) {
      window.Storage.prototype.setItem = () => { throw new window.DOMException("Full", "QuotaExceededError"); };
    }
  });
  const form = save(window, "New draft", "Do not clear this text");
  assert.equal(window.localStorage.getItem(storageKey), saved);
  assert.equal(form.elements.namedItem("title").value, "New draft");
  assert.equal(form.elements.namedItem("body").value, "Do not clear this text");
  assert.equal(window.document.querySelector("#tickets h3").textContent, "Original");
  assert.match(window.document.getElementById("ticket-status").textContent, /could not be saved/i);
});

test("unavailable browser storage reports the problem without clearing input", (t) => {
  const window = openPortal(t, {
    setup(window) {
      Object.defineProperty(window, "localStorage", {
        get() { throw new window.DOMException("Unavailable", "SecurityError"); }
      });
    }
  });
  const form = save(window, "Private draft", "Copy before leaving");
  assert.equal(form.elements.namedItem("title").value, "Private draft");
  assert.match(window.document.getElementById("ticket-status").textContent, /could not be saved/i);
});

test("whitespace-only titles do not create a note", (t) => {
  const window = openPortal(t);
  save(window, "   ", "Draft details");
  assert.equal(window.localStorage.getItem(storageKey), null);
  assert.match(window.document.getElementById("ticket-status").textContent, /add a title/i);
});

test("local note fields stay disabled without JavaScript", (t) => {
  const window = openPortal(t, { javascript: false });
  const fields = window.document.getElementById("note-fields");
  assert.ok(fields?.disabled);
  assert.equal(new window.FormData(window.document.getElementById("ticket")).entries().next().done, true);
});

test("JavaScript enables labelled fields and exposes status feedback", (t) => {
  const window = openPortal(t);
  const document = window.document;
  assert.equal(document.getElementById("note-fields").disabled, false);
  for (const id of ["note-title", "note-body"]) {
    assert.equal(document.getElementById(id).labels.length, 1);
  }
  assert.equal(document.getElementById("ticket-status").getAttribute("role"), "status");
  assert.equal(document.querySelector("nav[aria-label] a[aria-current='page']").textContent, "Portal");
});
