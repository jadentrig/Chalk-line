const DEG = 180 / Math.PI;

export function toDeg(radians: number): number {
  return radians * DEG;
}

export function toRad(degrees: number): number {
  return degrees / DEG;
}

export function round(value: number, places = 2): number {
  const factor = 10 ** places;
  return Math.round(value * factor) / factor;
}

export function pitchAngleDeg(rise: number, run: number): number {
  if (!(run > 0) || !Number.isFinite(rise)) throw new Error("Pitch needs a run greater than zero.");
  return toDeg(Math.atan(rise / run));
}

export function formatFeetInchesSixteenths(totalInches: number): string {
  if (!Number.isFinite(totalInches)) return "—";
  const sign = totalInches < 0 ? "-" : "";
  let sixteenths = Math.round(Math.abs(totalInches) * 16);
  const feet = Math.floor(sixteenths / (12 * 16));
  sixteenths -= feet * 12 * 16;
  const inches = Math.floor(sixteenths / 16);
  let numerator = sixteenths % 16;
  let denominator = 16;
  while (numerator !== 0 && numerator % 2 === 0 && denominator % 2 === 0) {
    numerator /= 2;
    denominator /= 2;
  }
  const fraction = numerator === 0 ? "" : ` ${numerator}/${denominator}`;
  if (feet === 0) return `${sign}${inches}${fraction}"`;
  return `${sign}${feet}'-${inches}${fraction}"`;
}

export type StudInput = {
  wallInches: number;
  spacing: 16 | 24;
  wastePct: number;
  openings: number;
  openingWidthIn: number;
  openingKind: "door" | "window";
  studLengthIn: number;
  lumber: "2x4" | "2x6";
};

export function studTakeoff(input: StudInput) {
  if (!(input.wallInches > 0)) throw new Error("Wall length must be greater than zero.");
  if (!(input.studLengthIn > 0)) throw new Error("Stud length must be greater than zero.");
  if (input.wastePct < 0 || input.openings < 0 || input.openingWidthIn < 0) {
    throw new Error("Waste, openings, and opening width cannot be negative.");
  }
  const layoutStuds = Math.floor(input.wallInches / input.spacing) + 1;
  const kingAndJack = input.openings * 4;
  const cripplesEach =
    input.openingWidthIn > 0 ? Math.floor(input.openingWidthIn / input.spacing) + 1 : 0;
  const crippleRows = input.openingKind === "window" ? 2 : 1;
  const cripples = input.openings * cripplesEach * crippleRows;
  const studs = layoutStuds + kingAndJack + cripples;
  const studsWithWaste = Math.ceil(studs * (1 + input.wastePct / 100) - 1e-9);
  const plateFeet = (input.wallInches / 12) * 3;
  const plateFeetWithWaste = plateFeet * (1 + input.wastePct / 100);
  const thickness = 2;
  const width = input.lumber === "2x4" ? 4 : 6;
  const studBoardFeet = studsWithWaste * ((thickness * width * (input.studLengthIn / 12)) / 12);
  const plateBoardFeet = plateFeetWithWaste * ((thickness * width) / 12);
  return {
    layoutStuds,
    kingAndJack,
    cripples,
    studs,
    studsWithWaste,
    plateFeet,
    plateFeetWithWaste,
    studBoardFeet,
    plateBoardFeet,
    totalBoardFeet: studBoardFeet + plateBoardFeet,
  };
}

export function stairStringer(totalRiseIn: number, targetRiserIn: number, treadDepthIn: number) {
  if (!(totalRiseIn > 0) || !(targetRiserIn > 0) || !(treadDepthIn > 0)) {
    throw new Error("Rise, target riser, and tread depth must be greater than zero.");
  }
  const riserCount = Math.max(1, Math.round(totalRiseIn / targetRiserIn));
  const riserHeightIn = totalRiseIn / riserCount;
  const treadCount = Math.max(0, riserCount - 1);
  const totalRunIn = treadCount * treadDepthIn;
  const stringerLengthIn = Math.hypot(totalRiseIn, totalRunIn);
  const angleDeg = toDeg(Math.atan(riserHeightIn / treadDepthIn));
  return {
    riserCount,
    riserHeightIn,
    treadCount,
    totalRunIn,
    stringerLengthIn,
    angleDeg,
    pitchLabel: `${round(riserHeightIn, 3)} / ${round(treadDepthIn, 3)}`,
  };
}

export function roofRafter(pitchRise: number, pitchRun: number, rafterRunIn: number) {
  if (!(pitchRise > 0) || !(pitchRun > 0) || !(rafterRunIn > 0)) {
    throw new Error("Pitch rise, pitch run, and rafter run must be greater than zero.");
  }
  const angleDeg = pitchAngleDeg(pitchRise, pitchRun);
  const riseIn = rafterRunIn * (pitchRise / pitchRun);
  const commonLengthIn = Math.hypot(rafterRunIn, riseIn);
  const hipRunIn = rafterRunIn * Math.SQRT2;
  const hipLengthIn = Math.hypot(hipRunIn, riseIn);
  const hipAngleDeg = pitchAngleDeg(riseIn, hipRunIn);
  return {
    angleDeg,
    plumbCutDeg: angleDeg,
    seatCutDeg: 90 - angleDeg,
    riseIn,
    commonLengthIn,
    hipRunIn,
    hipLengthIn,
    hipAngleDeg,
    pitchPer12: (pitchRise / pitchRun) * 12,
  };
}

