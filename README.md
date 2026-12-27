# Sandeep Patil Resume

A single-source, hosted resume website with high-quality, print-ready PDF export.
Built as static HTML/CSS/JS and deployed on GitHub Pages.

## How It Works

All content lives in one file — `resume-data.js`. The website and every PDF are
rendered live from that file, so the PDF you download **always matches** what you
see on the site. There are no pre-generated PDF files to keep in sync.

Three templates are available:

- **ATS / Plain** — single-column, no colours, maximum applicant-tracking-system compatibility.
- **Modern** — clean two-column layout: a main column (Profile, Employment, Education,
  Courses, Projects) plus a right sidebar with Details, Links, and skill / language
  proficiency bars. Section icons and subtle blue accents.
- **Executive** — refined serif layout for senior / leadership roles.

Role-targeted variants (General, Data Scientist, GenAI Engineer, Data & AI Leadership)
are configured in the `roleVariants` array inside `resume-data.js`.

## Edit the Resume

Edit `resume-data.js`, commit, and push. That's the entire workflow — the site and
all PDFs update automatically. The public site never includes a phone number; local
private contact details can live in `resume-private-data.local.js` (Git-ignored).

The Modern sidebar bars come from the `skillBars` and `languageBars` arrays in
`resume-data.js` — adjust the `name` and `level` (0–100) of each as you like. The
`platforms` array below them is shown as plain text, without a level. ATS and Executive
use the full `skills` list instead.

## Download a PDF

On the homepage:

1. Pick a **role** and **format**.
2. Click **Download PDF** — a clean print view opens and the browser's save dialog appears.
3. Choose **Save as PDF**.

The print styles preserve colours and keep sections and job entries from splitting
awkwardly across pages, so the exported PDF is crisp, selectable (ATS-readable), and
matches the on-screen design. **In the save dialog:** set *Margins* to **Default**,
turn on **Background graphics**, and turn off **Headers and footers** (this removes the
date / URL / page-number lines).

## Preview Locally

Serve the folder and open it in a browser (so the relative scripts load):

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Publish

Push to GitHub and enable GitHub Pages from the `main` branch, `/root` folder:

```text
https://sandy5290.github.io/resume/
```
