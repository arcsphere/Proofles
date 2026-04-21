import * as toast from "@zag-js/toast";

export const useToast = () => {
  const nuxtApp = useNuxtApp();
  const $toast = computed(() => (nuxtApp.$toast as ComputedRef<toast.GroupApi>).value);

  const save = () => {
    $toast.value.create({
      description: "Workspace saved locally.",
      type: "success"
    });
  };

  const switchDocument = (msg: string) => {
    $toast.value.create({
      description: `Opened "${msg}".`,
      title: "Workspace",
      type: "info"
    });
  };

  const deleteDocument = (msg: string) => {
    $toast.value.create({
      description: `Deleted "${msg}".`,
      title: "Workspace",
      type: "error"
    });
  };

  const newDocument = () => {
    $toast.value.create({
      description: "New workspace created.",
      title: "Workspace",
      type: "success"
    });
  };

  const duplicate = (msg: string) => {
    $toast.value.create({
      description: `Created "${msg} Copy".`,
      title: "Workspace",
      type: "success"
    });
  };

  const correct = (msg: true | number) => {
    if (msg === true) {
      $toast.value.create({
        description: "No line changes were needed.",
        type: "info"
      });
    } else {
      $toast.value.create({
        description: `Updated ${msg} line${msg === 1 ? "" : "s"}.`,
        type: "success"
      });
    }
  };

  const importDocuments = (msg: boolean) => {
    if (msg) {
      $toast.value.create({
        description: "Imported document library.",
        title: "Workspace Library",
        type: "success"
      });
    } else {
      $toast.value.create({
        description: "Import failed. The file format is not valid.",
        title: "Workspace Library",
        type: "error"
      });
    }
  };

  return {
    save,
    switch: switchDocument,
    delete: deleteDocument,
    new: newDocument,
    duplicate,
    correct,
    import: importDocuments
  };
};
