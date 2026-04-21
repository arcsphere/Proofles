# Proofles

Proofles is a document revision workspace built on the split-pane editor architecture ported from the reference markdown editor project in this workspace. The product domain has been reset completely around source drafting, revision control, and print-aware final output.

## Current architecture

- Nuxt app in `site/`
- Monaco source editor
- paged preview renderer via `vue-smart-pages`
- local-first document storage via `localforage`
- print/export-friendly document CSS pipeline
- three-pane workspace: source, intent lane, final preview

## Current product direction

- left pane: source draft editing
- middle pane: sentence/action lane for future rewrite controls
- right pane: final document preview
- future layers: sentence mapping, alternates, provenance, local Ollama, authenticated persistence, API-backed LLM routing

## Run

```bash
pnpm install
pnpm dev
```

Then open the Nuxt app locally.
