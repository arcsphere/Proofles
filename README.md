# Proofles

Proofles is a local-first sentence synthesis and precision rewriting workspace. It keeps the source draft visible, exposes sentence-level controls in a narrow decision lane, and renders a refined final draft with provenance-aware states.

## Current scope

- Left source pane for Markdown-like structured writing
- Middle interaction lane for sentence actions, comments, alternates, and revision history
- Right final pane with preserved, rewritten, locked, bookmarked, and removed sentence states
- Sentence-level accept/reject, lock, eliminate, bookmark, comment, and alternate comparison flows
- Local persistence via `localStorage`
- Import from Markdown, text, or HTML
- Export to Markdown, HTML, print/PDF, and Word-compatible `.doc`

## Run locally

Because this initial version is dependency-free, you can open [index.html](/Users/arcsphere/Library/Mobile%20Documents/com~apple~CloudDocs/Techsphere/Proofles/index.html) directly in a browser or serve the directory with:

```bash
python3 -m http.server 4173
```

Then open `http://127.0.0.1:4173`.

## Notes

This is intentionally a new product rather than a resume-editor rename. The reference `markdown-resume` app informed the split-pane document workflow, print-aware output, and editor/preview relationship, but the domain model and interface here are built around source text, synthesis actions, alternates, provenance, and selective revision.
