#!/usr/bin/env ts-node
/**
 * Advent of Code 2026 - Day x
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
import { Cell, checkTests, Grid, TestCase } from "./util";
const input = fs.readFileSync("input.txt", "utf8");
const test: string = ``;
const test1: TestCase[] = [[test, 0]];
const test2: TestCase[] = [[test, 0]];

function parseInput(input: string): string[] {
  return input.split("\n");
}

function part1(input: string): number {
  const x = parseInput(input);
  return 0;
}

function part2(input: string): number {
  const x = parseInput(input);
  return 0;
}

if (checkTests(test1, part1)) {
  console.log("Part 1:", part1(input));
}
if (checkTests(test2, part2)) {
  console.log("Part 2:", part2(input));
}
