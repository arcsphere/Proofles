export type PaperType = keyof typeof PAPER;

export type WorkspaceStyles = {
  marginV: number;
  marginH: number;
  lineHeight: number;
  paragraphSpace: number;
  themeColor: string;
  fontCJK: Font;
  fontEN: Font;
  fontSize: number;
  paper: PaperType;
};

export type WorkspaceData = {
  sourceContent: string;
  outputContent: string;
  cssContent: string;
  sourceFlag: boolean;
  outputFlag: boolean;
  cssFlag: boolean;
  currentDocumentId: string | null;
  currentDocumentName: string;
};

export type RevisionAction = "proofread" | "clarify" | "tighten" | "respecify";

export type RevisionStatus =
  | "preserved"
  | "proofread"
  | "clarified"
  | "tightened"
  | "respecified";

export type RevisionUnit = {
  id: string;
  blockId: string;
  sourceText: string;
  currentText: string;
  status: RevisionStatus;
  sourceStart: number;
  sourceEnd: number;
};

export type RevisionSelection = {
  start: number;
  end: number;
  text: string;
};

export type RevisionBlock = {
  id: string;
  kind: "heading" | "paragraph";
  prefix?: string;
  units: RevisionUnit[];
};

export type OllamaConfig = {
  baseUrl: string;
  model: string;
  systemPrompt: string;
};

export type ToastFlagData = {
  save: boolean;
  delete: boolean | string;
  switch: boolean | string;
  new: boolean;
  duplicate: boolean | string;
  correct: boolean | number;
  import: boolean | "yes" | "no";
};

export type MetadataItem = {
  readonly text: string;
  readonly link?: string;
  readonly newLine?: boolean;
};

export type DocumentFrontMatter = Record<string, unknown>;

export type Font = {
  readonly name: string;
  readonly fontFamily?: string;
};

export type DocumentStorageItem = {
  name: string;
  source: string;
  output: string;
  css: string;
  styles: WorkspaceStyles;
  update: string;
};

export type DocumentStorage = {
  [id: string]: DocumentStorageItem;
};

export interface DocumentListItem extends DocumentStorageItem {
  id: string;
}

export type DropdownItem = {
  label: string;
  icon?: string;
  link: string;
};

export type ComboboxItem = {
  label: string;
  value: string;
  onSelect: () => void;
};
