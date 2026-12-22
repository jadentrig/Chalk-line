"use client";

import { useMemo, useState } from "react";
import { NumberField, ResultList, SelectField, readNumber } from "@/components/calc-ui";
import {
  PITCH_TABLE,
  cornerMiterSawDeg,
  crownCompound,
  diagonalInches,
  formatFeetInchesSixteenths,
  pitchAngleDeg,
  round,
  tapeAngle,
} from "@/lib/calc";

function Converter() {
  const [mode, setMode] = useState("pitch");
  const [pitch, setPitch] = useState("6");
  const [degrees, setDegrees] = useState("26.57");
  const [rise, setRise] = useState("6");
  const [run, setRun] = useState("12");

  const result = useMemo(() => {
    try {
      let angle = 0;
      if (mode === "pitch") {
        const value = readNumber(pitch);
        if (value == null) return { error: "Enter the pitch." };
        angle = pitchAngleDeg(value, 12);
      } else if (mode === "degrees") {
        const value = readNumber(degrees);
        if (value == null || value <= 0 || value >= 90) return { error: "Enter an angle between 0 and 90." };
        angle = value;
      } else {
        const riseValue = readNumber(rise);
        const runValue = readNumber(run);
        if (riseValue == null || runValue == null) return { error: "Enter rise and run." };
        angle = pitchAngleDeg(riseValue, runValue);
      }
      const pitchPer12 = Math.tan((angle * Math.PI) / 180) * 12;
      return { angle, pitchPer12 };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the inputs." };
    }
  }, [mode, pitch, degrees, rise, run]);

  return (
    <section className="panel">
      <h2>Rise, run, degrees, pitch, and Speed Square</h2>
      <div className="calc-layout">
        <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
          <SelectField
            id="convert-mode"
            label="Start from"
            value={mode}
            onChange={setMode}
            options={[
              { value: "pitch", label: "Roof pitch, rise in 12" },
              { value: "degrees", label: "Degrees" },
              { value: "rise-run", label: "Rise and run" },
            ]}
          />
          {mode === "pitch" ? <NumberField id="convert-pitch" label="Pitch rise" value={pitch} onChange={setPitch} /> : null}
          {mode === "degrees" ? (
            <NumberField id="convert-degrees" label="Degrees from level" value={degrees} onChange={setDegrees} />
          ) : null}
          {mode === "rise-run" ? (
            <>
              <NumberField id="convert-rise" label="Rise" value={rise} onChange={setRise} />
              <NumberField id="convert-run" label="Run" value={run} onChange={setRun} />
            </>
          ) : null}
        </form>
        <div>
          {"error" in result && result.error ? <p className="warn">{result.error}</p> : null}
          {"angle" in result && result.angle != null && result.pitchPer12 != null ? (
            <ResultList
              rows={[
                { label: "Degrees from level", value: `${round(result.angle, 2)}°` },
                { label: "Roof pitch", value: `${round(result.pitchPer12, 2)}/12` },
                { label: "Speed Square common mark", value: String(round(result.pitchPer12, 2)) },
                { label: "Complement, from plumb", value: `${round(90 - result.angle, 2)}°` },
              ]}
            />
          ) : null}
        </div>
      </div>
      <p className="fine">
        On a Speed Square, the common-rafter mark is the pitch number. A 6/12 roof is marked 6, and that
        angle is 26.57° from level. The complement is what you read when the square is sitting on the plumb
        cut.
      </p>
    </section>
  );
}

