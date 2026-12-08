#!/usr/bin/env ts-node
/**
 * Advent of Code 2026 - Day 7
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
import { checkTests, mapNum, splitCoord, TestCase } from "./util";
import {
  At,
  Between,
  Instruction,
  isBetweenPlaces,
  isBetweenSamePoints,
  isSameOffsetFromSamePoint,
  isSamePointBetween,
  isSamePointHalfBetween,
  isSamePointSameOffset,
  Offset,
  Place,
} from "./types/7";
const input = fs.readFileSync("input7.txt", "utf8");
const test: string = `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`;
const test1: TestCase[] = [[test, "10185,13797"]];

function parseInput(input: string): Instruction[] {
  return input.split("\n").map((line) => {
    const bits = line.split(" ");
    const ID = bits.shift() as string;
    const key = bits.join(" ");

    if (key.startsWith("is at")) {
      const instruction = new At(ID, key);
      const [_is, _at, coord] = bits;
      const [x, y] = splitCoord(coord);
      return instruction.init(x, y);
    } else if (key.startsWith("is between")) {
      const instruction = new Between(ID, key);
      const [_is, _between, aID, _and, bID] = bits;
      return instruction.init(aID, bID);
    } else {
      const instruction = new Offset(ID, key);
      const [_is, coord, _from, fromID] = bits;
      const [dx, dy] = coord.split(",").map(mapNum);
      return instruction.init(dx, dy, fromID);
    }
  });
}

function findPlace(instructions: Instruction[], seekID: string): string {
  const placeMap: Record<string, Place> = {};

  instructions.forEach((instruction) => {
    const place = Place.fromInstruction(instruction);
    placeMap[place.ID] = place;
    if (instruction instanceof At) {
      place.locate(instruction.x, instruction.y);
      instruction.complete();
    }
  });

  const getPlace = (ID: string) => {
    if (!placeMap[ID]) {
      placeMap[ID] = new Place(ID);
    }
    return placeMap[ID];
  };

  const label = (ID: string): string => {
    const place = getPlace(ID);
    return place.isKnown() ? place.coord : place.ID;
  };

  const getRelevantInstructions = (from: Instruction[]): Instruction[] => {
    // find the set of things related to what we're seeking, removing orphans
    const relevantInstructions: Set<Instruction> = new Set<Instruction>();
    const relevantPlaceIDs: string[] = [seekID];
    const seen: Set<string> = new Set<string>();
    while (relevantPlaceIDs.length) {
      const relevantPlace = relevantPlaceIDs.shift() as string;
      seen.add(relevantPlace);
      from.forEach((instruction) => {
        if (instruction.allIDs.includes(relevantPlace)) {
          relevantInstructions.add(instruction);
          instruction.allIDs.forEach((otherID) => {
            const other = getPlace(otherID);
            // only look for instructions about this one if we don't know where it is
            if (!other.isKnown() && !seen.has(otherID)) {
              relevantPlaceIDs.push(otherID);
            }
          });
        }
      });
    }
    return Array.from(relevantInstructions).filter((i) => i.active);
  };

  let activeInstructions = getRelevantInstructions(instructions);
  const shovel = placeMap[seekID];

  while (activeInstructions.length && !shovel.isKnown()) {
    // set offsets
    activeInstructions
      .filter((i) => i instanceof Offset)
      .forEach((off) => {
        const place = getPlace(off.ID);
        const other = getPlace(off.fromID);
        place.addOffset(off.coord, other);
        const offsets = Object.entries(place.offsets);
        for (let i = 0; i < offsets.length; i++) {
          for (let n = i + 1; n < offsets.length; n++) {
            const [idx, idy] = splitCoord(offsets[i][0]);
            const iPlace = getPlace(offsets[i][1]);
            const [ndx, ndy] = splitCoord(offsets[n][0]);
            const nPlace = getPlace(offsets[n][1]);
            const dx = idx - ndx;
            const dy = idy - ndy;
            nPlace.addOffset(`${dx},${dy}`, iPlace);
          }
        }
      });

    for (const instruction of activeInstructions) {
      const place = getPlace(instruction.ID);
      if (instruction instanceof Offset) {
        const other = getPlace(instruction.fromID);

        if (other.isKnown()) {
          place.locate(other.x + instruction.dx, other.y + instruction.dy);
          instruction.complete();
        } else if (place.isKnown()) {
          other.locate(place.x - instruction.dx, place.y - instruction.dy);
          instruction.complete();
        } else {
          // if other is only referenced by this instruction it won't get us anywhere
          if (
            activeInstructions.filter(
              (i) =>
                i.allIDs.includes(instruction.fromID) &&
                instruction.fromID !== seekID,
            ).length === 1
          ) {
            console.log(
              activeInstructions.filter(
                (i) =>
                  i.allIDs.includes(instruction.fromID) &&
                  instruction.fromID !== seekID,
              ),
            );
            instruction.complete();
          }
        }
      } else if (instruction instanceof Between) {
        const a = getPlace(instruction.aID);
        const b = getPlace(instruction.bID);

        if (a.isKnown() && b.isKnown()) {
          place.locate((a.x + b.x) / 2, (a.y + b.y) / 2);
          instruction.complete();
        } else if (a.isKnown()) {
          if (place.isKnown()) {
            // know P and A, calc B
            b.locate(2 * place.x - a.x, 2 * place.y - a.y);
            instruction.complete();
          } else {
            // find other P between instructions
            // place A is known - if an equivalent instruction is between B and C
            // then C is A
            instructions
              .filter((i) => isSamePointBetween(instruction, i))
              .forEach((oi) => {
                if (oi.bID === instruction.bID) {
                  const oa = getPlace(oi.aID);
                  oa.locate(a.x, a.y);
                } else if (oi.aID === instruction.bID) {
                  const ob = getPlace(oi.bID);
                  ob.locate(a.x, a.y);
                }
              });
          }
        } else if (b.isKnown()) {
          if (place.isKnown()) {
            // know P and B, calc A
            a.locate(2 * place.x - b.x, 2 * place.y - b.y);
            instruction.complete();
          } else {
            // find other P between instructions
            // place B is known - if an equivalent instruction is between A and C
            // then C is B
            instructions
              .filter((i) => isSamePointBetween(instruction, i))
              .forEach((oi) => {
                if (oi.aID === instruction.aID) {
                  const ob = getPlace(oi.bID);
                  ob.locate(b.x, b.y);
                } else if (oi.bID === instruction.aID) {
                  const oa = getPlace(oi.aID);
                  oa.locate(b.x, b.y);
                }
              });
          }
        } else {
          // find other points also between A and B where the location is known
          instructions
            .filter((i) => isBetweenSamePoints(instruction, i))
            .forEach((oi) => {
              const other = getPlace(oi.ID);
              if (other.isKnown()) {
                place.locate(other.x, other.y);
                oi.complete();
              }
            });
          // if we know P
          // find other points where A is offset by dx,dy from C and B is offset by dx,dy from D
          // and there is an instruction for X is between C and D
          // meaning X is offset by dx,dy from P
          if (place.isKnown()) {
            Object.entries(a.offsets).forEach(([coord, fromID]) => {
              if (b.offsets[coord]) {
                // shared offset
                instructions
                  .filter((i) => isBetweenPlaces(i, fromID, b.offsets[coord]))
                  .forEach((parallel) => {
                    const [dx, dy] = splitCoord(coord);
                    const paraMiddle = getPlace(parallel.ID);
                    if (!paraMiddle.isKnown()) {
                      paraMiddle.locate(place.x + dx, place.y + dy);
                    }
                  });
              }
            });
          }
        }
      }
    }
    activeInstructions = getRelevantInstructions(activeInstructions);
    // remove duplicates
    const samePoint: Record<string, string> = {};
    for (let i = 0; i < activeInstructions.length; i++) {
      for (let n = i + 1; n < activeInstructions.length; n++) {
        const aii = activeInstructions[i];
        const ain = activeInstructions[n];
        const pi = aii.render(label);
        const pn = ain.render(label);
        if (pi === pn) {
          ain.complete(); // disable because they same
        } else if (
          aii instanceof Offset &&
          ain instanceof Offset &&
          isSamePointSameOffset(aii, ain)
        ) {
          samePoint[ain.fromID] = aii.fromID;
          ain.complete(); // disable because we will rename
        } else if (
          aii instanceof Offset &&
          ain instanceof Offset &&
          isSameOffsetFromSamePoint(aii, ain)
        ) {
          samePoint[ain.ID] = aii.ID;
          ain.complete(); // disable because we will rename
        } else if (aii instanceof Between && isSamePointHalfBetween(aii, ain)) {
          const [C] = ain.allIDs.filter((i) => !aii.allIDs.includes(i));
          const [B] = aii.allIDs.filter((i) => !ain.allIDs.includes(i));
          samePoint[C] = B;
          ain.complete();
        }
      }
    }
    // normalise the same ones
    for (const instruction of activeInstructions) {
      instruction.updateSamePoints(samePoint);
    }

    console.log(activeInstructions.length, "active");
    fs.writeFileSync(
      "output7.txt",
      [...activeInstructions.map((i) => i.render(label))].join("\n"),
    );
  }

  return shovel.coord;
}

function part1(input: string): string {
  const instructions = parseInput(input);

  return findPlace(instructions, "SHOVEL");
}

function part2(input: string): string {
  const instructions = parseInput(input);

  return findPlace(instructions, "X");
}

if (checkTests(test1, part1)) {
  console.log("Part 1:", part1(input));
  console.log("Part 2:", part2(input));
}
