#!/usr/bin/env ts-node
/**
 * Advent of Code 2026 - Day 5
 *
 * Summary: Parse instructions to operations, work out what answers are possible from any 3 operations
 * Escalation: What answers are possible from unlimited operations
 * Naive:  N/A
 * Solution:
 *  1. Loop 3 times through the instructions to work out the total combinations
 *  2. Recurse through the possibilities - once a number has been seen before it can be removed from the search set.
 *
 * Keywords: recursion, operation parsing
 * References: N/A
 */
import * as fs from "fs";
import { arrSum, Cell, checkTests, Grid, mapNum, TestCase } from "./util";
const input = fs.readFileSync("input5.txt", "utf8");
const test: string = "[9] [*9] [/2] [1->9] [oct] [bksp]";
const test1: TestCase[] = [[test, 4268]];
const test2: TestCase[] = [[test, 35332647]];

function parseInput(input: string): string[] {
  return input.split(" ").map((x) => x.replace("[", "").replace("]", ""));
}

function processInstruction(value: number, ins: string): number {
  if (ins === "oct") {
    return parseInt(value.toString(8), 10);
  } else if (ins === "bksp") {
    return Math.floor(value / 10);
  } else if (ins.includes("->")) {
    const [a, b] = ins.split("->").map(mapNum);
    let str = value.toString();
    while (str.includes(a.toString())) {
      str = str.replace(a.toString(), b.toString());
    }
    return parseInt(str);
  } else if (ins.startsWith("/")) {
    const n = parseInt(ins.slice(1));
    return Math.floor(value / n);
  } else if (ins.startsWith("*")) {
    const n = parseInt(ins.slice(1));
    return value * n;
  } else {
    const n = parseInt(ins);
    return value * 10 + n;
  }
}

function part1(input: string): number {
  const instructions = parseInput(input);

  const seen = new Set<number>();
  for (const a of instructions) {
    const valueA = processInstruction(0, a);
    for (const b of instructions) {
      const valueB = processInstruction(valueA, b);
      for (const c of instructions) {
        const valueC = processInstruction(valueB, c);
        seen.add(valueC);
      }
    }
  }
  return arrSum(Array.from(seen));
}

function part2(input: string): number {
  const instructions = parseInput(input);

  const seen = new Set<number>();
  const candidates: number[] = [0];
  while (candidates.length) {
    const start = candidates.shift() as number;
    if (seen.has(start)) {
      continue;
    }
    seen.add(start);
    for (const ins of instructions) {
      const value = processInstruction(start, ins);
      if (value > 9999) {
        continue;
      }
      candidates.push(value);
    }
  }

  return arrSum(Array.from(seen));
}

if (checkTests(test1, part1)) {
  console.log("Part 1:", part1(input));
}
if (checkTests(test2, part2)) {
  console.log("Part 2:", part2(input));
}
