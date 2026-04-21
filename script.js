const STORAGE_KEY = "proofles-workspace-v1";

const SAMPLE_TEXT = `# Board memo draft

The product is moving in the right direction, but the language in the current update is vague and repetitive. Several sentences gesture at progress without specifying what improved or why it matters.

We should preserve the lines that already carry evidence, especially where the metrics are clear. Those stronger lines can anchor the final narrative while weaker ones are rewritten with more precision.

The team also needs a way to test alternate phrasings without losing the original draft. In the current workflow, once a sentence is replaced, the better version can be hard to recover.

This workspace should help an editor shorten filler, expand thin claims, and selectively synthesize only the unstable parts of a document.`;

const state = loadState();
state.selectionDraft = state.selectionDraft || "";

const sourceInput = document.querySelector("#source-input");
const previewOutput = document.querySelector("#preview-output");
const sourceMeta = document.querySelector("#source-meta");
const outputMeta = document.querySelector("#output-meta");
const historyList = document.querySelector("#history-list");
const alternateList = document.querySelector("#alternate-list");
const selectionPanel = document.querySelector("#selection-panel");
const selectionEmpty = document.querySelector("#selection-empty");
const selectionSource = document.querySelector("#selection-source");
const selectionComment = document.querySelector("#selection-comment");
const selectionAlternate = document.querySelector("#selection-alternate");
const importFile = document.querySelector("#import-file");
const sentenceTemplate = document.querySelector("#sentence-template");

const metricPreserved = document.querySelector("#metric-preserved");
const metricRewritten = document.querySelector("#metric-rewritten");
const metricLocked = document.querySelector("#metric-locked");
const metricBookmarked = document.querySelector("#metric-bookmarked");

sourceInput.value = state.source;

bindEvents();
syncFromSource();

function bindEvents() {
  sourceInput.addEventListener("input", () => {
    state.source = sourceInput.value;
    syncFromSource();
  });

  document.querySelector("#reset-demo").addEventListener("click", () => {
    state.source = SAMPLE_TEXT;
    state.sentences = [];
    state.selectedId = null;
    sourceInput.value = SAMPLE_TEXT;
    syncFromSource();
  });

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => runAction(button.dataset.action));
  });

  document.querySelector("#save-note").addEventListener("click", saveComment);
  document.querySelector("#save-alternate").addEventListener("click", saveAlternate);
  document.querySelector("#export-markdown").addEventListener("click", exportMarkdown);
  document.querySelector("#export-html").addEventListener("click", exportHtml);
  document.querySelector("#export-docx").addEventListener("click", exportDocx);
  document.querySelector("#export-pdf").addEventListener("click", () => window.print());

  importFile.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    state.source = stripHtmlIfNeeded(file.name, text);
    state.sentences = [];
    state.selectedId = null;
    sourceInput.value = state.source;
    syncFromSource();
    importFile.value = "";
  });
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (_error) {}
  }

  return {
    source: SAMPLE_TEXT,
    sentences: [],
    selectedId: null,
    history: []
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function syncFromSource() {
  const parsed = parseSentences(state.source);
  const previousGroups = new Map();

  state.sentences.forEach((item) => {
    const key = `${item.type}::${item.sourceText}`;
    const bucket = previousGroups.get(key) || [];
    bucket.push(item);
    previousGroups.set(key, bucket);
  });

  state.sentences = parsed.map((item, index) => {
    const key = `${item.type}::${item.sourceText}`;
    const bucket = previousGroups.get(key) || [];
    const previous = bucket.shift();
    return {
      id: previous?.id || crypto.randomUUID(),
      order: index,
      sourceText: item.sourceText,
      currentText: previous?.currentText || item.sourceText,
      status: previous?.status || "preserved",
      locked: previous?.locked || false,
      eliminated: previous?.eliminated || false,
      bookmarked: previous?.bookmarked || false,
      comment: previous?.comment || "",
      alternates: previous?.alternates || [],
      history: previous?.history || [],
      type: item.type
    };
  });

  if (!state.sentences.some((item) => item.id === state.selectedId)) {
    state.selectedId = state.sentences[0]?.id || null;
  }

  render();
}

function parseSentences(text) {
  const lines = text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  const items = [];

  lines.forEach((line) => {
    if (line.startsWith("#")) {
      items.push({
        sourceText: line.replace(/^#+\s*/, "").trim(),
        type: "heading"
      });
      return;
    }

    const segments = line.match(/[^.!?]+[.!?]?/g) || [line];
    segments
      .map((segment) => segment.trim())
      .filter(Boolean)
      .forEach((segment) => {
        items.push({ sourceText: segment, type: "sentence" });
      });
  });

  return items;
}

function render() {
  renderPreview();
  renderSelection();
  renderHistory();
  renderAlternates();
  renderMetrics();
  sourceMeta.textContent = `${state.source.split("\n").length} lines`;
  outputMeta.textContent = `${state.sentences.filter((item) => !item.eliminated).length} active sentences`;
  saveState();
}

function renderPreview() {
  previewOutput.innerHTML = "";

  state.sentences.forEach((item, index) => {
    const node = sentenceTemplate.content.firstElementChild.cloneNode(true);
    const stateNode = node.querySelector(".sentence-state");
    const noteNode = node.querySelector(".sentence-note");

    node.dataset.id = item.id;
    node.dataset.status = item.eliminated ? "eliminated" : item.locked ? "locked" : item.status;
    node.classList.toggle("is-active", item.id === state.selectedId);
    node.querySelector(".sentence-index").textContent = item.type === "heading" ? `Heading ${index + 1}` : `Sentence ${index + 1}`;
    node.querySelector(".sentence-text").textContent = item.currentText;

    const statusPill = document.createElement("span");
    statusPill.className = "pill status";
    statusPill.textContent = item.eliminated ? "Removed" : item.locked ? "Locked" : capitalize(item.status);
    stateNode.appendChild(statusPill);

    if (item.bookmarked) {
      const bookmarkPill = document.createElement("span");
      bookmarkPill.className = "pill bookmark";
      bookmarkPill.textContent = "Bookmarked";
      stateNode.appendChild(bookmarkPill);
    }

    noteNode.textContent = item.comment || provenanceLabel(item);

    node.addEventListener("click", () => {
      state.selectedId = item.id;
      render();
    });

    node.querySelectorAll("[data-mini-action]").forEach((button) => {
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        state.selectedId = item.id;
        if (button.dataset.miniAction === "accept") {
          acceptSentence(item.id);
        }
        if (button.dataset.miniAction === "reject") {
          rejectSentence(item.id);
        }
        if (button.dataset.miniAction === "compare") {
          state.selectionDraft = item.currentText;
          renderSelection();
        }
      });
    });

    previewOutput.appendChild(node);
  });
}

