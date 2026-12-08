import { splitCoord } from "../util";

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

type LabelFn = (ID: string) => string;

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

  public render(label: LabelFn): string {
    const p = label(this.ID);
    // at is already known
    return `${this.ID} ${this.key}`;
  }

  public updateSamePoints(samePoint: Record<string, string>): void {
    // not really a thing because this is already known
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

  public render(label: LabelFn): string {
    const p = label(this.ID);
    const f = label(this.fromID);
    return `${p} is ${this.dx},${this.dy} from ${f}`;
  }

  public updateSamePoints(samePoint: Record<string, string>): void {
    Object.entries(samePoint).forEach(([fromID, toID]) => {
      if (this.ID === fromID) {
        this.ID = toID;
        this.allIDs = [this.ID, this.fromID];
      }
      if (this.fromID === fromID) {
        this.fromID = toID;
        this.allIDs = [this.ID, this.fromID];
      }
    });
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

  public render(label: LabelFn): string {
    const p = label(this.ID);
    const a = label(this.aID);
    const b = label(this.bID);
    return `${p} is between ${a} and ${b}`;
  }

  public updateSamePoints(samePoint: Record<string, string>): void {
    Object.entries(samePoint).forEach(([fromID, toID]) => {
      if (this.ID === fromID) {
        this.ID = toID;
        this.allIDs = [this.ID, this.aID, this.bID];
      }
      if (this.aID === fromID) {
        this.aID = toID;
        this.allIDs = [this.ID, this.aID, this.bID];
      }
      if (this.bID === fromID) {
        this.bID = toID;
        this.allIDs = [this.ID, this.aID, this.bID];
      }
    });
  }
}

export type Instruction = At | Offset | Between;

export function isSamePointSameOffset(a: Offset, b: Offset) {
  return a.ID === b.ID && a.dx === b.dx && a.dy === b.dy;
}

export function isSameOffsetFromSamePoint(a: Offset, b: Offset) {
  return a.fromID === b.fromID && a.dx === b.dx && a.dy === b.dy;
}

// the same point is between two references
export function isSamePointBetween(a: Between, b: Instruction): b is Between {
  return b instanceof Between && a.ID === b.ID && a.key !== b.key;
}

// different between instruction for the same points in either order
export function isBetweenSamePoints(a: Between, b: Instruction): b is Between {
  return (
    b instanceof Between &&
    a.ID !== b.ID &&
    ((a.aID === b.aID && a.bID === b.bID) ||
      (a.aID === b.bID && a.bID === b.aID))
  );
}

// same point is between A and B and A and C
export function isSamePointHalfBetween(
  a: Between,
  b: Instruction,
): b is Between {
  return (
    b instanceof Between &&
    a.ID === b.ID &&
    ((a.aID === b.aID && a.bID !== b.bID) ||
      (a.aID === b.bID && a.bID !== b.aID))
  );
}

export function isBetweenPlaces(
  i: Instruction,
  aID: string,
  bID: string,
): i is Between {
  return (
    i instanceof Between &&
    ((i.aID === aID && i.bID === bID) || (i.bID === aID && i.aID === bID))
  );
}

export type KnownPlace = {
  x: number;
  y: number;
};

export class Place {
  public x?: number;
  public y?: number;
  public offsets: Record<string, string> = {};

  constructor(
    public ID: string,
    public instruction?: Instruction,
  ) {}

  static fromInstruction(instruction: Instruction): Place {
    return new Place(instruction.ID, instruction);
  }

  isKnown(): this is { x: number; y: number } {
    return this.x !== undefined && this.y !== undefined;
  }

  get coord(): string {
    return `${this.x},${this.y}`;
  }

  locate(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  addOffset(coord: string, other: Place) {
    const [dx, dy] = splitCoord(coord);
    const rdx = -dx;
    const rdy = -dy;
    this.offsets[coord] = other.ID;
    other.offsets[`${rdx},${rdy}`] = this.ID;
  }
}
