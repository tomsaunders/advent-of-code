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

function parseInput(input: string): string[] {
  return input.split("\n");
}

function part1(input: string): number {
  const counts = parseInput(input).map((line) => {
    return instructionCount(line);
  });

  return arrSum(counts);
}

function colorCount(pattern: string): number {
  const seen: Set<string> = new Set<string>();
  for (const c of pattern.split("")) {
    seen.add(c);
  }
  seen.delete("?");
  return seen.size;
}

function instructionCount(pattern: string): number {
  const minimumCount = colorCount(pattern);

  let candidate = "";
  while (true) {
    const nextIdx = candidate.length;
    candidate += pattern[nextIdx];
    if (candidate.length < minimumCount) continue;

    const attempt = "".padEnd(pattern.length * 2, candidate);
    if (match(pattern, attempt)) {
      return candidate.length;
    }
  }
}

function match(a: string, b: string): boolean {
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
    if (match(pattern, attempt)) {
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
