import { describe, expect, it } from "vitest";
import * as path from "path";
import {
  analyse_directory,
  is_invalid_analysis,
} from "../src/analyse_directory";

const root = path.join(__dirname, "..", "test_directories");

// Every fixture case under test_directories and whether dirlint must accept it.
const cases: Array<[string, boolean]> = [
  ["example_1/case_1_1", true],
  ["example_1/case_1_2", true],
  ["example_2/case_2_1", false],
  ["example_2/case_2_2", true],
  ["example_3/case_3_1", false],
  ["example_3/case_3_2", false],
  ["example_3/case_3_3", false],
  ["example_3/case_3_4", false],
  ["example_4/case_4_1", false],
  ["example_5/case_5_1", false],
  ["example_5/case_5_2", true],
];

describe("fixture cases", () => {
  it.each(cases)("%s valid=%s", (name, valid) => {
    const analysis = analyse_directory(path.join(root, name));
    expect(is_invalid_analysis(analysis)).toBe(!valid);
  });

  it("covers every case directory", () => {
    const fs = require("fs");
    const on_disk: string[] = fs
      .readdirSync(root)
      .filter((d: string) => d.startsWith("example_"))
      .flatMap((example: string) =>
        fs
          .readdirSync(path.join(root, example))
          .filter((d: string) => d.startsWith("case_"))
          .map((c: string) => `${example}/${c}`)
      );
    expect(on_disk.sort()).toEqual(cases.map(([n]) => n).sort());
  });

  it("reports the missing items of an invalid case", () => {
    const analysis = analyse_directory(path.join(root, "example_5/case_5_1"));
    expect(JSON.stringify(analysis)).toContain("<NameOfParentDir>.ts");
  });
});
