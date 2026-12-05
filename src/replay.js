// Pure logic: parse Google Docs changelog and rebuild text at any revision.
// The changelog format is undocumented and may change; unknown ops are skipped.

export function stripXssiPrefix(text) {
  return text.replace(/^\)\]\}'\s*/, "");
}

// Flatten one op (recursing into "mlti" bundles) into a list of text edits.
export function flattenOp(op, out = []) {
  if (!op || typeof op !== "object") return out;
  if (op.ty === "mlti" && Array.isArray(op.mts)) op.mts.forEach((o) => flattenOp(o, out));
  else if (op.ty === "is" && typeof op.s === "string") out.push({ type: "ins", at: op.ibi, text: op.s });
  else if (op.ty === "ds") out.push({ type: "del", from: op.si, to: op.ei });
  return out;
}

// changelog entry shape: [op, timestampMs, userId, revision, sessionId, ...]
export function parseChangelog(json) {
  const log = Array.isArray(json) ? json : json.changelog || [];
  return log.map((e, i) => ({
    index: i,
    time: e[1],
    user: e[2],
    rev: e[3],
    edits: flattenOp(e[0]),
  }));
}

// Apply edits (1-based, inclusive indices as Docs uses) to a string.
export function applyEdits(text, edits) {
  for (const e of edits) {
    if (e.type === "ins") {
      const i = Math.max(0, Math.min(text.length, e.at - 1));
      text = text.slice(0, i) + e.text + text.slice(i);
    } else if (e.type === "del") {
      const from = Math.max(0, e.from - 1);
      text = text.slice(0, from) + text.slice(e.to);
    }
  }
  return text;
}

export function buildStates(entries) {
  const states = [""];
  let t = "";
  for (const en of entries) { t = applyEdits(t, en.edits); states.push(t); }
  return states; // states[n] = text after n entries
}
