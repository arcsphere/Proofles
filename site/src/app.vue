<template>
  <div class="font-ui">
    <VitePwaManifest />
    <NuxtPage />
    <ToastList />
  </div>
</template>

<script setup lang="ts">
const colorMode = useColorMode();
const preferredDark = { value: false }; //usePreferredDark();

useHead({
  title: "Proofles",
  meta: [
    { name: "keywords", content: "writing workspace, markdown editor, synthesis, revision" },
    {
      name: "description",
      content:
        "Proofles is a local-first writing workspace built for source drafting, selective revision, and print-aware document preview."
    },
    { property: "og:title", content: "Proofles" },
    {
      property: "og:description",
      content:
        "Proofles is a local-first writing workspace built for source drafting, selective revision, and print-aware document preview."
    },
    {
      name: "theme-color",
      content: () => (colorMode?.preference === "dark" ? "#475569" : "#f3f4f6")
    }
  ],
  link: [
    {
      rel: "icon",
      type: "image/svg+xml",
      href: () => (preferredDark.value ? "/favicon-dark.svg" : "/favicon.svg")
    }
  ],
  script: [
    {
      src: "https://code.iconify.design/2/2.2.1/iconify.min.js",
      type: "module",
      tagPosition: "bodyClose"
    }
  ]
});
</script>

<style>
@import "./assets/css/fonts.css";
@import "./assets/css/edit.css";

body {
  @apply bg-dark-c;
}

.header {
  @apply h-12;
}

svg.iconify {
  @apply inline-block;
}
</style>
