import type { RevisionBlock, RevisionStatus, RevisionUnit } from "~/types";

const splitSentences = (text: string) => {
  const matches = text.match(/[^.!?]+(?:[.!?]+|$)/g);
  const sentences = (matches || [text]).map((item) => item.trim()).filter(Boolean);
  return sentences.length ? sentences : [text.trim()];
};

const extractBlocks = (source: string) => {
  const blocks = [] as Array<{
    text: string;
    start: number;
    end: number;
    kind: "heading" | "paragraph";
    prefix?: string;
  }>;

  const pattern = /\S[\s\S]*?(?=\n\s*\n|$)/g;
  for (const match of source.matchAll(pattern)) {
    const raw = match[0];
    const start = match.index || 0;
    const text = raw.trim();
    if (!text) continue;

    const headingMatch = text.match(/^(#+)\s+(.*)$/);
    if (headingMatch) {
      blocks.push({
        text: headingMatch[2],
        start,
        end: start + raw.length,
        kind: "heading",
        prefix: headingMatch[1]
      });
      continue;
    }

    blocks.push({
      text,
      start,
      end: start + raw.length,
      kind: "paragraph"
    });
  }

  return blocks;
};

const makeUnit = (
  blockId: string,
  unitIndex: number,
  sourceText: string,
  currentText: string,
  sourceStart: number,
  sourceEnd: number,
  status: RevisionStatus = "preserved"
): RevisionUnit => ({
  id: `${blockId}-unit-${unitIndex}`,
  blockId,
  sourceText,
  currentText,
  status,
  sourceStart,
  sourceEnd
});

export const parseRevisionBlocks = (source: string, output?: string) => {
  const sourceBlocks = extractBlocks(source);
  const outputBlocks = (output || "")
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);

  return sourceBlocks.map((block, blockIndex) => {
    const blockId = `block-${blockIndex}`;

    if (block.kind === "heading") {
      const outputHeading = outputBlocks[blockIndex]?.match(/^(#+)\s+(.*)$/)?.[2] || block.text;

      return {
        id: blockId,
        kind: "heading",
        prefix: block.prefix,
        units: [makeUnit(blockId, 0, block.text, outputHeading, block.start, block.end)]
      } as RevisionBlock;
    }

    const sourceUnits = splitSentences(block.text);
    const outputUnits = splitSentences(outputBlocks[blockIndex] || "");
    let searchFrom = 0;

    return {
      id: blockId,
      kind: "paragraph",
      units: sourceUnits.map((sourceUnit, unitIndex) => {
        const relativeIndex = block.text.indexOf(sourceUnit, searchFrom);
        const safeRelativeIndex = relativeIndex >= 0 ? relativeIndex : searchFrom;
        const sourceStart = block.start + safeRelativeIndex;
        const sourceEnd = sourceStart + sourceUnit.length;
        searchFrom = safeRelativeIndex + sourceUnit.length;
        const currentText = outputUnits.length === sourceUnits.length
          ? outputUnits[unitIndex] || sourceUnit
          : sourceUnit;
        const status = currentText === sourceUnit ? "preserved" : "respecified";
        return makeUnit(
          blockId,
          unitIndex,
          sourceUnit,
          currentText,
          sourceStart,
          sourceEnd,
          status
        );
      })
    } as RevisionBlock;
  });
};

export const serializeRevisionBlocks = (blocks: RevisionBlock[]) =>
  blocks
    .map((block) => {
      if (block.kind === "heading") {
        return `${block.prefix} ${block.units[0]?.currentText || ""}`.trim();
      }

      return block.units.map((unit) => unit.currentText).join(" ").trim();
    })
    .join("\n\n");
