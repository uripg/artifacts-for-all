import { renderAgentBody } from './agentView.js';
import type { ArtifactType } from './types.js';

// Compact line diff: hunks of -/+ lines with the line number in the new text, no context lines.
export function lineDiff(oldText: string, newText: string, maxLines = 40): string {
  const a = oldText.split('\n');
  const b = newText.split('\n');
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);
  if (!midA.length && !midB.length) return '';

  // LCS over the changed middle; past ~1M cells, show the middle as one replaced block.
  type Op = { kind: ' ' | '-' | '+'; line: string };
  let ops: Op[];
  if (midA.length * midB.length > 1_000_000) {
    ops = [...midA.map((line) => ({ kind: '-' as const, line })), ...midB.map((line) => ({ kind: '+' as const, line }))];
  } else {
    const n = midA.length;
    const m = midB.length;
    const lcs = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        lcs[i]![j] = midA[i] === midB[j] ? lcs[i + 1]![j + 1]! + 1 : Math.max(lcs[i + 1]![j]!, lcs[i]![j + 1]!);
      }
    }
    ops = [];
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && midA[i] === midB[j]) {
        ops.push({ kind: ' ', line: midA[i]! });
        i++;
        j++;
      } else if (i < n && (j >= m || lcs[i + 1]![j]! >= lcs[i]![j + 1]!)) {
        ops.push({ kind: '-', line: midA[i]! });
        i++;
      } else {
        ops.push({ kind: '+', line: midB[j]! });
        j++;
      }
    }
  }

  const out: string[] = [];
  let newLine = start + 1;
  let inHunk = false;
  let changed = 0;
  for (const op of ops) {
    if (op.kind === ' ') {
      inHunk = false;
      newLine++;
      continue;
    }
    changed++;
    if (out.length < maxLines) {
      if (!inHunk) out.push(`@@ L${newLine}`);
      out.push(`${op.kind}${op.line}`);
    }
    inHunk = true;
    if (op.kind === '+') newLine++;
  }
  const shown = out.filter((l) => !l.startsWith('@@ ')).length;
  if (changed > shown) out.push(`… ${changed - shown} more changed lines`);
  return out.join('\n');
}

// What changed between two versions of a pokki, as a diff of their agent views.
export function describeChanges(type: ArtifactType, before: unknown, after: unknown, maxLines = 40): string {
  return lineDiff(renderAgentBody({ type, data: before }), renderAgentBody({ type, data: after }), maxLines);
}
