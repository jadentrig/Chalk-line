"use client";

import { useMemo, useState } from "react";
import { NumberField, ResultList, SelectField, readNumber } from "@/components/calc-ui";
import { formatFeetInchesSixteenths, sidingLayout } from "@/lib/calc";

const PRESETS = [
  { value: "5.25", label: '5-1/4" lap siding' },
  { value: "6.25", label: '6-1/4" lap siding' },
  { value: "7.25", label: '7-1/4" lap siding, 1x8, or fascia' },
  { value: "8.25", label: '8-1/4" lap siding' },
  { value: "5.5", label: '5-1/2" 1x6 shiplap or trim' },
  { value: "custom", label: "Custom width" },
];

function SidingDiagram({
  wallInches,
  revealIn,
  overlapIn,
  story,
}: {
  wallInches: number;
  revealIn: number;
  overlapIn: number;
  story: { course: number; visibleIn: number; cumulativeIn: number }[];
}) {
  const width = 300;
  const height = 292;
  const top = 42;
  const bottom = 262;
  const left = 52;
  const boardW = 168;
  const usable = bottom - top;
  const scale = usable / wallInches;
  const lap = overlapIn > 0;
  const jointLabel = lap
    ? `Overlap ${formatFeetInchesSixteenths(overlapIn)}`
    : overlapIn < 0
      ? `Gap ${formatFeetInchesSixteenths(-overlapIn)}`
      : "Board courses";

  return (
    <svg
      className="diagram siding-diagram"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label="Wall elevation showing siding courses, reveal, overlap, and the top rip"
    >
      <text x="12" y="18" fill="#5e584e" fontSize="12">
        {jointLabel}
      </text>
      <text x="12" y="34" fill="#5e584e" fontSize="12">
        Wall {formatFeetInchesSixteenths(wallInches)}
      </text>
      <line x1={left - 14} y1={bottom} x2={left - 14} y2={top} stroke="#1c1916" />
      <text x="28" y={bottom + 4} fill="#5e584e" fontSize="11">
        0
      </text>
      {story.map((row, index) => {
        const yBottom = bottom - (row.cumulativeIn - row.visibleIn) * scale;
        const yTop = bottom - row.cumulativeIn * scale;
        const courseH = Math.max(yBottom - yTop, 1.5);
        const ripped = index === story.length - 1 && row.visibleIn + 1e-6 < revealIn;
        const lapH = lap ? Math.min(overlapIn * scale, courseH) : 0;
        return (
          <g key={row.course}>
            <rect
              x={left}
              y={yTop}
              width={boardW}
              height={courseH}
              fill={ripped ? "#f3d2c4" : "#fffaf1"}
              stroke="#1c1916"
              strokeWidth="1"
            />
            {lap && index > 0 && lapH > 1 ? (
              <rect x={left} y={yBottom - Math.min(lapH, 5)} width={boardW} height={Math.min(lapH, 5)} fill="#e7d3b0" />
            ) : null}
            {courseH >= 12 ? (
              <text x={left + 8} y={yTop + courseH / 2 + 4} fill="#1c1916" fontSize="11">
                {row.course}
                {ripped ? " rip" : ""}
              </text>
            ) : ripped ? (
              <text x={left + boardW + 8} y={Math.max(yTop + 10, 48)} fill="#8d3b1c" fontSize="11">
                {row.course} rip
              </text>
            ) : null}
          </g>
        );
      })}
      <line
        x1={left + boardW + 12}
        y1={bottom}
        x2={left + boardW + 12}
        y2={bottom - Math.min(revealIn, wallInches) * scale}
        stroke="#8d3b1c"
        strokeWidth="2"
      />
      <text x={left + boardW + 18} y={bottom - (Math.min(revealIn, wallInches) * scale) / 2 + 4} fill="#8d3b1c" fontSize="11">
        reveal
      </text>
    </svg>
  );
}

