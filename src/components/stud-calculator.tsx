"use client";

import { useMemo, useState } from "react";
import { NumberField, ResultList, SelectField, readNumber } from "@/components/calc-ui";
import { formatFeetInchesSixteenths, round, studTakeoff } from "@/lib/calc";

export function StudCalculator() {
  const [feet, setFeet] = useState("16");
  const [inches, setInches] = useState("0");
  const [spacing, setSpacing] = useState("16");
  const [waste, setWaste] = useState("10");
  const [openings, setOpenings] = useState("1");
  const [openingWidth, setOpeningWidth] = useState("36");
  const [openingKind, setOpeningKind] = useState("door");
  const [studLength, setStudLength] = useState("92.625");
  const [lumber, setLumber] = useState("2x4");

  const result = useMemo(() => {
    const wallFeet = readNumber(feet);
    const wallInches = readNumber(inches);
    const wastePct = readNumber(waste);
    const openingCount = readNumber(openings);
    const width = readNumber(openingWidth);
    const length = readNumber(studLength);
    if (
      wallFeet == null ||
      wallInches == null ||
      wastePct == null ||
      openingCount == null ||
      width == null ||
      length == null
    ) {
      return { error: "Enter a number in every field." };
    }
    try {
      return {
        value: studTakeoff({
          wallInches: wallFeet * 12 + wallInches,
          spacing: spacing === "24" ? 24 : 16,
          wastePct,
          openings: openingCount,
          openingWidthIn: width,
          openingKind: openingKind === "window" ? "window" : "door",
          studLengthIn: length,
          lumber: lumber === "2x6" ? "2x6" : "2x4",
        }),
      };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the inputs." };
    }
  }, [feet, inches, spacing, waste, openings, openingWidth, openingKind, studLength, lumber]);

  return (
    <div className="calc-layout">
      <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
        <NumberField id="wall-feet" label="Wall length, feet" value={feet} onChange={setFeet} />
        <NumberField id="wall-inches" label="Wall length, extra inches" value={inches} onChange={setInches} />
        <SelectField
          id="spacing"
          label="Stud spacing"
          value={spacing}
          onChange={setSpacing}
          options={[
            { value: "16", label: '16" on center' },
            { value: "24", label: '24" on center' },
          ]}
        />
        <NumberField id="waste" label="Waste, percent" value={waste} onChange={setWaste} />
        <NumberField id="openings" label="Openings" value={openings} onChange={setOpenings} step="1" />
        <NumberField
          id="opening-width"
          label="Average opening width, inches"
          value={openingWidth}
          onChange={setOpeningWidth}
          hint="Used for cripples. Enter 0 to count only kings and jacks."
        />
        <SelectField
          id="opening-kind"
          label="Opening type"
          value={openingKind}
          onChange={setOpeningKind}
          options={[
            { value: "door", label: "Door: cripples above the header" },
            { value: "window", label: "Window: cripples above and below" },
          ]}
        />
        <NumberField
          id="stud-length"
          label="Stud length, inches"
          value={studLength}
          onChange={setStudLength}
          hint='92-5/8" is the usual precut for an 8 ft wall.'
        />
        <SelectField
          id="lumber"
          label="Lumber"
          value={lumber}
          onChange={setLumber}
          options={[
            { value: "2x4", label: "2x4" },
            { value: "2x6", label: "2x6" },
          ]}
        />
      </form>
      <div className="calc-result">
        {"error" in result && result.error ? <p className="warn">{result.error}</p> : null}
        {"value" in result && result.value ? (
          <>
            <ResultList
              rows={[
                { label: "Layout studs", value: String(result.value.layoutStuds) },
                { label: "King and jack studs", value: String(result.value.kingAndJack) },
                { label: "Cripples", value: String(result.value.cripples) },
                { label: "Studs before waste", value: String(result.value.studs) },
                { label: "Studs to buy", value: String(result.value.studsWithWaste) },
                {
                  label: "Plates, with waste",
                  value: `${round(result.value.plateFeetWithWaste, 2)} ft`,
                },
                { label: "Board feet, nominal", value: round(result.value.totalBoardFeet, 2).toFixed(2) },
              ]}
            />
            <h2>Material list</h2>
            <ul>
              <li>
                {result.value.studsWithWaste} studs, {lumber}, {formatFeetInchesSixteenths(Number(studLength))}{" "}
                long
              </li>
              <li>
                Plate stock, {lumber}: {round(result.value.plateFeetWithWaste, 2)} linear feet, which is a
                single bottom plate and a double top plate
              </li>
              <li>
                Nominal board feet: {round(result.value.studBoardFeet, 2)} in the studs and{" "}
                {round(result.value.plateBoardFeet, 2)} in the plates
              </li>
            </ul>
            <p className="fine">
              Layout studs are one at each end plus one at every spacing mark. Each opening adds two king
              studs and two jack studs. Corners, channels, and California corners are not in this count. Add
              those from the plan. Board feet use nominal size, the way a yard quotes framing lumber.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
