"use client";

import {
  ArrowUpFromLine,
  Check,
  FlipHorizontal2,
  Layers2,
  MousePointer2,
  RotateCcw,
  Shuffle,
  Trash2,
  UserRoundPlus,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, MouseEvent, PointerEvent } from "react";
import type { Deck, TableCard } from "@/lib/csv";
import { createId } from "@/lib/csv";

const STORAGE_KEY = "deck-and-lore-playtest-v3";

const CHARACTER_LABELS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

type CharacterToken = {
  id: string;
  label: string;
  x: number;
  y: number;
};

type SavedGame = {
  activeDeckId: string;
  drawPiles: Record<string, string[]>;
  tableCards: TableCard[];
  characters: CharacterToken[];
};

type DragState = {
  itemId: string;
  itemType: "card" | "character";
  offsetX: number;
  offsetY: number;
  startX: number;
  startY: number;
};

type BoardView = {
  scale: number;
  x: number;
  y: number;
};

type TouchPoint = {
  x: number;
  y: number;
};

type PinchGesture = {
  pointerIds: [number, number];
  startDistance: number;
  startScale: number;
  anchorX: number;
  anchorY: number;
};

type CardTextScroll = {
  pointerId: number;
  lastY: number;
  element: HTMLDivElement;
};

const INITIAL_BOARD_VIEW: BoardView = { scale: 1, x: 0, y: 0 };
const MIN_BOARD_SCALE = 0.65;
const MAX_BOARD_SCALE = 2.5;

function isSavedGame(value: unknown): value is SavedGame {
  if (!value || typeof value !== "object") return false;
  const game = value as Partial<SavedGame>;
  return (
    typeof game.activeDeckId === "string" &&
    Boolean(game.drawPiles) &&
    typeof game.drawPiles === "object" &&
    Object.values(game.drawPiles).every(
      (pile) => Array.isArray(pile) && pile.every((cardId) => typeof cardId === "string"),
    ) &&
    Array.isArray(game.tableCards) &&
    game.tableCards.every(
      (card) =>
        card &&
        typeof card.id === "string" &&
        typeof card.name === "string" &&
        typeof card.front === "string" &&
        typeof card.x === "number" &&
        typeof card.y === "number" &&
        typeof card.flipped === "boolean",
    ) &&
    Array.isArray(game.characters) &&
    game.characters.every(
      (character) =>
        character &&
        typeof character.id === "string" &&
        typeof character.label === "string" &&
        typeof character.x === "number" &&
        typeof character.y === "number",
    )
  );
}

function formatCardFront(front: string): string {
  return front.replace(
    /\s+(?=(?:Stage 1 Character|Setting|Present|Call|Situation|On success|On failure|Requires|Echo):)/g,
    "\n",
  );
}

