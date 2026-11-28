/* SahlRead – shared code for index.html, reader.html and review.html.
   The website never calls any AI. It only reads JSON files from books/.
   PUBLICATION RULE: a child sees a page ONLY if teacher_review.status === "approved". */

"use strict";

/* ---------- Shared helpers ---------- */

async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error("تعذّر تحميل الملف: " + path + " (" + res.status + ")");
  return res.json();
}

function isPageApproved(page) {
  return !!(page && page.teacher_review && page.teacher_review.status === "approved");
}

function approvedPages(book) {
  return (book.pages || []).filter(isPageApproved);
}

/* Label shown to teachers in review.html */
function reviewLabel(page) {
  const t = page.teacher_review ? page.teacher_review.status : "pending";
  const ai = page.meaning_check ? page.meaning_check.status : "";
  if (t === "approved") return "TEACHER APPROVED";
  if (t === "rejected") return "REJECTED";
  if (ai === "FLAGGED" || ai === "FAIL") return "FLAGGED";
  if (ai === "PASS") return "AI VERIFIED";
  return "PENDING";
}

/* Text the child sees: teacher edit first, then tashkeel or plain Easy-Read */
function childText(page, withTashkeel) {
  if (page.teacher_review && page.teacher_review.edited_text) return page.teacher_review.edited_text;
  if (withTashkeel && page.easy_read_tashkeel) return page.easy_read_tashkeel;
  return page.easy_read_text;
}

function toArabicDigits(n) {
  return String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
}

function showError(msg) {
  const box = document.getElementById("error");
  if (!box) return;
  box.textContent = msg;
  box.hidden = false;
}

/* Settings saved in localStorage (inside try/catch, with defaults) */
const DEFAULT_SETTINGS = { textSize: 2, tashkeel: true, symbols: true };

function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem("sahlread-settings"));
    return Object.assign({}, DEFAULT_SETTINGS, s || {});
  } catch (e) {
    return Object.assign({}, DEFAULT_SETTINGS);
  }
}

function saveSettings(s) {
  try { localStorage.setItem("sahlread-settings", JSON.stringify(s)); } catch (e) { /* ignore */ }
}

function el(tag, attrs, text) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
  if (text !== undefined) e.textContent = text;
  return e;
}

/* ---------- index.html: book catalogue ---------- */

async function initIndex() {
  const list = document.getElementById("book-list");
  try {
    const data = await loadJSON("books/books.json");
    let shown = 0;
    for (const entry of data.books) {
      let book;
      try { book = await loadJSON("books/" + entry.file); }
      catch (e) { continue; }
      if (approvedPages(book).length === 0) continue; // never show unapproved books
      const li = el("li");
      const a = el("a", {
        href: "reader.html?book=" + encodeURIComponent(book.book_id),
        class: "flex flex-col items-center gap-4 rounded-3xl bg-white p-6 shadow border-2 border-stone-300 hover:border-stone-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700"
      });
      if (book.cover) a.appendChild(el("img", { src: book.cover, alt: "", class: "w-full rounded-2xl" }));
      a.appendChild(el("span", { class: "text-3xl font-bold" }, book.title));
      li.appendChild(a);
      list.appendChild(li);
      shown++;
    }
    if (shown === 0) list.appendChild(el("li", { class: "text-2xl" }, "لا توجد كتب جاهزة بعد."));
  } catch (e) {
    showError(e.message);
  }
}

/* ---------- reader.html: child reader ---------- */

const reader = { book: null, pages: [], index: 0, settings: loadSettings(), arabicVoice: null };
const TEXT_SIZES = ["text-2xl", "text-3xl", "text-4xl", "text-5xl"];

async function initReader() {
  const id = new URLSearchParams(location.search).get("book");
  if (!id || !/^[a-z0-9-]+$/.test(id)) { showError("لم يتم اختيار كتاب."); return; }
  try {
    reader.book = await loadJSON("books/" + id + ".json");
  } catch (e) { showError(e.message); return; }

  reader.pages = approvedPages(reader.book);
  if (reader.pages.length === 0) { showError("هذا الكتاب غير جاهز بعد."); return; }

  document.title = reader.book.title + " – سهل";
  document.getElementById("book-title").textContent = reader.book.title;

  document.getElementById("btn-next").addEventListener("click", () => goTo(reader.index + 1));
  document.getElementById("btn-back").addEventListener("click", () => goTo(reader.index - 1));
  document.getElementById("btn-listen").addEventListener("click", toggleListen);

  // RTL: Left arrow = Next, Right arrow = Back
  document.addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]")) return;
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;
    if (e.key === "ArrowLeft") { e.preventDefault(); goTo(reader.index + 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); goTo(reader.index - 1); }
  });

  setupVoices();
  setupSettings();
  render(false);
}

