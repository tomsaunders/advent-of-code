#!/usr/bin/env ts-node
/**
 * Advent of Code 2026 - Day 3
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
const input = fs.readFileSync("input3.txt", "utf8");
const test1: TestCase[] = [
  [
    `#...#
.....
.....
.....
#...#`,
    1,
  ],
  [
    `.#..#
.....
.....
.#..#
.....`,
    1,
  ],
  [
    `#.###
.##.#
##.##
.#.#.
.##.#`,
    1,
  ],
  [
    `#..#
.##.
.##.
#..#`,
    2,
  ],
  [
    `#...#
.....
..#.#
.....
#.#.#`,
    2,
  ],
  [
    `.##..
.##.#
.....
#.##.
..##.`,
    2,
  ],
  [
    `#.#.#
.....
#.#.#
.....
#.#.#`,
    5,
  ],
  [
    `#####
#####
#####
#####
#####`,
    30,
  ],
];

const test2: TestCase[] = [
  [
    `.#...
....#
.....
#....
...#.`,
    1,
  ],
  [
    `..#....
....#..
.#....#
...#...
#....#.
..#....
....#..`,
    6,
  ],
  [
    `#.###
.##.#
##.##
.#.#.
.##.#`,
    5,
  ],
  [
    `#######
#######
#######
#######
#######
#######
#######`,
    196,
  ],
];

function part1(input: string): number {
  const map = Grid.fromLines(input);

  const isSquare = (topLeft: Cell, offset: number): boolean => {
    const topRight = map.getCell(topLeft.x + offset, topLeft.y) as Cell;
    const bottomRight = map.getCell(topRight.x, topLeft.y + offset) as Cell;
    const bottomLeft = map.getCell(topLeft.x, bottomRight.y) as Cell;
    return (
      topLeft.isWall &&
      topRight.isWall &&
      bottomLeft.isWall &&
      bottomRight.isWall
    );
  };

  const trees = map.cells.filter((c) => c.isWall);

  let count = 0;

  trees.forEach((t) => {
    const toRightEdge = map.maxX - t.x;
    const toBottomEdge = map.maxY - t.y;
    const range = Math.min(toRightEdge, toBottomEdge);
    for (let x = 1; x <= range; x++) {
      if (isSquare(t, x)) {
        count++;
      }
    }
  });

  return count;
}

function part2(input: string): number {
  const map = Grid.fromLines(input);

  const isSquare = (topLeft: Cell, dx: number, dy: number): boolean => {
    const topRight = map.getCell(topLeft.x + dx, topLeft.y + dy);
    if (!topRight) return false;
    const bottomRight = map.getCell(topRight.x - dy, topRight.y + dx);
    if (!bottomRight) return false;
    const bottomLeft = map.getCell(
      bottomRight.x - dx,
      bottomRight.y - dy,
    ) as Cell;
    if (!bottomLeft) return false;

    return (
      topLeft.isWall &&
      topRight.isWall &&
      bottomLeft.isWall &&
      bottomRight.isWall
    );
  };

  const trees = map.cells.filter((c) => c.isWall);

  let count = 0;

  trees.forEach((t) => {
    const toLeftEdge = t.x;
    const toTopEdge = t.y;
    const toRightEdge = map.maxX - t.x;
    const toBottomEdge = map.maxY - t.y;
    for (let x = -toLeftEdge; x <= toRightEdge; x++) {
      for (let y = -toTopEdge; y <= toBottomEdge; y++) {
        if (x === 0 && y === 0) continue;
        if (isSquare(t, x, y)) {
          count++;
        }
      }
    }
  });

  return count / 4;
}

if (checkTests(test1, part1)) {
  console.log("Part 1:", part1(input));
}
if (checkTests(test2, part2)) {
  console.log("Part 2:", part2(input));
}
