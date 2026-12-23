"use client";

import { useMemo, useState } from "react";
import { NumberField, ResultList, SelectField, readNumber } from "@/components/calc-ui";
import { CONCRETE_BAG_YIELD_CU_FT, concreteTakeoff, round, type ConcreteShape } from "@/lib/calc";

function feetFrom(feet: string, inches: string): number | null {
  const ft = readNumber(feet);
  const inch = readNumber(inches);
  if (ft == null || inch == null || ft < 0 || inch < 0) return null;
  const total = ft + inch / 12;
  return total > 0 ? total : null;
}

export function ConcreteCalculator() {
  const [shape, setShape] = useState<ConcreteShape>("slab");
  const [lengthFt, setLengthFt] = useState("10");
  const [lengthIn, setLengthIn] = useState("0");
  const [widthFt, setWidthFt] = useState("10");
  const [widthIn, setWidthIn] = useState("0");
  const [stairWidthFt, setStairWidthFt] = useState("4");
  const [stairWidthIn, setStairWidthIn] = useState("0");
  const [thickness, setThickness] = useState("4");
  const [diameter, setDiameter] = useState("12");
  const [heightFt, setHeightFt] = useState("4");
  const [heightIn, setHeightIn] = useState("0");
  const [steps, setSteps] = useState("3");
  const [tread, setTread] = useState("11");
  const [riser, setRiser] = useState("7");
  const [quantity, setQuantity] = useState("1");
  const [waste, setWaste] = useState("10");

  const result = useMemo(() => {
    const qty = readNumber(quantity);
    const wastePct = readNumber(waste);
    if (qty == null || wastePct == null) return { error: "Enter the quantity and the waste." };
    try {
      if (shape === "column") {
        const diameterIn = readNumber(diameter);
        const height = feetFrom(heightFt, heightIn);
        if (diameterIn == null || height == null) return { error: "Enter the diameter and the height." };
        return { value: concreteTakeoff({ shape, quantity: qty, wastePct, diameterIn, heightFt: height }) };
      }
      if (shape === "steps") {
        const width = feetFrom(stairWidthFt, stairWidthIn);
        const stepCount = readNumber(steps);
        const treadIn = readNumber(tread);
        const riserIn = readNumber(riser);
        if (width == null || stepCount == null || treadIn == null || riserIn == null) {
          return { error: "Enter the stair width, step count, tread, and riser." };
        }
        return {
          value: concreteTakeoff({
            shape,
            quantity: qty,
            wastePct,
            widthFt: width,
            steps: stepCount,
            treadIn,
            riserIn,
          }),
        };
      }
      const length = feetFrom(lengthFt, lengthIn);
      const width = feetFrom(widthFt, widthIn);
      const thicknessIn = readNumber(thickness);
      if (length == null || width == null || thicknessIn == null) {
        return { error: "Enter the length, width, and thickness." };
      }
      return {
        value: concreteTakeoff({
          shape,
          quantity: qty,
          wastePct,
          lengthFt: length,
          widthFt: width,
          thicknessIn,
        }),
      };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the inputs." };
    }
  }, [
    shape,
    lengthFt,
    lengthIn,
    widthFt,
    widthIn,
    stairWidthFt,
    stairWidthIn,
    thickness,
    diameter,
    heightFt,
    heightIn,
    steps,
    tread,
    riser,
    quantity,
    waste,
  ]);

  return (
    <div className="calc-layout">
      <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
        <SelectField
          id="shape"
          label="Pour"
          value={shape}
          onChange={(value) => setShape(value as ConcreteShape)}
          options={[
            { value: "slab", label: "Slab" },
            { value: "footing", label: "Footing" },
            { value: "column", label: "Sonotube or column" },
            { value: "steps", label: "Steps" },
          ]}
        />
        {shape === "column" ? (
          <>
            <NumberField id="diameter" label="Diameter, inches" value={diameter} onChange={setDiameter} />
            <NumberField id="height-ft" label="Height, feet" value={heightFt} onChange={setHeightFt} />
            <NumberField id="height-in" label="Height, extra inches" value={heightIn} onChange={setHeightIn} />
          </>
        ) : null}
        {shape === "steps" ? (
          <>
            <NumberField id="step-width-ft" label="Stair width, feet" value={stairWidthFt} onChange={setStairWidthFt} />
            <NumberField id="step-width-in" label="Stair width, extra inches" value={stairWidthIn} onChange={setStairWidthIn} />
            <NumberField id="steps" label="Number of steps" value={steps} onChange={setSteps} />
            <NumberField id="tread" label="Tread depth, inches" value={tread} onChange={setTread} />
            <NumberField id="riser" label="Riser height, inches" value={riser} onChange={setRiser} />
          </>
        ) : null}
        {shape === "slab" || shape === "footing" ? (
          <>
            <NumberField id="length-ft" label="Length, feet" value={lengthFt} onChange={setLengthFt} />
            <NumberField id="length-in" label="Length, extra inches" value={lengthIn} onChange={setLengthIn} />
            <NumberField id="width-ft" label="Width, feet" value={widthFt} onChange={setWidthFt} />
            <NumberField id="width-in" label="Width, extra inches" value={widthIn} onChange={setWidthIn} />
            <NumberField
              id="thickness"
              label={shape === "footing" ? "Depth, inches" : "Thickness, inches"}
              value={thickness}
              onChange={setThickness}
            />
          </>
        ) : null}
        <NumberField id="quantity" label="How many identical pours" value={quantity} onChange={setQuantity} />
        <NumberField id="waste" label="Waste, percent" value={waste} onChange={setWaste} />
      </form>
      <div className="calc-result">
        {"error" in result && result.error ? <p className="warn">{result.error}</p> : null}
        {"value" in result && result.value ? (
          <>
            <ResultList
              rows={[
                { label: "Cubic feet", value: String(round(result.value.cubicFeet, 2)) },
                { label: "Cubic yards", value: String(round(result.value.cubicYards, 2)) },
                { label: "Cubic feet with waste", value: String(round(result.value.cubicFeetWithWaste, 2)) },
                { label: "Cubic yards with waste", value: String(round(result.value.cubicYardsWithWaste, 2)) },
                { label: "80 lb bags", value: String(result.value.bags80) },
                { label: "60 lb bags", value: String(result.value.bags60) },
                { label: "40 lb bags", value: String(result.value.bags40) },
              ]}
            />
            <p className="fine">
              Bag counts use typical yields of {CONCRETE_BAG_YIELD_CU_FT[80]} cubic feet for an 80 lb bag,{" "}
              {CONCRETE_BAG_YIELD_CU_FT[60]} for a 60 lb bag, and {CONCRETE_BAG_YIELD_CU_FT[40]} for a 40 lb
              bag. The yield printed on the bag is the one to buy from. Steps are figured as a solid stair:
              each step adds another riser of concrete under the treads above it. This is a volume estimate,
              not a mix design or a formwork plan.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
