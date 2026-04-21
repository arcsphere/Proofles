import * as localForage from "localforage";
import { downloadFile, uploadFile, copy, isClient } from "@renovamen/utils";
import { DEFAULT_STYLES, DEFAULT_NAME, DEFAULT_MD_CONTENT, DEFAULT_CSS_CONTENT } from ".";
import type { DocumentStorage, DocumentStorageItem, WorkspaceStyles } from "~/types";

const PROOFLES_KEY = "PROOFLES_documents";

export const getStorage = async () =>
  isClient ? localForage.getItem<DocumentStorage>(PROOFLES_KEY) : null;

export const getDocumentList = async () => {
  const storage = (await getStorage()) || {};
  return Object.keys(storage)
    .map((i) => ({
      id: i,
      ...storage[i]
    }))
    .sort((a, b) => (b.update || b.id).localeCompare(a.update || a.id));
};

export const setWorkspaceStyles = (styles: WorkspaceStyles) => {
  const { setStyle } = useStyleStore();

  for (const key of Object.keys(styles) as Array<keyof WorkspaceStyles>)
    setStyle(key, styles[key]);
};

export const setSourceContent = (content: string) => {
  const { setData, toggleSourceFlag } = useDataStore();

  setData("sourceContent", content);
  toggleSourceFlag(true);
};

export const setOutputContent = (content: string) => {
  const { setData, toggleOutputFlag } = useDataStore();

  setData("outputContent", content);
  toggleOutputFlag(true);
};

export const setWorkspaceCss = (content: string) => {
  const { setData, toggleCssFlag } = useDataStore();

  setData("cssContent", content);
  toggleCssFlag(true);
};

/**
 * Overwrite data for a given document to local storage
 *
 * @param id document id
 * @param document document data
 */
export const setDocument = (id: string, document: DocumentStorageItem) => {
  const { setData } = useDataStore();
  const source = document.source;

  setData("currentDocumentId", id);
  setData("currentDocumentName", document.name);
  setSourceContent(source);
  setOutputContent(source);
  setWorkspaceCss(document.css);
  setWorkspaceStyles(document.styles);
};

/**
 * Save changes to a document
 *
 * @param id document id
 * @param document document data
 */
export const saveDocument = async (id: string, document: DocumentStorageItem) => {
  const storage = (await getStorage()) || {};
  storage[id] = document;

  await localForage.setItem(PROOFLES_KEY, storage);

  const toast = useToast();
  toast.save();
};

/**
 * Create a document using default styles and content
 */
export const newDocument = async () => {
  const id = new Date().getTime().toString(); // generate a new id
  const document = {
    name: DEFAULT_NAME,
    source: DEFAULT_MD_CONTENT,
    output: DEFAULT_MD_CONTENT,
    css: DEFAULT_CSS_CONTENT,
    styles: DEFAULT_STYLES,
    update: id
  } as DocumentStorageItem;

  await saveDocument(id, document);

  const toast = useToast();
  toast.new();

  return id;
};

/**
 * Download data for all documents to a .json file
 */
export const saveDocumentsToLocal = async () => {
  const storage = (await getStorage()) || {};
  downloadFile("proofles-documents.json", JSON.stringify(storage));
};

/**
 * Import documents from a local .json file
 *
 * @param callback A callback function to be excuted after importing finished
 */
export const importDocumentsFromLocal = async (callback?: () => void) => {
  const toast = useToast();

  const check = (data: DocumentStorage) => {
    for (const document of Object.values(data)) {
      if (typeof document.name !== "string") return false;
      if (typeof document.source !== "string") return false;
      if (!["string", "undefined"].includes(typeof document.output)) return false;
      if (typeof document.css !== "string") return false;
      if (typeof document.styles !== "object") return false;
      if (!["string", "undefined"].includes(typeof document.update)) return false;

      const styles = document.styles;

      if (typeof styles.fontSize !== "number") return false;
      if (typeof styles.lineHeight !== "number") return false;
      if (typeof styles.marginH !== "number") return false;
      if (typeof styles.marginV !== "number") return false;
      if (typeof styles.paper !== "string") return false;
      if (typeof styles.paragraphSpace !== "number") return false;
      if (typeof styles.themeColor !== "string") return false;

      if (typeof styles.fontCJK !== "object" || typeof styles.fontCJK.name !== "string")
        return false;
      if (typeof styles.fontEN !== "object" || typeof styles.fontEN.name !== "string")
        return false;
    }

    return true;
  };

  const storage = (await getStorage()) || {};

  const merge = async (content: string) => {
    const data = JSON.parse(content) as DocumentStorage;

    if (!check(data)) {
      toast.import(false);
      return;
    }

    const newStorage = {
      ...storage,
      ...data
    };

    await localForage.setItem(PROOFLES_KEY, newStorage);
    toast.import(true);

    callback && callback();
  };

  uploadFile(merge, ".json");
};

export const deleteDocument = async (id: string) => {
  const toast = useToast();
  const storage = await getStorage();

  if (storage && storage[id]) {
    const name = storage[id].name;
    delete storage[id];

    await localForage.setItem(PROOFLES_KEY, storage);

    toast.delete(name);
  }
};

export const switchDocument = async (id: string) => {
  const toast = useToast();
  const storage = await getStorage();

  if (storage && storage[id]) {
    setDocument(id, storage[id]);
    toast.switch(storage[id].name);
    return true;
  }

  return false;
};

export const duplicateDocument = async (id: string) => {
  const toast = useToast();
  const storage = await getStorage();

  if (storage && storage[id]) {
    const document = copy(storage[id]);
    const newId = new Date().getTime().toString();
    const oldName = document.name;

    document.name = oldName + " Copy";
    document.update = newId;
    storage[newId] = document;

    await localForage.setItem(PROOFLES_KEY, storage);
    toast.duplicate(oldName);
  }
};

export const renameDocument = async (id: string, name: string) => {
  const storage = (await getStorage()) || {};
  storage[id].name = name;

  await localForage.setItem(PROOFLES_KEY, storage);

  const toast = useToast();
  toast.save();
};