export function SidingCalculator() {
  const [heightMode, setHeightMode] = useState("feet");
  const [feet, setFeet] = useState("8");
  const [inches, setInches] = useState("0");
  const [totalInches, setTotalInches] = useState("96");
  const [preset, setPreset] = useState("8.25");
  const [customWidth, setCustomWidth] = useState("8.25");
  const [exposureMode, setExposureMode] = useState("reveal");
  const [reveal, setReveal] = useState("7");
  const [joint, setJoint] = useState("lap");
  const [overlap, setOverlap] = useState("1.25");

  const boardWidth = preset === "custom" ? readNumber(customWidth) : Number(preset);
  const lap = joint === "lap";

  const result = useMemo(() => {
    if (boardWidth == null || !(boardWidth > 0)) return { error: "Enter the board width." };

    let wall: number | null = null;
    if (heightMode === "inches") {
      wall = readNumber(totalInches);
    } else {
      const ft = readNumber(feet);
      const inch = readNumber(inches);
      if (ft != null && inch != null && ft >= 0 && inch >= 0) wall = ft * 12 + inch;
    }
    if (wall == null || !(wall > 0)) return { error: "Enter the wall height." };

    let revealIn: number | null = null;
    let overlapIn: number | null = null;
    if (exposureMode === "reveal") {
      revealIn = readNumber(reveal);
      if (revealIn != null) overlapIn = boardWidth - revealIn;
    } else {
      const jointValue = readNumber(overlap);
      if (jointValue == null || jointValue < 0) return { error: "Enter the overlap or gap." };
      overlapIn = lap ? jointValue : -jointValue;
      revealIn = lap ? boardWidth - jointValue : boardWidth + jointValue;
    }
    if (revealIn == null || overlapIn == null) return { error: "Enter the reveal." };

    try {
      return {
        wall,
        revealIn,
        overlapIn,
        value: sidingLayout({ wallInches: wall, boardWidthIn: boardWidth, revealIn, lap }),
      };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the inputs." };
    }
  }, [boardWidth, heightMode, feet, inches, totalInches, exposureMode, reveal, overlap, lap]);

  const layout = "value" in result ? result.value : null;
  const revealIn = "revealIn" in result ? result.revealIn : null;
  const overlapIn = "overlapIn" in result ? result.overlapIn : null;

  return (
    <div className="calc-stack">
      <div className="calc-layout">
        <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
          <SelectField
            id="height-mode"
            label="Wall height"
            value={heightMode}
            onChange={setHeightMode}
            options={[
              { value: "feet", label: "Feet and inches" },
              { value: "inches", label: "Total inches" },
            ]}
          />
          {heightMode === "feet" ? (
            <>
              <NumberField id="wall-feet" label="Feet" value={feet} onChange={setFeet} />
              <NumberField id="wall-inches" label="Inches" value={inches} onChange={setInches} />
            </>
          ) : (
            <NumberField id="wall-total" label="Total inches" value={totalInches} onChange={setTotalInches} />
          )}
          <SelectField id="board-preset" label="Board width" value={preset} onChange={setPreset} options={PRESETS} />
          {preset === "custom" ? (
            <NumberField id="custom-width" label="Custom board width, inches" value={customWidth} onChange={setCustomWidth} />
          ) : null}
          <SelectField
            id="joint"
            label="Joint"
            value={joint}
            onChange={setJoint}
            options={[
              { value: "lap", label: "Lap siding or shiplap rabbet" },
              { value: "gap", label: "Nickel gap or spaced boards" },
            ]}
          />
          <SelectField
            id="exposure-mode"
            label="Reveal or overlap"
            value={exposureMode}
            onChange={setExposureMode}
            options={[
              { value: "reveal", label: "Enter the visible reveal" },
              { value: "overlap", label: lap ? "Enter the overlap" : "Enter the gap" },
            ]}
          />
          {exposureMode === "reveal" ? (
            <NumberField
              id="reveal"
              label="Visible reveal, inches"
              value={reveal}
              onChange={setReveal}
              hint={
                lap
                  ? "The overlap is the board width minus this reveal."
                  : "A reveal wider than the board is the board plus the gap."
              }
            />
          ) : (
            <NumberField
              id="overlap"
              label={lap ? "Overlap, inches" : "Gap, inches"}
              value={overlap}
              onChange={setOverlap}
              hint={lap ? "Reveal is the board width minus the overlap." : "Reveal is the board width plus the gap."}
            />
          )}
          {revealIn != null && overlapIn != null ? (
            <p className="fine">
              Reveal {formatFeetInchesSixteenths(revealIn)}.{" "}
              {overlapIn >= 0
                ? `Overlap ${formatFeetInchesSixteenths(overlapIn)}.`
                : `Gap ${formatFeetInchesSixteenths(-overlapIn)}.`}
            </p>
          ) : null}
        </form>
        <div className="calc-result">
          {"error" in result && result.error ? <p className="warn">{result.error}</p> : null}
          {layout && revealIn != null && overlapIn != null && "wall" in result && result.wall != null ? (
            <>
              <ResultList
                rows={[
                  { label: "Board width", value: formatFeetInchesSixteenths(boardWidth ?? 0) },
                  { label: "Visible reveal", value: formatFeetInchesSixteenths(revealIn) },
                  {
                    label: overlapIn >= 0 ? "Overlap" : "Gap",
                    value: formatFeetInchesSixteenths(Math.abs(overlapIn)),
                  },
                  { label: "Full-reveal courses that fit", value: String(layout.fullCourses) },
                  { label: "Height of those courses", value: formatFeetInchesSixteenths(layout.coveredByFullCoursesIn) },
                  { label: "Courses needed", value: String(layout.totalCourses) },
                  {
                    label: "Top visible rip",
                    value:
                      layout.visibleRipIn > 0
                        ? formatFeetInchesSixteenths(layout.visibleRipIn)
                        : "None. The wall lands on a full course.",
                  },
                  {
                    label: "Top board cut width",
                    value: formatFeetInchesSixteenths(layout.topCutWidthIn),
                  },
                ]}
              />
              {layout.visibleRipIn > 0 && lap && overlapIn > 0 ? (
                <p className="fine">
                  The top rip is the visible leftover. The cut width adds the hidden lap, so the board still
                  covers the course below.
                </p>
              ) : null}
              {layout.lapWarning ? (
                <p className="warn">
                  Overlap is under 1 inch. That is thin for lap siding. Check the maker’s minimum lap before
                  you cut.
                </p>
              ) : null}
              <SidingDiagram wallInches={result.wall} revealIn={revealIn} overlapIn={overlapIn} story={layout.story} />
            </>
          ) : null}
        </div>
      </div>

      {layout && revealIn != null ? (
        <>
          <section className="panel">
            <h2>Adjusted reveal, every course equal</h2>
            <ResultList
              rows={[
                { label: "Courses", value: String(layout.adjustedCourses) },
                { label: "Reveal on every course", value: formatFeetInchesSixteenths(layout.adjustedRevealIn) },
                {
                  label: layout.adjustedOverlapIn >= 0 ? "Overlap at that reveal" : "Gap at that reveal",
                  value: formatFeetInchesSixteenths(Math.abs(layout.adjustedOverlapIn)),
                },
              ]}
            />
            {!layout.adjustedFitsBoard && lap ? (
              <p className="warn">That equal reveal is wider than the board. Use a wider board, or add a course.</p>
            ) : null}
            {layout.adjustedLapWarning ? (
              <p className="warn">The equal-reveal overlap is under 1 inch. Check the minimum lap before you use this layout.</p>
            ) : (
              <p className="fine">Every course shows the same reveal, from the bottom of the wall to the top.</p>
            )}
          </section>

          <section className="panel">
            <h2>Balanced rip at the bottom and the top</h2>
            {layout.balancedPossible ? (
              <>
                <ResultList
                  rows={[
                    { label: "Bottom visible rip", value: formatFeetInchesSixteenths(layout.balancedBottomIn) },
                    { label: "Top visible rip", value: formatFeetInchesSixteenths(layout.balancedTopIn) },
                    { label: "Bottom board cut width", value: formatFeetInchesSixteenths(layout.balancedBottomCutIn) },
                    { label: "Top board cut width", value: formatFeetInchesSixteenths(layout.balancedTopCutIn) },
                    { label: "Middle courses stay at", value: formatFeetInchesSixteenths(revealIn) },
                  ]}
                />
                <p className="fine">
                  The middle courses keep the reveal you entered. The leftover height is split equally between
                  the bottom course and the top course. On lap siding, each ripped board is cut to its visible
                  height plus the overlap.
                </p>
              </>
            ) : (
              <p className="fine">
                This wall lands on a full course, or it is too short to split a rip between the bottom and the
                top.
              </p>
            )}
          </section>

          <section className="panel story-pole">
            <h2>Story-pole marks, standard layout</h2>
            <p className="fine">
              Marks run from the bottom of the wall. Transfer the cumulative height onto the pole. The cut
              width is the board you install for that course.
            </p>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Visible height</th>
                    <th>Mark from bottom</th>
                    <th>Cut width</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Start</td>
                    <td>—</td>
                    <td>{formatFeetInchesSixteenths(0)}</td>
                    <td>—</td>
                  </tr>
                  {layout.story.map((row) => (
                    <tr key={row.course}>
                      <td>{row.course}</td>
                      <td>{formatFeetInchesSixteenths(row.visibleIn)}</td>
                      <td>{formatFeetInchesSixteenths(row.cumulativeIn)}</td>
                      <td>{formatFeetInchesSixteenths(row.cutWidthIn)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </div>
  );
}
