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