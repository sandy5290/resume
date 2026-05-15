# Sandeep Patil Resume

This repository hosts a resume website and downloadable PDF variants for GitHub Pages.

## Edit the Resume

Update `resume-data.js`. The website and all public formats read from that single file.

The public website and public PDFs do not include a phone number. Local private contact details live in `resume-private-data.local.js`, which is ignored by Git and should not be pushed.

Role-targeted versions are configured in the `roleVariants` array inside `resume-data.js`.

The homepage builder lets you combine:

- role target: general, data scientist, GenAI engineer, or data science manager
- format: ATS, modern, executive, or technical
- contact mode: public on the hosted site, private only from `index-private.html` locally

## Preview Locally

Open `index.html` in a browser for the public-safe version.

For local private resume generation, create `resume-private-data.local.js` and open `index-private.html`. Both are ignored by Git.

## Generate PDFs

Run this from PowerShell:

```powershell
.\scripts\generate-pdfs.ps1
```

The script creates PDFs for every public format and role combination. It also creates local `-private.pdf` files when `resume-private-data.local.js` exists.

Public PDFs use normal names and are safe to publish, for example:

- `downloads/sandeep-patil-resume-modern.pdf`
- `downloads/sandeep-patil-resume-technical-genai-engineer.pdf`

Private local PDFs add `-private` before `.pdf` and are ignored by Git, for example:

- `downloads/sandeep-patil-resume-modern-private.pdf`
- `downloads/sandeep-patil-resume-technical-genai-engineer-private.pdf`

## Verify Before Publishing

Run this before pushing:

```powershell
.\scripts\verify-public.ps1
```

It checks that private/local-only files are not tracked, expected public PDFs exist, and private contact tokens do not appear in tracked files.

## Publish

Push the repository to GitHub and enable GitHub Pages from the `main` branch and `/root` folder. The public URL will be:

```text
https://sandy5290.github.io/<repository-name>/
```

If the repository is named `sandy5290.github.io`, the URL will be:

```text
https://sandy5290.github.io/
```
