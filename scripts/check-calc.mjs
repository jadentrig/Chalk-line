import {
  concreteTakeoff,
  cornerMiterSawDeg,
  crownCompound,
  deckBoardTakeoff,
  diagonalInches,
  formatFeetInchesSixteenths,
  pitchAngleDeg,
  roofRafter,
  round,
  sheathingTakeoff,
  sidingLayout,
  stairStringer,
  studTakeoff,
  tapeAngle,
} from "../src/lib/calc.ts";

const errors = [];

function near(actual, expected, tol, label) {
  if (!(Math.abs(actual - expected) <= tol)) {
    errors.push(`${label}: got ${actual}, expected ${expected} ± ${tol}`);
  }
}

near(pitchAngleDeg(6, 12), 26.565051177, 0.0001, "6/12 pitch degrees");
near(pitchAngleDeg(4, 12), 18.434948823, 0.0001, "4/12 pitch degrees");
near(pitchAngleDeg(12, 12), 45, 0.0001, "12/12 pitch degrees");

const square = tapeAngle(10, 10 * Math.SQRT2);
near(square.angleDeg, 90, 0.0001, "equal legs and chord give 90");
near(square.miterSawDeg, 45, 0.0001, "90 degree corner miter");
near(diagonalInches(36, 48), 60, 0.0001, "3-4-5 diagonal in inches");
near(diagonalInches(3, 4), 5, 0.0001, "3-4-5");

near(cornerMiterSawDeg(90), 45, 0.0001, "square inside corner");
near(cornerMiterSawDeg(135), 22.5, 0.0001, "135 degree corner");
near(cornerMiterSawDeg(270), 45, 0.0001, "square outside corner");

const crown = crownCompound(38, 90);
near(crown.miterDeg, 31.62, 0.01, "38 degree crown miter");
near(crown.bevelDeg, 33.86, 0.01, "38 degree crown bevel");
const crown45 = crownCompound(45, 90);
near(crown45.miterDeg, 35.264, 0.01, "45 degree crown miter");
near(crown45.bevelDeg, 30, 0.01, "45 degree crown bevel");

const stair = stairStringer(108, 7.5, 10);
if (stair.riserCount !== 14) errors.push(`stair risers ${stair.riserCount}`);
near(stair.riserHeightIn, 108 / 14, 0.0001, "stair riser height");
if (stair.treadCount !== 13) errors.push(`stair treads ${stair.treadCount}`);
near(stair.totalRunIn, 130, 0.0001, "stair total run");
near(stair.stringerLengthIn, Math.hypot(108, 130), 0.0001, "stair stringer length");
near(stair.angleDeg, toDegCheck(Math.atan((108 / 14) / 10)), 0.0001, "stair angle");

const roof = roofRafter(6, 12, 144);
near(roof.angleDeg, 26.565051177, 0.0001, "rafter angle");
near(roof.riseIn, 72, 0.0001, "rafter rise");
near(roof.commonLengthIn, Math.hypot(144, 72), 0.0001, "common rafter length");
near(roof.seatCutDeg, 90 - 26.565051177, 0.0001, "seat cut");
near(roof.hipRunIn, 144 * Math.SQRT2, 0.0001, "hip run");
near(roof.hipLengthIn, Math.hypot(144 * Math.SQRT2, 72), 0.0001, "hip length");

const studs = studTakeoff({
  wallInches: 192,
  spacing: 16,
  wastePct: 10,
  openings: 1,
  openingWidthIn: 36,
  openingKind: "door",
  studLengthIn: 92.625,
  lumber: "2x4",
});
if (studs.layoutStuds !== 13) errors.push(`layout studs ${studs.layoutStuds}`);
if (studs.kingAndJack !== 4) errors.push(`king and jack ${studs.kingAndJack}`);
if (studs.cripples !== 3) errors.push(`door cripples ${studs.cripples}`);
if (studs.studs !== 20) errors.push(`studs before waste ${studs.studs}`);
if (studs.studsWithWaste !== 22) errors.push(`studs with waste ${studs.studsWithWaste}`);
near(studs.plateFeet, 48, 0.0001, "plate feet");
near(studs.plateFeetWithWaste, 52.8, 0.0001, "plate feet with waste");
// 22 studs * (2*4*7.71875/12) board feet, plus plates
const studBf = 22 * ((2 * 4 * (92.625 / 12)) / 12);
const plateBf = 52.8 * ((2 * 4) / 12);
near(studs.totalBoardFeet, studBf + plateBf, 0.0001, "board feet");

