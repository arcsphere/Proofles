import { acceptHMRUpdate, defineStore } from "pinia";
import type { WorkspaceData } from "~/types";

export const useDataStore = defineStore("data", () => {
  const data = reactive<WorkspaceData>({
    sourceContent: "",
    outputContent: "",
    cssContent: "",
    sourceFlag: false,
    outputFlag: false,
    cssFlag: false,
    currentDocumentId: null,
    currentDocumentName: DEFAULT_NAME
  });

  const setData = <T extends keyof WorkspaceData>(key: T, value: WorkspaceData[T]) => {
    data[key] = value;
    if (key === "cssContent") setBackboneCss(value as string, "preview");
  };

  const toggleSourceFlag = (to: boolean) => {
    data.sourceFlag = to;
  };

  const toggleOutputFlag = (to: boolean) => {
    data.outputFlag = to;
  };

  const toggleCssFlag = (to: boolean) => {
    data.cssFlag = to;
  };

  return {
    data,
    setData,
    toggleSourceFlag,
    toggleOutputFlag,
    toggleCssFlag
  };
});

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useDataStore, import.meta.hot));
