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
const input = fs.readFileSync("input8.txt", "utf8");
const test: string = `Seed: abcde
Password start: 60
Password length: 8`;
const test1: TestCase[] = [[test, "dceacbed"]];
const test2: TestCase[] = [[test, "edebcaac"]];

type Rule = {
  seed: string;
  start: number;
  length: number;
};

function parseInput(input: string): Rule {
  const [a, b, c] = input.split("\n");
  const seed = a.replace("Seed: ", "");
  const start = parseInt(b.replace("Password start: ", ""));
  const length = parseInt(c.replace("Password length: ", ""));

  return { seed, start, length };
}

function part1(input: string): string {
  const rules = parseInput(input);
  return smartFind(rules, 0);
}

function generatePassword(rules: Rule): string {
  let step = 1;
  const requiredLength = rules.start + rules.length;
  let current = rules.seed;
  while (current.length < requiredLength) {
    const bits = current
      .slice(step - 1, step - 1 + step)
      .split("")
      .reverse()
      .join("");
    current += bits;
    step++;
  }

  return current;
}

function part2(input: string): string {
  const rules = parseInput(input);
  return smartFind(rules, 100000000000000);
}

// we only need to work out the password string until all the required source letters have been made
function smartFind(rules: Rule, extraStart: number): string {
  rules.start += extraStart;
  let step = 1;
  const requiredLength = rules.start + rules.length;
  let current = rules.seed.length;
  while (current < requiredLength) {
    current += step;
    step++;
  }
  const lastIndex = current - 1;
  const firstPasswordIndex = rules.start;
  const delta = lastIndex - firstPasswordIndex;
  const requiredPasswordLength = step + delta;

  const password = generatePassword({
    ...rules,
    start: 0,
    length: requiredPasswordLength,
  });

  const surplus = password.length - requiredPasswordLength;
  return password
    .slice(password.length - surplus - rules.length, -surplus)
    .split("")
    .reverse()
    .join("");
}

if (checkTests(test1, part1)) {
  console.log("Part 1:", part1(input));
}
if (checkTests(test2, part2)) {
  console.log("Part 2:", part2(input));
}
