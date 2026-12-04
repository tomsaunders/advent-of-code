#!/usr/bin/env ts-node
/**
 * Advent of Code 2026 - Day 4
 *
 * Summary:
 * Escalation:
 * Naive:  N/A
 * Solution:
 *  1.
 *  2.
 *
 * Keywords: grid, word search
 * References: N/A
 */
import * as fs from "fs";
import { arrSum, Cell, checkTests, Grid, TestCase } from "./util";
const input = fs.readFileSync("input4.txt", "utf8");
const test: string = `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`;

const testb = `rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`;
const test1: TestCase[] = [[test, 16]];
const test2: TestCase[] = [[testb, 16]];

function simplify(input: string): { pattern: string; colourCount: number } {
  const seen: Set<string> = new Set<string>();
  for (const c of input.split("")) {
    seen.add(c);
  }
  seen.delete("?");
  const keys = Array.from(seen);

  if (!keys.length) {
    return { pattern: input, colourCount: 1 };
  }

  let out = input;
  for (let i = 0; i < keys.length; i++) {
    const r = new RegExp(keys[i], "g");
    out = out.replace(r, i.toString());
  }
  return { pattern: out, colourCount: keys.length };
}

function match(a: string, b: string): boolean {
  for (let i = 0; i < a.length; i++) {
    if (a[i] === "?") continue;
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function instructionCount(pattern: string, colourCount: number): number {
  const candidates: string[] = pattern.startsWith("?")
    ? new Array(colourCount).fill(0).map((v, i) => i.toString())
    : [pattern[0]];

  while (candidates.length) {
    const c = candidates.shift() as string;
    if (c.length > pattern.length) {
      continue;
    }

    const attempt = "".padEnd(pattern.length * 2, c);
    if (match(pattern, attempt)) {
      return c.length;
    }
    if (pattern[c.length] === "?") {
      for (let i = 0; i < colourCount; i) {
        candidates.push(c + i.toString());
        i++;
      }
    } else {
      candidates.push(c + pattern[c.length]);
    }

    candidates.sort((a, b) => a.length - b.length);
  }

  return 99999;
}

function parseInput(input: string): string[] {
  return input.split("\n");
}

function part1(input: string): number {
  const x = parseInput(input).map((line) => {
    const { pattern, colourCount } = simplify(line);

    return instructionCount(pattern, colourCount);
  });

  return arrSum(x);
}

function match2(a: string, b: string): boolean {
  for (let i = 0; i < a.length; i++) {
    if (a[i] === "?" || b[i] === "?") continue;
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function part2(input: string): number {
  const pattern = parseInput(input).join("");

  let candidate = pattern.slice(0, 10);
  while (true) {
    const nextIdx = candidate.length;
    candidate += pattern[nextIdx];
    const attempt = "".padEnd(pattern.length * 2, candidate);
    if (match2(pattern, attempt)) {
      return candidate.length;
    }
  }
}

if (checkTests(test1, part1)) {
  console.log("Part 1:", part1(input));
}
if (checkTests(test2, part2)) {
  console.log("Part 2:", part2(input));
}