if (formatFeetInchesSixteenths(60) !== "5'-0\"") errors.push(`format 60: ${formatFeetInchesSixteenths(60)}`);
if (formatFeetInchesSixteenths(10.5) !== '10 1/2"') errors.push(`format 10.5: ${formatFeetInchesSixteenths(10.5)}`);
if (formatFeetInchesSixteenths(10.0625) !== '10 1/16"') errors.push(`format sixteenth: ${formatFeetInchesSixteenths(10.0625)}`);

const siding = sidingLayout({ wallInches: 96, boardWidthIn: 8.25, revealIn: 7, lap: true });
near(siding.overlapIn, 1.25, 0.0001, "lap overlap");
if (siding.fullCourses !== 13) errors.push(`full courses ${siding.fullCourses}`);
near(siding.coveredByFullCoursesIn, 91, 0.0001, "full course coverage");
if (siding.totalCourses !== 14) errors.push(`total courses ${siding.totalCourses}`);
near(siding.visibleRipIn, 5, 0.0001, "top visible rip");
near(siding.topCutWidthIn, 6.25, 0.0001, "top cut width");
near(siding.adjustedRevealIn, 96 / 14, 0.0001, "adjusted reveal");
if (formatFeetInchesSixteenths(siding.adjustedRevealIn) !== '6 7/8"') {
  errors.push(`adjusted reveal format ${formatFeetInchesSixteenths(siding.adjustedRevealIn)}`);
}
near(siding.balancedBottomIn, 6, 0.0001, "balanced bottom rip");
near(siding.balancedTopIn, 6, 0.0001, "balanced top rip");
near(siding.balancedTopCutIn, 7.25, 0.0001, "balanced top cut");
if (siding.story.length !== 14) errors.push(`story rows ${siding.story.length}`);
near(siding.story[12].cumulativeIn, 91, 0.0001, "story mark at course 13");
near(siding.story[13].cumulativeIn, 96, 0.0001, "story mark at top");
if (siding.lapWarning) errors.push("1.25 inch lap should not warn");
const thinLap = sidingLayout({ wallInches: 96, boardWidthIn: 8.25, revealIn: 7.5, lap: true });
if (!thinLap.lapWarning) errors.push("lap under 1 inch should warn");
near(siding.adjustedOverlapIn, 8.25 - 96 / 14, 0.0001, "adjusted overlap");
if (siding.adjustedLapWarning) errors.push("adjusted 1.39 inch lap should not warn");
near(siding.balancedBottomCutIn, 7.25, 0.0001, "balanced bottom cut");
near(siding.story[0].cutWidthIn, 8.25, 0.0001, "first course cut width");
near(siding.story[13].cutWidthIn, 6.25, 0.0001, "ripped course cut width");
const evenWall = sidingLayout({ wallInches: 98, boardWidthIn: 8.25, revealIn: 7, lap: true });
if (evenWall.totalCourses !== 14 || evenWall.visibleRipIn !== 0) {
  errors.push(`even wall should land on 14 full courses, got ${evenWall.totalCourses} rip ${evenWall.visibleRipIn}`);
}
if (evenWall.balancedPossible) errors.push("even wall should not need a balanced rip");
let wideRevealRejected = false;
try {
  sidingLayout({ wallInches: 96, boardWidthIn: 8.25, revealIn: 9, lap: true });
} catch {
  wideRevealRejected = true;
}
if (!wideRevealRejected) errors.push("lap reveal wider than the board should be rejected");
const gapBoards = sidingLayout({ wallInches: 96, boardWidthIn: 5.5, revealIn: 5.75, lap: false });
near(gapBoards.overlapIn, -0.25, 0.0001, "nickel gap");
if (gapBoards.lapWarning) errors.push("gap boards should not use the lap warning");

