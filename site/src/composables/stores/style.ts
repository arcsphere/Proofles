import { acceptHMRUpdate, defineStore } from "pinia";
import { copy } from "@renovamen/utils";
import type { WorkspaceStyles, Font } from "~/types";

export const useStyleStore = defineStore("style", () => {
  const copiedStyles = copy(DEFAULT_STYLES);
  const styles = reactive<WorkspaceStyles>(copiedStyles);

  const setStyle = async <T extends keyof WorkspaceStyles>(
    key: T,
    value: WorkspaceStyles[T]
  ) => {
    // handle Google fonts
    if (["fontCJK", "fontEN"].includes(key)) await resolveGoogleFont(value as Font);
    // update styles for the active workspace
    styles[key] = value;
    // update CSS
    // vue-smart-pages will handle margins, height and width
    if (!["marginV", "marginH"].includes(key)) setDynamicCss(styles, "preview");
  };

  return {
    styles,
    setStyle
  };
});

if (import.meta.hot)
  import.meta.hot.accept(acceptHMRUpdate(useStyleStore, import.meta.hot));