function renderSelection() {
  const selected = getSelected();

  if (!selected) {
    selectionPanel.classList.add("hidden");
    selectionEmpty.classList.remove("hidden");
    return;
  }

  selectionPanel.classList.remove("hidden");
  selectionEmpty.classList.add("hidden");
  selectionSource.textContent = selected.sourceText;
  selectionComment.value = selected.comment || "";
  selectionAlternate.value = state.selectionDraft || "";
}

function renderHistory() {
  historyList.innerHTML = "";

  const records = state.history.slice(0, 10);
  if (!records.length) {
    historyList.textContent = "No revisions recorded yet.";
    historyList.classList.add("empty-state");
    return;
  }

  historyList.classList.remove("empty-state");
  records.forEach((record) => {
    const item = document.createElement("div");
    item.className = "history-item";
    item.innerHTML = `<strong>${record.action}</strong><p>${record.preview}</p>`;
    historyList.appendChild(item);
  });
}

function renderAlternates() {
  alternateList.innerHTML = "";
  const selected = getSelected();

  if (!selected || !selected.alternates.length) {
    alternateList.textContent = "No alternates yet.";
    alternateList.classList.add("empty-state");
    return;
  }

  alternateList.classList.remove("empty-state");
  selected.alternates
    .slice()
    .reverse()
    .forEach((variant, index) => {
      const item = document.createElement("div");
      item.className = "alt-item";
      item.innerHTML = `<strong>Alternate ${selected.alternates.length - index}</strong><p>${variant}</p>`;
      item.addEventListener("click", () => {
        mutateSentence(selected.id, "alternate accepted", (sentence) => {
          sentence.currentText = variant;
          sentence.status = sentence.currentText === sentence.sourceText ? "preserved" : "rewritten";
          sentence.eliminated = false;
        });
      });
      alternateList.appendChild(item);
    });
}

function renderMetrics() {
  metricPreserved.textContent = state.sentences.filter((item) => item.status === "preserved" && !item.eliminated).length;
  metricRewritten.textContent = state.sentences.filter((item) => item.status === "rewritten" && !item.eliminated).length;
  metricLocked.textContent = state.sentences.filter((item) => item.locked).length;
  metricBookmarked.textContent = state.sentences.filter((item) => item.bookmarked).length;
}

