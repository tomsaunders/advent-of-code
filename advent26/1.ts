#!/usr/bin/env ts-node
/**
 * Advent of Code 2026 - Day 1
 *
 * Summary: Parse, aggregate counts, sort and multiply top 3
 * Escalation: Multiply bottom 3
 * Naive:  N/A
 * Solution: Sort, then slice to get top 3 or bottom 3.
 *
 * Keywords: basic
 * References: N/A
 */
import * as fs from "fs";
import { arrProd } from "./util";
const input = fs.readFileSync("input1.txt", "utf8");
const test = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`;

function parseInput(input: string): string[] {
  return input.split("\n");
}

function sortedCounts(input: string): [string, number][] {
  const ids = parseInput(input);
  const counts: Record<string, number> = {};
  for (const id of ids) {
    if (!counts[id]) counts[id] = 0;
    counts[id] += 1;
  }

  return Object.entries(counts).sort(
    ([aId, aCount], [bId, bCount]) => bCount - aCount,
  );
}

function part1(input: string): number {
  const top3 = sortedCounts(input).slice(0, 3);

  return arrProd(top3.map((e) => parseInt(e[0])));
}

function part2(input: string): number {
  const low3 = sortedCounts(input).slice(-3);

  return arrProd(low3.map((e) => parseInt(e[0])));
}

const t = part1(test);
if (t == 186276) {
  console.log("part 1 answer", part1(input));
} else {
  console.log("part 1 test fail", t);
}
const t2 = part2(test);
if (t2 == 193050) {
  console.log("part 2 answer", part2(input));
} else {
  console.log("part 2 test fail", t2);
}
