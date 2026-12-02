import { describe, expect, it } from "vitest";
import { spawnSync } from "child_process";
import * as path from "path";

// Runs the built CLI (bin/index.js, produced by `npm run build`) as a user would.
const cli = path.join(__dirname, "..", "bin", "index.js");
const demo = path.join(__dirname, "..", "demo");

function dirlint(...args: string[]) {
  const r = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
  return { code: r.status, out: r.stdout, err: r.stderr };
}

describe("dirlint CLI", () => {
  it("accepts the valid demo project", () => {
    const r = dirlint(path.join(demo, "valid-project"));
    expect(r.code).toBe(0);
    expect(r.out.trim()).toBe("valid!");
  });

  it("rejects the invalid demo project and names the missing file", () => {
    const r = dirlint(path.join(demo, "invalid-project"));
    expect(r.code).toBe(1);
    expect(r.out).toContain("README.md");
    expect(r.out).toContain("invalid dir structure!");
  });

  it("fails on a path that does not exist", () => {
    const r = dirlint(path.join(demo, "nope"));
    expect(r.code).toBe(1);
    expect(r.err).toContain("does not exist");
  });

  it("fails without a directory argument", () => {
    const r = dirlint();
    expect(r.code).not.toBe(0);
  });
});
