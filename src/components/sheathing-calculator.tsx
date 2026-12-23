"use client";

import { useMemo, useState } from "react";
import { NumberField, ResultList, SelectField, readNumber } from "@/components/calc-ui";
import { round, sheathingTakeoff } from "@/lib/calc";

export function SheathingCalculator() {
  const [mode, setMode] = useState("sheets");
  const [length, setLength] = useState("40");
  const [height, setHeight] = useState("8");
  const [gables, setGables] = useState("1");
  const [gableWidth, setGableWidth] = useState("24");
  const [gableRise, setGableRise] = useState("6");
  const [doors, setDoors] = useState("1");
  const [doorWidth, setDoorWidth] = useState("36");
  const [doorHeight, setDoorHeight] = useState("80");
  const [windows, setWindows] = useState("2");
  const [windowWidth, setWindowWidth] = useState("36");
  const [windowHeight, setWindowHeight] = useState("48");
  const [extraOpenings, setExtraOpenings] = useState("0");
  const [sheet, setSheet] = useState("32");
  const [waste, setWaste] = useState("10");
  const [roll, setRoll] = useState("900");

  const result = useMemo(() => {
    const wallLengthFt = readNumber(length);
    const wallHeightFt = readNumber(height);
    const gableCount = readNumber(gables);
    const gableWidthFt = readNumber(gableWidth);
    const gableRiseFt = readNumber(gableRise);
    const doorCount = readNumber(doors);
    const doorW = readNumber(doorWidth);
    const doorH = readNumber(doorHeight);
    const windowCount = readNumber(windows);
    const windowW = readNumber(windowWidth);
    const windowH = readNumber(windowHeight);
    const extra = readNumber(extraOpenings);
    const wastePct = readNumber(waste);
    const rollSqFt = readNumber(roll);
    if (
      wallLengthFt == null ||
      wallHeightFt == null ||
      gableCount == null ||
      gableWidthFt == null ||
      gableRiseFt == null ||
      doorCount == null ||
      doorW == null ||
      doorH == null ||
      windowCount == null ||
      windowW == null ||
      windowH == null ||
      extra == null ||
      wastePct == null ||
      rollSqFt == null
    ) {
      return { error: "Enter a number in every field." };
    }
    const openingSqFt =
      doorCount * (doorW / 12) * (doorH / 12) + windowCount * (windowW / 12) * (windowH / 12) + extra;
    try {
      return {
        openingSqFt,
        value: sheathingTakeoff({
          wallLengthFt,
          wallHeightFt,
          gableCount,
          gableWidthFt,
          gableRiseFt,
          openingSqFt,
          wastePct,
          mode: mode === "siding" ? "siding" : "sheets",
          sheetSqFt: Number(sheet),
          rollSqFt,
        }),
      };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the inputs." };
    }
  }, [
    mode,
    length,
    height,
    gables,
    gableWidth,
    gableRise,
    doors,
    doorWidth,
    doorHeight,
    windows,
    windowWidth,
    windowHeight,
    extraOpenings,
    sheet,
    waste,
    roll,
  ]);

  return (
    <div className="calc-layout">
      <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
        <SelectField
          id="cover-mode"
          label="Covering"
          value={mode}
          onChange={setMode}
          options={[
            { value: "sheets", label: "Wall sheathing sheets" },
            { value: "siding", label: "Lap siding, by the square" },
          ]}
        />
        <NumberField id="wall-length" label="Total wall length, feet" value={length} onChange={setLength} hint="Add the walls you are covering." />
        <NumberField id="wall-height" label="Wall height, feet" value={height} onChange={setHeight} />
        <NumberField id="gables" label="Number of gable ends" value={gables} onChange={setGables} />
        <NumberField id="gable-width" label="Gable width, feet" value={gableWidth} onChange={setGableWidth} />
        <NumberField id="gable-rise" label="Gable rise, feet" value={gableRise} onChange={setGableRise} />
        <NumberField id="doors" label="Doors" value={doors} onChange={setDoors} />
        <NumberField id="door-width" label="Door width, inches" value={doorWidth} onChange={setDoorWidth} />
        <NumberField id="door-height" label="Door height, inches" value={doorHeight} onChange={setDoorHeight} />
        <NumberField id="windows" label="Windows" value={windows} onChange={setWindows} />
        <NumberField id="window-width" label="Window width, inches" value={windowWidth} onChange={setWindowWidth} />
        <NumberField id="window-height" label="Window height, inches" value={windowHeight} onChange={setWindowHeight} />
        <NumberField id="extra-openings" label="Other openings, square feet" value={extraOpenings} onChange={setExtraOpenings} />
        {mode === "sheets" ? (
          <SelectField
            id="sheet-size"
            label="Sheet size"
            value={sheet}
            onChange={setSheet}
            options={[
              { value: "32", label: "4 x 8, 32 sq ft" },
              { value: "36", label: "4 x 9, 36 sq ft" },
              { value: "40", label: "4 x 10, 40 sq ft" },
            ]}
          />
        ) : null}
        <NumberField id="cover-waste" label="Waste, percent" value={waste} onChange={setWaste} />
        <NumberField
          id="roll"
          label="Housewrap roll, square feet"
          value={roll}
          onChange={setRoll}
          hint="A 9 ft by 100 ft roll covers 900 sq ft."
        />
      </form>
      <div className="calc-result">
        {"error" in result && result.error ? <p className="warn">{result.error}</p> : null}
        {"value" in result && result.value ? (
          <>
            <ResultList
              rows={[
                { label: "Wall area", value: `${round(result.value.wallSqFt, 1)} sq ft` },
                { label: "Gable area", value: `${round(result.value.gableSqFt, 1)} sq ft` },
                { label: "Openings", value: `${round(result.openingSqFt ?? 0, 1)} sq ft` },
                { label: "Net area", value: `${round(result.value.netSqFt, 1)} sq ft` },
                { label: "Area with waste", value: `${round(result.value.withWasteSqFt, 1)} sq ft` },
                ...(mode === "sheets"
                  ? [{ label: "Sheets to buy", value: String(result.value.sheets) }]
                  : [
                      { label: "Siding squares", value: String(round(result.value.squares, 2)) },
                      { label: "Squares to buy", value: String(result.value.squaresToBuy) },
                    ]),
                { label: "Housewrap rolls", value: String(result.value.rolls) },
                {
                  label: mode === "sheets" ? "Sheathing nails" : "Siding nails",
                  value: String(result.value.nails),
                },
              ]}
            />
            <p className="fine">
              Net area is the walls plus the gable triangles, minus doors, windows, and other openings. A
              gable triangle is half the width times the rise. Sheet count rounds up after waste. A siding
              square is 100 square feet. Sheathing nails are estimated at 64 per 4 x 8 sheet, scaled for a
              taller sheet. Siding nails are estimated at 260 per square. Housewrap uses the same area with
              waste, divided by the roll coverage. These are takeoff estimates, not a nailing schedule.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
