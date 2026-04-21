<template>
  <div class="documents-page min-h-screen">
    <Header />

    <div class="max-w-306 mx-auto px-5 py-16 text-dark-c">
      <div class="space-y-3 md:(hstack justify-between items-end)">
        <div>
          <p class="text-xs uppercase tracking-[0.24em] text-brand">Proofles</p>
          <h1 class="font-serif font-bold text-3xl">Writing Workspaces</h1>
          <p class="mt-3 max-w-2xl text-light-c leading-7">
            A document revision workstation with source drafting on the left, a decision lane in the middle,
            and a print-aware final document on the right.
          </p>
          <p class="mt-2 text-sm text-light-c">
            Workspaces are saved locally in this version, so you can reopen drafts from this library.
          </p>
        </div>

        <div class="hstack space-x-2">
          <button class="rect-btn border border-dark-c hover:bg-darker-c" @click="createDocument">
            New Workspace
          </button>
          <button class="rect-btn border border-dark-c hover:bg-darker-c" @click="saveDocumentsToLocal">
            Export Library
          </button>
          <button class="rect-btn border border-dark-c hover:bg-darker-c" @click="() => importDocumentsFromLocal(loadDocuments)">
            Import Library
          </button>
        </div>
      </div>

      <div class="mt-10 grid gap-4">
        <article
          v-for="document in list"
          :key="document.id"
          class="rounded-2xl border border-c bg-c px-5 py-4 hstack justify-between"
        >
          <div>
            <h2 class="font-semibold text-lg text-dark-c">{{ document.name }}</h2>
            <p class="text-sm text-light-c mt-1">Updated {{ formatDate(document.update) }}</p>
          </div>

          <div class="hstack space-x-2">
            <NuxtLink class="rect-btn border border-dark-c hover:bg-darker-c" :to="`/workspace/${document.id}`">
              Open
            </NuxtLink>
            <button class="rect-btn border border-dark-c hover:bg-darker-c" @click="duplicate(document.id)">
              Duplicate
            </button>
            <button class="rect-btn border border-dark-c hover:bg-darker-c" @click="remove(document.id)">
              Delete
            </button>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { DocumentListItem } from "~/types";

const list = ref<DocumentListItem[]>([]);
const router = useRouter();

const formatDate = (value?: string) => {
  if (!value) return "just now";

  const date = new Date(Number(value) || value);
  if (Number.isNaN(date.getTime())) return "recently";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(date);
};

const loadDocuments = async () => {
  list.value = await getDocumentList();
  if (!list.value.length) {
    const id = await newDocument();
    await openDocument(id);
  }
};

const openDocument = async (id: string) => {
  await switchDocument(id);
  await router.push(`/workspace/${id}`);
};

const createDocument = async () => {
  const id = await newDocument();
  await loadDocuments();
  await openDocument(id);
};

const duplicate = async (id: string) => {
  await duplicateDocument(id);
  await loadDocuments();
};

const remove = async (id: string) => {
  await deleteDocument(id);
  await loadDocuments();
};

onMounted(loadDocuments);
</script>