function goTo(i) {
  if (i < 0 || i >= reader.pages.length) return;
  stopSpeech();
  reader.index = i;
  render(true);
}

function render(moveFocus) {
  const page = reader.pages[reader.index];
  const total = reader.pages.length;

  const img = document.getElementById("page-image");
  if (page.image && page.image.src) {
    img.src = page.image.src;
    img.alt = page.image.alt || "";
    img.hidden = false;
  } else {
    img.hidden = true;
  }

  const text = document.getElementById("page-text");
  text.textContent = childText(page, reader.settings.tashkeel);
  TEXT_SIZES.forEach(c => text.classList.remove(c));
  text.classList.add(TEXT_SIZES[reader.settings.textSize] || TEXT_SIZES[2]);

  renderSymbols(page);
  renderQuestion(page);

  const progress = "صفحة " + toArabicDigits(reader.index + 1) + " من " + toArabicDigits(total);
  document.getElementById("progress").textContent = progress;
  document.getElementById("page-heading").textContent = progress;

  document.getElementById("btn-back").disabled = reader.index === 0;
  document.getElementById("btn-next").disabled = reader.index === total - 1;

  if (moveFocus) document.getElementById("page-heading").focus();
}

function renderSymbols(page) {
  const box = document.getElementById("symbols");
  box.innerHTML = "";
  const syms = page.symbols || [];
  box.hidden = !reader.settings.symbols || syms.length === 0;
  for (const s of syms) {
    const fig = el("figure", { class: "flex flex-col items-center gap-1" });
    fig.appendChild(el("img", { src: s.src, alt: "", class: "w-20 h-20" })); // word shown below, so alt=""
    fig.appendChild(el("figcaption", { class: "text-xl" }, s.term));
    box.appendChild(fig);
  }
}

function renderQuestion(page) {
  const box = document.getElementById("question");
  box.innerHTML = "";
  const q = (page.questions || [])[0];
  if (!q) { box.hidden = true; return; }
  box.hidden = false;
  const fs = el("fieldset", { class: "rounded-3xl border-2 border-stone-400 p-4" });
  fs.appendChild(el("legend", { class: "px-2 text-2xl font-bold" }, q.question));
  const row = el("div", { class: "flex flex-wrap gap-4 mt-2" });
  const feedback = el("p", { role: "status", class: "mt-4 text-2xl min-h-8" });
  q.options.forEach((opt, i) => {
    const b = el("button", {
      type: "button",
      class: "min-w-16 min-h-16 px-6 rounded-2xl bg-white border-2 border-stone-800 text-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-700"
    }, opt);
    b.addEventListener("click", () => {
      feedback.textContent = i === q.correct_answer ? q.feedback_correct : q.feedback_incorrect;
    });
    row.appendChild(b);
  });
  fs.appendChild(row);
  fs.appendChild(feedback);
  box.appendChild(fs);
}

/* Narration: browser Web Speech API (prototype stand-in for SILMA TTS) */
function setupVoices() {
  if (!("speechSynthesis" in window)) return;
  const pick = () => {
    const voices = speechSynthesis.getVoices();
    reader.arabicVoice = voices.find(v => v.lang && v.lang.toLowerCase().startsWith("ar")) || null;
  };
  pick();
  speechSynthesis.addEventListener("voiceschanged", pick);
}

function toggleListen() {
  const btn = document.getElementById("btn-listen");
  const msg = document.getElementById("speech-msg");
  msg.textContent = "";
  if (!("speechSynthesis" in window)) { msg.textContent = "هذا المتصفح لا يدعم القراءة بالصوت."; return; }
  if (btn.getAttribute("aria-pressed") === "true") { stopSpeech(); return; }
  if (!reader.arabicVoice) { msg.textContent = "لا يوجد صوت عربي في هذا الجهاز."; return; }
  const u = new SpeechSynthesisUtterance(childText(reader.pages[reader.index], true));
  u.voice = reader.arabicVoice;
  u.lang = reader.arabicVoice.lang;
  u.rate = 0.85;
  u.onend = u.onerror = () => btn.setAttribute("aria-pressed", "false");
  btn.setAttribute("aria-pressed", "true");
  speechSynthesis.speak(u);
}

