# Proofles Roadmap

## Product Contract

- `Workspace` is the top-level saved unit.
- Left pane is the living draft.
- Middle lane is the selection-aware action and review rail.
- Right pane is read-only and toggleable between `Preview` and `Tasks`.
- Accepted changes write back into the left draft.
- The right pane always renders saved workspace state, never a transient proposal.

## Save Semantics

`Save` persists the current workspace locally.

For V1 this includes:
- workspace name
- source draft
- preview css/theme state
- preview mode state

For later versions this will also include:
- extracted tasks
- task extraction metadata
- revision history
- provider settings references

## Home Page

The home page is the workspace library.

Required behavior:
- create workspace
- open workspace
- reopen previous workspace
- rename workspace
- duplicate workspace
- delete workspace
- import/export workspace library

## Storage Strategy

V1 is local-first.

Why:
- low friction
- offline-friendly
- fast
- no auth dependency

Future sync:
- local cache remains primary editing surface
- server sync is additive
- Supabase is the likely auth and persistence layer later

## Left Pane Inputs

The left pane must support all of the following:
- direct writing
- paste/import
- loading saved workspaces
- prompting/generating into draft

## Export Requirements

Proofles should preserve the original architecture's export strengths:
- Markdown
- HTML
- print/PDF
- DOCX
- workspace JSON export/import

## Right Pane Modes

### Preview

- styled, read-only document rendering
- print-aware
- theme-driven

### Tasks

- section-wise extracted todos
- saved inside the workspace
- batched by changed sections

## Versioned Delivery

### v0.1.0

Branch: `codex/workspace-foundation`

Scope:
- workspace-first editing flow
- `70 / 20 / 10` pane ratio
- accept writes to source draft
- right pane becomes read-only preview
- reliable save/open/reopen behavior

Review:
- create/open/save/reopen/delete workspace
- select text, run action, accept/discard
- accepted change updates left draft
- preview rerenders from source

Commit:
- `Build workspace-first editing flow`

### v0.2.0

Branch: `codex/input-export-pipeline`

Scope:
- load/import/paste into draft
- prompt into draft
- reuse markdown-resume export pipeline
- markdown/html/pdf/docx export
- workspace JSON export/import

Review:
- import markdown into draft
- generated content lands in left pane
- exports match current draft
- workspace export restores correctly

Commit:
- `Add document intake and export pipeline`

### v0.3.0

Branch: `codex/preview-task-pane`

Scope:
- right-pane mode toggle
- `Preview` and `Tasks`
- section parser
- section-wise task extraction
- changed-section batching
- task state saved in workspace

Review:
- tasks grouped by section
- rerun only changed sections
- task states persist
- preview/tasks toggle is stable

Commit:
- `Add preview and task modes to workspace`

### v0.4.0

Branch: `codex/provider-sync-architecture`

Scope:
- production-clean Ollama flow
- provider abstraction
- prompt presets
- workspace-level provider state
- API-server-ready LLM interface
- provenance/history scaffolding

Review:
- model discovery works
- no invalid default model assumptions
- prompts configurable
- architecture is ready for server sync

Commit:
- `Prepare provider and sync architecture`
