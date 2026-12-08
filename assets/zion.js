
(function () {
  const brief = document.getElementById("brief");
  if (brief) {
    const out = document.getElementById("brief-out");
    const saved = localStorage.getItem("zion-discovery-brief");
    if (saved) out.textContent = saved;
    brief.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(brief).entries());
      const json = JSON.stringify(data, null, 2);
      localStorage.setItem("zion-discovery-brief", json);
      out.textContent = json;
    });
  }
  const sla = document.getElementById("sla");
  const qty = document.getElementById("qty");
  const est = document.getElementById("est");
  function field() {
    if (!sla || !qty || !est) return;
    const n = Math.max(1, Number(qty.value) || 1);
    est.textContent = "$" + (Number(sla.value) * n).toLocaleString();
  }
  if (sla) { sla.addEventListener("change", field); qty.addEventListener("input", field); field(); }

  function roi() {
    const people = Number(document.getElementById("people")?.value || 0);
    const hours = Number(document.getElementById("hours")?.value || 0);
    const rate = Number(document.getElementById("rate")?.value || 0);
    const cover = Number(document.getElementById("cover")?.value || 0);
    const weekly = people * hours * rate * (cover / 100);
    const yearly = weekly * 48;
    const w = document.getElementById("weekly");
    if (!w) return;
    w.textContent = "$" + Math.round(weekly).toLocaleString();
    document.getElementById("yearly").textContent = "$" + Math.round(yearly).toLocaleString();
    document.getElementById("payback").textContent = yearly ? (2500 / (yearly / 12)).toFixed(1) : "—";
  }
  ["people","hours","rate","cover"].forEach((id) => document.getElementById(id)?.addEventListener("input", roi));
  roi();
  function finops() {
    const idle = document.getElementById("idle");
    if (!idle) return;
    const spend = Number(document.getElementById("spend").value || 0);
    const waste = Number(document.getElementById("waste").value || 0);
    idle.textContent = "$" + Math.round(spend * waste / 100).toLocaleString();
  }
  ["spend","waste"].forEach((id) => document.getElementById(id)?.addEventListener("input", finops));
  finops();

  const form = document.getElementById("ticket");
  const box = document.getElementById("tickets");
  const status = document.getElementById("ticket-status");
  const storageKey = "zion-portal-tickets";
  function report(message) {
    if (status) status.textContent = message;
  }
  function readNotes() {
    const saved = localStorage.getItem(storageKey);
    const items = saved === null ? [] : JSON.parse(saved);
    if (!Array.isArray(items) || items.some((item) => !item ||
        typeof item.title !== "string" || typeof item.created !== "string" ||
        (item.body !== undefined && typeof item.body !== "string"))) {
      throw new Error("Stored notes are not readable");
    }
    return items;
  }
  function render(items) {
    const cards = items.length ? items : [{
      title: "No notes yet",
      body: "Create a note. It will not leave this browser.",
      created: ""
    }];
    const fragment = document.createDocumentFragment();
    for (const item of cards) {
      const article = document.createElement("article");
      article.className = "card";
      const title = document.createElement("h3");
      title.textContent = item.title;
      const body = document.createElement("p");
      body.className = "note-body";
      body.textContent = item.body || "";
      article.append(title, body);
      if (item.created) {
        const created = document.createElement("p");
        created.className = "mono";
        created.textContent = item.created;
        article.append(created);
      }
      fragment.append(article);
    }
    box.replaceChildren(fragment);
  }
  if (form && box) {
    try {
      render(readNotes());
    } catch {
      report("Saved notes could not be opened. Existing data has not been changed. Keep a separate copy of any new note before leaving this page.");
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form).entries());
      const title = String(data.title || "").trim();
      if (!title) {
        report("Add a title before saving your note.");
        return;
      }
      let items;
      try {
        items = readNotes();
        items.unshift({ title, body: String(data.body || ""), created: new Date().toISOString() });
        localStorage.setItem(storageKey, JSON.stringify(items));
      } catch {
        report("This note could not be saved on this device. Your text is still in the form. Copy it somewhere safe before leaving this page.");
        return;
      }
      form.reset();
      render(items);
      report("Note saved on this device. It has not been sent to Zion.");
    });
    const fields = document.getElementById("note-fields");
    if (fields) fields.disabled = false;
  }
})();

