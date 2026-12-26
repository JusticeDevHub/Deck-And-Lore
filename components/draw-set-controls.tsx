"use client";

import { Layers2, Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Deck } from "@/lib/csv";
import { ATTRIBUTE_TALENTS_DECK_ID, canDrawCharacterAttributes } from "@/lib/character-attributes";

const MAX_SETS = 4;

const DRAW_SET_PRESETS = [
  {
    id: "story1-world-test",
    label: "STORY 1 TEST",
    title: "Setting + Culture + Incident",
    description: "Draw one Setting, one Culture & Tension, and one Incident card together to build a Story 1 opening.",
    deckIds: ["test-story1-setting", "test-story1-culture", "test-story1-incident"],
    singleSet: true,
  },
  {
    id: "complete-story-sentence",
    label: "COMPLETE STORY SENTENCE",
    title: "Task + Mythic + Source + Purpose + Price",
    description: "Read five fragments together to generate an action, target, source, purpose, and independent cost.",
    deckIds: [
      "25-story-seed-task",
      "26-story-seed-mythic",
      "31-story-source",
      "32-story-purpose",
      "33-story-price",
    ],
    singleSet: true,
  },
  {
    id: "apparent-quest",
    label: "APPARENT QUEST",
    title: "Task + Mythic + Source + Purpose",
    description: "Generate the opening sentence without its Price. Discover the Price later during play.",
    deckIds: [
      "25-story-seed-task",
      "26-story-seed-mythic",
      "31-story-source",
      "32-story-purpose",
    ],
    singleSet: true,
  },
  {
    id: "story-opening",
    label: "STORY OPENING",
    title: "Task + Mythic + Source",
    description: "Generate only the action, target, and source. Discover Purpose and Price during play.",
    deckIds: [
      "25-story-seed-task",
      "26-story-seed-mythic",
      "31-story-source",
    ],
    singleSet: true,
  },
  {
    id: "character-bond",
    label: "CHARACTER BOND",
    title: "Relationship + History",
    description: "Generate two parts of a relationship in reading order.",
    deckIds: ["21-relationship", "22-history"],
  },
  {
    id: "ordinary-situation",
    label: "ORDINARY SITUATION",
    title: "Event + Focus",
    description: "What happens? What is involved or affected?",
    deckIds: ["18-oracle-event", "19-oracle-focus"],
  },
  {
    id: "important-encounter",
    label: "IMPORTANT ENCOUNTER",
    title: "Event + Focus + Twist",
    description: "Add how or under what circumstances the event happens.",
    deckIds: ["18-oracle-event", "19-oracle-focus", "20-oracle-twist"],
  },
];

