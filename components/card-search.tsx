"use client";

import { Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { CardDefinition, Deck } from "@/lib/csv";

type SearchResult = {
  deckId: string;
  deckName: string;
  card: CardDefinition;
};

export function CardSearch({
  decks,
  drawPiles,
  onSelect,
  disabled = false,
  inline = false,
  onRequestClose,
}: {
  decks: Deck[];
  drawPiles: Record<string, string[]>;
  onSelect: (deckId: string, cardId: string) => void;
  disabled?: boolean;
  inline?: boolean;
  onRequestClose?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listId = useId();
  const normalizedQuery = query.trim().toLocaleLowerCase();

  const suggestions = useMemo(() => {
    if (!normalizedQuery) return [];

    return decks
      .flatMap((deck): SearchResult[] => {
        const remaining = new Set(drawPiles[deck.id] ?? []);
        return deck.cards
          .filter((card) =>
            remaining.has(card.id) &&
            `${card.name} ${card.front}`.toLocaleLowerCase().includes(normalizedQuery)
          )
          .map((card) => ({ deckId: deck.id, deckName: deck.name, card }));
      })
      .sort((left, right) => {
        const leftName = left.card.name.toLocaleLowerCase();
        const rightName = right.card.name.toLocaleLowerCase();
        const leftRank = leftName.startsWith(normalizedQuery) ? 0 : leftName.includes(normalizedQuery) ? 1 : 2;
        const rightRank = rightName.startsWith(normalizedQuery) ? 0 : rightName.includes(normalizedQuery) ? 1 : 2;
        return leftRank - rightRank || left.card.name.localeCompare(right.card.name) || left.deckName.localeCompare(right.deckName);
      })
      .slice(0, 8);
  }, [decks, drawPiles, normalizedQuery]);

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
    if (disabled) setOpen(false);
  }, [disabled]);

  useEffect(() => {
    setActiveIndex(0);
  }, [normalizedQuery]);

  function selectCard(result: SearchResult) {
    onSelect(result.deckId, result.card.id);
    setQuery("");
    setOpen(false);
    setActiveIndex(0);
    onRequestClose?.();
  }

  const inputAndResults = (
<>
          <div className="card-search-input">
            <Search size={16} aria-hidden="true" />
            <input
              ref={inputRef}
              value={query}
              role="combobox"
              aria-label="Search cards"
              aria-autocomplete="list"
              aria-expanded={Boolean(normalizedQuery)}
              aria-controls={listId}
              aria-activedescendant={suggestions[activeIndex] ? `${listId}-${activeIndex}` : undefined}
              placeholder="Search cards..."
              autoFocus
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  setActiveIndex((current) => suggestions.length ? (current + 1) % suggestions.length : 0);
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  setActiveIndex((current) => suggestions.length ? (current - 1 + suggestions.length) % suggestions.length : 0);
                } else if (event.key === "Enter" && suggestions[activeIndex]) {
                  event.preventDefault();
                  selectCard(suggestions[activeIndex]);
                } else if (event.key === "Escape") {
                  event.stopPropagation();
                  if (inline) onRequestClose?.();
                  else setOpen(false);
                }
              }}
            />
            {query && (
              <button type="button" onClick={() => {
                setQuery("");
                inputRef.current?.focus();
              }} aria-label="Clear card search">
                <X size={14} />
              </button>
            )}
          </div>
          {!normalizedQuery ? (
            <p className="card-search-intro">Search every remaining card by name or description.</p>
          ) : suggestions.length > 0 ? (
            <div className="card-search-results" id={listId} role="listbox" aria-label="Card suggestions">
              {suggestions.map((result, index) => (
                <button
                  id={`${listId}-${index}`}
                  className={`card-search-result${index === activeIndex ? " is-active" : ""}`}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  key={`${result.deckId}-${result.card.id}`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectCard(result)}
                >
                  <span className="card-search-result-name">{result.card.name}</span>
                  <span className="card-search-result-deck">{result.deckName}{result.card.typeLabel ? ` · ${result.card.typeLabel}` : ""}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="card-search-empty" role="status">No remaining cards found.</p>
          )}
</>
);

  if (inline) {
    return <div className="card-search is-inline">{inputAndResults}</div>;
  }

  return (
    <div className="card-search" ref={rootRef}>
      <button
        className="tool-button card-search-tool"
        type="button"
        aria-label="Find card"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        title="Find a specific card"
        disabled={disabled}
        onClick={() => {
          setOpen((current) => !current);
          window.requestAnimationFrame(() => inputRef.current?.focus());
        }}
      >
        <Search size={17} />
        <span>Find card</span>
      </button>
      {open && (
        <section className="card-search-popover" role="dialog" aria-label="Find a card">
          {inputAndResults}
        </section>
      )}
    </div>
  );
}
