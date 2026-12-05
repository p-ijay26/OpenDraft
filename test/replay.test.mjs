import assert from "node:assert";
import { parseChangelog, buildStates, stripXssiPrefix } from "../src/replay.js";

const log = { changelog: [
  [{ ty: "is", ibi: 1, s: "Hello" }, 1000, "u1", 1, "s"],
  [{ ty: "is", ibi: 6, s: " world" }, 2000, "u1", 2, "s"],
  [{ ty: "ds", si: 1, ei: 5 }, 3000, "u1", 3, "s"],
  [{ ty: "mlti", mts: [{ ty: "is", ibi: 1, s: "Big" }, { ty: "as", st: "x" }] }, 4000, "u1", 4, "s"],
]};
const s = buildStates(parseChangelog(log));
assert.deepStrictEqual(s, ["", "Hello", "Hello world", " world", "Big world"]);
assert.strictEqual(stripXssiPrefix(")]}'\n{\"a\":1}"), '{"a":1}');
console.log("ok");