function runAction(action) {
  const selected = getSelected();
  if (!selected) return;

  if (action === "lock") {
    mutateSentence(selected.id, selected.locked ? "unlock sentence" : "lock sentence", (sentence) => {
      sentence.locked = !sentence.locked;
      sentence.status = sentence.locked ? "locked" : sentence.currentText === sentence.sourceText ? "preserved" : "rewritten";
    });
    return;
  }

  if (action === "bookmark") {
    mutateSentence(selected.id, selected.bookmarked ? "remove bookmark" : "bookmark sentence", (sentence) => {
      sentence.bookmarked = !sentence.bookmarked;
    });
    return;
  }

  if (action === "eliminate") {
    mutateSentence(selected.id, selected.eliminated ? "restore sentence" : "eliminate sentence", (sentence) => {
      sentence.eliminated = !sentence.eliminated;
    });
    return;
  }

  if (action === "restore") {
    rejectSentence(selected.id);
    return;
  }

  if (selected.locked) return;

  const nextText = transformText(selected.currentText, action);
  mutateSentence(selected.id, action, (sentence) => {
    sentence.alternates.push(sentence.currentText);
    sentence.currentText = nextText;
    sentence.status = nextText === sentence.sourceText ? "preserved" : "rewritten";
    sentence.eliminated = false;
  });
}

function transformText(text, action) {
  const normalized = text.replace(/\s+/g, " ").trim();

  if (action === "rephrase") {
    return normalized
      .replace(/\bvery\b/gi, "")
      .replace(/\bin order to\b/gi, "to")
      .replace(/\bneeds to\b/gi, "should")
      .replace(/\bthe team\b/gi, "the editorial team");
  }

  if (action === "shorten") {
    const words = normalized.split(" ");
    return words.length > 10 ? `${words.slice(0, Math.max(8, Math.ceil(words.length * 0.7))).join(" ")}.` : normalized;
  }

  if (action === "expand") {
    return `${normalized.replace(/[.!?]?$/, "")}, with clearer evidence, more direct reasoning, and explicit stakes for the reader.`;
  }

  if (action === "synthesize") {
    return `Synthesized: ${normalized.replace(/[.!?]?$/, "")}, now tightened into a more precise editorial line with cause, consequence, and clear emphasis.`;
  }

  return normalized;
}

function saveComment() {
  const selected = getSelected();
  if (!selected) return;

  mutateSentence(selected.id, "save comment", (sentence) => {
    sentence.comment = selectionComment.value.trim();
  });
}

function saveAlternate() {
  const selected = getSelected();
  const alternate = selectionAlternate.value.trim();
  if (!selected || !alternate) return;

  mutateSentence(selected.id, "save alternate", (sentence) => {
    sentence.alternates.push(alternate);
  });
  state.selectionDraft = "";
  selectionAlternate.value = "";
}

function acceptSentence(id) {
  mutateSentence(id, "accept revision", (sentence) => {
    sentence.sourceText = sentence.currentText;
    sentence.status = "preserved";
    sentence.locked = false;
  });
}

function rejectSentence(id) {
  mutateSentence(id, "reject revision", (sentence) => {
    sentence.currentText = sentence.sourceText;
    sentence.status = "preserved";
    sentence.eliminated = false;
    sentence.locked = false;
  });
}

function mutateSentence(id, action, updater) {
  const sentence = state.sentences.find((item) => item.id === id);
  if (!sentence) return;

  const before = sentence.currentText;
  updater(sentence);
  sentence.history.unshift({
    action,
    before,
    after: sentence.currentText,
    at: new Date().toISOString()
  });

  state.history.unshift({
    action,
    preview: sentence.currentText
  });
  state.history = state.history.slice(0, 40);

  render();
}

function getSelected() {
  return state.sentences.find((item) => item.id === state.selectedId) || null;
}

function provenanceLabel(item) {
  if (item.eliminated) return "Removed from final draft while preserving the source.";
  if (item.locked) return "Locked against further synthesis.";
  if (item.status === "rewritten") return "Rewritten from the source sentence.";
  return "Preserved from the source draft.";
}

function exportMarkdown() {
  const content = state.sentences
    .filter((item) => !item.eliminated)
    .map((item) => (item.type === "heading" ? `# ${item.currentText}` : item.currentText))
    .join("\n\n");
  downloadFile("proofles-draft.md", "text/markdown", content);
}

function exportHtml() {
  const content = buildExportHtml();
  downloadFile("proofles-draft.html", "text/html", content);
}

function exportDocx() {
  const content = buildExportHtml();
  downloadFile("proofles-draft.doc", "application/msword", content);
}

function buildExportHtml() {
  const body = state.sentences
    .filter((item) => !item.eliminated)
    .map((item) => (item.type === "heading" ? `<h1>${escapeHtml(item.currentText)}</h1>` : `<p>${escapeHtml(item.currentText)}</p>`))
    .join("");

  return `<!doctype html><html><head><meta charset="UTF-8"><title>Proofles Draft</title><style>body{font-family:Georgia,serif;padding:48px;line-height:1.6;color:#241b17;}h1{font-size:1.8rem;margin:1.4rem 0 0.8rem;}p{margin:0 0 1rem;}</style></head><body>${body}</body></html>`;
}

function downloadFile(filename, mime, content) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function stripHtmlIfNeeded(name, text) {
  if (!name.toLowerCase().endsWith(".html")) return text;
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, "text/html");
  return doc.body.textContent || "";
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
