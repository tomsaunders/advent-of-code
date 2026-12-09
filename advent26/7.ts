#!/usr/bin/env ts-node
/**
 * Advent of Code 2026 - Day 7
 *
 * Summary: Follow a set of instructions (at xy, offset xy from A, between A and B) to work out the coordinates of various points.
 * Escalation: The instructions don't fall out nicely and need to be solved
 * Naive:  Attempting to simplify the instructions for hours on end before looking at the hints suggesting a solver like z3
 * Solution:
 *  1. Parse the instructions and knock them off when all preconditions are met, until the sought point is revealed
 *  2. Convert the offset and between instructions to z3 conditions and passing it to a solver
 *
 * Keywords: grid, word search
 * References: N/A
 */
import * as fs from "fs";
import { Arith, init, RatNum, RealCreation, Solver } from "z3-solver";

import { checkTestsAsync, mapNum, splitCoord, TestCase } from "./util";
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

export class BaseInstruction {
  public active: boolean = true;
  public allIDs: string[] = [];
  constructor(
    public ID: string,
    public key: string,
    public type: "at" | "offset" | "between",
  ) {
    this.allIDs.push(ID);
  }

  complete(): void {
    this.active = false;
  }
}

export class At extends BaseInstruction {
  public x: number = 0;
  public y: number = 0;

  public constructor(id: string, key: string) {
    super(id, key, "at");
  }

  public init(x: number, y: number): this {
    this.x = x;
    this.y = y;
    return this;
  }
}

export class Offset extends BaseInstruction {
  public dx: number = 0;
  public dy: number = 0;
  public fromID: string = "";

  public get coord(): string {
    return `${this.dx},${this.dy}`;
  }

  public constructor(id: string, key: string) {
    super(id, key, "at");
  }

  public init(dx: number, dy: number, fromID: string): this {
    this.dx = dx;
    this.dy = dy;
    this.fromID = fromID;
    this.allIDs.push(fromID);
    return this;
  }
}

export class Between extends BaseInstruction {
  public aID: string = "";
  public bID: string = "";

  public constructor(id: string, key: string) {
    super(id, key, "at");
  }

  public init(aID: string, bID: string): this {
    this.aID = aID;
    this.bID = bID;
    this.allIDs.push(aID);
    this.allIDs.push(bID);
    return this;
  }
}

export type Instruction = At | Offset | Between;

export class Place {
  public offsets: Record<string, string> = {};
  public isKnown = false;

  constructor(
    public ID: string,
    public x: Arith<"main">,
    public y: Arith<"main">,
  ) {}

  static create(ID: string, Real: RealCreation<"main">) {
    const x = Real.const(`${ID}_x`);
    const y = Real.const(`${ID}_y`);
    return new Place(ID, x, y);
  }

  locate(solver: Solver<"main">, x: number, y: number) {
    solver.add(this.x.eq(x));
    solver.add(this.y.eq(y));
    this.isKnown = true;
  }
}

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

async function findPlace(
  instructions: Instruction[],
  seekID: string,
): Promise<string> {
  const { Context } = await init();
  const context = new Context("main");
  const { Real, Solver } = context;
  const solver = new Solver();

  const placeMap: Record<string, Place> = {};
  const getPlace = (ID: string) => {
    if (!placeMap[ID]) {
      const place = Place.create(ID, Real);
      placeMap[ID] = place;
    }
    return placeMap[ID];
  };

  instructions.forEach((instruction) => {
    const place = getPlace(instruction.ID);
    if (instruction instanceof At) {
      place.locate(solver, instruction.x, instruction.y);
      instruction.complete();
    }
  });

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
            if (!other.isKnown && !seen.has(otherID)) {
              relevantPlaceIDs.push(otherID);
            }
          });
        }
      });
    }
    return Array.from(relevantInstructions).filter((i) => i.active);
  };

  getRelevantInstructions(instructions).forEach((instruction) => {
    const place = getPlace(instruction.ID);
    if (instruction instanceof Offset) {
      const other = getPlace(instruction.fromID);
      solver.add(place.x.eq(other.x.add(instruction.dx)));
      solver.add(place.y.eq(other.y.add(instruction.dy)));
    } else if (instruction instanceof Between) {
      const a = getPlace(instruction.aID);
      const b = getPlace(instruction.bID);

      solver.add(place.x.eq(a.x.add(b.x).div(2)));
      solver.add(place.y.eq(a.y.add(b.y).div(2)));
    }
  });

  const check = await solver.check();
  if (check !== "sat") {
    throw new Error("couldn't find a solution");
  }

  const model = solver.model();
  const getCoord = (placeID: string) => {
    const place = getPlace(placeID);
    const placeX = model.eval(place.x, true) as RatNum;
    const placeY = model.eval(place.y, true) as RatNum;
    const x = placeX.asNumber();
    const y = placeY.asNumber();

    return `${x},${y}`;
  };

  return getCoord(seekID);
}

async function part1(input: string): Promise<string> {
  const instructions = parseInput(input);

  return findPlace(instructions, "SHOVEL");
}

async function part2(input: string): Promise<string> {
  const instructions = parseInput(input);

  return findPlace(instructions, "X");
}

(async () => {
  if (await checkTestsAsync(test1, part1)) {
    console.log("Part 1:", await part1(input));
    console.log("Part 2:", await part2(input));
  }
})();