const slab = concreteTakeoff({
  shape: "slab",
  quantity: 1,
  wastePct: 10,
  lengthFt: 10,
  widthFt: 10,
  thicknessIn: 4,
});
near(slab.cubicFeet, 100 * (4 / 12), 0.0001, "10x10 slab at 4 inches");
near(slab.cubicYards, (100 * (4 / 12)) / 27, 0.0001, "slab cubic yards");
near(slab.cubicFeetWithWaste, 100 * (4 / 12) * 1.1, 0.0001, "slab with 10 percent waste");
if (slab.bags80 !== Math.ceil((100 * (4 / 12) * 1.1) / 0.6 - 1e-9)) {
  errors.push(`80 lb bags ${slab.bags80}`);
}
if (slab.bags60 !== Math.ceil((100 * (4 / 12) * 1.1) / 0.45 - 1e-9)) {
  errors.push(`60 lb bags ${slab.bags60}`);
}
if (slab.bags40 !== Math.ceil((100 * (4 / 12) * 1.1) / 0.3 - 1e-9)) {
  errors.push(`40 lb bags ${slab.bags40}`);
}
const tube = concreteTakeoff({
  shape: "column",
  quantity: 1,
  wastePct: 0,
  diameterIn: 12,
  heightFt: 4,
});
near(tube.cubicFeet, Math.PI * 0.5 * 0.5 * 4, 0.0001, "12 inch sonotube 4 feet tall");
const concreteSteps = concreteTakeoff({
  shape: "steps",
  quantity: 1,
  wastePct: 0,
  widthFt: 4,
  steps: 3,
  treadIn: 11,
  riserIn: 7,
});
near(concreteSteps.cubicFeet, 4 * (11 / 12) * (7 / 12) * 6, 0.0001, "three solid steps");

const deck = deckBoardTakeoff({
  widthIn: 144,
  lengthIn: 192,
  boardWidthIn: 5.5,
  gapIn: 0.125,
  joistSpacingIn: 16,
  wastePct: 10,
  boardLengthIn: 192,
});
if (deck.boardsAcross !== 26) errors.push(`deck boards across ${deck.boardsAcross}`);
near(deck.endRipIn, 3.375, 0.0001, "deck end rip");
near(deck.linearFeet, 416, 0.0001, "deck linear feet");
near(deck.linearFeetWithWaste, 457.6, 0.0001, "deck linear feet with waste");
if (deck.joists !== 13) errors.push(`deck joists ${deck.joists}`);
if (deck.hiddenClips !== 325) errors.push(`hidden clips ${deck.hiddenClips}`);
if (deck.boardsWithWaste !== 29) errors.push(`deck boards with waste ${deck.boardsWithWaste}`);

const sheathing = sheathingTakeoff({
  wallLengthFt: 40,
  wallHeightFt: 8,
  gableCount: 1,
  gableWidthFt: 24,
  gableRiseFt: 6,
  openingSqFt: 45,
  wastePct: 10,
  mode: "sheets",
  sheetSqFt: 32,
  rollSqFt: 900,
});
near(sheathing.wallSqFt, 320, 0.0001, "wall area");
near(sheathing.gableSqFt, 72, 0.0001, "gable area");
near(sheathing.netSqFt, 347, 0.0001, "net sheathing area");
near(sheathing.withWasteSqFt, 381.7, 0.0001, "sheathing with waste");
if (sheathing.sheets !== 12) errors.push(`sheets ${sheathing.sheets}`);
if (sheathing.rolls !== 1) errors.push(`housewrap rolls ${sheathing.rolls}`);
if (sheathing.nails !== 768) errors.push(`sheathing nails ${sheathing.nails}`);
const sidingQty = sheathingTakeoff({
  wallLengthFt: 40,
  wallHeightFt: 8,
  gableCount: 1,
  gableWidthFt: 24,
  gableRiseFt: 6,
  openingSqFt: 45,
  wastePct: 10,
  mode: "siding",
  sheetSqFt: 32,
  rollSqFt: 900,
});
near(sidingQty.squares, 3.817, 0.0001, "siding squares");
if (sidingQty.squaresToBuy !== 4) errors.push(`siding squares to buy ${sidingQty.squaresToBuy}`);
if (sidingQty.nails !== Math.ceil(3.817 * 260 - 1e-9)) errors.push(`siding nails ${sidingQty.nails}`);

function toDegCheck(radians) {
  return (radians * 180) / Math.PI;
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("calc: known values ok");
console.log(
  JSON.stringify({
    pitch6: round(pitchAngleDeg(6, 12), 2),
    crownMiter: round(crown.miterDeg, 2),
    crownBevel: round(crown.bevelDeg, 2),
    stairAngle: round(stair.angleDeg, 2),
    diagonal345: formatFeetInchesSixteenths(diagonalInches(36, 48)),
  }),
);
