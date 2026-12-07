#!/usr/bin/env ts-node
/**
 * Advent of Code 2026 - Day 6
 *
 * Summary: Given a set of nodes and their connections representing a grid layout, calculate the center node
 * Escalation: Given 3 known points for the nodes, actually place them on a grid and return the specific coordinate of the target.
 * Naive:  N/A
 * Solution:
 *  1. The center is the one with the shortest cumulative distance to all others.
 *  2. 3 known points means the position of many others can be worked out, but the trick is only placing one when certain.
 * Skip ones with multiple possibilities until additional reference points are available.
 *
 * Keywords: grid
 * References: N/A
 */
import * as fs from "fs";
import { arrSum, checkTests, mapNum, TestCase } from "./util";
const input = fs.readFileSync("input6.txt", "utf8");
const test: string = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`;
const test1: TestCase[] = [[test, 6]];

const TEST_KNOWN_COORDS = [
  { x: 11, y: 20 },
  { x: 10, y: 22 },
  { x: 12, y: 20 },
];

const FULL_KNOWN_COORDS = [
  { x: 47, y: 30 },
  { x: 29, y: 59 },
  { x: 56, y: 35 },
];

type InputLine = {
  ID: string;
  connections: string[];
};

type Coordinate = {
  x: number;
  y: number;
};

type DistanceTo = Coordinate & {
  ID: string;
  distance: number;
};

class Light {
  public x: number = 0;
  public y: number = 0;
  public connections: Light[] = [];
  public distances: Record<string, number> = {};

  constructor(public ID: string) {}
  connect(other: Light): void {
    this.connections.push(other);
    other.connections.push(this);
  }

  get totalDistance(): number {
    return arrSum(Object.values(this.distances));
  }

  get coordinate(): Coordinate | undefined {
    return this.x && this.y ? { x: this.x, y: this.y } : undefined;
  }

  get point(): string {
    return `${this.x},${this.y}`;
  }

  set coordinate(c: Coordinate) {
    this.x = c.x;
    this.y = c.y;
  }

  distanceTo(ID: string): DistanceTo {
    return { x: this.x, y: this.y, ID, distance: this.distances[ID] };
  }

  toJSON(): object {
    return {
      ID: this.ID,
      x: this.x,
      y: this.y,
      connections: this.connections.map((c) => c.ID),
      distance: this.distances,
    };
  }
}

function parseInput(input: string): InputLine[] {
  return input.split("\n").map((l) => {
    const [ID, csv] = l.split("-");
    return { ID, connections: csv.split(",") };
  });
}

function processLights(instructions: InputLine[]): Record<string, Light> {
  const lightMap: Record<string, Light> = {};
  const getLight = (id: string) => {
    if (!lightMap[id]) {
      lightMap[id] = new Light(id);
    }
    return lightMap[id];
  };

  instructions.forEach(({ ID, connections }) => {
    const light = getLight(ID);
    connections.forEach((otherID) => {
      light.connect(getLight(otherID));
    });
  });

  const lights = Object.values(lightMap);

  const distanceMap: Record<number, string> = {};

  lights.forEach((light) => {
    const progress: { at: string; steps: number }[] = [
      { at: light.ID, steps: 0 },
    ];
    while (progress.length) {
      const { at, steps } = progress.shift()!;
      const atLight = getLight(at);

      atLight.connections.forEach((other) => {
        if (!light.distances[other.ID]) {
          progress.push({ at: other.ID, steps: steps + 1 });
          light.distances[other.ID] = steps + 1;
        }
      });
    }
    light.distances[light.ID] = 0;
    distanceMap[light.totalDistance] = light.ID;
  });

  return lightMap;
}

function allAtDistance(
  distance: number,
  fromX: number,
  fromY: number,
): string[] {
  const atCoords: Coordinate[] = [];
  for (let dx = 0; dx <= distance; dx++) {
    const dy = distance - dx;
    atCoords.push({ x: dx + fromX, y: dy + fromY });
    atCoords.push({ x: fromX - dx, y: fromY - dy });
    atCoords.push({ x: dx + fromX, y: fromY - dy });
    atCoords.push({ x: fromX - dx, y: dy + fromY });
  }
  return Array.from(new Set(atCoords.map((c) => `${c.x},${c.y}`)));
}

function getCoordOptions(knownPoints: DistanceTo[]): Coordinate[] {
  const first = knownPoints.shift() as DistanceTo;
  let options = allAtDistance(first.distance, first.x, first.y);

  while (options.length > 1 && knownPoints.length) {
    const next = knownPoints.shift() as DistanceTo;
    const nextOptions = allAtDistance(next.distance, next.x, next.y);
    options = options.filter((x) => nextOptions.includes(x));
  }

  return options.map((c) => {
    const [x, y] = c.split(",").map(mapNum);
    return { x, y };
  });
}

function part1(input: string): number {
  const instructions = parseInput(input);
  const lightMap = processLights(instructions);
  const lights = Object.values(lightMap);

  const distanceMap: Record<number, string> = {};
  lights.forEach((light) => {
    distanceMap[light.totalDistance] = light.ID;
  });
  const distanceKeys = Object.keys(distanceMap).sort();
  const [lowest] = distanceKeys;

  return parseInt(distanceMap[parseInt(lowest)]);
}

function part2(
  input: string,
  seekID: string,
  knownCoords: Coordinate[],
): string {
  const instructions = parseInput(input);
  const lightMap = processLights(instructions);

  const [coord1, coord2, coord3] = knownCoords;
  lightMap["1"].coordinate = coord1;
  lightMap["2"].coordinate = coord2;
  lightMap["3"].coordinate = coord3;

  const lights = Object.values(lightMap);
  const unplacedLights = lights.filter((l) => !l.coordinate);

  // sometimes lights can be placed in multiple locations
  // loop through and only set the ones we are certain of
  // then when we next check the unplaced light we'll have additional reference points
  while (unplacedLights.length) {
    const light = unplacedLights.shift() as Light;
    const knownPoints = lights
      .filter((l) => !!l.coordinate)
      .map((l) => l.distanceTo(light.ID));

    const options = getCoordOptions(knownPoints);

    if (options.length === 1) {
      light.coordinate = options[0];
    } else {
      unplacedLights.push(light);
    }
  }
  return lightMap[seekID]!.point;
}

if (checkTests(test1, part1)) {
  console.log("Part 1:", part1(input));
}
if (part2(test, "7", TEST_KNOWN_COORDS) === "12,22") {
  console.log("Part 2:", part2(input, "2026", FULL_KNOWN_COORDS));
}
