"use client";

import {
  ArrowUpFromLine,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Dices,
  Layers2,
  RotateCcw,
  Search,
  Settings2,
  Shuffle,
  UserRoundPlus,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Deck, TableCard } from "@/lib/csv";
import { MAX_GRID_SIZE, MIN_GRID_SIZE } from "@/lib/board-layout";
import { CardSearch } from "@/components/card-search";
import { DrawSetControls } from "@/components/draw-set-controls";
import { DiceRoller } from "@/components/dice-roller";

type ToolsView = "home" | "search" | "sets" | "dice" | "grid";

const VIEW_TITLES: Record<ToolsView, string> = {
  home: "Table tools",
  search: "Find card",
  sets: "Draw sets",
  dice: "Dice roller",
  grid: "Board settings",
};

type MobileToolsSheetProps = {
  decks: Deck[];
  deckGroups: { name: string; decks: Deck[] }[];
  hasDeckGroups: boolean;
  activeDeckId: string;
  drawPileLength: number;
  onSelectDeck: (deckId: string) => void;
  onShuffle: () => void;
  shuffleDisabled: boolean;
  onDrawCard: () => void;
  drawCardDisabled: boolean;
  drawCardLabel: string;
  onFindCard: (deckId: string, cardId: string) => void;
  drawPiles: Record<string, string[]>;
  tableCards: TableCard[];
  hasDrawSets: boolean;
  onSelectPreset: (presetId: string, amount: number) => void;
  onDrawCustomSet: (deckIds: string[], amount: number) => void;
  onAddCharacter: () => void;
  placingDisabled: boolean;
  gridSize: number;
  showGrid: boolean;
  snapToGrid: boolean;
  onGridSizeChange: (size: number) => void;
  onShowGridChange: (show: boolean) => void;
  onSnapToGridChange: (snap: boolean) => void;
  onReset: () => boolean;
  onMinimise: () => void;
  onClose: () => void;
};

function ActionRow({
  icon,
  title,
  subtitle,
  onClick,
  danger = false,
  chevron = true,
  trailing,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  onClick: () => void;
  danger?: boolean;
  chevron?: boolean;
  trailing?: ReactNode;
}) {
  return (
    <button
      type="button"
      className={`mobile-sheet-row${danger ? " is-danger" : ""}`}
      onClick={onClick}
    >
      <span className="mobile-sheet-row-icon" aria-hidden="true">{icon}</span>
      <span className="mobile-sheet-row-copy">
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </span>
      {trailing}
      {chevron && <ChevronRight className="mobile-sheet-row-chevron" size={18} aria-hidden="true" />}
    </button>
  );
}