function stopSpeech() {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  const btn = document.getElementById("btn-listen");
  if (btn) btn.setAttribute("aria-pressed", "false");
}

/* Adult settings dialog (<dialog> + showModal traps focus, Escape closes, focus returns) */
function setupSettings() {
  const dlg = document.getElementById("settings");
  const open = document.getElementById("btn-settings");
  const size = document.getElementById("set-size");
  const tash = document.getElementById("set-tashkeel");
  const sym = document.getElementById("set-symbols");

  open.addEventListener("click", () => {
    size.value = reader.settings.textSize;
    tash.checked = reader.settings.tashkeel;
    sym.checked = reader.settings.symbols;
    dlg.showModal();
  });
  const apply = () => {
    reader.settings = { textSize: Number(size.value), tashkeel: tash.checked, symbols: sym.checked };
    saveSettings(reader.settings);
    render(false);
  };
  [size, tash, sym].forEach(c => c.addEventListener("change", apply));
  document.getElementById("btn-close-settings").addEventListener("click", () => dlg.close());
  dlg.addEventListener("close", () => open.focus());
}

/* ---------- review.html: teacher review (Day 1 = read-only shell) ---------- */

const LABEL_STYLES = {
  "TEACHER APPROVED": "bg-green-100 text-green-900 border-green-800",
  "REJECTED": "bg-stone-200 text-stone-900 border-stone-800",
  "FLAGGED": "bg-red-100 text-red-900 border-red-800",
  "AI VERIFIED": "bg-blue-100 text-blue-900 border-blue-800",
  "PENDING": "bg-yellow-100 text-yellow-900 border-yellow-800"
};

async function initReview() {
  const id = new URLSearchParams(location.search).get("book") || "sample";
  const list = document.getElementById("review-list");
  let book;
  try { book = await loadJSON("books/" + id + ".json"); }
  catch (e) { showError(e.message); return; }
  document.getElementById("review-title").textContent = "مراجعة: " + book.title;

  for (const page of book.pages) {
    const label = reviewLabel(page);
    const card = el("article", {
      class: "rounded-3xl bg-white p-6 border-4 " + (label === "FLAGGED" ? "border-red-700" : "border-stone-300"),
      "aria-labelledby": "h-" + page.page_id
    });
    const head = el("div", { class: "flex flex-wrap items-center gap-4 mb-4" });
    head.appendChild(el("h2", { id: "h-" + page.page_id, class: "text-2xl font-bold" }, "صفحة " + toArabicDigits(page.page_number)));
    head.appendChild(el("span", { dir: "ltr", class: "rounded-full border-2 px-4 py-1 font-bold " + LABEL_STYLES[label] }, label));
    card.appendChild(head);

    const cols = el("div", { class: "grid gap-6 md:grid-cols-2" });
    const c1 = el("section", { "aria-label": "النص الأصلي" });
    c1.appendChild(el("h3", { class: "text-xl font-bold mb-2" }, "النص الأصلي"));
    c1.appendChild(el("p", { class: "text-xl leading-loose" }, page.original_text));
    const c2 = el("section", { "aria-label": "النص المبسّط", class: "bg-amber-50 rounded-2xl p-4" });
    c2.appendChild(el("h3", { class: "text-xl font-bold mb-2" }, "النص المبسّط"));
    c2.appendChild(el("p", { class: "text-xl leading-loose" }, page.easy_read_text));
    cols.appendChild(c1);
    cols.appendChild(c2);
    card.appendChild(cols);

    const mc = page.meaning_check || {};
    const info = el("p", { dir: "ltr", class: "mt-4 text-lg text-left" },
      "Meaning check: " + (mc.status || "-") + " · attempts: " + (mc.attempts || 0) + (mc.feedback ? " · " + mc.feedback : ""));
    card.appendChild(info);
    if (page.teacher_review && page.teacher_review.comments) {
      card.appendChild(el("p", { class: "mt-2 text-lg" }, "ملاحظة المعلم: " + page.teacher_review.comments));
    }
    list.appendChild(card);
  }
}

/* ---------- Start the right page ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const p = document.body.dataset.page;
  if (p === "index") initIndex();
  if (p === "reader") initReader();
  if (p === "review") initReview();
});
