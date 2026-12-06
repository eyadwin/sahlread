/* SahlRead – shared code for index.html, reader.html and review.html.
   The website never calls any AI. It only reads JSON files from books/.
   PUBLICATION RULE: a child sees a page ONLY if teacher_review.status === "approved". */

"use strict";

/* =====================================================================
   1. LANGUAGE: every word the website shows, in Arabic and English.
   One object, so adding or fixing a word happens in one place.
   ===================================================================== */
const LABELS = {
  ar: {
    langName: "العربية", switched: "تم التغيير إلى العربية.",
    // bookshelf
    indexTitle: "سهل – مكتبة القصص", appName: "سهل", tagline: "قصص سهلة القراءة", chooseStory: "اختر قصة",
    noBooks: "لا توجد كتب جاهزة بعد.", teacherLink: "صفحة المعلم (تجريبية)",
    // reader
    books: "الكتب", settings: "الإعدادات", back: "السابق", listen: "استمع", next: "التالي",
    navLabel: "التنقل بين الصفحات",
    pageOf: (n, t) => "صفحة " + toArabicDigits(n) + " من " + toArabicDigits(t),
    noBook: "لم يتم اختيار كتاب.", notReady: "هذا الكتاب غير جاهز بعد.",
    noSpeech: "هذا المتصفح لا يدعم القراءة بالصوت.",
    noVoice: "لا يوجد صوت عربي في هذا المتصفح. جرّب متصفح Microsoft Edge.",
    noEnglish: "", // not used in Arabic
    settingsTitle: "الإعدادات (للكبار)", textSize: "حجم الخط",
    sizes: ["صغير", "متوسط", "كبير", "كبير جدًا"],
    showTashkeel: "إظهار التشكيل", showSymbols: "إظهار الرموز", close: "إغلاق",
    about: "عن هذا الكتاب", writtenBy: "تأليف", illustratedBy: "رسوم", translatedBy: "ترجمة",
    licence: "الترخيص", source: "المصدر",
    adapted: "هذه نسخة مبسّطة من إعداد سهل: بسّطنا النص وعدّلنا الرسوم بالذكاء الاصطناعي، ثم راجعها معلم.",
    symbolsCredit: "الرموز من ARASAAC (arasaac.org)، المؤلف Sergio Palao، الترخيص CC BY-NC-SA، ملك حكومة أراغون (إسبانيا).",
    // teacher review
    reviewTitle: "مراجعة المعلم",
    demoNote: "واجهة تجريبية للمعلم بدون تسجيل دخول. لا تظهر أي صفحة للطفل إلا بعد موافقة المعلم.",
    chooseBook: "اختر كتابًا", approvedCount: (a, t) => "تمت الموافقة على " + toArabicDigits(a) + " من " + toArabicDigits(t) + " صفحات",
    exportBtn: "تصدير ملف JSON المحدّث", discardBtn: "مسح تغييراتي في هذا المتصفح",
    discardConfirm: "هل تريد مسح كل الموافقات والتعديلات المحفوظة في هذا المتصفح لهذا الكتاب؟",
    discarded: "تم مسح التغييرات. عادت كل الصفحات كما في الملف.",
    savedLocally: "تُحفظ تغييراتك في هذا المتصفح فقط. لا يتغير الموقع حتى تصدّر الملف وترفعه إلى GitHub.",
    exportedTitle: "تم تنزيل الملف. لنشر التغييرات على الموقع:",
    exportSteps: (f) => [
      "افتح مجلد التنزيلات وابحث عن الملف " + f + ".",
      "انسخه إلى مجلد books في مستودع سهل، واستبدل الملف القديم.",
      "في VS Code اكتب رسالة، ثم Commit ثم Sync Changes.",
      "انتظر دقيقة تقريبًا ثم حدّث صفحة الموقع."
    ],
    page: (n) => "صفحة " + toArabicDigits(n),
    originalPic: "الصورة الأصلية", editedPic: "الصورة المبسّطة",
    originalPicAlt: (n) => "الصورة الأصلية من الكتاب، صفحة " + toArabicDigits(n),
    pictureCheck: "فحص الصورة", notAdapted: "لم تُعدّل الصورة (بقيت الأصلية).",
    originalText: "النص الأصلي", fromPages: (ps) => "من الكتاب الأصلي: " + (ps.length > 1 ? "الصفحتان " + ps.map(toArabicDigits).join(" و") : "الصفحة " + toArabicDigits(ps[0])), easyText: "النص المبسّط (يمكنك تعديله)",
    tashkeelPreview: "كما يراه الطفل مع التشكيل",
    editNote: "إذا عدّلت النص، يرى الطفل نسختك أنت بدون تشكيل.",
    meaningCheck: "فحص المعنى", result: "النتيجة", attempts: "المحاولات", model: "النموذج", feedback: "ملاحظات",
    symbolsTitle: "الرموز", englishTitle: "النسخة الإنجليزية",
    englishText: "النص الإنجليزي (يمكنك تعديله)", englishAlt: "النص البديل للصورة بالإنجليزية",
    englishCheck: "فحص الترجمة", noEnglishVersion: "لا توجد نسخة إنجليزية لهذه الصفحة.",
    questionTitle: "السؤال", altTitle: "النص البديل للصورة",
    comments: "ملاحظات المعلم",
    approve: "موافقة", reject: "رفض", toPending: "إرجاع إلى الانتظار",
    nowApproved: (n) => "تمت الموافقة على " + n + ". ستظهر للطفل بعد التصدير والرفع.",
    nowRejected: (n) => "تم رفض " + n + ". لن تظهر للطفل.",
    nowPending: (n) => n + " في الانتظار من جديد.",
    savedEdit: "تم حفظ التعديل في هذا المتصفح."
  },
  en: {
    langName: "English", switched: "Switched to English.",
    indexTitle: "SahlRead – Story library", appName: "SahlRead", tagline: "Easy-Read stories", chooseStory: "Choose a story",
    noBooks: "No books are ready yet.", teacherLink: "Teacher page (demo)",
    books: "Books", settings: "Settings", back: "Back", listen: "Listen", next: "Next",
    navLabel: "Page navigation",
    pageOf: (n, t) => "Page " + n + " of " + t,
    noBook: "No book was chosen.", notReady: "This book is not ready yet.",
    noSpeech: "This browser can't read aloud.",
    noVoice: "There is no English voice in this browser.",
    noEnglish: "This book has no English version yet, so it is shown in Arabic.",
    settingsTitle: "Settings (for adults)", textSize: "Text size",
    sizes: ["Small", "Medium", "Large", "Extra large"],
    showTashkeel: "Show tashkeel", showSymbols: "Show symbols", close: "Close",
    about: "About this book", writtenBy: "Written by", illustratedBy: "Illustrated by", translatedBy: "Translated by",
    licence: "Licence", source: "Source",
    adapted: "This is an Easy-Read version made by SahlRead: the text was simplified and the pictures edited with AI, then checked by a teacher.",
    symbolsCredit: "Symbols from ARASAAC (arasaac.org), author Sergio Palao, licence CC BY-NC-SA, property of the Government of Aragón (Spain).",
    reviewTitle: "Teacher review",
    demoNote: "Demo teacher page with no login. A child sees a page only after a teacher approves it.",
    chooseBook: "Choose a book", approvedCount: (a, t) => a + " of " + t + " pages approved",
    exportBtn: "Export updated JSON", discardBtn: "Discard my changes in this browser",
    discardConfirm: "Delete all approvals and edits saved in this browser for this book?",
    discarded: "Changes discarded. All pages are back to what the file says.",
    savedLocally: "Your changes are saved in this browser only. The website doesn't change until you export the file and upload it to GitHub.",
    exportedTitle: "The file was downloaded. To publish the changes on the website:",
    exportSteps: (f) => [
      "Open your Downloads folder and find " + f + ".",
      "Copy it into the books folder of the SahlRead repo, replacing the old file.",
      "In VS Code, type a message, then Commit, then Sync Changes.",
      "Wait about a minute, then reload the website."
    ],
    page: (n) => "Page " + n,
    originalPic: "Original picture", editedPic: "Easy-Read picture",
    originalPicAlt: (n) => "Original picture from the book, page " + n,
    pictureCheck: "Picture check", notAdapted: "The picture was not edited (the original was kept).",
    originalText: "Original text", fromPages: (ps) => "From the original book: " + (ps.length > 1 ? "pages " + ps.join(" and ") : "page " + ps[0]), easyText: "Easy-Read text (you can edit it)",
    tashkeelPreview: "What the child sees with tashkeel",
    editNote: "If you edit the text, the child sees your version without tashkeel.",
    meaningCheck: "Meaning check", result: "Result", attempts: "Attempts", model: "Model", feedback: "Feedback",
    symbolsTitle: "Symbols", englishTitle: "English version",
    englishText: "English text (you can edit it)", englishAlt: "English picture alt text",
    englishCheck: "Translation check", noEnglishVersion: "This page has no English version.",
    questionTitle: "Question", altTitle: "Picture alt text",
    comments: "Teacher comments",
    approve: "Approve", reject: "Reject", toPending: "Back to pending",
    nowApproved: (n) => n + " approved. A child will see it after you export and upload the file.",
    nowRejected: (n) => n + " rejected. A child won't see it.",
    nowPending: (n) => n + " is pending again.",
    savedEdit: "Edit saved in this browser."
  }
};

