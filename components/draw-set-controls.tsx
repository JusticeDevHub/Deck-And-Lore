"use client";

import { Layers2, Minus, Plus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Deck, TableCard } from "@/lib/csv";
import { canPlanTopOfDeckDraw, presetsForDecks } from "@/lib/draw-presets";

const MAX_SETS = 4;

export function DrawSetControls({
  decks,
  drawPiles,
  tableCards,
  onSelectPreset,
  onDrawCustomSet,
  disabled = false,
  inline = false,
}: {
  decks: Deck[];
  drawPiles: Record<string, string[]>;
  tableCards: TableCard[];
  onSelectPreset: (presetId: string, amount: number) => void;
  onDrawCustomSet: (deckIds: string[], amount: number) => void;
  disabled?: boolean;
  inline?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(1);
  const [selectedDeckIds, setSelectedDeckIds] = useState<string[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const presets = presetsForDecks(decks);
  const context = { decks, drawPiles, tableCards };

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

  function toggleDeck(deckId: string) {
    setSelectedDeckIds((current) =>
      current.includes(deckId)
        ? current.filter((id) => id !== deckId)
        : [...current, deckId],
    );
  }

  const customCardCount = selectedDeckIds.length * amount;
  const canDrawCustom = selectedDeckIds.length >= 2 && canPlanTopOfDeckDraw(context, selectedDeckIds, amount);

  const panelBody = (
<>
          <p className="draw-set-intro">Draw cards in reading order. Character and story presets draw one set; other presets and custom draws use the selected set count.</p>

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

          {presets.length > 0 && (
            <div className="draw-set-options">
              {presets.map((preset) => {
                const effectiveAmount = preset.singleSet ? 1 : amount;
                const available = preset.canPlan(context, effectiveAmount);
                return (
                  <button
                    className="draw-set-option"
                    type="button"
                    data-preset={preset.id}
                    key={preset.id}
                    disabled={disabled || !available}
                    onClick={() => {
                      setOpen(false);
                      onSelectPreset(preset.id, effectiveAmount);
                    }}
                  >
                    <span className="draw-set-option-heading">
                      <span className="draw-set-option-label">{preset.label}</span>
                      <span className="draw-set-option-count">{preset.cardsPerSet * effectiveAmount} CARDS</span>
                    </span>
                    <strong>{preset.title}</strong>
                    <span>{available ? preset.description : preset.unavailableDescription}</span>
                  </button>
                );
              })}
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
              onClick={() => {
                setOpen(false);
                onDrawCustomSet(selectedDeckIds, amount);
              }}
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