function shuffle<T,>(items: T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function shuffledDrawPiles(decks: Deck[]): Record<string, string[]> {
  return Object.fromEntries(
    decks.map((deck) => [deck.id, shuffle(deck.cards.map((card) => card.id))]),
  );
}

function clampBoardView(view: BoardView, width: number, height: number): BoardView {
  const panMarginX = width * 0.2;
  const panMarginY = height * 0.2;
  const minX = Math.min(0, width * (1 - view.scale)) - panMarginX;
  const maxX = Math.max(0, width * (1 - view.scale)) + panMarginX;
  const minY = Math.min(0, height * (1 - view.scale)) - panMarginY;
  const maxY = Math.max(0, height * (1 - view.scale)) + panMarginY;
  return {
    ...view,
    x: Math.max(minX, Math.min(maxX, view.x)),
    y: Math.max(minY, Math.min(maxY, view.y)),
  };
}

function randomVisiblePosition(
  width: number,
  height: number,
  itemWidth: number,
  itemHeight: number,
  view: BoardView,
): TouchPoint {
  const visibleLeft = Math.max(0, -view.x / view.scale);
  const visibleTop = Math.max(0, -view.y / view.scale);
  const visibleRight = Math.min(width, (width - view.x) / view.scale);
  const visibleBottom = Math.min(height, (height - view.y) / view.scale);
  const maxItemX = Math.max(0, width - itemWidth);
  const maxItemY = Math.max(0, height - itemHeight);
  const minX = Math.min(maxItemX, visibleLeft);
  const minY = Math.min(maxItemY, visibleTop);
  const maxX = Math.max(minX, Math.min(maxItemX, visibleRight - itemWidth));
  const maxY = Math.max(minY, Math.min(maxItemY, visibleBottom - itemHeight));
  return {
    x: minX + Math.random() * (maxX - minX),
    y: minY + Math.random() * (maxY - minY),
  };
}

export function PlaytestTable({ decks }: { decks: Deck[] }) {
  const [activeDeckId, setActiveDeckId] = useState(decks[0]?.id ?? "");
  const [drawPiles, setDrawPiles] = useState(() => shuffledDrawPiles(decks));
  const [tableCards, setTableCards] = useState<TableCard[]>([]);
  const [characters, setCharacters] = useState<CharacterToken[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const [boardView, setBoardView] = useState(INITIAL_BOARD_VIEW);
  const boardRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const dragMovedRef = useRef(false);
  const boardViewRef = useRef(INITIAL_BOARD_VIEW);
  const touchPointsRef = useRef(new Map<number, TouchPoint>());
  const pinchGestureRef = useRef<PinchGesture | null>(null);
  const multiTouchRef = useRef(false);
  const suppressBoardClickRef = useRef(false);
  const cardTextScrollRef = useRef<CardTextScroll | null>(null);

  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0];
  const drawPile = activeDeck ? drawPiles[activeDeck.id] ?? [] : [];

  function updateBoardView(view: BoardView) {
    const board = boardRef.current;
    const nextView = board
      ? clampBoardView(view, board.clientWidth, board.clientHeight)
      : view;
    boardViewRef.current = nextView;
    setBoardView(nextView);
  }

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!isSavedGame(parsed)) throw new Error("Saved table data has an unexpected format.");

        const pileState = shuffledDrawPiles(decks);
        for (const deck of decks) {
          const knownCards = new Set(deck.cards.map((card) => card.id));
          const remaining = parsed.drawPiles[deck.id];
          if (remaining) {
            pileState[deck.id] = remaining.filter((cardId) => knownCards.has(cardId));
          }
        }

        setActiveDeckId(decks.some((deck) => deck.id === parsed.activeDeckId) ? parsed.activeDeckId : decks[0].id);
        setDrawPiles(pileState);
        setTableCards(parsed.tableCards);
        setCharacters(parsed.characters);
      } else {
        setDrawPiles(shuffledDrawPiles(decks));
      }
    } catch (reason) {
      setDrawPiles(shuffledDrawPiles(decks));
      setMessage(reason instanceof Error ? reason.message : "Could not restore the saved table.");
    } finally {
      setLoaded(true);
    }
  }, [decks]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ activeDeckId, drawPiles, tableCards, characters } satisfies SavedGame),
      );
    } catch (reason) {
      setMessage(reason instanceof Error ? `Could not save the table: ${reason.message}` : "Could not save the table.");
    }
  }, [loaded, activeDeckId, drawPiles, tableCards, characters]);

  function drawCard() {
    if (!activeDeck || drawPile.length === 0) return;
    const cardId = drawPile[0];
    const definition = activeDeck.cards.find((card) => card.id === cardId);
    if (!definition) {
      setMessage("A card in this deck could not be found. Check its CSV source.");
      return;
    }

    const board = boardRef.current;
    const mobile = window.matchMedia("(max-width: 680px)").matches;
    const cardWidth = mobile
      ? Math.min(174, Math.max(136, window.innerWidth * 0.42))
      : Math.min(196, Math.max(148, window.innerWidth * 0.15));
    const width = board?.clientWidth ?? 0;
    const height = board?.clientHeight ?? 0;
    const position = board
      ? randomVisiblePosition(width, height, cardWidth, cardWidth / 0.69, boardViewRef.current)
      : { x: 0, y: 0 };

    setTableCards((current) => [
      ...current,
      {
        ...definition,
        id: createId(),
        x: width ? (position.x / width) * 100 : 50,
        y: height ? (position.y / height) * 100 : 30,
        flipped: false,
      },
    ]);
    setDrawPiles((current) => ({ ...current, [activeDeck.id]: drawPile.slice(1) }));
    setMessage(`${definition.name} drawn onto the board.`);
  }

  function shuffleDeck() {
    if (!activeDeck) return;
    setDrawPiles((current) => ({ ...current, [activeDeck.id]: shuffle(drawPile) }));
    setMessage("The remaining deck has been shuffled.");
  }

  function flipCard(cardId: string) {
    setTableCards((current) =>
      current.map((card) => (card.id === cardId ? { ...card, flipped: !card.flipped } : card)),
    );
  }

  function removeCard(cardId: string) {
    setTableCards((current) => current.filter((card) => card.id !== cardId));
    setMessage("Card removed from the board.");
  }

  function addCharacter() {
    const usedLabels = new Set(characters.map((character) => character.label));
    const availableLabels = [...CHARACTER_LABELS].filter((label) => !usedLabels.has(label));
    if (availableLabels.length === 0) {
      setMessage("All unique character labels are in use. Remove a character before adding another.");
      return;
    }

    const board = boardRef.current;
    const tokenSize = 58;
    const width = board?.clientWidth ?? 0;
    const height = board?.clientHeight ?? 0;
    const position = board
      ? randomVisiblePosition(width, height, tokenSize, tokenSize, boardViewRef.current)
      : { x: 0, y: 0 };
    const label = availableLabels[Math.floor(Math.random() * availableLabels.length)];
    setCharacters((current) => [
      ...current,
      {
        id: createId(),
        label,
        x: width ? (position.x / width) * 100 : 50,
        y: height ? (position.y / height) * 100 : 30,
      },
    ]);
    setMessage(`Character ${label} added to the board.`);
  }

  function removeCharacter(characterId: string) {
    setCharacters((current) => current.filter((character) => character.id !== characterId));
    setMessage("Character removed from the board.");
  }

  function resetTable() {
    if (!window.confirm("Reset the whole table? This clears all cards and characters and shuffles every deck.")) {
      return;
    }
    setActiveDeckId(decks[0]?.id ?? "");
    setDrawPiles(shuffledDrawPiles(decks));
    setTableCards([]);
    setCharacters([]);
    updateBoardView(INITIAL_BOARD_VIEW);
    setMessage("Table reset. Every deck has been shuffled.");
  }

  function trackTouchStart(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "touch") return;
    if ((event.target as HTMLElement).closest("button, a, select, input, .tool-dock, .board-topbar, .toast")) {
      return;
    }
    const touchPoints = touchPointsRef.current;
    touchPoints.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (touchPoints.size < 2 || pinchGestureRef.current) return;

    const pointerIds = [...touchPoints.keys()];
    const firstId = pointerIds[0];
    const secondId = pointerIds[1];
    const first = firstId === undefined ? undefined : touchPoints.get(firstId);
    const second = secondId === undefined ? undefined : touchPoints.get(secondId);
    const board = boardRef.current;
    if (firstId === undefined || secondId === undefined || !first || !second || !board) return;

    const distance = Math.max(1, Math.hypot(second.x - first.x, second.y - first.y));
    const midpointX = (first.x + second.x) / 2;
    const midpointY = (first.y + second.y) / 2;
    const bounds = board.getBoundingClientRect();
    const view = boardViewRef.current;
    pinchGestureRef.current = {
      pointerIds: [firstId, secondId],
      startDistance: distance,
      startScale: view.scale,
      anchorX: (midpointX - bounds.left - view.x) / view.scale,
      anchorY: (midpointY - bounds.top - view.y) / view.scale,
    };
    multiTouchRef.current = true;
    suppressBoardClickRef.current = true;
    cardTextScrollRef.current = null;
    dragRef.current = null;
    setDragging(null);
    dragMovedRef.current = true;
    board.setPointerCapture(firstId);
    board.setPointerCapture(secondId);
    event.preventDefault();
  }

  function trackTouchMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "touch") return;
    const touchPoints = touchPointsRef.current;
    if (!touchPoints.has(event.pointerId)) return;
    touchPoints.set(event.pointerId, { x: event.clientX, y: event.clientY });

    const gesture = pinchGestureRef.current;
    const first = gesture ? touchPoints.get(gesture.pointerIds[0]) : undefined;
    const second = gesture ? touchPoints.get(gesture.pointerIds[1]) : undefined;
    const board = boardRef.current;
    if (!gesture || !first || !second || !board) return;

    const distance = Math.max(1, Math.hypot(second.x - first.x, second.y - first.y));
    const scale = Math.max(
      MIN_BOARD_SCALE,
      Math.min(MAX_BOARD_SCALE, gesture.startScale * (distance / gesture.startDistance)),
    );
    const bounds = board.getBoundingClientRect();
    updateBoardView({
      scale,
      x: (first.x + second.x) / 2 - bounds.left - gesture.anchorX * scale,
      y: (first.y + second.y) / 2 - bounds.top - gesture.anchorY * scale,
    });
    event.preventDefault();
  }

  function trackTouchEnd(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "touch") return;
    const gesture = pinchGestureRef.current;
    touchPointsRef.current.delete(event.pointerId);
    if (gesture?.pointerIds.includes(event.pointerId)) {
      pinchGestureRef.current = null;
      dragRef.current = null;
      setDragging(null);
    }
    if (multiTouchRef.current && touchPointsRef.current.size === 0) {
      multiTouchRef.current = false;
      window.setTimeout(() => {
        dragMovedRef.current = false;
        suppressBoardClickRef.current = false;
      }, 0);
    }
  }

  function suppressGestureClick(event: MouseEvent<HTMLElement>) {
    if (!suppressBoardClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
  }

  function startCardTextScroll(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch" || touchPointsRef.current.size > 1) return;
    cardTextScrollRef.current = {
      pointerId: event.pointerId,
      lastY: event.clientY,
      element: event.currentTarget,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveCardTextScroll(event: PointerEvent<HTMLDivElement>) {
    const scroll = cardTextScrollRef.current;
    if (!scroll || scroll.pointerId !== event.pointerId) return;
    scroll.element.scrollTop -= event.clientY - scroll.lastY;
    scroll.lastY = event.clientY;
    event.preventDefault();
  }

  function stopCardTextScroll(event: PointerEvent<HTMLDivElement>) {
    if (cardTextScrollRef.current?.pointerId === event.pointerId) {
      cardTextScrollRef.current = null;
    }
  }

  function startDrag(event: PointerEvent<HTMLElement>, itemId: string, itemType: DragState["itemType"]) {
    if ((event.target as HTMLElement).closest("button")) return;
    if (itemType === "card" && (event.target as HTMLElement).closest(".card-copy")) return;
    if (event.pointerType === "touch" && touchPointsRef.current.size > 1) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const scale = boardViewRef.current.scale;
    dragRef.current = {
      itemId,
      itemType,
      offsetX: (event.clientX - bounds.left) / scale,
      offsetY: (event.clientY - bounds.top) / scale,
      startX: event.clientX,
      startY: event.clientY,
    };
    dragMovedRef.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(itemId);
  }

  function moveItem(event: PointerEvent<HTMLElement>, itemId: string, itemType: DragState["itemType"]) {
    const drag = dragRef.current;
    const board = boardRef.current;
    if (!drag || drag.itemId !== itemId || drag.itemType !== itemType || !board) return;
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 4) {
      dragMovedRef.current = true;
    }
    if (!dragMovedRef.current) return;

    const boardBounds = board.getBoundingClientRect();
    const cardBounds = event.currentTarget.getBoundingClientRect();
    const view = boardViewRef.current;
    const width = board.clientWidth;
    const height = board.clientHeight;
    const itemWidth = cardBounds.width / view.scale;
    const itemHeight = cardBounds.height / view.scale;
    if (width === 0 || height === 0) return;
    const x = Math.max(0, Math.min(width - itemWidth, (event.clientX - boardBounds.left - view.x) / view.scale - drag.offsetX));
    const y = Math.max(0, Math.min(height - itemHeight, (event.clientY - boardBounds.top - view.y) / view.scale - drag.offsetY));
    const nextPosition = { x: (x / width) * 100, y: (y / height) * 100 };
    if (itemType === "card") {
      setTableCards((current) =>
        current.map((card) => card.id === itemId ? { ...card, ...nextPosition } : card),
      );
    } else {
      setCharacters((current) =>
        current.map((character) => character.id === itemId ? { ...character, ...nextPosition } : character),
      );
    }
  }

  function stopDrag() {
    dragRef.current = null;
    setDragging(null);
  }

  function tapCard(event: MouseEvent<HTMLElement>, cardId: string) {
    if ((event.target as HTMLElement).closest("button")) return;
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      return;
    }
    flipCard(cardId);
  }

  function changeDeck(event: ChangeEvent<HTMLSelectElement>) {
    setActiveDeckId(event.target.value);
    setMessage("");
  }

  if (!activeDeck) return null;

  return (
    <main
      className="app-shell"
      onPointerDownCapture={trackTouchStart}
      onPointerMoveCapture={trackTouchMove}
      onPointerUpCapture={trackTouchEnd}
      onPointerCancelCapture={trackTouchEnd}
      onClickCapture={suppressGestureClick}
    >
      <div
        className="table-surface"
        ref={boardRef}
        aria-label="Playtest board. Drag cards with one finger; use two fingers to pan and zoom."
      >
        <div
          className="table-content"
          style={{ transform: `translate(${boardView.x}px, ${boardView.y}px) scale(${boardView.scale})` }}
        >
        {characters.map((character) => (
          <div
            key={character.id}
            className={`character-token${dragging === character.id ? " is-dragging" : ""}`}
            style={{ left: `${character.x}%`, top: `${character.y}%` }}
            onPointerDown={(event) => startDrag(event, character.id, "character")}
            onPointerMove={(event) => moveItem(event, character.id, "character")}
            onPointerUp={stopDrag}
            onPointerCancel={() => {
              stopDrag();
              dragMovedRef.current = false;
            }}
            role="group"
            tabIndex={0}
            aria-label={`Character ${character.label}`}
          >
            <span className="character-label">{character.label}</span>
            <button
              className="character-remove"
              onClick={() => removeCharacter(character.id)}
              aria-label={`Remove character ${character.label}`}
              title="Remove character"
            >
              <X size={12} />
            </button>
          </div>
        ))}
        {tableCards.map((card) => (
          <article
            key={card.id}
            className={`play-card${dragging === card.id ? " is-dragging" : ""}`}
            style={{ left: `${card.x}%`, top: `${card.y}%` }}
            onPointerDown={(event) => startDrag(event, card.id, "card")}
            onPointerMove={(event) => moveItem(event, card.id, "card")}
            onPointerUp={stopDrag}
            onPointerCancel={() => {
              stopDrag();
              dragMovedRef.current = false;
            }}
            onClick={(event) => tapCard(event, card.id)}
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                flipCard(card.id);
              }
            }}
            role="group"
            tabIndex={0}
            aria-label={card.flipped ? "Face-down card" : card.name}
          >
            <div className={`card-face${card.flipped ? " card-back" : ""}`}>
              {card.flipped ? (
                <div className="card-back-pattern" aria-hidden="true">
                  <span className="back-frame">
                    <span className="back-emblem"><Layers2 size={26} strokeWidth={1.2} /></span>
                  </span>
                </div>
              ) : (
                <div className="card-front-content">
                  <div className="card-topline">
                    <span className="card-type">STORY CARD</span>
                    <span className="card-index">✳</span>
                  </div>
                  <div className="card-ornament"><span /><span /><span /></div>
                  <div
                    className="card-copy"
                    onPointerDown={startCardTextScroll}
                    onPointerMove={moveCardTextScroll}
                    onPointerUp={stopCardTextScroll}
                    onPointerCancel={stopCardTextScroll}
                  >
                    <h2>{card.name}</h2>
                    <p>{formatCardFront(card.front)}</p>
                  </div>
                  <div className="card-bottomline">DECK &amp; LORE</div>
                </div>
              )}
              <div className="card-actions">
                <button
                  className="card-action"
                  onClick={() => flipCard(card.id)}
                  aria-label={card.flipped ? "Flip card face up" : "Flip card face down"}
                  title={card.flipped ? "Flip face up" : "Flip face down"}
                >
                  <FlipHorizontal2 size={14} />
                </button>
                <button
                  className="card-action remove-action"
                  onClick={() => removeCard(card.id)}
                  aria-label="Remove card from board"
                  title="Remove from board"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          </article>
        ))}
        </div>
      </div>

      {tableCards.length === 0 && characters.length === 0 && (
        <div className="empty-board" aria-hidden="true">
          <span className="empty-ring empty-ring-one" />
          <span className="empty-ring empty-ring-two" />
          <span className="empty-spark">✳</span>
        </div>
      )}

      <header className="board-topbar">
        <Link className="brand" href="/" aria-label="Deck and Lore">
          <span className="brand-mark"><Layers2 size={18} strokeWidth={2} /></span>
          <span className="brand-name">deck<span>&amp;</span>lore</span>
          <span className="brand-tag">PLAYTEST</span>
        </Link>
        <div className="board-status">
          <span className="save-status"><span className="status-dot" />{loaded ? "SAVED LOCALLY" : "RESTORING TABLE"}</span>
          <span className="status-divider" />
          <span className="card-total">{tableCards.length} CARDS · {characters.length} CHARACTERS</span>
        </div>
      </header>

      <section className="tool-dock" aria-label="Deck controls">
        <div className="dock-deck-select">
          <span className="dock-label">CURRENT DECK</span>
          <select aria-label="Select deck" value={activeDeck.id} onChange={changeDeck}>
            {decks.map((deck) => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
          </select>
        </div>
        <span className="dock-divider" />
        <div className="dock-count" aria-live="polite">
          <span className="count-number">{drawPile.length}</span>
          <span className="count-caption">LEFT</span>
        </div>
        <button
          className="tool-button shuffle-tool"
          onClick={shuffleDeck}
          disabled={drawPile.length < 2}
          title="Shuffle remaining cards"
          aria-label="Shuffle remaining cards"
        >
          <Shuffle size={17} />
        </button>
        <button className="tool-button draw-tool" onClick={drawCard} disabled={drawPile.length === 0}>
          <ArrowUpFromLine size={17} />
          <span>{drawPile.length ? "Draw card" : "Deck empty"}</span>
        </button>
        <button className="tool-button character-tool" onClick={addCharacter}>
          <UserRoundPlus size={16} />
          <span>Add character</span>
        </button>
        <button
          className="tool-button reset-tool"
          onClick={resetTable}
          title="Reset table and shuffle every deck"
          aria-label="Reset table and shuffle every deck"
        >
          <RotateCcw size={16} />
          <span>Reset</span>
        </button>
      </section>

      <div className="board-hint">
        <MousePointer2 size={14} />
        <span>Drag to arrange <i>·</i> Tap to flip <i>·</i> Two fingers to pan and zoom</span>
      </div>

      {message && (
        <div className="toast" role="status">
          <Check size={14} />
          <span>{message}</span>
          <button onClick={() => setMessage("")} aria-label="Dismiss message"><X size={14} /></button>
        </div>
      )}
    </main>
  );
}
