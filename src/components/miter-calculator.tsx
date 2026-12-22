"use client";

import { useMemo, useState } from "react";
import { NumberField, ResultList, SelectField, readNumber } from "@/components/calc-ui";
import { cornerMiterSawDeg, crownCompound, round } from "@/lib/calc";

export function MiterCalculator() {
  const [corner, setCorner] = useState("90");
  const [kind, setKind] = useState("inside");
  const [spring, setSpring] = useState("38");
  const [crownCorner, setCrownCorner] = useState("90");

  const flat = useMemo(() => {
    const angle = readNumber(corner);
    if (angle == null) return { error: "Enter the corner angle." };
    try {
      return { saw: cornerMiterSawDeg(angle), angle };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the corner angle." };
    }
  }, [corner]);

  const crown = useMemo(() => {
    const springAngle = readNumber(spring);
    const wall = readNumber(crownCorner);
    if (springAngle == null || wall == null) return { error: "Enter the spring angle and the wall corner." };
    try {
      return { value: crownCompound(springAngle, wall) };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the crown inputs." };
    }
  }, [spring, crownCorner]);

  return (
    <div className="calc-stack">
      <section>
        <h2>Flat miter for a corner that is not square</h2>
        <div className="calc-layout">
          <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
            <SelectField
              id="corner-kind"
              label="Corner"
              value={kind}
              onChange={setKind}
              options={[
                { value: "inside", label: "Inside corner" },
                { value: "outside", label: "Outside corner" },
              ]}
            />
            <NumberField
              id="corner-angle"
              label="Measured corner angle, degrees"
              value={corner}
              onChange={setCorner}
              hint="A square inside corner is 90. A square outside corner is 270 if you measure around the outside."
            />
          </form>
          <div className="calc-result">
            {"error" in flat && flat.error ? <p className="warn">{flat.error}</p> : null}
            {"saw" in flat ? (
              <>
                <ResultList
                  rows={[
                    { label: "Miter saw setting, each piece", value: `${round(flat.saw ?? 0, 2)}°` },
                    { label: "Corner", value: `${kind} ${flat.angle}°` },
                  ]}
                />
                <p>
                  Set the miter saw to {round(flat.saw ?? 0, 2)}°. Zero on the saw is a square cut. Cut one
                  piece as a left miter and the other as a right miter, so the long points meet. Both pieces
                  use the same number. This is a flat miter, with the stock lying on the saw table. It is not
                  a crown cut.
                </p>
              </>
            ) : null}
          </div>
        </div>
      </section>
      <section>
        <h2>Crown molding, compound miter</h2>
        <div className="calc-layout">
          <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
            <NumberField
              id="spring"
              label="Spring angle, degrees"
              value={spring}
              onChange={setSpring}
              hint="Common spring angles are 38, 45, and 52. Read the molding, do not guess."
            />
            <NumberField id="crown-corner" label="Wall corner angle, degrees" value={crownCorner} onChange={setCrownCorner} />
          </form>
          <div className="calc-result">
            {"error" in crown && crown.error ? <p className="warn">{crown.error}</p> : null}
            {"value" in crown && crown.value ? (
              <>
                <ResultList
                  rows={[
                    { label: "Miter saw angle", value: `${round(crown.value.miterDeg, 2)}°` },
                    { label: "Bevel angle", value: `${round(crown.value.bevelDeg, 2)}°` },
                  ]}
                />
                <p>
                  Nest the crown in the saw. The bottom edge sits on the fence, the top edge sits on the
                  table, and the face looks toward you, upside down from how it hangs on the wall. Set the
                  miter to {round(crown.value.miterDeg, 2)}° and the bevel to {round(crown.value.bevelDeg, 2)}°.
                  The bevel is the blade tilt away from square. Cut the left piece and the right piece as
                  mirrors. Keep the same spring angle on both walls. A square corner with 38° spring is the
                  check: about 31.6° miter and 33.9° bevel.
                </p>
              </>
            ) : null}
          </div>
        </div>
      </section>
    </div>
  );
}
