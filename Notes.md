# SahlRead – Decisions and notes (for the deck and README)

## Story
- Demo story: "العقاب" by Adelheid Marie Bwire, illustrated by Melany Pietersen,
  from Global Storybooks (African Storybook), CC BY 3.0. Book id: greedy-rahim. 6 pages.
- Adapted into Easy-Read Arabic by SahlRead (CC BY requires saying changes were made).

## Pipeline (Colab)
- Rewrite model: gemini-3.6-flash (fallbacks 3.5-flash, 3-flash-preview).
- Meaning check: a DIFFERENT model (gemini-3.5-flash-lite) so the check is independent.
- Result: all 6 pages PASSED the meaning check on the first try (0 flagged).
- Human fix: Gemini's story map said the narrator was Rahim's "brother"; the story doesn't
  say boy or girl, so I changed it to "one of Rahim's siblings".
- Teacher-review example: p4 "ألن تعاقبي رهيم؟" became "هل تعاقبين رهيم؟" (AI passed it;
  a teacher might improve it to "هل ستعاقبين رهيم؟").
- Quota: free tier ran out for the main models, so tashkeel/symbols used flash-lite
  AFTER the rewrite + meaning check were finished (independence kept).
- Tashkeel check: code removes the diacritics and confirms the letters didn't change.

## Symbols (ARASAAC, checked by eye)
- "الأطفال": first symbol showed ONE child → replaced with a group symbol (ID 6975).
- "الأخ": every ARASAAC option looked like "son" → removed (a confusing symbol is worse than none).
- "يعتذر": Arabic search found nothing → found "sorry" (ID 11625) in English; added to p6 only,
  not p3 (where Rahim does NOT apologise), so the picture never contradicts the text.

## Pictures
- Character sheet first (Mama in teal hijab and dress, Rahim in red stripes,
  small Younger Brother in yellow), then each page made from it for consistency.
- Mama redesigned with a hijab and long dress so Arab children recognise her as a mother.
- p1–p5 made with Qwen-Image-2.1 on Hugging Face; p6 made with Gemini after the
  free daily GPU limit ran out.
- Prompt lesson: say exactly who is in the picture ("Exactly TWO people… Mama is NOT
  in this picture") or the AI copies everyone from the reference image (p2 had 2 younger brothers).
- Alt text: Gemini wrote it by looking at each picture; I checked all 6 by hand. Fixed p6 (missed that Rahim apologises) and p2 (brother is shouting, matching the story).
- Questions: AI made one per page; I checked them by hand. Replaced p6 ("who knows what happened?") with "ماذا يفعل رهيم؟ → يعتذر" so the last question checks the story's lesson.
- Feedback: made the same on every page and gender-neutral ("إجابة رائعة!" / "هيا نحاول مرة أخرى!"), because the AI used masculine forms and changed the wording on each page.

## Second book: يوم تركت المنزل ذاهباً إلى المدينة (to-the-city)
- "The day I left home for the city" by Lesley Koyi and Ursula Nafula, illustrated by Brian Wambi,
  translated by Maged Hassan. Global Storybooks / African Storybook, CC BY 4.0. Level 3 (harder text),
  chosen to show a bigger Easy-Read difference than العقاب (Level 2).
- 16 PDF pages joined 2 → 1 into 8 SahlRead pages. The teacher uploads the PDF with the Stage 1 upload button.
- All 8 pages passed the independent meaning check. English passed too. 16 recorded voice files (Arabic + English).
- Human fixes after the first run: the HUMAN FIX alt-text cell from العقاب had been run on this book by mistake
  (alt text mentioned رهيم) → cleared and rewritten. The story map called the boy «الراوي» → changed to «الصبي».
  p4 grammar «نقود» → «نقودًا». Lesson: never run a book-specific HUMAN FIX cell on another book.
- Picture check FLAGGED p4 correctly: the edit emptied the bus, but the text says it is full → the original picture is used.
- p8: the picture check passed the edit, but the edit removed the caller (named in the text) and the man on crutches
  → the original picture is used. Lesson: the picture check misses things that are removed; a person must look.
- Symbols checked by eye: «الصبي» had a hopscotch picture (ARASAAC 10282) → boy symbol 7176. «المدينة» had a
  village picture (2823) → relabelled «قرية» (the pages say القرية / قريته). «الأطفال» one boy → group 6975.
- Cover: cropped the picture out of the Global Storybooks title page (no flag or text).

## Reader: recorded voice
- Listen now plays the recorded MP3 from Colab (page.audio.ar / .en) when there is one.
- It uses the browser voice instead when the book has no recordings (العقاب) or when the teacher edited
  that page's text (the recording would say different words from the screen).
- Pressing Listen again, turning the page, or switching language stops the voice.