/* The chosen language is remembered in this browser (inside try/catch, with a default). */
function loadLang() {
  try { return localStorage.getItem("sahlread-lang") === "en" ? "en" : "ar"; }
  catch (e) { return "ar"; }
}
function saveLang(l) {
  try { localStorage.setItem("sahlread-lang", l); } catch (e) { /* storage blocked: ignore */ }
}

let LANG = loadLang();
const T = () => LABELS[LANG];             // T().back → "السابق" or "Back"

/* Puts the language on <html> and fills every element marked data-i18n="key". */
function applyLanguage() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(e => {
    const v = T()[e.dataset.i18n];
    if (typeof v === "string") e.textContent = v;
  });
  document.querySelectorAll("[data-i18n-label]").forEach(e => {
    e.setAttribute("aria-label", T()[e.dataset.i18nLabel]);
  });
  // The language button shows the OTHER language, written in that language,
  // with lang= so screen readers pronounce it correctly.
  const other = LANG === "ar" ? "en" : "ar";
  const btn = document.getElementById("btn-lang");
  if (btn) {
    btn.textContent = LABELS[other].langName;
    btn.lang = other;
  }
}

/* Sets up the language button. onChange redraws the page; focusId is the heading to focus. */
function setupLanguageButton(onChange, focusId) {
  const btn = document.getElementById("btn-lang");
  if (!btn) return;
  btn.addEventListener("click", () => {
    LANG = LANG === "ar" ? "en" : "ar";
    saveLang(LANG);
    applyLanguage();
    if (onChange) onChange();
    const h = document.getElementById(focusId);
    if (h) h.focus();                      // move focus to the page heading
    announce(T().switched);                // and tell screen reader users what happened
  });
}

/* Polite screen-reader message (an aria-live area on every page) */
function announce(msg) {
  const a = document.getElementById("announce");
  if (!a) return;
  a.textContent = "";
  setTimeout(() => { a.textContent = msg; }, 50);   // small delay so the same message is read again
}

/* =====================================================================
   2. SHARED HELPERS
   ===================================================================== */
async function loadJSON(path) {
  const res = await fetch(path, { cache: "no-store" });
  if (!res.ok) throw new Error((LANG === "ar" ? "تعذّر تحميل الملف: " : "Could not load the file: ") + path + " (" + res.status + ")");
  return res.json();
}

function isPageApproved(page) {
  return !!(page && page.teacher_review && page.teacher_review.status === "approved");
}
function approvedPages(book) {
  return (book.pages || []).filter(isPageApproved);
}

function toArabicDigits(n) {
  return String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
}

