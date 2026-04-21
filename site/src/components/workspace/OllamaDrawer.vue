<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-40 bg-black/30" @click="$emit('close')" />
    <aside
      class="fixed right-0 top-12 z-50 h-[calc(100vh-48px)] w-full max-w-md border-l border-c bg-c px-5 py-5 text-c shadow-2xl transition-transform duration-200"
      :class="open ? 'translate-x-0' : 'translate-x-full'"
    >
      <div class="hstack justify-between">
        <div>
          <p class="text-xs uppercase tracking-[0.24em] text-brand">Provider Config</p>
          <h3 class="font-serif text-xl text-dark-c">Local Ollama</h3>
        </div>
        <button class="round-btn" @click="$emit('close')">
          <span i-lucide:x />
        </button>
      </div>

      <div class="mt-5 space-y-4">
        <label class="block space-y-2">
          <span class="text-sm text-light-c">Base URL</span>
          <input
            class="w-full rounded border border-c bg-white px-3 py-2 text-sm text-dark-c"
            :value="config.baseUrl"
            placeholder="http://127.0.0.1:11434"
            @input="updateConfig('baseUrl', ($event.target as HTMLInputElement).value)"
          />
        </label>

        <label class="block space-y-2">
          <span class="text-sm text-light-c">Available model</span>
          <select
            class="w-full rounded border border-c bg-white px-3 py-2 text-sm text-dark-c"
            :value="config.model"
            @change="updateConfig('model', ($event.target as HTMLSelectElement).value)"
          >
            <option v-if="!availableModels.length" :value="config.model">{{ config.model || "No models loaded" }}</option>
            <option v-for="model in availableModels" :key="model" :value="model">{{ model }}</option>
          </select>
        </label>

        <div class="flex flex-wrap gap-2">
          <button class="rect-btn border border-dark-c hover:bg-darker-c" :disabled="pending" @click="testConnection">
            Refresh models
          </button>
        </div>

        <label class="block space-y-2">
          <span class="text-sm text-light-c">System prompt</span>
          <textarea
            class="w-full rounded border border-c bg-white px-3 py-2 text-sm text-dark-c"
            rows="6"
            :value="config.systemPrompt"
            @input="updateConfig('systemPrompt', ($event.target as HTMLTextAreaElement).value)"
          />
        </label>

        <p class="text-sm leading-6 text-light-c">{{ status }}</p>
      </div>
    </aside>
  </Teleport>
</template>

<script lang="ts" setup>
import { storeToRefs } from "pinia";
import { useRevisionStore } from "~/composables/stores/revision";

defineProps<{
  open: boolean;
}>();

defineEmits<{
  (e: "close"): void;
}>();

const revision = useRevisionStore();
const { config, availableModels, pending, status } = storeToRefs(revision);
const { updateConfig, testConnection } = revision;
</script>