function TapeFinder() {
  const [leg, setLeg] = useState("24");
  const [chord, setChord] = useState("33.94");
  const result = useMemo(() => {
    const legValue = readNumber(leg);
    const chordValue = readNumber(chord);
    if (legValue == null || chordValue == null) return { error: "Enter the leg and the chord." };
    try {
      return { value: tapeAngle(legValue, chordValue) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the measurements." };
    }
  }, [leg, chord]);

  return (
    <section className="panel">
      <h2>Tape-measure angle finder</h2>
      <p>
        Mark the same distance out on both sides of the corner. Measure straight across, from mark to mark.
        That cross measurement is the chord. The two legs have to be equal.
      </p>
      <div className="calc-layout">
        <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
          <NumberField id="leg" label="Each leg, inches" value={leg} onChange={setLeg} />
          <NumberField id="chord" label="Chord across the corner, inches" value={chord} onChange={setChord} />
        </form>
        <div>
          {"error" in result && result.error ? <p className="warn">{result.error}</p> : null}
          {"value" in result && result.value ? (
            <ResultList
              rows={[
                { label: "Corner angle", value: `${round(result.value.angleDeg, 2)}°` },
                { label: "Miter saw setting", value: `${round(result.value.miterSawDeg, 2)}°` },
              ]}
            />
          ) : null}
        </div>
      </div>
      <p className="fine">
        The angle is twice the arcsine of the chord divided by twice the leg. A square corner with 24&quot;
        legs has a chord of about 33-15/16&quot;, and the miter saw setting is 45°.
      </p>
    </section>
  );
}

function SquareCheck() {
  const [width, setWidth] = useState("12");
  const [length, setLength] = useState("16");
  const result = useMemo(() => {
    const widthFt = readNumber(width);
    const lengthFt = readNumber(length);
    if (widthFt == null || lengthFt == null) return { error: "Enter width and length in feet." };
    try {
      const diagonal = diagonalInches(widthFt * 12, lengthFt * 12);
      return { diagonal };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the measurements." };
    }
  }, [width, length]);

  return (
    <section className="panel">
      <h2>3-4-5 and diagonal squaring</h2>
      <p>
        Measure the width and the length. The diagonal that proves a square corner is the square root of
        width squared plus length squared. If the tape does not match, the corner is not square.
      </p>
      <div className="calc-layout">
        <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
          <NumberField id="width" label="Width, feet" value={width} onChange={setWidth} />
          <NumberField id="length" label="Length, feet" value={length} onChange={setLength} />
        </form>
        <div>
          {"error" in result && result.error ? <p className="warn">{result.error}</p> : null}
          {"diagonal" in result && result.diagonal != null ? (
            <ResultList
              rows={[
                { label: "Diagonal", value: formatFeetInchesSixteenths(result.diagonal) },
                { label: "Diagonal, inches", value: `${round(result.diagonal, 3)}"` },
                { label: "Diagonal, decimal feet", value: `${round(result.diagonal / 12, 3)} ft` },
              ]}
            />
          ) : null}
        </div>
      </div>
    </section>
  );
}

function CheatSheet() {
  const corners = [90, 112.5, 120, 135, 150, 160];
  const multiples = [1, 2, 3, 4, 5];
  return (
    <section className="cheat" id="cheat-sheet">
      <div className="cheat-head">
        <h2>Job-site cheat sheet</h2>
        <button type="button" className="no-print" onClick={() => window.print()}>
          Print / Save PDF
        </button>
      </div>
      <p>Chalk Line angle pack. Common marks for a tape, a Speed Square, and a miter saw. Check the tool before you trust the number.</p>
      <h3>Pitch, degrees, and Speed Square</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Pitch</th>
              <th>Degrees from level</th>
              <th>Speed Square common mark</th>
            </tr>
          </thead>
          <tbody>
            {PITCH_TABLE.map((row) => (
              <tr key={row.rise}>
                <td>{row.rise}/12</td>
                <td>{round(row.degrees, 2)}°</td>
                <td>{row.rise}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Corner miter splits</h3>
      <p>Saw setting, where 0° is a square cut. Each piece gets this miter, one left and one right.</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Corner angle</th>
              <th>Miter saw setting</th>
            </tr>
          </thead>
          <tbody>
            {corners.map((corner) => (
              <tr key={corner}>
                <td>{corner}°</td>
                <td>{round(cornerMiterSawDeg(corner), 2)}°</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>3-4-5 multiples</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Width</th>
              <th>Length</th>
              <th>Diagonal</th>
            </tr>
          </thead>
          <tbody>
            {multiples.map((n) => (
              <tr key={n}>
                <td>{3 * n}</td>
                <td>{4 * n}</td>
                <td>{5 * n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Crown, nested in the saw</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Spring</th>
              <th>Corner</th>
              <th>Miter</th>
              <th>Bevel</th>
            </tr>
          </thead>
          <tbody>
            {[38, 45].flatMap((spring) =>
              [90, 135].map((corner) => {
                const cut = crownCompound(spring, corner);
                return (
                  <tr key={`${spring}-${corner}`}>
                    <td>{spring}°</td>
                    <td>{corner}°</td>
                    <td>{round(cut.miterDeg, 1)}°</td>
                    <td>{round(cut.bevelDeg, 1)}°</td>
                  </tr>
                );
              }),
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function AnglePack() {
  return (
    <div className="calc-stack">
      <Converter />
      <TapeFinder />
      <SquareCheck />
      <CheatSheet />
    </div>
  );
}
