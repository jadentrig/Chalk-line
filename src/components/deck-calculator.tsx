"use client";

import { useMemo, useState } from "react";
import { NumberField, ResultList, SelectField, readNumber } from "@/components/calc-ui";
import { deckBoardTakeoff, formatFeetInchesSixteenths, round } from "@/lib/calc";

function inchesFrom(feet: string, inches: string): number | null {
  const ft = readNumber(feet);
  const inch = readNumber(inches);
  if (ft == null || inch == null || ft < 0 || inch < 0) return null;
  const total = ft * 12 + inch;
  return total > 0 ? total : null;
}

export function DeckCalculator() {
  const [widthFt, setWidthFt] = useState("12");
  const [widthIn, setWidthIn] = useState("0");
  const [lengthFt, setLengthFt] = useState("16");
  const [lengthIn, setLengthIn] = useState("0");
  const [boardPreset, setBoardPreset] = useState("5.5");
  const [customBoard, setCustomBoard] = useState("5.5");
  const [gap, setGap] = useState("0.125");
  const [spacing, setSpacing] = useState("16");
  const [waste, setWaste] = useState("10");
  const [boardLength, setBoardLength] = useState("16");

  const result = useMemo(() => {
    const widthInches = inchesFrom(widthFt, widthIn);
    const lengthInches = inchesFrom(lengthFt, lengthIn);
    const boardWidthIn = boardPreset === "custom" ? readNumber(customBoard) : Number(boardPreset);
    const gapIn = readNumber(gap);
    const wastePct = readNumber(waste);
    const boardLengthFt = readNumber(boardLength);
    if (
      widthInches == null ||
      lengthInches == null ||
      boardWidthIn == null ||
      gapIn == null ||
      wastePct == null ||
      boardLengthFt == null
    ) {
      return { error: "Enter a number in every field." };
    }
    try {
      return {
        value: deckBoardTakeoff({
          widthIn: widthInches,
          lengthIn: lengthInches,
          boardWidthIn,
          gapIn,
          joistSpacingIn: spacing === "12" ? 12 : spacing === "24" ? 24 : 16,
          wastePct,
          boardLengthIn: boardLengthFt * 12,
        }),
      };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Check the inputs." };
    }
  }, [widthFt, widthIn, lengthFt, lengthIn, boardPreset, customBoard, gap, spacing, waste, boardLength]);

  return (
    <div className="calc-layout">
      <form className="calc-form" onSubmit={(event) => event.preventDefault()}>
        <NumberField id="deck-width-ft" label="Deck width, feet" value={widthFt} onChange={setWidthFt} hint="Width is across the boards." />
        <NumberField id="deck-width-in" label="Deck width, extra inches" value={widthIn} onChange={setWidthIn} />
        <NumberField id="deck-length-ft" label="Deck length, feet" value={lengthFt} onChange={setLengthFt} hint="Length is along the boards and the joist run." />
        <NumberField id="deck-length-in" label="Deck length, extra inches" value={lengthIn} onChange={setLengthIn} />
        <SelectField
          id="board-width"
          label="Board width"
          value={boardPreset}
          onChange={setBoardPreset}
          options={[
            { value: "5.5", label: '5-1/2" deck board' },
            { value: "custom", label: "Custom width" },
          ]}
        />
        {boardPreset === "custom" ? (
          <NumberField id="custom-board" label="Custom board width, inches" value={customBoard} onChange={setCustomBoard} />
        ) : null}
        <SelectField
          id="gap"
          label="Gap between boards"
          value={gap}
          onChange={setGap}
          options={[
            { value: "0.125", label: '1/8"' },
            { value: "0.1875", label: '3/16"' },
            { value: "0.25", label: '1/4"' },
          ]}
        />
        <SelectField
          id="joist-spacing"
          label="Joist spacing"
          value={spacing}
          onChange={setSpacing}
          options={[
            { value: "12", label: '12" on center' },
            { value: "16", label: '16" on center' },
            { value: "24", label: '24" on center' },
          ]}
        />
        <NumberField id="board-length" label="Board length you will buy, feet" value={boardLength} onChange={setBoardLength} />
        <NumberField id="deck-waste" label="Waste, percent" value={waste} onChange={setWaste} />
      </form>
      <div className="calc-result">
        {"error" in result && result.error ? <p className="warn">{result.error}</p> : null}
        {"value" in result && result.value ? (
          <>
            <ResultList
              rows={[
                { label: "Boards across the width", value: String(result.value.boardsAcross) },
                { label: "Pieces along each row", value: String(result.value.piecesPerRow) },
                { label: "Boards before waste", value: String(result.value.boards) },
                { label: "Boards with waste", value: String(result.value.boardsWithWaste) },
                { label: "Linear feet", value: String(round(result.value.linearFeet, 2)) },
                { label: "Linear feet with waste", value: String(round(result.value.linearFeetWithWaste, 2)) },
                {
                  label: "End-board rip",
                  value:
                    result.value.endRipIn > 0
                      ? formatFeetInchesSixteenths(result.value.endRipIn)
                      : "None. The last board is full width.",
                },
                { label: "Overhang past the deck width", value: formatFeetInchesSixteenths(result.value.overhangIn) },
                { label: "Joists along the length", value: String(result.value.joists) },
                { label: "Hidden fastener clips", value: String(result.value.hiddenClips) },
                { label: "Screws for the outer boards", value: String(result.value.edgeScrews) },
                { label: "Screws if every board is face-screwed", value: String(result.value.faceScrews) },
              ]}
            />
            {result.value.thinRip ? (
              <p className="warn">
                The end rip is less than half a board. A wider starter rip, or a small change in gap, keeps
                the last board from becoming a thin strip.
              </p>
            ) : null}
            <p className="fine">
              Boards run the length of the deck. The count across the width uses the board face plus the gap,
              and the last board is ripped if the layout runs past the edge. Hidden clips are one clip at
              each joint on each joist. Outer-board screws are two screws per joist on the first and last
              boards. Face-screw count is two screws per board per joist. Waste is applied to the board count
              and the linear feet. Check the fastener maker’s clip and the local deck rules before you buy.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
