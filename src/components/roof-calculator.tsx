"use client";

import { useMemo, useState } from "react";
import { NumberField, ResultList, SelectField, readNumber } from "@/components/calc-ui";
import { formatFeetInchesSixteenths, roofRafter, round } from "@/lib/calc";

function RoofDiagram({ angle, pitch }: { angle: number; pitch: number }) {
  return (
    <svg className="diagram" viewBox="0 0 320 190" role="img" aria-label="Common rafter diagram">
      <polygon points="30,160 270,160 270,50" fill="#f8f1e4" stroke="#1c1916" strokeWidth="2" />
      <text x="140" y="178" fill="#5e584e" fontSize="12">
        run
      </text>
      <text x="278" y="110" fill="#5e584e" fontSize="12">
        rise
      </text>
      <text x="70" y="140" fill="#8d3b1c" fontSize="12">
        {round(pitch, 2)}/12 · {round(angle, 2)}°
      </text>
    </svg>
  );
}

export function RoofCalculator() {
  const [mode, setMode] = useState("pitch");
  const [pitch, setPitch] = useState("6");
  const [rise, setRise] = useState("6");
  const [run, setRun] = useState("12");
  const [rafterRun, setRafterRun] = useState("12");

  const result = useMemo(() => {
    const rafterRunFt = readNumber(rafterRun);
    if (rafterRunFt == null) return { error: "Enter the rafter run." };
    try {
      if (mode === "pitch") {
        const pitchRise = readNumber(pitch);
        if (pitchRise == null) return { error: "Enter the pitch rise." };
        return { value: roofRafter(pitchRise, 12, rafterRunFt * 12) };
      }
      const riseIn = readNumber(rise);
      const runIn = readNumber(run);
      if (riseIn == null || runIn == null) return { error: "Enter rise and run." };
      return { value: roofRafter(riseIn, runIn, rafterRunFt * 12) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the inputs." };
    }
  }, [mode, pitch, rise, run, rafterRun]);

  return (
    <div className="calc-layout">
      <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
        <SelectField
          id="roof-mode"
          label="How you know the pitch"
          value={mode}
          onChange={setMode}
          options={[
            { value: "pitch", label: "Pitch, rise in 12 inches" },
            { value: "rise-run", label: "Measured rise and run" },
          ]}
        />
        {mode === "pitch" ? (
          <NumberField id="pitch" label="Pitch rise, inches per 12" value={pitch} onChange={setPitch} hint="6 means 6/12." />
        ) : (
          <>
            <NumberField id="rise" label="Rise" value={rise} onChange={setRise} />
            <NumberField id="run" label="Run, same units as rise" value={run} onChange={setRun} />
          </>
        )}
        <NumberField
          id="rafter-run"
          label="Common rafter run, feet"
          value={rafterRun}
          onChange={setRafterRun}
          hint="Horizontal distance from the outside of the plate to the ridge. Half the span on a centered ridge."
        />
      </form>
      <div className="calc-result">
        {"error" in result && result.error ? <p className="warn">{result.error}</p> : null}
        {"value" in result && result.value ? (
          <>
            <RoofDiagram angle={result.value.angleDeg} pitch={result.value.pitchPer12} />
            <ResultList
              rows={[
                { label: "Pitch", value: `${round(result.value.pitchPer12, 2)}/12` },
                { label: "Pitch angle", value: `${round(result.value.angleDeg, 2)}°` },
                { label: "Plumb cut", value: `${round(result.value.plumbCutDeg, 2)}°` },
                { label: "Seat cut", value: `${round(result.value.seatCutDeg, 2)}°` },
                { label: "Rise over this run", value: formatFeetInchesSixteenths(result.value.riseIn) },
                { label: "Common rafter length", value: formatFeetInchesSixteenths(result.value.commonLengthIn) },
                { label: "Hip or valley angle", value: `${round(result.value.hipAngleDeg, 2)}°` },
                { label: "Hip or valley length", value: formatFeetInchesSixteenths(result.value.hipLengthIn) },
              ]}
            />
            <p className="fine">
              The pitch angle is measured from level. The plumb cut is that same angle: the cut is vertical
              when the rafter is in place. The seat cut is 90° minus the pitch angle, so the birdsmouth sits
              flat on the plate. Common rafter length is the line length with no overhang, no ridge
              deduction, and no tail. Hip and valley numbers assume a square corner, equal pitch, and a
              regular hip. The hip run is the common run times the square root of 2. An irregular hip needs
              its own layout.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
