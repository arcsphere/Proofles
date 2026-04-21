import type * as Monaco from "monaco-editor";
import { debounce } from "ts-debounce";
import { useRevisionStore } from "~/composables/stores/revision";

// Avoid vite-ssg error
// https://github.com/vitejs/vite/discussions/1791#discussioncomment-321046
// https://github.com/antfu/vite-ssg/issues/74
export const setupMonaco = async () => {
  if (window.monaco) {
    return {
      monaco: window.monaco
    };
  }

  const monaco = await import("monaco-editor");
  window.monaco = monaco;

  await (async () => {
    const [{ default: EditorWorker }, { default: CssWorker }] = await Promise.all([
      import("monaco-editor/esm/vs/editor/editor.worker?worker"),
      import("monaco-editor/esm/vs/language/css/css.worker?worker")
    ]);

    window.MonacoEnvironment = {
      getWorker(_moduleId: string, label: string) {
        switch (label) {
          case "editorWorkerService":
            return new EditorWorker();
          case "css":
            return new CssWorker();
          default:
            throw new Error(`Unknown label ${label}`);
        }
      }
    };
  })();

  if (getCurrentInstance()) await new Promise<void>((resolve) => onMounted(resolve));

  return { monaco };
};

export const setupMonacoModel = (
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  monaco: any,
  editor: Monaco.editor.IStandaloneCodeEditor,
  language: "markdown" | "css",
  content: string,
  onChange: () => void
) => {
  const disposables = [] as Monaco.IDisposable[];
  const model = monaco.editor.createModel(content, language) as Monaco.editor.ITextModel;

  disposables.push(model);
  disposables.push(model.onDidChangeContent(onChange));

  return {
    getModel: () => model,
    activate: () => {
      editor.setModel(model);
    },
    dispose: () => {
      disposables.forEach((disposable) => disposable.dispose());
    }
  };
};

export const setupMonacoEditor = async (container: HTMLDivElement) => {
  const disposables = [] as Monaco.IDisposable[];
  const { data, setData, toggleOutputFlag } = useDataStore();
  const revision = useRevisionStore();
  const { monaco } = await setupMonaco();

  // Editor
  const editor = monaco.editor.create(container, {
    wordWrap: "on",
    fontSize: 13,
    fontFamily: `Menlo, Monaco, "Courier New", monospace`,
    lineHeight: 1.5,
    automaticLayout: true
  }) as Monaco.editor.IStandaloneCodeEditor;

  disposables.push(editor);

  // Theme
  monaco.editor.defineTheme("vs-dark-dimmed", {
    base: "vs-dark",
    inherit: true,
    rules: [],
    colors: {
      "editor.background": "#334155",
      "editor.lineHighlightBorder": "#4b5563",
      "dropdown.background": "#4b5563",
      "menu.separatorBackground": "#6b7280"
    }
  });

  const colorMode = useColorMode();

  monaco.editor.setTheme(colorMode.preference === "dark" ? "vs-dark-dimmed" : "vs");

  watch(
    () => colorMode.preference,
    (val) => {
      monaco.editor.setTheme(val === "dark" ? "vs-dark-dimmed" : "vs");
    }
  );

  // Markdown model
  const markdown = setupMonacoModel(
    monaco,
    editor,
    "markdown",
    data.sourceContent,
    debounce(() => {
      setData("sourceContent", markdown.getModel().getValue());
      toggleOutputFlag(false);
    }, 200)
  );
  disposables.push(markdown);

  disposables.push(
    editor.onDidChangeCursorSelection((event) => {
      if (editor.getModel() !== markdown.getModel()) return;

      const selection = event.selection;
      const model = markdown.getModel();
      const start = model.getOffsetAt(selection.getStartPosition());
      const end = model.getOffsetAt(selection.getEndPosition());
      const text = model.getValueInRange(selection);
      revision.selectByOffsets(start, end, text);
    })
  );

  // CSS model
  const css = setupMonacoModel(
    monaco,
    editor,
    "css",
    data.cssContent,
    debounce(() => {
      setData("cssContent", css.getModel().getValue());
    }, 200)
  );
  disposables.push(css);

  return {
    editor,
    models: {
      markdown,
      css
    },
    dispose: () => {
      disposables.forEach((disposable) => disposable.dispose());
    }
  };
};
