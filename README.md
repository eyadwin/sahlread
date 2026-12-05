# SahlRead (سهل)

SahlRead turns children's stories into Easy-Read Arabic books with tashkeel, ARASAAC symbols, pictures, narration and simple questions. A teacher has to approve each page before a child can see it.

Built for the ATSN'26 GenAI & Software Innovation Competition.

## How it works
1. **Part A – AI pipeline (Google Colab, runs once per book):** `notebook/sahlread_pipeline.ipynb` reads the book PDF, uses Gemini to map the story, rewrite each page in Easy-Read Arabic, add tashkeel and ARASAAC symbols, edit each picture to Easy-Read picture rules (gemini-3.1-flash-image), write alt text and a question, and make an English version. *Different* models check the meaning, the pictures and the English (up to 2 corrections, then FLAGGED). The output is one JSON file per book in `books/`.
2. **Part B – Static website (GitHub Pages):** HTML + Tailwind CSS (CDN) + vanilla JavaScript. It only reads JSON files. No AI calls, no server, no database, no API keys.

## Publication rule
A child sees a page **only** when `teacher_review.status` is `"approved"`. An AI PASS never publishes a page on its own.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Book catalogue (only books with at least one approved page) |
| `reader.html` | Child reader: Listen / Back / Next, Arabic/English switch, adult Settings with book credits |
| `review.html` | Teacher review (demo, no login): original vs edited picture, original vs Easy-Read text, edit Arabic and English, approve / reject, export JSON |
| `app.js` | Shared code, including the publication rule |
| `style.css` | Fonts, colour names, focus ring, button press, reduced motion (what Tailwind can't do) |
| `fonts/` | Baloo Bhaijaan 2 (buttons, titles, English) and Scheherazade New (Arabic story text), stored here so no font service is called; SIL Open Font License |
| `books/books.json` | List of books (a static site can't list a folder) |
| `books/<book-id>.json` | One file per book |
| `images/<book-id>/` | Easy-Read pictures (`cover`, `p1`, `p2` …); the book's original pictures are in `original/` |
| `source/` | The original book PDFs |
| `symbols/` | ARASAAC pictograms downloaded by the pipeline |
| `notebook/` | Colab pipeline |

## Prototype stand-ins
| Part | Prototype | Full version |
|---|---|---|
| Pictures | Edited automatically by gemini-3.1-flash-image (about $0.07 a picture); originals kept | The same, plus a dedicated consistency model for long books |
| Narration | Browser Web Speech API | SILMA TTS |
| Tashkeel | Gemini | CATT model |

## Teacher edits
GitHub Pages can't save files. Approvals and edits are kept in the teacher's browser until the teacher clicks **Export updated JSON** and puts the downloaded file in `books/` on GitHub with the same name (the review page shows the steps).

## Languages
Every page has an Arabic/English button. It switches `lang` and `dir` on the page, the buttons, the text, alt text, question and page counter, and is remembered in the browser. Arrow keys follow the reading direction (Arabic: Left = Next; English: Right = Next).

## Run locally
```
python -m http.server 8000
```
Then open http://localhost:8000 (not by double-clicking the file).

## Credits
- Pictograms: ARASAAC (https://arasaac.org), author Sergio Palao, licence CC BY-NC-SA, property of the Government of Aragón (Spain).
- Story: "العقاب" by Adelheid Marie Bwire, illustrated by Melany Pietersen, translated by Heba Tesheh and Maaouia Haj Mabrouk, from Global Storybooks (African Storybook), CC BY 3.0. The Easy-Read text and pictures are changes made by SahlRead.
- `books/sample.json` is a test book written by the team, with placeholder pictures. It is no longer listed in `books/books.json`.

## Look and feel
The colours come from the story's own pictures: plum (Back/Next) from the sister's shirt, teal (Listen) from Rahim's shirt, and the yellow of every background under each picture. White text on plum is 11.6:1 and on teal 7.5:1; ink text on the cream page is 15.7:1. The child's buttons are chunky and press down when used, with an icon above the word.
