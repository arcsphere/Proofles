import { acceptHMRUpdate, defineStore } from "pinia";
import type {
  OllamaConfig,
  RevisionAction,
  RevisionBlock,
  RevisionSelection,
  RevisionStatus,
  RevisionUnit
} from "~/types";
import { parseRevisionBlocks } from "~/utils/revision";

const DEFAULT_OLLAMA_CONFIG: OllamaConfig = {
  baseUrl: "http://127.0.0.1:11434",
  model: "",
  systemPrompt:
    "You are a precision editor. Only rewrite the selected sentence. Preserve meaning unless the action explicitly asks for stronger specificity. Return only the revised sentence with no explanation."
};

const actionToStatus = (action: RevisionAction): RevisionStatus => {
  if (action === "proofread") return "proofread";
  if (action === "clarify") return "clarified";
  if (action === "tighten") return "tightened";
  return "respecified";
};

export const useRevisionStore = defineStore("revision", () => {
  const blocks = ref<RevisionBlock[]>([]);
  const selectedUnitIds = ref<string[]>([]);
  const selection = ref<RevisionSelection | null>(null);
  const pending = ref(false);
  const status = ref("Select text in the source editor, then run a scoped action.");
  const config = reactive<OllamaConfig>({ ...DEFAULT_OLLAMA_CONFIG });
  const availableModels = ref<string[]>([]);
  const proposedText = ref("");
  const proposedAction = ref<RevisionAction | null>(null);

  const allUnits = computed(() => blocks.value.flatMap((block) => block.units));
  const selectedUnits = computed(
    () => allUnits.value.filter((unit) => selectedUnitIds.value.includes(unit.id))
  );
  const selectedUnit = computed(() => selectedUnits.value[0] || null);
  const selectedSourceText = computed(
    () => selection.value?.text.trim() || selectedUnits.value.map((unit) => unit.sourceText).join(" ")
  );
  const selectedCurrentText = computed(() =>
    selectedUnits.value.length ? selectedUnits.value.map((unit) => unit.currentText).join(" ") : selection.value?.text || ""
  );
  const hasSelection = computed(() => Boolean(selectedSourceText.value.trim()));

  const syncFromDocument = (source: string, output: string) => {
    blocks.value = parseRevisionBlocks(source, output);

    selectedUnitIds.value = selectedUnitIds.value.filter((id) =>
      allUnits.value.some((unit) => unit.id === id)
    );

    if (selection.value) {
      const nextSelection = { ...selection.value };
      selectByOffsets(nextSelection.start, nextSelection.end, nextSelection.text);
      return;
    }

    selectedUnitIds.value = [];
  };

  const selectUnit = (id: string) => {
    selectedUnitIds.value = [id];
  };

  const clearSelection = () => {
    selectedUnitIds.value = [];
    selection.value = null;
    proposedText.value = "";
    proposedAction.value = null;
  };

  const selectByOffsets = (start: number, end: number, text = "") => {
    const low = Math.min(start, end);
    const high = Math.max(start, end);
    const normalizedText = text.trim();
    selection.value = {
      start: low,
      end: high,
      text
    };
    const overlap = allUnits.value.filter((unit) => unit.sourceEnd > low && unit.sourceStart < high);
    const direct = allUnits.value.find((unit) => low >= unit.sourceStart && low <= unit.sourceEnd);

    if (overlap.length) {
      selectedUnitIds.value = overlap.map((unit) => unit.id);
      return;
    }

    if (direct) {
      selectedUnitIds.value = [direct.id];
      return;
    }

    if (!normalizedText) {
      selectedUnitIds.value = [];
      return;
    }

    const fallback = allUnits.value.filter((unit) =>
      normalizedText.includes(unit.sourceText) || unit.sourceText.includes(normalizedText)
    );
    selectedUnitIds.value = fallback.map((unit) => unit.id);
  };

  const updateConfig = (key: keyof OllamaConfig, value: string) => {
    config[key] = value;
  };

  const replaceSelectionInSource = (nextText: string) => {
    const { data, setData, toggleSourceFlag } = useDataStore();
    const current = data.sourceContent;
    const start = selectedUnits.value.length
      ? Math.min(...selectedUnits.value.map((unit) => unit.sourceStart))
      : selection.value?.start ?? 0;
    const end = selectedUnits.value.length
      ? Math.max(...selectedUnits.value.map((unit) => unit.sourceEnd))
      : selection.value?.end ?? start;

    const updated = `${current.slice(0, start)}${nextText}${current.slice(end)}`;
    setData("sourceContent", updated);
    setData("outputContent", updated);
    toggleSourceFlag(true);
    selection.value = {
      start,
      end: start + nextText.length,
      text: nextText
    };
  };

  const restoreSelected = () => {
    const units = selectedUnits.value;
    if (!units.length) return;

    const restored = units.map((unit) => unit.sourceText).join(" ");
    replaceSelectionInSource(restored);
    proposedText.value = "";
    proposedAction.value = null;
    syncFromDocument(useDataStore().data.sourceContent, useDataStore().data.sourceContent);
    selectByOffsets(selection.value?.start ?? 0, selection.value?.end ?? 0, restored);
    status.value = "Restored the selected text from source.";
  };

  const testConnection = async () => {
    pending.value = true;
    status.value = "Checking local Ollama...";

    try {
      const response = await fetch(`${config.baseUrl.replace(/\/$/, "")}/api/tags`);
      if (!response.ok) {
        throw new Error(`status ${response.status}`);
      }

      const payload = await response.json();
      const models = Array.isArray(payload.models)
        ? payload.models.map((item: { name: string }) => item.name)
        : [];
      availableModels.value = models;

      if (!config.model && models[0]) {
        config.model = models[0];
      }
      else if (config.model && !models.includes(config.model)) {
        config.model = "";
        status.value = "Ollama reachable, but the selected model is unavailable. Choose a model first.";
        return;
      }

      status.value = models.length
        ? `Ollama reachable. ${models.length} models found.`
        : "Ollama reachable, but no models were returned.";
    } catch (error) {
      status.value = `Ollama check failed: ${error instanceof Error ? error.message : "unknown error"}`;
    } finally {
      pending.value = false;
    }
  };

  const clearProposal = () => {
    proposedText.value = "";
    proposedAction.value = null;
  };

  const acceptProposal = () => {
    const units = selectedUnits.value;
    const nextText = proposedText.value.trim();
    const action = proposedAction.value;

    if (!units.length || !nextText || !action) return;

    replaceSelectionInSource(nextText);
    const nextStatus = actionToStatus(action);
    const rangeStart = selection.value?.start ?? 0;
    const rangeEnd = rangeStart + nextText.length;

    clearProposal();
    syncFromDocument(nextText ? useDataStore().data.sourceContent : "", useDataStore().data.sourceContent);
    selectByOffsets(rangeStart, rangeEnd, nextText);
    for (const unit of selectedUnits.value) {
      unit.status = nextStatus;
    }
    status.value = `Accepted ${action} for ${units.length} selected unit${units.length === 1 ? "" : "s"}.`;
  };

  const runAction = async (action: RevisionAction) => {
    const units = selectedUnits.value;
    if (!units.length) return;
    if (!config.model) {
      status.value = "Choose an Ollama model first.";
      return;
    }

    pending.value = true;
    status.value = `Running ${action} on the current selection...`;
    clearProposal();

    try {
      const prompt = [
        `Action: ${action}`,
        `Source selection: ${selectedSourceText.value}`,
        `Current selection: ${selectedCurrentText.value}`,
        "Rewrite only the selected text span. Return only the revised replacement text."
      ].join("\n");

      const response = await fetch(`${config.baseUrl.replace(/\/$/, "")}/api/generate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: config.model,
          system: config.systemPrompt,
          prompt,
          stream: false
        })
      });

      if (!response.ok) {
        throw new Error(`status ${response.status}`);
      }

      const payload = await response.json();
      const nextText = String(payload.response || "").trim();

      if (!nextText) {
        throw new Error("empty response");
      }

      proposedText.value = nextText;
      proposedAction.value = action;
      status.value = `Review the proposed ${action} output in the lane, then accept it into the final draft.`;
    } catch (error) {
      status.value = `Rewrite failed: ${error instanceof Error ? error.message : "unknown error"}`;
    } finally {
      pending.value = false;
    }
  };

  return {
    blocks,
    selectedUnitIds,
    selection,
    selectedUnit,
    selectedUnits,
    selectedSourceText,
    selectedCurrentText,
    hasSelection,
    pending,
    status,
    config,
    availableModels,
    proposedText,
    proposedAction,
    syncFromDocument,
    selectUnit,
    selectByOffsets,
    clearSelection,
    updateConfig,
    restoreSelected,
    testConnection,
    clearProposal,
    acceptProposal,
    runAction
  };
});

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useRevisionStore, import.meta.hot));
