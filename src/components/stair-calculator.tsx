"use client";

import { useMemo, useState } from "react";
import { NumberField, ResultList, readNumber } from "@/components/calc-ui";
import { formatFeetInchesSixteenths, round, stairStringer } from "@/lib/calc";

function StairDiagram({ risers, angle }: { risers: number; angle: number }) {
  const steps = Math.min(risers, 16);
  const width = 320;
  const height = 200;
  const run = 240;
  const rise = 140;
  const stepRun = run / Math.max(steps - 1, 1);
  const stepRise = rise / steps;
  let path = `M 36 ${height - 24}`;
  for (let i = 0; i < steps; i += 1) {
    const x = 36 + i * stepRun;
    const y = height - 24 - (i + 1) * stepRise;
    path += ` L ${x} ${y} L ${x + stepRun} ${y}`;
  }
  return (
    <svg className="diagram" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Stair stringer diagram">
      <path d={path} fill="none" stroke="#1c1916" strokeWidth="2" />
      <line x1="36" y1={height - 24} x2={36 + run} y2={height - 24 - rise} stroke="#8d3b1c" strokeWidth="2" />
      <text x="40" y="22" fill="#5e584e" fontSize="12">
        {round(angle, 1)}° · {risers} risers
      </text>
    </svg>
  );
}

export function StairCalculator() {
  const [rise, setRise] = useState("108");
  const [riser, setRiser] = useState("7.5");
  const [tread, setTread] = useState("10");

  const result = useMemo(() => {
    const totalRise = readNumber(rise);
    const target = readNumber(riser);
    const depth = readNumber(tread);
    if (totalRise == null || target == null || depth == null) return { error: "Enter a number in every field." };
    try {
      return { value: stairStringer(totalRise, target, depth) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the inputs." };
    }
  }, [rise, riser, tread]);

  return (
    <div className="calc-layout">
      <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
        <NumberField id="total-rise" label="Total rise, inches" value={rise} onChange={setRise} hint="Finished floor to finished floor." />
        <NumberField id="target-riser" label="Target riser height, inches" value={riser} onChange={setRiser} />
        <NumberField id="tread" label="Tread depth, inches" value={tread} onChange={setTread} />
      </form>
      <div className="calc-result">
        {"error" in result && result.error ? <p className="warn">{result.error}</p> : null}
        {"value" in result && result.value ? (
          <>
            <StairDiagram risers={result.value.riserCount} angle={result.value.angleDeg} />
            <ResultList
              rows={[
                { label: "Risers", value: String(result.value.riserCount) },
                { label: "Treads", value: String(result.value.treadCount) },
                { label: "Exact riser height", value: formatFeetInchesSixteenths(result.value.riserHeightIn) },
                { label: "Total run", value: formatFeetInchesSixteenths(result.value.totalRunIn) },
                { label: "Stringer length", value: formatFeetInchesSixteenths(result.value.stringerLengthIn) },
                { label: "Stair angle", value: `${round(result.value.angleDeg, 2)}°` },
                { label: "Pitch, rise over tread", value: result.value.pitchLabel },
              ]}
            />
            <p className="fine">
              Riser count is the total rise divided by the target, rounded to a whole number. The exact riser
              is the total rise divided by that count, so every riser matches. Tread count is one less than
              the riser count, because the upper floor is the last step. Stringer length is the diagonal of
              the total rise and the total run. Add length for the bottom cut and the top connection before
              you cut the board. Local stair rules set the legal riser and tread. This page does not.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