export function MobileToolsSheet({
  decks,
  deckGroups,
  hasDeckGroups,
  activeDeckId,
  drawPileLength,
  onSelectDeck,
  onShuffle,
  shuffleDisabled,
  onDrawCard,
  drawCardDisabled,
  drawCardLabel,
  onFindCard,
  drawPiles,
  tableCards,
  hasDrawSets,
  onSelectPreset,
  onDrawCustomSet,
  onAddCharacter,
  placingDisabled,
  gridSize,
  showGrid,
  snapToGrid,
  onGridSizeChange,
  onShowGridChange,
  onSnapToGridChange,
  onReset,
  onMinimise,
  onClose,
}: MobileToolsSheetProps) {
  const [view, setView] = useState<ToolsView>("home");
  const [notice, setNotice] = useState("");
  const sheetRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const gridSliderId = useId();
  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0];
  const onCloseRef = useRef(onClose);
  const viewRef = useRef(view);
  onCloseRef.current = onClose;
  viewRef.current = view;

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeButtonRef.current?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (event.defaultPrevented) return;
        event.preventDefault();
        event.stopPropagation();
        if (viewRef.current !== "home") setView("home");
        else onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !sheetRef.current) return;
      const focusable = Array.from(
        sheetRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), select:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const current = document.activeElement;
      if (event.shiftKey && (current === first || !sheetRef.current.contains(current))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (current === last || !sheetRef.current.contains(current))) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, []);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: 0 });
  }, [view]);

  function handleSelectDeck(deckId: string) {
    onSelectDeck(deckId);
    setNotice("");
  }

  function handleShuffle() {
    onShuffle();
    setNotice(`${activeDeck?.name ?? "Deck"} shuffled (${drawPileLength} left).`);
  }

  return (
    <div
      className="mobile-tools-backdrop mobile-chrome"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="mobile-tools-sheet mobile-chrome"
        id="mobile-tools-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={VIEW_TITLES[view]}
        ref={sheetRef}
      >
        <div className="mobile-sheet-handle" aria-hidden="true"><span /></div>
        <header className="mobile-sheet-header">
          <div className="mobile-sheet-header-side">
            {view !== "home" && (
              <button
                type="button"
                className="mobile-sheet-nav-button"
                onClick={() => setView("home")}
                aria-label="Back to tools"
              >
                <ChevronLeft size={20} />
                <span>Tools</span>
              </button>
            )}
          </div>
          <h2>{VIEW_TITLES[view]}</h2>
          <div className="mobile-sheet-header-side is-end">
            <button
              type="button"
              className="mobile-sheet-close"
              onClick={onClose}
              aria-label="Close tools"
              ref={closeButtonRef}
            >
              <X size={20} />
            </button>
          </div>
        </header>

        <div className="mobile-tools-sheet-body" ref={bodyRef}>
          {view === "home" && (
            <>
              <div className="mobile-sheet-deck-card">
                <div className="mobile-sheet-deck-row">
                  <label className="mobile-sheet-select-wrap">
                    <span className="mobile-sheet-field-label">Current deck · {drawPileLength} left</span>
                    <select
                      suppressHydrationWarning                       aria-label="Sheet deck selector"
                      value={activeDeck?.id ?? ""}
                      onChange={(event) => handleSelectDeck(event.target.value)}
                      disabled={placingDisabled}
                    >
                      {hasDeckGroups
                        ? deckGroups.map((group) => (
                          <optgroup key={group.name} label={group.name}>
                            {group.decks.map((deck) => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
                          </optgroup>
                        ))
                        : decks.map((deck) => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
                    </select>
                  </label>
                  <button
                    type="button"
                    className="mobile-sheet-shuffle"
                    onClick={handleShuffle}
                    disabled={shuffleDisabled}
                    aria-label="Shuffle current deck"
                  >
                    <Shuffle size={17} />
                    <span>Shuffle</span>
                  </button>
                </div>
                {notice && <p className="mobile-sheet-notice" role="status">{notice}</p>}
                <button
                  type="button"
                  className="mobile-sheet-draw"
                  onClick={() => {
                    onClose();
                    onDrawCard();
                  }}
                  disabled={drawCardDisabled}
                >
                  <ArrowUpFromLine size={18} />
                  <span>{drawCardLabel}</span>
                </button>
              </div>

              <div className="mobile-sheet-group" aria-label="Deck and table tools">
                <ActionRow
                  icon={<Search size={20} />}
                  title="Find card"
                  subtitle="Search remaining cards and place face down"
                  onClick={() => setView("search")}
                />
                {hasDrawSets && (
                  <ActionRow
                    icon={<Layers2 size={20} />}
                    title="Draw sets"
                    subtitle="Story presets, character attributes & custom sets"
                    onClick={() => setView("sets")}
                  />
                )}
                <ActionRow
                  icon={<UserRoundPlus size={20} />}
                  title="Add character"
                  subtitle="Place a labelled character token on the board"
                  chevron={false}
                  onClick={() => {
                    onClose();
                    onAddCharacter();
                  }}
                />
              </div>

              <div className="mobile-sheet-group" aria-label="Board preferences">
                <ActionRow
                  icon={<Dices size={20} />}
                  title="Dice roller"
                  subtitle="Roll d4 to d100 with totals and ranges"
                  onClick={() => setView("dice")}
                />
                <ActionRow
                  icon={<Settings2 size={20} />}
                  title="Board settings"
                  subtitle={`Grid ${showGrid ? "on" : "off"} · Snap ${snapToGrid ? "on" : "off"} · ${gridSize}px`}
                  onClick={() => setView("grid")}
                />
                <ActionRow
                  icon={<ChevronDown size={20} />}
                  title="Minimise bottom bar"
                  subtitle="Hide the bar into a small floating button"
                  chevron={false}
                  onClick={onMinimise}
                />
              </div>

              <div className="mobile-sheet-group is-danger-zone" aria-label="Danger zone">
                <ActionRow
                  icon={<RotateCcw size={20} />}
                  title="Reset table"
                  subtitle="Clear board, characters and reshuffle every deck"
                  danger
                  chevron={false}
                  onClick={() => {
                    if (onReset()) onClose();
                  }}
                />
              </div>
            </>
          )}

          {view === "search" && (
            <CardSearch
              inline
              decks={decks}
              drawPiles={drawPiles}
              disabled={placingDisabled}
              onSelect={(deckId, cardId) => {
                onClose();
                onFindCard(deckId, cardId);
              }}
              onRequestClose={() => setView("home")}
            />
          )}

          {view === "sets" && (
            <DrawSetControls
              inline
              decks={decks}
              drawPiles={drawPiles}
              tableCards={tableCards}
              disabled={placingDisabled}
              onSelectPreset={(presetId, amount) => {
                onClose();
                onSelectPreset(presetId, amount);
              }}
              onDrawCustomSet={(deckIds, amount) => {
                onClose();
                onDrawCustomSet(deckIds, amount);
              }}
            />
          )}

          {view === "dice" && (
            <div className="mobile-sheet-panel">
              <DiceRoller inline />
              <p className="settings-note">Close this sheet to see the board. Rolling again starts a fresh roll.</p>
            </div>
          )}

          {view === "grid" && (
            <div className="mobile-sheet-panel mobile-sheet-grid-panel">
              <label className="setting-toggle">
                <span>Show grid</span>
                <input type="checkbox" checked={showGrid} onChange={(event) => onShowGridChange(event.target.checked)} />
              </label>
              <div className="grid-size-setting">
                <div className="grid-size-heading">
                  <label htmlFor={gridSliderId}>CELL SIZE</label>
                  <output htmlFor={gridSliderId}>{gridSize} px</output>
                </div>
                <input
                  id={gridSliderId}
                  type="range"
                  min={MIN_GRID_SIZE}
                  max={MAX_GRID_SIZE}
                  step={5}
                  value={gridSize}
                  disabled={!showGrid}
                  onChange={(event) => onGridSizeChange(Number(event.target.value))}
                />
                <div className="grid-size-limits" aria-hidden="true">
                  <span>{MIN_GRID_SIZE} px</span>
                  <span>{MAX_GRID_SIZE} px</span>
                </div>
              </div>
              <label className="setting-toggle">
                <span>Snap cards &amp; characters</span>
                <input
                  type="checkbox"
                  checked={snapToGrid}
                  onChange={(event) => onSnapToGridChange(event.target.checked)}
                />
              </label>
              <p className="settings-note">The grid pans and zooms with the board. Cell size is measured at 100% zoom.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
