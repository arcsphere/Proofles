import type { WorkspaceStyles } from "~/types";

export const DEFAULT_NAME = "Untitled Draft";

export const DEFAULT_STYLES = {
  marginV: 54,
  marginH: 42,
  lineHeight: 1.5,
  paragraphSpace: 10,
  themeColor: "#9a4f2b",
  fontCJK: {
    name: "华康宋体",
    fontFamily: "HKST"
  },
  fontEN: {
    name: "Georgia"
  },
  fontSize: 13,
  paper: "A4"
} as WorkspaceStyles;

export const DEFAULT_MD_CONTENT = `---
---

# Strategy memo draft

The product is improving, but the current language still hides the strongest points inside soft, repetitive phrasing.

Some lines should stay untouched because they already carry evidence. Others need precise rewriting rather than broad regeneration.

This workspace keeps the source draft visible, preserves print-aware structure, and makes room for a future sentence-by-sentence decision lane.

## Revision goals

- keep strong lines stable
- tighten vague claims
- compare alternate phrasings without losing the source
- prepare the document for export and review

`;

export const PREVIEW_SELECTOR = "#vue-smart-pages-preview";

export const DEFAULT_CSS_CONTENT = `/* Backbone CSS for the Proofles document preview */

/* Basic */

${PREVIEW_SELECTOR} {
  background-color: white;
  color: #241b17;
  text-align: left;
  -moz-hyphens: auto;
  -ms-hyphens: auto;
  -webkit-hyphens: auto;
  hyphens: auto;
}

${PREVIEW_SELECTOR} p,
${PREVIEW_SELECTOR} li,
${PREVIEW_SELECTOR} dl {
  margin: 0;
}

/* Headings */

${PREVIEW_SELECTOR} h1,
${PREVIEW_SELECTOR} h2,
${PREVIEW_SELECTOR} h3 {
  font-weight: bold;
  font-family: Georgia, serif;
}

${PREVIEW_SELECTOR} h1 {
  font-size: 2.2em;
  letter-spacing: 0.02em;
  margin-bottom: 0.35em;
}

${PREVIEW_SELECTOR} h2,
${PREVIEW_SELECTOR} h3 {
  margin-bottom: 0.25em;
  margin-top: 1em;
  font-size: 1.2em;
}

${PREVIEW_SELECTOR} h1,
${PREVIEW_SELECTOR} h2 {
  border-bottom-style: solid;
  border-bottom-width: 1px;
  border-bottom-color: darkgrey;
}

/* Lists */

${PREVIEW_SELECTOR} ul,
${PREVIEW_SELECTOR} ol {
  padding-left: 1.5em;
  margin: 0.2em 0 1.0em 0;
}

${PREVIEW_SELECTOR} ul {
  list-style-type: disc;
}

${PREVIEW_SELECTOR} ol {
  list-style-type: decimal;
}

/* Definition Lists */

${PREVIEW_SELECTOR} dl {
  display: flex;
}

${PREVIEW_SELECTOR} dl dt,
${PREVIEW_SELECTOR} dl dd:not(:last-child) {
  flex: 1;
}

/* Tex */

${PREVIEW_SELECTOR} :not(span.katex-display) > span.katex {
  font-size: 1em !important;
}

/* SVG & Images */

${PREVIEW_SELECTOR} svg.iconify {
  vertical-align: -0.2em;
}

${PREVIEW_SELECTOR} img {
  max-width: 100%;
}

/* Citations */

${PREVIEW_SELECTOR} ul.crossref-list {
  padding-left: 1.2em;
}

${PREVIEW_SELECTOR} li.crossref-item p {
  margin-left: 0.5em;
}

${PREVIEW_SELECTOR} li.crossref-item::marker {
  content: attr(data-caption);
}

${PREVIEW_SELECTOR} sup.crossref-ref {
  font-size: 100%;
  top: 0;
}

/* Dark & print mode */

.dark ${PREVIEW_SELECTOR} {
  background-color: #334155;
  color: #e5e7eb;
}

@media print {
  ${PREVIEW_SELECTOR} {
    background-color: white !important;
    color: black !important;
  }

  .dark ${PREVIEW_SELECTOR} a {
    color: black !important;
  }
}
`;