/** Miter-saw setting where 0° is a square cut. */
export function cornerMiterSawDeg(cornerDeg: number): number {
  if (!(cornerDeg > 0) || !(cornerDeg < 360)) throw new Error("Corner angle must be between 0 and 360 degrees.");
  return Math.abs(180 - cornerDeg) / 2;
}

/**
 * Crown nested in the saw, same spring angle on both walls.
 * Miter and bevel are the saw settings, not the angles on the cut face.
 */
export function crownCompound(springDeg: number, cornerDeg: number) {
  if (!(springDeg > 0) || !(springDeg < 90)) throw new Error("Spring angle must be between 0 and 90 degrees.");
  if (!(cornerDeg > 0) || !(cornerDeg < 180)) throw new Error("Inside corner angle must be between 0 and 180 degrees.");
  const spring = toRad(springDeg);
  const half = toRad(cornerDeg / 2);
  const miterDeg = toDeg(Math.atan(Math.sin(spring) / Math.tan(half)));
  const bevelDeg = toDeg(Math.asin(Math.min(1, Math.cos(spring) * Math.cos(half))));
  return { miterDeg, bevelDeg };
}

export function tapeAngle(leg: number, chord: number) {
  if (!(leg > 0) || !(chord > 0)) throw new Error("Leg and chord must be greater than zero.");
  if (chord > 2 * leg + 1e-9) throw new Error("The chord cannot be longer than twice the leg.");
  const angleDeg = 2 * toDeg(Math.asin(Math.min(1, chord / (2 * leg))));
  return { angleDeg, miterSawDeg: (180 - angleDeg) / 2 };
}

export function diagonalInches(widthIn: number, lengthIn: number): number {
  if (!(widthIn > 0) || !(lengthIn > 0)) throw new Error("Width and length must be greater than zero.");
  return Math.hypot(widthIn, lengthIn);
}

export const PITCH_TABLE = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 24].map((rise) => ({
  rise,
  degrees: pitchAngleDeg(rise, 12),
}));

export type SidingInput = {
  wallInches: number;
  boardWidthIn: number;
  revealIn: number;
  lap: boolean;
};

export type StoryMark = {
  course: number;
  visibleIn: number;
  cumulativeIn: number;
  cutWidthIn: number;
};

const SLIVER = 1 / 32;

export function sidingLayout(input: SidingInput) {
  const { wallInches, boardWidthIn, revealIn, lap } = input;
  if (!(wallInches > 0) || !(boardWidthIn > 0) || !(revealIn > 0)) {
    throw new Error("Wall height, board width, and reveal must be greater than zero.");
  }
  if (lap && revealIn > boardWidthIn + 1e-9) {
    throw new Error("On lap siding, the reveal cannot be wider than the board.");
  }
  const overlapIn = boardWidthIn - revealIn;
  const fullCourses = Math.floor((wallInches + 1e-9) / revealIn);
  const covered = fullCourses * revealIn;
  const remainder = wallInches - covered;
  const hasRip = remainder > SLIVER;
  const visibleRipIn = hasRip ? remainder : 0;
  const totalCourses = hasRip ? fullCourses + 1 : Math.max(fullCourses, 1);
  const topCutWidthIn = hasRip ? visibleRipIn + (lap && overlapIn > 0 ? overlapIn : 0) : boardWidthIn;
  const lapWarning = lap && overlapIn < 1;

  const adjustedCourses = Math.max(1, Math.ceil((wallInches - 1e-9) / revealIn));
  const adjustedRevealIn = wallInches / adjustedCourses;
  const adjustedOverlapIn = boardWidthIn - adjustedRevealIn;
  const adjustedLapWarning = lap && adjustedOverlapIn < 1;
  const adjustedFitsBoard = adjustedRevealIn <= boardWidthIn + 1e-9;

  let balancedBottomIn = 0;
  let balancedTopIn = 0;
  let balancedPossible = false;
  if (hasRip && totalCourses >= 2) {
    const middle = (totalCourses - 2) * revealIn;
    const leftover = wallInches - middle;
    if (leftover > SLIVER && leftover / 2 <= revealIn + 1e-9) {
      balancedPossible = true;
      balancedBottomIn = leftover / 2;
      balancedTopIn = leftover / 2;
    }
  }

  const story: StoryMark[] = [];
  let cumulative = 0;
  for (let course = 1; course <= totalCourses; course += 1) {
    const last = course === totalCourses;
    const visibleIn = last && hasRip ? visibleRipIn : revealIn;
    cumulative += visibleIn;
    const cutWidthIn =
      lap && overlapIn > 0 && !(last && !hasRip)
        ? Math.min(boardWidthIn, visibleIn + overlapIn)
        : last && hasRip
          ? visibleIn
          : boardWidthIn;
    story.push({ course, visibleIn, cumulativeIn: cumulative, cutWidthIn });
  }
  if (story.length) story[story.length - 1].cumulativeIn = wallInches;

  return {
    overlapIn,
    fullCourses: hasRip ? fullCourses : totalCourses,
    totalCourses,
    coveredByFullCoursesIn: hasRip ? covered : wallInches,
    visibleRipIn,
    topCutWidthIn,
    lapWarning,
    adjustedCourses,
    adjustedRevealIn,
    adjustedOverlapIn,
    adjustedLapWarning,
    adjustedFitsBoard,
    balancedPossible,
    balancedBottomIn,
    balancedTopIn,
    balancedBottomCutIn: balancedPossible
      ? balancedBottomIn + (lap && overlapIn > 0 ? overlapIn : 0)
      : 0,
    balancedTopCutIn: balancedPossible ? balancedTopIn + (lap && overlapIn > 0 ? overlapIn : 0) : 0,
    story,
  };
}
