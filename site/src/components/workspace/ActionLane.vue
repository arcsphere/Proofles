<template>
  <div class="pane-container px-4 py-5 text-c bg-c space-y-5">
    <section class="space-y-2">
      <p class="tracking-[0.24em] text-[11px] uppercase text-brand">Intent Lane</p>
      <h3 class="font-serif text-xl text-dark-c">Revision workspace</h3>
      <p class="text-sm leading-6 text-light-c">
        Select text directly in the source editor. The lane acts only on the current scoped selection and the
        final preview updates only for the accepted replacement.
      </p>
    </section>

    <section v-if="hasSelection" class="space-y-3 border-t border-c pt-4">
      <div>
        <div class="hstack justify-between">
          <h4 class="font-semibold text-dark-c">Selected text</h4>
          <p class="text-xs uppercase tracking-[0.18em] text-brand">
            {{ selectedUnits.length ? `${selectedUnits.length} unit${selectedUnits.length === 1 ? "" : "s"}` : "Free selection" }}
          </p>
        </div>
        <p class="mt-2 text-sm leading-6 text-light-c">{{ selectedSourceText }}</p>
      </div>

      <div>
        <h5 class="text-xs uppercase tracking-[0.18em] text-brand">Current output</h5>
        <p class="mt-2 text-sm leading-6 text-dark-c">{{ selectedCurrentText }}</p>
      </div>

      <div v-if="proposedText" class="space-y-2 rounded border border-brand/40 bg-white/70 p-3">
        <h5 class="text-xs uppercase tracking-[0.18em] text-brand">Proposed revision</h5>
        <p class="text-sm leading-6 text-dark-c">{{ proposedText }}</p>
        <div class="flex flex-wrap gap-2">
          <button class="rect-btn border border-dark-c hover:bg-darker-c" :disabled="pending" @click="acceptProposal">
            Accept into draft
          </button>
          <button class="rect-btn border border-dark-c hover:bg-darker-c" :disabled="pending" @click="clearProposal">
            Discard
          </button>
        </div>
      </div>

      <p v-if="!selectedUnits.length" class="text-xs leading-5 text-light-c">
        The selected span is visible, but it does not map cleanly to a sentence unit yet. Select a full sentence or paragraph
        for actions.
      </p>

      <div class="flex flex-wrap gap-2">
        <button class="rect-btn border border-dark-c hover:bg-darker-c" :disabled="pending || !selectedUnits.length" @click="runAction('proofread')">
          Proofread
        </button>
        <button class="rect-btn border border-dark-c hover:bg-darker-c" :disabled="pending || !selectedUnits.length" @click="runAction('clarify')">
          Clarify
        </button>
        <button class="rect-btn border border-dark-c hover:bg-darker-c" :disabled="pending || !selectedUnits.length" @click="runAction('tighten')">
          Tighten
        </button>
        <button class="rect-btn border border-dark-c hover:bg-darker-c" :disabled="pending || !selectedUnits.length" @click="runAction('respecify')">
          Respecify
        </button>
        <button class="rect-btn border border-dark-c hover:bg-darker-c" :disabled="pending || !selectedUnits.length" @click="restoreSelected">
          Restore source
        </button>
      </div>
    </section>

    <section v-else class="space-y-2 border-t border-c pt-4">
      <h4 class="font-semibold text-dark-c">No active selection</h4>
      <p class="text-sm leading-6 text-light-c">
        Drag over a sentence or paragraph in the source editor. The lane will scope actions to the selected text
        instead of duplicating every sentence in the middle.
      </p>
    </section>

    <section class="space-y-2 border-t border-c pt-4">
      <p class="text-sm text-light-c">{{ status }}</p>
    </section>
  </div>
</template>

<script lang="ts" setup>
import { storeToRefs } from "pinia";
import { useRevisionStore } from "~/composables/stores/revision";

const { data } = useDataStore();
const revision = useRevisionStore();

const {
  hasSelection,
  selectedUnits,
  selectedSourceText,
  selectedCurrentText,
  proposedText,
  pending,
  status
} = storeToRefs(revision);
const { syncFromDocument, restoreSelected, clearProposal, acceptProposal, runAction } = revision;

watch(
  () => [data.currentDocumentId, data.sourceContent],
  () => {
    const source = data.sourceContent;
    syncFromDocument(source, source);
  },
  { immediate: true }
);
</script>
