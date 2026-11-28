# SahlRead (سهل)

SahlRead turns children's stories into Easy-Read Arabic books with tashkeel, ARASAAC symbols, pictures, narration and simple questions. A teacher has to approve each page before a child can see it.

Built for the ATSN'26 GenAI & Software Innovation Competition.

## How it works
1. **Part A – AI pipeline (Google Colab, runs once per book):** `notebook/sahlread_pipeline.ipynb` uses Gemini to map the story, rewrite each page in Easy-Read Arabic and add tashkeel. A *different* model checks the meaning (up to 2 corrections, then FLAGGED). The output is one JSON file per book in `books/`.
2. **Part B – Static website (GitHub Pages):** HTML + Tailwind CSS (CDN) + vanilla JavaScript. It only reads JSON files. No AI calls, no server, no database, no API keys.

## Publication rule
A child sees a page **only** when `teacher_review.status` is `"approved"`. An AI PASS never publishes a page on its own.

## Files
| Path | Purpose |
|---|---|
| `index.html` | Book catalogue (only books with at least one approved page) |
| `reader.html` | Child reader: Listen / Back / Next, adult Settings |
| `review.html` | Teacher review (demo, no login) |
| `app.js` | Shared code, including the publication rule |
| `style.css` | What Tailwind can't do (reduced motion, backdrop) |
| `books/books.json` | List of books (a static site can't list a folder) |
| `books/<book-id>.json` | One file per book |
| `images/<book-id>/` | Pictures (`cover`, `p1`, `p2` …) |
| `symbols/` | ARASAAC pictograms downloaded by the pipeline |
| `notebook/` | Colab pipeline |

## Prototype stand-ins
| Part | Prototype | Full version |
|---|---|---|
| Pictures | Qwen-Image-Edit free online demo (one story) | Dedicated image models |
| Narration | Browser Web Speech API | SILMA TTS |
| Tashkeel | Gemini | CATT model |

## Teacher edits
GitHub Pages can't save files. The teacher clicks **Export Updated JSON**, then uploads the downloaded file to `books/` on GitHub with the same name.

## Run locally
```
python -m http.server 8000
```
Then open http://localhost:8000 (not by double-clicking the file).

## Credits
- Pictograms: ARASAAC (https://arasaac.org), author Sergio Palao, licence CC BY-NC-SA, property of the Government of Aragón (Spain).
- `books/sample.json` is a test book written by the team, with placeholder pictures.
