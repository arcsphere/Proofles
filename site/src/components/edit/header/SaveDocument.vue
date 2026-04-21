<template>
  <button class="round-btn" title="Save workspace locally" aria-label="Save workspace locally" @click="save">
    <span i-ic:baseline-save md:text-lg />
  </button>
</template>

<script lang="ts" setup>
import { useShortcuts } from "@renovamen/vue-shortcuts";
import type { DocumentStorageItem } from "~/types";

const { data } = useDataStore();
const { styles } = useStyleStore();

const save = () => {
  const id = data.currentDocumentId;
  const update = new Date().getTime().toString();
  const document = {
    name: data.currentDocumentName,
    source: data.sourceContent,
    output: data.sourceContent,
    css: data.cssContent,
    styles: toRaw(styles),
    update
  } as DocumentStorageItem;

  saveDocument(id!, document);
};

useShortcuts("ctrl+s", save);
</script>
