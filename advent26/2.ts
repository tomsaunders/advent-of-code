#!/usr/bin/env ts-node
/**
 * Advent of Code 2026 - Day 2
 *
 * Summary: What is the distance travelled following the instructions to move between 'colours'?
 * Escalation: What is the maximum distance if you reorder the instructions?
 * Naive: For part 2, pick the largest move at each point.
 * Solution:
 *  1. Loop array, easy calculation for distance of each step.
 *  2. Permute all possible orders of the 6 colours and calculate the highest distance.
 *
 * Keywords: grid, word search
 * References: N/A
 */
import * as fs from "fs";
import { checkTests, TestCase } from "./util";

const input = fs.readFileSync("input2.txt", "utf8");

const test1: TestCase[] = [
  [`roygbv`, 11],
  [`vbgyor`, 30],
  [`vvvvvv`, 35],
];

const test2: TestCase[] = [
  [`rybryb`, 32],
  [`vrvbvg`, 33],
  [`groovyyoyo`, 55],
  [`roygbvroygbvroygbv`, 103],
];

const colors = "roygbv".split("");

function parseInput(input: string): string[] {
  return input.split("");
}

function nextCost(ac: string, bc: string) {
  const a = colors.indexOf(ac);
  const b = colors.indexOf(bc);

  if (a === b) {
    return colors.length;
  } else if (b < a) {
    return a - b;
  } else {
    return colors.length + a - b;
  }
}

function part1(input: string): number {
  const program = parseInput(input);

  let pos = "r";
  let dist = 0;
  for (let p of program) {
    dist += nextCost(p, pos);
    pos = p;
  }

  return dist;
}

function getCounts(program: string[]): Record<string, number> {
  const remaining: Record<string, number> = {
    r: 0,
    o: 0,
    y: 0,
    g: 0,
    b: 0,
    v: 0,
  };
  program.forEach((p) => {
    remaining[p]++;
  });
  return remaining;
}

function permuteOption(
  progress: string[],
  options: string[],
  finished: (permutation: string[]) => void,
) {
  if (options.length === 0) {
    finished(progress);
  }
  for (let i = 0; i < options.length; i++) {
    const next = [...progress, options[i]];
    const rem = options.slice();
    rem.splice(i, 1);
    permuteOption(next, rem, finished);
  }
}

function permute(options: string[]): string[][] {
  const all: string[][] = [];

  const finished = (permutation: string[]) => all.push(permutation);

  permuteOption([], options, finished);

  return all;
}

function part2(input: string): number {
  const program = parseInput(input);

  const counts = getCounts(program);

  const permutations = permute(colors);

  let max = 0;
  permutations.forEach((candidate) => {
    let pos = "r";
    let dist = 0;

    const path: string[] = [];

    while (candidate.length) {
      const nextColour = candidate.shift() as string;
      const count = counts[nextColour];
      if (count === 0) {
        continue;
      }

      const cost = nextCost(pos, nextColour) + colors.length * (count - 1);
      dist += cost;
      pos = nextColour;
      path.push(nextColour);
    }

    max = Math.max(max, dist);
  });

  return max;
}

if (checkTests(test1, part1)) {
  console.log("Part 1:", part1(input));
}
if (checkTests(test2, part2)) {
  console.log("Part 2:", part2(input));
}
