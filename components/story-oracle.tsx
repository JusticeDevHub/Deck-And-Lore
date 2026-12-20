"use client";

import { BookOpen, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export function StoryOracleControls({
  canDrawSituation,
  canDrawEncounter,
  onDraw,
}: {
  canDrawSituation: boolean;
  canDrawEncounter: boolean;
  onDraw: (includeTwist: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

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
  }, [open]);

  function draw(includeTwist: boolean) {
    setOpen(false);
    onDraw(includeTwist);
  }

  return (
    <div className="story-oracle" ref={rootRef}>
      {open && (
        <section className="oracle-popover" id="story-oracle-panel" role="dialog" aria-label="Story oracle">
          <div className="oracle-header">
            <div>
              <span className="dock-label">THREE-DECK STORY ORACLE</span>
              <strong>What happens next?</strong>
            </div>
            <button className="oracle-close" type="button" onClick={() => setOpen(false)} aria-label="Close story oracle">
              <X size={15} />
            </button>
          </div>
          <p className="oracle-intro">Your dice decide success. The oracle decides what happens in the story.</p>
          <div className="oracle-options">
            <button
              className="oracle-option"
              type="button"
              disabled={!canDrawSituation}
              onClick={() => draw(false)}
            >
              <span className="oracle-option-heading">
                <span className="oracle-option-label">ORDINARY SITUATION</span>
                <span className="oracle-option-count">2 CARDS</span>
              </span>
              <strong>Event + Focus</strong>
              <span>What happens? What is involved or affected?</span>
            </button>
            <button
              className="oracle-option"
              type="button"
              disabled={!canDrawEncounter}
              onClick={() => draw(true)}
            >
              <span className="oracle-option-heading">
                <span className="oracle-option-label">IMPORTANT ENCOUNTER</span>
                <span className="oracle-option-count">3 CARDS</span>
              </span>
              <strong>Event + Focus <Plus size={14} aria-hidden="true" /> Twist</strong>
              <span>Add how or under what circumstances it happens.</span>
            </button>
          </div>
          <p className="oracle-guidance">
            Draw before an action to create a situation, or after it to determine a consequence. Interpret the words as related ideas, not necessarily as a literal sentence.
          </p>
        </section>
      )}

      <button
        className="tool-button oracle-tool"
        type="button"
        aria-label="Open story oracle"
        aria-expanded={open}
        aria-controls="story-oracle-panel"
        onClick={() => setOpen((current) => !current)}
      >
        <BookOpen size={17} />
        <span>Oracle</span>
      </button>
    </div>
  );
}
