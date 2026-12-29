"use client";

import { Dices, Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100];
const MAX_DICE = 12;
const SHAKE_DURATION = 700;
const SETTLE_INTERVAL = 700;

type RollPhase = "idle" | "shaking" | "settling";

function randomFace(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

export function DiceRoller({ inline = false }: { inline?: boolean }) {
  const [open, setOpen] = useState(false);
  const [sides, setSides] = useState(6);
  const [amount, setAmount] = useState(2);
  const [results, setResults] = useState<number[]>([]);
  const [displayedFaces, setDisplayedFaces] = useState<number[]>([]);
  const [phase, setPhase] = useState<RollPhase>("idle");
  const [lockedCount, setLockedCount] = useState(0);
  const [settleStartCount, setSettleStartCount] = useState(0);
  const [rollRevision, setRollRevision] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || inline) return;

    function closeOnOutsideClick(event: globalThis.PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, inline]);

  useEffect(() => {
    if (phase === "idle") return;

    const interval = window.setInterval(() => {
      setDisplayedFaces((current) =>
        current.map((face, index) => index < lockedCount ? face : randomFace(sides)),
      );
    }, 70);
    return () => window.clearInterval(interval);
  }, [phase, lockedCount, sides]);

  useEffect(() => {
    if (phase !== "shaking" || rollRevision === 0) return;
    const timeout = window.setTimeout(() => {
      setSettleStartCount(lockedCount);
      setPhase("settling");
    }, SHAKE_DURATION);
    return () => window.clearTimeout(timeout);
  }, [phase, rollRevision, lockedCount]);

  useEffect(() => {
    if (phase !== "settling" || lockedCount >= results.length) return;

    const delay = lockedCount === settleStartCount ? 0 : SETTLE_INTERVAL;
    const timeout = window.setTimeout(() => {
      const settledValue = results[lockedCount];
      setDisplayedFaces((current) =>
        current.map((face, index) => index === lockedCount ? settledValue : face),
      );
      const nextLockedCount = lockedCount + 1;
      setLockedCount(nextLockedCount);
      if (nextLockedCount === results.length) setPhase("idle");
    }, delay);
    return () => window.clearTimeout(timeout);
  }, [phase, lockedCount, results, settleStartCount]);

  function changeSides(nextSides: number) {
    setSides(nextSides);
    setResults([]);
    setDisplayedFaces([]);
    setLockedCount(0);
  }

  function changeAmount(nextAmount: number) {
    setAmount(nextAmount);
    setResults([]);
    setDisplayedFaces([]);
    setLockedCount(0);
  }

  function rollDice() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const nextResults = phase === "idle"
      ? Array.from({ length: amount }, () => randomFace(sides))
      : results.map((value, index) => index < lockedCount ? value : randomFace(sides));

    setResults(nextResults);
    setRollRevision((current) => current + 1);
    if (phase === "idle") setLockedCount(0);
    if (reducedMotion) {
      setDisplayedFaces(nextResults);
      setLockedCount(amount);
      setPhase("idle");
      return;
    }

    setDisplayedFaces((current) => {
      if (phase === "idle") return Array.from({ length: amount }, () => randomFace(sides));
      return current.map((face, index) => index < lockedCount ? face : randomFace(sides));
    });
    setPhase("shaking");
  }

  const active = phase !== "idle";
  const hasResults = results.length === amount && lockedCount === amount && results.length > 0;
  const total = results.reduce((sum, value) => sum + value, 0);
  const minimum = amount;
  const maximum = amount * sides;
  const rollPercentage = maximum === minimum ? 100 : Math.round(((total - minimum) / (maximum - minimum)) * 100);

  const panelBody = (
<>
          <div className="dice-settings">
            <label className="dice-setting">
              <span>SIDES</span>
              <select
                      suppressHydrationWarning                 aria-label="Dice sides"
                value={sides}
                disabled={active}
                onChange={(event) => changeSides(Number(event.target.value))}
              >
                {DICE_SIDES.map((value) => <option key={value} value={value}>d{value}</option>)}
              </select>
            </label>
            <div className="dice-setting">
              <span>AMOUNT</span>
              <div className="dice-stepper">
                <button
                  type="button"
                  aria-label="Remove one die"
                  disabled={active || amount <= 1}
                  onClick={() => changeAmount(amount - 1)}
                >
                  <Minus size={14} />
                </button>
                <output aria-label="Number of dice">{amount}</output>
                <button
                  type="button"
                  aria-label="Add one die"
                  disabled={active || amount >= MAX_DICE}
                  onClick={() => changeAmount(amount + 1)}
                >
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="dice-faces" aria-hidden="true">
            {Array.from({ length: amount }, (_, index) => {
              const locked = index < lockedCount;
              return (
                <span
                  className={`dice-face${active && !locked ? " is-rolling" : ""}${locked ? " is-locked" : ""}`}
                  key={index}
                >
                  {displayedFaces[index] ?? "?"}
                </span>
              );
            })}
          </div>
          <div className="dice-summary">
            <div className="dice-status" role="status" aria-live="polite">
              {phase === "shaking" ? "Shaking…" : phase === "settling" ? "Settling…" : hasResults ? <>Total <strong>{total}</strong></> : "Ready to roll"}
              {hasResults && (
                <span className="sr-only">
                  Results: {results.join(", ")}. This roll is {rollPercentage}% of the range from {minimum} to {maximum}.
                </span>
              )}
            </div>
            <div className="dice-roll-range" title="Roll position between the minimum and maximum">
              <span>MIN <strong>{minimum}</strong></span>
              <span>MAX <strong>{maximum}</strong></span>
              <span>OF RANGE <strong>{hasResults ? `${rollPercentage}%` : "—"}</strong></span>
            </div>
          </div>

          <button
            className="dice-roll-button"
            type="button"
            onClick={rollDice}
            aria-label={active ? "Shake the remaining dice again" : `Roll ${amount} dice with ${sides} sides`}
          >
            <Dices size={17} />
            {active ? "Shake again" : `Roll ${amount}d${sides}`}
          </button>
</>
);

  if (inline) {
    return (
      <div className="dice-roller is-inline">
        <section className="dice-inline-panel" aria-label="Dice roller">
          <div className="dice-inline-heading">
            <span className="dock-label">DICE ROLLER</span>
            <strong>{amount}d{sides}</strong>
          </div>
          {panelBody}
        </section>
      </div>
    );
  }

  return (
    <div className="dice-roller" ref={rootRef}>
      {open && (
        <section className="dice-popover" id="dice-roller-panel" role="dialog" aria-label="Dice roller">
          <div className="dice-header">
            <div>
              <span className="dock-label">DICE ROLLER</span>
              <strong>{amount}d{sides}</strong>
            </div>
            <button className="dice-close" type="button" onClick={() => setOpen(false)} aria-label="Close dice roller">
              <X size={15} />
            </button>
          </div>
          {panelBody}
        </section>
      )}

      <button
        className="tool-button dice-tool"
        type="button"
        aria-label="Open dice roller"
        aria-expanded={open}
        aria-controls="dice-roller-panel"
        onClick={() => setOpen((current) => !current)}
      >
        <Dices size={17} />
        <span>Dice</span>
      </button>
    </div>
  );
}