export function DrawSetControls({
  decks,
  drawPiles,
  onDraw,
  onDrawCharacterAttributes,
  disabled = false,
  inline = false,
}: {
  decks: Deck[];
  drawPiles: Record<string, string[]>;
  onDraw: (deckIds: string[], amount: number) => void;
  onDrawCharacterAttributes: () => void;
  disabled?: boolean;
  inline?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(1);
  const [selectedDeckIds, setSelectedDeckIds] = useState<string[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const presets = DRAW_SET_PRESETS.filter((preset) =>
    preset.deckIds.every((deckId) => decks.some((deck) => deck.id === deckId)),
  );
  const attributeDeck = decks.find((deck) => deck.id === ATTRIBUTE_TALENTS_DECK_ID);
  const canDrawAttributes = canDrawCharacterAttributes(attributeDeck, drawPiles[attributeDeck?.id ?? ""] ?? []);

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

  function canDraw(deckIds: string[], setAmount = amount) {
    return deckIds.every((deckId) => (drawPiles[deckId]?.length ?? 0) >= setAmount);
  }

  function draw(deckIds: string[], singleSet = false) {
    const setAmount = singleSet ? 1 : amount;
    if (!canDraw(deckIds, setAmount)) return;
    setOpen(false);
    onDraw(deckIds, setAmount);
  }

  function toggleDeck(deckId: string) {
    setSelectedDeckIds((current) =>
      current.includes(deckId)
        ? current.filter((id) => id !== deckId)
        : [...current, deckId],
    );
  }

  const customCardCount = selectedDeckIds.length * amount;
  const canDrawCustom = selectedDeckIds.length >= 2 && canDraw(selectedDeckIds);

  const panelBody = (
<>
          <p className="draw-set-intro">Draw cards in reading order. Story presets draw one set; other presets and custom draws use the selected set count.</p>

          <div className="draw-set-amount">
            <span>SETS PER DRAW</span>
            <div className="dice-stepper">
              <button type="button" aria-label="Draw fewer sets" disabled={amount <= 1} onClick={() => setAmount((current) => current - 1)}>
                <Minus size={14} />
              </button>
              <output aria-label="Sets per draw">{amount}</output>
              <button type="button" aria-label="Draw more sets" disabled={amount >= MAX_SETS} onClick={() => setAmount((current) => current + 1)}>
                <Plus size={14} />
              </button>
            </div>
          </div>

          {(presets.length > 0 || attributeDeck) && (
            <div className="draw-set-options">
              {attributeDeck && (
                <button
                  className="draw-set-option"
                  type="button"
                  data-preset="character-attributes"
                  disabled={disabled || !canDrawAttributes}
                  onClick={() => {
                    setOpen(false);
                    onDrawCharacterAttributes();
                  }}
                >
                  <span className="draw-set-option-heading">
                    <span className="draw-set-option-label">CHARACTER ATTRIBUTES</span>
                    <span className="draw-set-option-count">3 CARDS</span>
                  </span>
                  <strong>Random +2, +1, and −1</strong>
                  <span>
                    {canDrawAttributes
                      ? "Three cards from three different attributes in +2, +1, −1 order. Removes them from Attribute Talents; −2 cards stay in the deck."
                      : "Not enough +2, +1, and −1 cards remain in three distinct attributes. Return cards to the deck or reset the table."}
                  </span>
                </button>
              )}
              {presets.map((preset) => (
                <button
                  className="draw-set-option"
                  type="button"
                  key={preset.id}
                  disabled={!canDraw(preset.deckIds, preset.singleSet ? 1 : amount)}
                  onClick={() => draw(preset.deckIds, preset.singleSet)}
                >
                  <span className="draw-set-option-heading">
                    <span className="draw-set-option-label">{preset.label}</span>
                    <span className="draw-set-option-count">{preset.deckIds.length * (preset.singleSet ? 1 : amount)} CARDS</span>
                  </span>
                  <strong>{preset.title}</strong>
                  <span>{preset.description}</span>
                </button>
              ))}
            </div>
          )}

          <div className="custom-draw-set">
            <div className="custom-draw-set-heading">
              <div>
                <span className="draw-set-option-label">CUSTOM SET</span>
                <strong>Choose decks in reading order</strong>
              </div>
              {selectedDeckIds.length > 0 && (
                <button type="button" onClick={() => setSelectedDeckIds([])}>Clear</button>
              )}
            </div>
            <div className="draw-set-deck-list" aria-label="Decks available for a custom set">
              {decks.map((deck) => {
                const selectedIndex = selectedDeckIds.indexOf(deck.id);
                const selected = selectedIndex !== -1;
                const remaining = drawPiles[deck.id]?.length ?? 0;
                return (
                  <button
                    className={`draw-set-deck${selected ? " is-selected" : ""}`}
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    key={deck.id}
                    disabled={!selected && remaining < amount}
                    onClick={() => toggleDeck(deck.id)}
                  >
                    <span className="draw-set-deck-order">{selected ? selectedIndex + 1 : <Plus size={12} />}</span>
                    <span className="draw-set-deck-name">
                      <strong>{deck.name}</strong>
                      <span>{deck.group}</span>
                    </span>
                    <span className="draw-set-deck-remaining">{remaining} LEFT</span>
                  </button>
                );
              })}
            </div>
            <button
              className="custom-draw-button"
              type="button"
              disabled={!canDrawCustom}
              onClick={() => draw(selectedDeckIds)}
            >
              <Layers2 size={16} />
              {selectedDeckIds.length < 2
                ? "Select at least two decks"
                : canDrawCustom
                  ? `Draw ${customCardCount} cards`
                  : "Not enough cards remaining"}
            </button>
          </div>
</>
);

  if (inline) {
    return (
      <div className="draw-sets is-inline">
        <section className="draw-set-inline-panel" role="region" aria-label="Draw sets">
          {panelBody}
        </section>
      </div>
    );
  }

  return (
    <div className="draw-sets" ref={rootRef}>
      {open && (
        <section className="draw-set-popover" id="draw-set-panel" role="dialog" aria-label="Multi-deck draw">
          <div className="draw-set-header">
            <div>
              <span className="dock-label">MULTI-DECK DRAW</span>
              <strong>Draw a card set</strong>
            </div>
            <button className="draw-set-close" type="button" onClick={() => setOpen(false)} aria-label="Close multi-deck draw">
              <X size={15} />
            </button>
          </div>
          {panelBody}
        </section>
      )}

      <button
        className="tool-button draw-set-tool"
        type="button"
        aria-label="Open multi-deck draw"
        aria-expanded={open}
        aria-controls="draw-set-panel"
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
      >
        <Layers2 size={17} />
        <span>Draw set</span>
      </button>
    </div>
  );
}
