import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { scan } from "../src/index.js";

test("scan detects large files", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sc-"));
  fs.writeFileSync(path.join(dir, "big.bin"), Buffer.alloc(2048));
  const r = scan(dir, 1024);
  assert.equal(r.length, 1);
  assert.equal(r[0].file, "big.bin");
});

test("scan ignores small files", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sc-"));
  fs.writeFileSync(path.join(dir, "small.txt"), "hi");
  const r = scan(dir, 1024);
  assert.equal(r.length, 0);
});