/* Removes Arabic tashkeel, so "رَهِيمٌ" and "رهيم" can be matched as the same word */
const DIACRITICS = /[ً-ْٰـ]/g;
function plain(t) { return (t || "").replace(DIACRITICS, ""); }

function showError(msg) {
  const box = document.getElementById("error");
  if (!box) return;
  box.textContent = msg;
  box.hidden = false;                       // role="alert" → read out at once
}

function el(tag, attrs, text) {
  const e = document.createElement(tag);
  for (const k in attrs || {}) e.setAttribute(k, attrs[k]);
  if (text !== undefined && text !== null) e.textContent = text;
  return e;
}

/* Does this book page have an English version? */
function hasEnglish(page) {
  return !!(page && page.en && page.en.easy_read_text);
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

/* =====================================================================
   3. index.html: BOOKSHELF
   Only books with at least one teacher-approved page are shown.
   ===================================================================== */
const shelf = { books: [] };

async function initIndex() {
  applyLanguage();
  setupLanguageButton(renderShelf, "shelf-heading");
  try {
    const data = await loadJSON("books/books.json");
    for (const entry of data.books) {
      try { shelf.books.push(await loadJSON("books/" + entry.file)); }
      catch (e) { /* a broken book file is skipped, the others still show */ }
    }
  } catch (e) {
    showError(e.message);
  }
  renderShelf();
}

function renderShelf() {
  document.title = T().indexTitle;
  const list = document.getElementById("book-list");
  list.innerHTML = "";
  let shown = 0;
  for (const book of shelf.books) {
    if (approvedPages(book).length === 0) continue;        // never show unapproved books
    const title = LANG === "en" && book.title_en ? book.title_en : book.title;
    const li = el("li");
    const a = el("a", {
      href: "reader.html?book=" + encodeURIComponent(book.book_id),
      lang: LANG === "en" && book.title_en ? "en" : "ar",
      class: "group block rounded-[28px]"
    });
    // The cover looks like a book: a thick plum spine on the side where the book opens,
    // sitting on the story's yellow. The title is written under it, so the image is decorative (alt="").
    const cover = el("div", { class: "overflow-hidden rounded-e-[24px] rounded-s-lg border-[3px] border-ink border-s-[18px] border-s-plum bg-white shadow-[0_12px_0_var(--color-marigold)] group-hover:shadow-[0_12px_0_var(--color-ink)]" });
    if (book.cover) cover.appendChild(el("img", { src: book.cover, alt: "", class: "block w-full aspect-square object-cover" }));
    a.appendChild(cover);
    a.appendChild(el("span", { class: "mt-6 block text-center text-3xl font-extrabold group-hover:underline underline-offset-8" }, title));
    li.appendChild(a);
    list.appendChild(li);
    shown++;
  }
  if (shown === 0) list.appendChild(el("li", { class: "text-2xl font-bold text-bark" }, T().noBooks));
}

/* =====================================================================
   4. reader.html: THE CHILD'S READER
   ===================================================================== */
const reader = { book: null, pages: [], index: 0, settings: loadSettings(), voices: [] };
const TEXT_SIZES = ["text-2xl", "text-3xl", "text-4xl", "text-5xl"];

async function initReader() {
  applyLanguage();
  const id = new URLSearchParams(location.search).get("book");
  if (!id || !/^[a-z0-9-]+$/.test(id)) { showError(T().noBook); return; }
  try {
    reader.book = await loadJSON("books/" + id + ".json");
  } catch (e) { showError(e.message); return; }

  reader.pages = approvedPages(reader.book);              // the publication rule
  if (reader.pages.length === 0) { showError(T().notReady); return; }

  document.getElementById("btn-next").addEventListener("click", () => goTo(reader.index + 1));
  document.getElementById("btn-back").addEventListener("click", () => goTo(reader.index - 1));
  document.getElementById("btn-listen").addEventListener("click", toggleListen);

  // Arrow keys follow the reading direction:
  // Arabic (right to left): Left = Next, Right = Back. English: the other way round.
  document.addEventListener("keydown", e => {
    if (document.querySelector("dialog[open]")) return;   // the Settings dialog handles its own keys
    const t = e.target;
    const tag = (t.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || t.isContentEditable) return;
    const forward = LANG === "ar" ? "ArrowLeft" : "ArrowRight";
    const backward = LANG === "ar" ? "ArrowRight" : "ArrowLeft";
    if (e.key === forward) { e.preventDefault(); goTo(reader.index + 1); }
    if (e.key === backward) { e.preventDefault(); goTo(reader.index - 1); }
  });

  setupLanguageButton(() => { stopSpeech(); render(false); }, "page-heading");
  setupVoices();
  setupSettings();
  render(false);
}

function goTo(i) {
  if (i < 0 || i >= reader.pages.length) return;
  stopSpeech();                                            // never keep talking on a new page
  reader.index = i;
  render(true);
}

/* Which language the CONTENT of this page is shown in
   (English only if the page has an English version). */
function contentLang(page) {
  return LANG === "en" && hasEnglish(page) ? "en" : "ar";
}

/* The text the child sees: the teacher's edit first, then tashkeel or plain Easy-Read */
function childText(page, lang, withTashkeel) {
  const tr = page.teacher_review || {};
  if (lang === "en") return tr.edited_text_en || page.en.easy_read_text;
  if (tr.edited_text) return tr.edited_text;
  if (withTashkeel && page.easy_read_tashkeel) return page.easy_read_tashkeel;
  return page.easy_read_text;
}

function render(moveFocus) {
  const page = reader.pages[reader.index];
  const total = reader.pages.length;
  const lang = contentLang(page);
  const book = reader.book;

  // Title and buttons in the chosen language
  const title = LANG === "en" && book.title_en ? book.title_en : book.title;
  document.title = title + " – " + T().appName;
  const h1 = document.getElementById("book-title");
  h1.textContent = title;
  h1.lang = LANG === "en" && book.title_en ? "en" : "ar";
  // (The arrows on Back/Next are mirrored by CSS in Arabic, so they always point the way the page turns.)

  // English chosen but this book has no English → say so (once, politely)
  const note = document.getElementById("lang-note");
  note.hidden = !(LANG === "en" && !hasEnglish(page));
  note.textContent = T().noEnglish;

  // Picture at the top, with its alt text in the content language
  const img = document.getElementById("page-image");
  if (page.image && page.image.src) {
    img.src = page.image.src;
    img.alt = (lang === "en" ? page.en.image_alt : page.image.alt) || "";
    img.lang = lang;
    img.hidden = false;
  } else {
    img.hidden = true;
  }

  renderText(page, lang);
  renderQuestion(page, lang);

  // "صفحة ٣ من ٦" / "Page 3 of 6": shown under the text, and in the page heading
  const progress = T().pageOf(reader.index + 1, total);
  document.getElementById("progress").textContent = progress;
  document.getElementById("page-heading").textContent = progress;
  // One dot per page: read pages plum, this page yellow and bigger, pages to come empty
  const dots = document.getElementById("dots");
  dots.innerHTML = "";
  for (let i = 0; i < total; i++) {
    const cls = i === reader.index ? "w-6 h-6 bg-marigold" : i < reader.index ? "w-4 h-4 bg-plum" : "w-4 h-4 bg-white";
    dots.appendChild(el("span", { class: "self-center rounded-full border-[3px] border-ink " + cls }));
  }

  document.getElementById("btn-back").disabled = reader.index === 0;
  document.getElementById("btn-next").disabled = reader.index === total - 1;

  // After a page turn, focus goes to the page heading so screen readers start at the top
  if (moveFocus) document.getElementById("page-heading").focus();
}

/* One sentence per line. Each symbol is shown next to the sentence that has its word.
   Symbols are aria-hidden: the word is already in the sentence, so a screen reader
   shouldn't read it twice (like a decorative image in a PDF). */
function renderText(page, lang) {
  const box = document.getElementById("page-text");
  box.innerHTML = "";
  box.lang = lang;
  box.dir = lang === "ar" ? "rtl" : "ltr";
  const size = TEXT_SIZES[reader.settings.textSize] || TEXT_SIZES[2];
  const text = childText(page, lang, reader.settings.tashkeel);
  const lines = text.split("\n").map(s => s.trim()).filter(Boolean);
  const showSymbols = reader.settings.symbols && (page.symbols || []).length > 0;
  const unused = showSymbols ? page.symbols.slice() : [];

  // With symbols: a 2-column grid. Column 1 = the symbols of each sentence, column 2 = the sentence.
  // Every sentence starts at the same place, so the layout is the same on every line and every page
  // (predictable layouts are easier for children with cognitive disabilities).
  box.className = "mt-10 " + (showSymbols ? "grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-5" : "flex flex-col gap-5");

  for (const line of lines) {
    if (showSymbols) {
      // symbols whose word is in this sentence (each symbol only once per page)
      const here = [];
      for (let i = unused.length - 1; i >= 0; i--) {
        const s = unused[i];
        const word = lang === "en" ? (s.term_en || "").toLowerCase() : plain(s.term);
        const hay = lang === "en" ? line.toLowerCase() : plain(line);
        if (word && hay.includes(word)) { here.unshift(s); unused.splice(i, 1); }
      }
      const syms = el("div", { class: "flex gap-2", "aria-hidden": "true" });
      for (const s of here) {
        const fig = el("span", { class: "flex flex-col items-center w-20 rounded-2xl bg-white border-[3px] border-ink px-1 pt-1" });
        fig.appendChild(el("img", { src: s.src, alt: "", class: "w-16 h-16" }));
        fig.appendChild(el("span", { class: "text-base font-bold leading-7 text-center" }, lang === "en" ? s.term_en : s.term));
        syms.appendChild(fig);
      }
      box.appendChild(syms);                       // an empty cell keeps the sentences lined up
    }
    box.appendChild(el("p", { class: "story-text " + size }, line));
  }
}

/* One simple question with two big answer buttons. Kind feedback, try again as often as you like. */
function renderQuestion(page, lang) {
  const box = document.getElementById("question");
  box.innerHTML = "";
  const q = lang === "en" ? (page.en.questions || [])[0] : (page.questions || [])[0];
  if (!q) { box.hidden = true; return; }
  box.hidden = false;
  box.lang = lang;
  const fs = el("fieldset", { class: "rounded-[28px] border-[3px] border-ink bg-white px-5 pb-5" });
  fs.appendChild(el("legend", { class: "px-3 text-3xl font-extrabold" }, q.question));
  const row = el("div", { class: "flex flex-wrap gap-4 mt-3" });
  const feedback = el("p", { role: "status", class: "mt-5 text-2xl font-extrabold min-h-8" });
  const buttons = [];
  q.options.forEach((opt, i) => {
    const b = el("button", {
      type: "button",
      class: "btn-chunky min-w-24 min-h-16 px-8 rounded-2xl bg-paper text-ink text-2xl font-extrabold"
    }, opt);
    b.addEventListener("click", () => {
      const right = i === q.correct_answer;
      feedback.textContent = right ? q.feedback_correct : q.feedback_incorrect;
      // the right answer turns teal; a wrong answer changes nothing, so the child simply tries again
      if (right) b.classList.add("!bg-teal", "!text-white");
    });
    buttons.push(b);
    row.appendChild(b);
  });
  fs.appendChild(row);
  fs.appendChild(feedback);
  box.appendChild(fs);
}

/* ---------- Listen: browser Web Speech API (prototype stand-in for SILMA TTS) ---------- */
function setupVoices() {
  if (!("speechSynthesis" in window)) return;
  const load = () => { reader.voices = speechSynthesis.getVoices(); };
  load();
  speechSynthesis.addEventListener("voiceschanged", load);   // some browsers load voices later
}

function voiceFor(lang) {
  return reader.voices.find(v => v.lang && v.lang.toLowerCase().startsWith(lang)) || null;
}

/* ---------- Listen, part 1: the RECORDED voice (made once in Colab, Stage 9c) ----------
   If the page has an MP3 for this language (page.audio.ar / page.audio.en), we play it:
   it sounds much more natural than the browser voice.
   We do NOT play it when the teacher edited that page's text, because the recording
   would then say different words from the ones on the screen. */
let currentAudio = null;                                  // the MP3 that is playing now (or null)

function recordedAudioFor(page, lang) {
  const tr = page.teacher_review || {};
  const edited = lang === "en" ? tr.edited_text_en : tr.edited_text;
  if (edited) return null;                                // text changed → recording no longer matches
  return (page.audio && page.audio[lang]) || null;        // e.g. "audio/to-the-city/p1-ar.mp3"
}

function toggleListen() {
  const btn = document.getElementById("btn-listen");
  const msg = document.getElementById("speech-msg");
  msg.textContent = "";
  if (btn.getAttribute("aria-pressed") === "true") { stopSpeech(); return; }   // pressing again stops
  const page = reader.pages[reader.index];
  const lang = contentLang(page);

  // 1) Try the recorded voice first
  const src = recordedAudioFor(page, lang);
  if (src) {
    const audio = new Audio(src);
    currentAudio = audio;
    btn.setAttribute("aria-pressed", "true");
    audio.onended = () => { currentAudio = null; btn.setAttribute("aria-pressed", "false"); };
    // If the file is missing or can't play, quietly use the browser voice instead
    audio.onerror = () => { if (currentAudio === audio) { currentAudio = null; btn.setAttribute("aria-pressed", "false"); speakWithBrowser(page, lang); } };
    audio.play().catch(() => audio.onerror());            // play() can be refused, e.g. by some phones
    return;                                               // plays the CURRENT page only
  }
  // 2) No recording (or the teacher edited the text): use the browser voice
  speakWithBrowser(page, lang);
}

/* ---------- Listen, part 2: the browser voice (Web Speech API) ---------- */
function speakWithBrowser(page, lang) {
  const btn = document.getElementById("btn-listen");
  const msg = document.getElementById("speech-msg");
  if (!("speechSynthesis" in window)) { msg.textContent = T().noSpeech; return; }
  const voice = voiceFor(lang);
  if (!voice) { msg.textContent = lang === "ar" ? LABELS.ar.noVoice : LABELS.en.noVoice; return; }
  // Arabic is read WITH tashkeel when there is no teacher edit: it helps the voice pronounce words correctly
  const u = new SpeechSynthesisUtterance(childText(page, lang, true).replace(/\n/g, " "));
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = 0.85;                                          // a little slower for young readers
  u.onend = u.onerror = () => btn.setAttribute("aria-pressed", "false");
  btn.setAttribute("aria-pressed", "true");
  speechSynthesis.speak(u);                               // reads the CURRENT page only
}

/* Stops BOTH kinds of voice: the recorded MP3 and the browser voice */
function stopSpeech() {
  if (currentAudio) {                                     // stop the recorded voice
    const a = currentAudio;
    currentAudio = null;                                  // set first, so its onerror doesn't start the browser voice
    a.pause();
  }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  const btn = document.getElementById("btn-listen");
  if (btn) btn.setAttribute("aria-pressed", "false");
}

/* ---------- Adult Settings dialog ----------
   <dialog> + showModal() traps focus inside, Escape closes it, and we return focus
   to the Settings button. Settings are saved in localStorage. */
function setupSettings() {
  const dlg = document.getElementById("settings");
  const open = document.getElementById("btn-settings");
  const size = document.getElementById("set-size");
  const tash = document.getElementById("set-tashkeel");
  const sym = document.getElementById("set-symbols");

  open.addEventListener("click", () => {
    // fill the size names in the current language
    T().sizes.forEach((name, i) => { size.options[i].textContent = name; });
    size.value = reader.settings.textSize;
    tash.checked = reader.settings.tashkeel;
    sym.checked = reader.settings.symbols;
    document.getElementById("tashkeel-row").hidden = LANG !== "ar";   // tashkeel is only for Arabic
    renderCredits();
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

/* Book credits (CC BY asks us to name the authors and say what we changed) */
function renderCredits() {
  const box = document.getElementById("credits");
  box.innerHTML = "";
  const c = (reader.book && reader.book.copyright) || {};
  const rows = [[T().writtenBy, c.author], [T().illustratedBy, c.illustrator], [T().translatedBy, c.translator],
                [T().licence, c.license], [T().source, c.source]];
  const dl = el("dl", { class: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1" });
  for (const [k, v] of rows) {
    if (!v) continue;
    dl.appendChild(el("dt", { class: "font-bold" }, k));
    dl.appendChild(el("dd", { lang: "en", dir: "ltr", class: "text-start" }, v));
  }
  box.appendChild(dl);
  box.appendChild(el("p", { class: "mt-2" }, T().adapted));
  box.appendChild(el("p", { class: "mt-2 text-base" }, T().symbolsCredit));
}

/* =====================================================================
   5. review.html: TEACHER REVIEW (demo, no login)
   Approvals and edits are kept in this browser (localStorage). They reach the
   website only when the teacher exports the JSON and uploads it to GitHub.
   ===================================================================== */
/* Each status has one colour, used for the badge and the thick stripe on the side of the page card */
const LABEL_STYLES = {
  "TEACHER APPROVED": { badge: "bg-leaf text-white border-leaf", stripe: "border-s-leaf" },
  "REJECTED":         { badge: "bg-white text-ink border-ink", stripe: "border-s-bark" },
  "FLAGGED":          { badge: "bg-alarm text-white border-alarm", stripe: "border-s-alarm" },
  "AI VERIFIED":      { badge: "bg-teal text-white border-teal", stripe: "border-s-teal" },
  "PENDING":          { badge: "bg-marigold text-ink border-ink", stripe: "border-s-marigold" }
};

/* Did any AI check flag this page? (meaning, picture or English) */
function isFlagged(page) {
  const mc = (page.meaning_check || {}).status;
  const ic = (page.image || {}).image_check;
  const ec = ((page.en || {}).check || {}).status;
  return mc === "FLAGGED" || mc === "FAIL" || ic === "FLAGGED" || ec === "FLAGGED";
}

/* Status label shown to teachers */
function reviewLabel(page) {
  const t = page.teacher_review ? page.teacher_review.status : "pending";
  if (t === "approved") return "TEACHER APPROVED";
  if (t === "rejected") return "REJECTED";
  if (isFlagged(page)) return "FLAGGED";
  if ((page.meaning_check || {}).status === "PASS") return "AI VERIFIED";
  return "PENDING";
}

const review = { list: [], book: null };

function storeKey() { return "sahlread-review-" + review.book.book_id; }

/* Load the teacher's saved work for this book, but only if it belongs to the SAME
   pipeline run (if the book was made again in Colab, old approvals don't apply). */
function loadReviewStore() {
  try {
    const s = JSON.parse(localStorage.getItem(storeKey()));
    if (s && s.generated_at === ((review.book.pipeline || {}).generated_at || "")) return s.reviews || {};
  } catch (e) { /* ignore */ }
  return {};
}
function saveReviewStore() {
  const reviews = {};
  for (const p of review.book.pages) reviews[p.page_id] = p.teacher_review;
  try {
    localStorage.setItem(storeKey(), JSON.stringify({
      generated_at: (review.book.pipeline || {}).generated_at || "", reviews }));
  } catch (e) { /* storage blocked: changes live until the page is closed */ }
}

async function initReview() {
  applyLanguage();
  setupLanguageButton(() => { fillBookSelect(); renderReview(); }, "review-title");
  try {
    review.list = (await loadJSON("books/books.json")).books;
  } catch (e) { showError(e.message); return; }
  if (review.list.length === 0) return;

  const wanted = new URLSearchParams(location.search).get("book");
  const entry = review.list.find(b => b.book_id === wanted) || review.list[0];
  const select = document.getElementById("book-select");
  select.addEventListener("change", () => {
    history.replaceState(null, "", "?book=" + encodeURIComponent(select.value));
    openBook(select.value);
  });
  document.getElementById("btn-export").addEventListener("click", exportBook);
  document.getElementById("btn-discard").addEventListener("click", discardChanges);
  // Read every book's title first, so the book list shows real titles, not file IDs
  await Promise.all(review.list.map(async b => {
    try {
      const bk = await loadJSON("books/" + b.file);              // open the book file
      review.titles[b.book_id] = { ar: bk.title, en: bk.title_en }; // remember its titles
    } catch (e) { /* if a book can't load, the list shows its ID instead */ }
  }));
  await openBook(entry.book_id);
}

/* The book picker: titles are only known after loading, so we keep them in review.titles */
review.titles = {};
function fillBookSelect() {
  const select = document.getElementById("book-select");
  const current = select.value;
  select.innerHTML = "";
  for (const b of review.list) {
    const t = review.titles[b.book_id] || {};
    const name = (LANG === "en" && t.en) ? t.en : (t.ar || b.book_id);
    select.appendChild(el("option", { value: b.book_id }, name));
  }
  if (current) select.value = current;
}

async function openBook(id) {
  const entry = review.list.find(b => b.book_id === id);
  document.getElementById("error").hidden = true;
  try { review.book = await loadJSON("books/" + entry.file); }
  catch (e) { showError(e.message); return; }
  review.titles[id] = { ar: review.book.title, en: review.book.title_en };
  // Put the teacher's saved work (this browser) on top of the file
  const saved = loadReviewStore();
  for (const p of review.book.pages) {
    p.teacher_review = Object.assign(
      { status: "pending", edited_text: null, edited_text_en: null, comments: "", reviewed_at: null },
      p.teacher_review || {}, saved[p.page_id] || {});
  }
  fillBookSelect();
  document.getElementById("book-select").value = id;
  document.getElementById("export-help").hidden = true;
  renderReview();
}

function updateSummary() {
  const pages = review.book.pages;
  document.getElementById("summary").textContent =
    T().approvedCount(pages.filter(isPageApproved).length, pages.length);
}

function renderReview() {
  if (!review.book) return;
  document.title = T().reviewTitle + " – " + T().appName;
  updateSummary();
  const list = document.getElementById("review-list");
  list.innerHTML = "";
  for (const page of review.book.pages) list.appendChild(reviewCard(page));
}

/* Small helper: a labelled block of read-only information */
function infoBlock(title, children, extraClass) {
  const s = el("section", { class: "rounded-2xl border-[3px] border-ink/20 p-4 " + (extraClass || "") });
  s.appendChild(el("h3", { class: "text-xl font-extrabold mb-2" }, title));
  for (const c of children) s.appendChild(c);
  return s;
}

/* Status of one AI check, e.g. "PASS · Attempts: 1 · Model: gemini-3.5-flash-lite" */
function checkLine(check, label) {
  const c = check || {};
  const bad = c.status === "FLAGGED" || c.status === "FAIL";
  const p = el("p", { class: "flex flex-wrap gap-x-6 gap-y-1 text-lg " + (bad ? "text-alarm font-bold" : "") });
  p.appendChild(el("span", { class: "font-bold" }, label + ": " + (c.status || "-")));
  if (c.attempts) p.appendChild(el("span", {}, T().attempts + ": " + c.attempts));
  if (c.model) {
    const m = el("span", {}, T().model + ": ");
    m.appendChild(el("span", { lang: "en", dir: "ltr" }, c.model));     // model names are English
    p.appendChild(m);
  }
  return p;
}

function reviewCard(page) {
  const n = T().page(page.page_number);
  const tr = page.teacher_review;
  const label = reviewLabel(page);
  const card = el("article", {
    class: "rounded-[28px] bg-white p-6 border-[3px] border-ink border-s-[14px] " + LABEL_STYLES[label].stripe,
    "aria-labelledby": "h-" + page.page_id
  });

  // ---- heading + status badge ----
  const head = el("div", { class: "flex flex-wrap items-center gap-4 mb-4" });
  head.appendChild(el("h2", { id: "h-" + page.page_id, class: "text-4xl font-extrabold" }, n));
  head.appendChild(el("span", { dir: "ltr", lang: "en", class: "rounded-full border-[3px] px-4 py-1 text-lg font-bold " + LABEL_STYLES[label].badge }, label));
  card.appendChild(head);

  // ---- pictures: original and edited side by side ----
  const im = page.image || {};
  const pics = el("div", { class: "grid gap-6 md:grid-cols-2 mb-6" });
  if (im.original_src) {
    const f1 = el("figure", { class: "flex flex-col gap-2" });
    f1.appendChild(el("img", { src: im.original_src, alt: T().originalPicAlt(page.page_number), class: "w-full rounded-2xl border-[3px] border-ink/20" }));
    f1.appendChild(el("figcaption", { class: "text-xl font-bold" }, T().originalPic));
    pics.appendChild(f1);
  }
  const f2 = el("figure", { class: "flex flex-col gap-2" });
  if (im.src) f2.appendChild(el("img", { src: im.src, alt: im.alt || "", lang: "ar", class: "w-full rounded-2xl border-[3px] border-ink/20" }));
  const cap = el("figcaption", { class: "flex flex-col gap-1" });
  cap.appendChild(el("span", { class: "text-xl font-bold" }, T().editedPic));
  if (im.image_check) cap.appendChild(checkLine({ status: im.image_check }, T().pictureCheck));
  if (im.adapted === false) cap.appendChild(el("span", { class: "text-lg" }, T().notAdapted));
  if (im.image_feedback) cap.appendChild(el("span", { class: "text-lg", lang: "en", dir: "ltr" }, im.image_feedback));
  const alt = el("p", { class: "text-lg" });
  alt.appendChild(el("b", {}, T().altTitle + ": "));
  alt.appendChild(el("span", { lang: "ar", dir: "rtl" }, im.alt || "-"));
  cap.appendChild(alt);
  f2.appendChild(cap);
  pics.appendChild(f2);
  card.appendChild(pics);

  // ---- Arabic text: original (read-only) and Easy-Read (editable) ----
  const cols = el("div", { class: "grid gap-6 md:grid-cols-2" });
  // Original text: one line per page of the original book, with the page numbers it came from
  const origKids = [];
  if ((page.source_pages || []).length) origKids.push(el("p", { class: "text-lg font-bold text-bark mb-2" }, T().fromPages(page.source_pages)));
  origKids.push(el("p", { lang: "ar", dir: "rtl", class: "text-2xl leading-loose whitespace-pre-line" }, page.original_text));
  cols.appendChild(infoBlock(T().originalText, origKids));

  const easy = el("section", { class: "rounded-2xl bg-[#FFF4D6] border-[3px] border-marigold p-4" });
  const taId = "ta-" + page.page_id;
  easy.appendChild(el("label", { for: taId, class: "block text-xl font-bold mb-2" }, T().easyText));
  const ta = el("textarea", { id: taId, lang: "ar", dir: "rtl", rows: "6", "aria-describedby": "note-" + page.page_id,
    class: "w-full rounded-xl border-[3px] border-ink p-3 text-2xl leading-loose bg-white" });
  ta.value = tr.edited_text || page.easy_read_text || "";
  easy.appendChild(ta);
  easy.appendChild(el("p", { id: "note-" + page.page_id, class: "mt-2 text-lg" }, T().editNote));
  if (page.easy_read_tashkeel) {
    easy.appendChild(el("p", { class: "mt-3 text-lg font-bold" }, T().tashkeelPreview));
    easy.appendChild(el("p", { lang: "ar", dir: "rtl", class: "text-2xl leading-loose whitespace-pre-line" }, page.easy_read_tashkeel));
  }
  cols.appendChild(easy);
  card.appendChild(cols);

  // ---- AI meaning check ----
  const mc = page.meaning_check || {};
  const mcKids = [checkLine(mc, T().result)];
  if (mc.feedback) mcKids.push(el("p", { class: "text-lg", lang: "en", dir: "ltr" }, T().feedback + ": " + mc.feedback));
  card.appendChild(infoBlock(T().meaningCheck, mcKids, "mt-6" + (mc.status === "FLAGGED" ? " border-alarm" : "")));

  // ---- symbols ----
  if ((page.symbols || []).length) {
    const row = el("ul", { class: "flex flex-wrap gap-4" });
    for (const s of page.symbols) {
      const li = el("li", { class: "flex flex-col items-center rounded-xl border-[3px] border-ink/20 p-2 bg-white" });
      li.appendChild(el("img", { src: s.src, alt: "", class: "w-16 h-16" }));
      li.appendChild(el("span", { lang: "ar", class: "text-xl" }, s.term));
      if (s.term_en) li.appendChild(el("span", { lang: "en", class: "text-lg" }, s.term_en));
      row.appendChild(li);
    }
    card.appendChild(infoBlock(T().symbolsTitle, [row], "mt-6"));
  }

  // ---- questions (Arabic and English), ✓ marks the right answer ----
  const qKids = [];
  const qLine = (q, lang) => {
    if (!q) return;
    const p = el("p", { lang, dir: lang === "ar" ? "rtl" : "ltr", class: "text-xl" });
    p.appendChild(el("b", {}, q.question + " "));
    p.appendChild(document.createTextNode(q.options.map((o, i) => (i === q.correct_answer ? "✓ " : "") + o).join(" / ")));
    qKids.push(p);
  };
  qLine((page.questions || [])[0], "ar");
  if (hasEnglish(page)) qLine((page.en.questions || [])[0], "en");
  if (qKids.length) card.appendChild(infoBlock(T().questionTitle, qKids, "mt-6"));

  // ---- English version (editable) ----
  const en = el("section", { class: "mt-6 rounded-2xl border-[3px] p-4 " + (((page.en || {}).check || {}).status === "FLAGGED" ? "border-alarm" : "border-ink/20") });
  en.appendChild(el("h3", { class: "text-xl font-bold mb-2" }, T().englishTitle));
  if (hasEnglish(page)) {
    const enId = "ta-en-" + page.page_id;
    en.appendChild(el("label", { for: enId, class: "block text-lg font-bold mb-1" }, T().englishText));
    const taEn = el("textarea", { id: enId, lang: "en", dir: "ltr", rows: "5",
      class: "w-full rounded-xl border-[3px] border-ink p-3 text-xl bg-white" });
    taEn.value = tr.edited_text_en || page.en.easy_read_text;
    en.appendChild(taEn);
    const ea = el("p", { class: "mt-2 text-lg" });
    ea.appendChild(el("b", {}, T().englishAlt + ": "));
    ea.appendChild(el("span", { lang: "en", dir: "ltr" }, page.en.image_alt || "-"));
    en.appendChild(ea);
    en.appendChild(checkLine(page.en.check, T().englishCheck));
    if ((page.en.check || {}).feedback) en.appendChild(el("p", { class: "text-lg", lang: "en", dir: "ltr" }, T().feedback + ": " + page.en.check.feedback));
    taEn.addEventListener("change", () => {
      const v = taEn.value.trim();
      tr.edited_text_en = v && v !== page.en.easy_read_text.trim() ? v : null;   // null = no edit
      saveReviewStore();
      status.textContent = T().savedEdit;
    });
  } else {
    en.appendChild(el("p", { class: "text-lg" }, T().noEnglishVersion));
  }
  card.appendChild(en);

  // ---- teacher comments ----
  const cId = "cm-" + page.page_id;
  const cBox = el("div", { class: "mt-6" });
  cBox.appendChild(el("label", { for: cId, class: "block text-xl font-bold mb-2" }, T().comments));
  const cm = el("textarea", { id: cId, rows: "2",
    class: "w-full rounded-xl border-[3px] border-ink p-3 text-xl bg-white" });
  cm.value = tr.comments || "";
  cBox.appendChild(cm);
  card.appendChild(cBox);

  // ---- decision buttons + a status message read by screen readers ----
  const actions = el("div", { class: "mt-6 flex flex-wrap gap-4" });
  const status = el("p", { role: "status", class: "mt-4 text-xl font-bold min-h-8" });
  const btnClass = "min-w-16 min-h-16 px-6 rounded-2xl text-2xl font-bold ";
  const decide = (newStatus, msg) => {
    tr.status = newStatus;
    tr.reviewed_at = newStatus === "pending" ? null : new Date().toISOString();
    saveReviewStore();
    // redraw this card (its label and colours change), keep focus on the same button
    const fresh = reviewCard(page);
    card.replaceWith(fresh);
    updateSummary();
    const again = fresh.querySelector('[data-action="' + newStatus + '"]') || fresh.querySelector("[data-action]");
    if (again) again.focus();
    fresh.querySelector('[role="status"]').textContent = msg;
  };
  const approve = el("button", { type: "button", "data-action": "approved", class: btnClass + "btn-chunky bg-leaf text-white" }, "✓ " + T().approve);
  approve.addEventListener("click", () => decide("approved", T().nowApproved(n)));
  const reject = el("button", { type: "button", "data-action": "rejected", class: btnClass + "btn-chunky bg-white text-ink" }, "✗ " + T().reject);
  reject.addEventListener("click", () => decide("rejected", T().nowRejected(n)));
  actions.appendChild(approve);
  actions.appendChild(reject);
  if (tr.status !== "pending") {
    const back = el("button", { type: "button", "data-action": "pending", class: btnClass + "bg-transparent text-ink underline underline-offset-4" }, T().toPending);
    back.addEventListener("click", () => decide("pending", T().nowPending(n)));
    actions.appendChild(back);
  }
  // The button for the current decision is marked as pressed
  approve.setAttribute("aria-pressed", String(tr.status === "approved"));
  reject.setAttribute("aria-pressed", String(tr.status === "rejected"));
  card.appendChild(actions);
  card.appendChild(status);

  // Saving edits: when a text box loses focus after a change
  ta.addEventListener("change", () => {
    const v = ta.value.trim();
    tr.edited_text = v && v !== (page.easy_read_text || "").trim() ? v : null;   // null = no edit
    saveReviewStore();
    status.textContent = T().savedEdit;
  });
  cm.addEventListener("change", () => {
    tr.comments = cm.value.trim();
    saveReviewStore();
    status.textContent = T().savedEdit;
  });
  return card;
}

/* Download the whole book with the teacher's decisions, ready to replace books/<id>.json */
function exportBook() {
  if (!review.book) return;
  const book = JSON.parse(JSON.stringify(review.book));          // a copy, so nothing on screen changes
  const approved = book.pages.filter(isPageApproved).length;
  book.approval_status = approved === 0 ? "pending" : approved === book.pages.length ? "approved" : "partial";
  const file = book.book_id + ".json";
  const blob = new Blob([JSON.stringify(book, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = el("a", { href: url, download: file });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  // Clear, honest instructions: the browser can't change GitHub by itself
  const help = document.getElementById("export-help");
  help.innerHTML = "";
  help.appendChild(el("p", { class: "font-bold" }, T().exportedTitle));
  const ol = el("ol", { class: "list-decimal ms-8 mt-2 flex flex-col gap-1" });
  for (const step of T().exportSteps(file)) ol.appendChild(el("li", {}, step));
  help.appendChild(ol);
  help.hidden = false;
  announce(T().exportedTitle);                                    // screen readers hear that it worked
}

function discardChanges() {
  if (!review.book) return;
  if (!window.confirm(T().discardConfirm)) return;
  try { localStorage.removeItem(storeKey()); } catch (e) { /* ignore */ }
  openBook(review.book.book_id).then(() => announce(T().discarded));
}

/* =====================================================================
   6. START THE RIGHT PAGE
   ===================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  const p = document.body.dataset.page;
  if (p === "index") initIndex();
  if (p === "reader") initReader();
  if (p === "review") initReview();
});
