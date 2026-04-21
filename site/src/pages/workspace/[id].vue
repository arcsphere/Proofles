<template>
  <div class="edit-page flex flex-col">
    <Header>
      <template #middle>
        <RenameDocument />
      </template>

      <template #tail>
        <SaveDocument />
        <button class="round-btn" @click="isConfigOpen = true">
          <span i-lucide:sliders-horizontal />
        </button>
      </template>
    </Header>

    <div class="workspace size-full overflow-hidden" flex="~ 1" pb-2>
      <div v-bind="api.rootProps" px-3>
        <div class="editor-pane" v-bind="api.getPanelProps({ id: 'source' })">
          <Editor />
        </div>

        <div v-bind="api.getResizeTriggerProps({ id: 'source:lane' })" />

        <div class="tools-pane" v-bind="api.getPanelProps({ id: 'lane' })">
          <ActionLane />
        </div>

        <div v-bind="api.getResizeTriggerProps({ id: 'lane:preview' })" />

        <div class="preview-pane" v-bind="api.getPanelProps({ id: 'preview' })">
          <Preview />
        </div>
      </div>
    </div>

    <OllamaDrawer :open="isConfigOpen" @close="isConfigOpen = false" />
  </div>
</template>

<script lang="ts" setup>
import * as splitter from "@zag-js/splitter";
import { normalizeProps, useMachine } from "@zag-js/vue";

const [state, send] = useMachine(
  splitter.machine({
    id: "workspace",
    size: [
      { id: "source", size: 70 },
      { id: "lane", size: 20 },
      { id: "preview", size: 10 }
    ]
  })
);

const api = computed(() => splitter.connect(state.value, send, normalizeProps));

const router = useRouter();
const route = useRoute();
const isConfigOpen = ref(false);

onMounted(async () => {
  const ok = await switchDocument(route.params.id as string);
  if (!ok) {
    await router.push("/");
  }
});
</script>

<style scoped>
[data-scope="splitter"][data-part="resize-trigger"] {
  @apply relative w-3 outline-none;
}

[data-scope="splitter"][data-part="resize-trigger"]::after {
  @apply content-[""] absolute bg-gray-400/40 w-1 h-10 rounded-full inset-0 m-auto;
}
</style>
