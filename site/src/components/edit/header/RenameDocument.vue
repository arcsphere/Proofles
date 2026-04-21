<template>
  <Editable
    id="edit-rename"
    class="w-100 mx-2 text-sm md:text-base"
    :default="data.currentDocumentName"
    :on-value-commit="rename"
  />
</template>

<script lang="ts" setup>
const { data } = useDataStore();

const rename = (text: string) => {
  data.currentDocumentName = text;
  renameDocument(data.currentDocumentId!, text);
};
</script>
