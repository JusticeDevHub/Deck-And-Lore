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
import type { ChangeEvent, CSSProperties, MouseEvent, PointerEvent } from "react";
import type { CardDefinition, Deck, TableCard } from "@/lib/csv";
import { createId } from "@/lib/csv";
import type { Game } from "@/lib/games";
import type { BoardPoint, BoardView } from "@/components/use-board-camera";
import { INITIAL_BOARD_VIEW, useBoardCamera } from "@/components/use-board-camera";
import { DiceRoller } from "@/components/dice-roller";
import { StoryOracleControls } from "@/components/story-oracle";
import { BoardSettings } from "@/components/board-settings";

const STORAGE_KEY = "deck-and-lore-playtest-v3";
const DEFAULT_GRID_SIZE = 30;
const MIN_GRID_SIZE = 20;
const MAX_GRID_SIZE = 200;

const CHARACTER_LABELS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

type CharacterToken = {
  id: string;
  label: string;
  x: number;
  y: number;
};

type SavedGame = {
  coordinateSpace?: "world-pixels";
  activeDeckId: string;
  drawPiles: Record<string, string[]>;
  tableCards: TableCard[];
  characters: CharacterToken[];
  gridSize?: number;
  showGrid?: boolean;
  snapToGrid?: boolean;
};

type DragState = {
  itemId: string;
  itemType: "card" | "character";
  offsetX: number;
  offsetY: number;
  startX: number;
  startY: number;
};

type CardTextScroll = {
  pointerId: number;
  lastY: number;
  element: HTMLDivElement;
};

function isSavedGame(value: unknown): value is SavedGame {
  if (!value || typeof value !== "object") return false;
  const game = value as Partial<SavedGame>;
  return (
    (game.coordinateSpace === undefined || game.coordinateSpace === "world-pixels") &&
    (game.gridSize === undefined || (
      typeof game.gridSize === "number" &&
      Number.isFinite(game.gridSize) &&
      game.gridSize >= MIN_GRID_SIZE &&
      game.gridSize <= MAX_GRID_SIZE
    )) &&
    (game.showGrid === undefined || typeof game.showGrid === "boolean") &&
    (game.snapToGrid === undefined || typeof game.snapToGrid === "boolean") &&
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
    /\s+(?=(?:Stage 1 Character|Setting|Present|Call|Situation|On success|Reward on success|On failure|Requires|Echo|Transformation):)/g,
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

function groupDecks(decks: Deck[]): { name: string; decks: Deck[] }[] {
  return decks.reduce<{ name: string; decks: Deck[] }[]>((groups, deck) => {
    const name = deck.group ?? "";
    const group = groups.find((item) => item.name === name);
    if (group) group.decks.push(deck);
    else groups.push({ name, decks: [deck] });
    return groups;
  }, []);
}

function randomVisiblePosition(
  width: number,
  height: number,
  itemWidth: number,
  itemHeight: number,
  view: BoardView,
): BoardPoint {
  const visibleLeft = -view.x / view.scale;
  const visibleTop = -view.y / view.scale;
  const availableWidth = Math.max(0, width / view.scale - itemWidth);
  const availableHeight = Math.max(0, height / view.scale - itemHeight);
  return {
    x: visibleLeft + Math.random() * availableWidth,
    y: visibleTop + Math.random() * availableHeight,
  };
}

function gameStorageKey(gameId: string): string {
  return gameId === "deck-and-lore" ? STORAGE_KEY : `${STORAGE_KEY}-${gameId}`;
}

export function PlaytestTable({ games }: { games: Game[] }) {
  const [activeGameId, setActiveGameId] = useState(games[0]?.id ?? "");
  const activeGame = games.find((game) => game.id === activeGameId) ?? games[0];

  if (!activeGame) return null;
  return <GameTable key={activeGame.id} game={activeGame} games={games} onGameChange={setActiveGameId} />;
}

function GameTable({
  game,
  games,
  onGameChange,
}: {
  game: Game;
  games: Game[];
  onGameChange: (gameId: string) => void;
}) {
  const decks = game.decks;
  const deckGroups = groupDecks(decks);
  const hasDeckGroups = deckGroups.some((group) => group.name);
  const [activeDeckId, setActiveDeckId] = useState(decks[0]?.id ?? "");
  const [drawPiles, setDrawPiles] = useState(() => shuffledDrawPiles(decks));
  const [tableCards, setTableCards] = useState<TableCard[]>([]);
  const [characters, setCharacters] = useState<CharacterToken[]>([]);
  const [gridSize, setGridSize] = useState(DEFAULT_GRID_SIZE);
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const dragMovedRef = useRef(false);
  const cardTextScrollRef = useRef<CardTextScroll | null>(null);
  const {
    boardRef,
    boardView,
    boardViewRef,
    isPanning,
    updateBoardView,
    screenToBoard,
    startMousePan,
    moveMousePan,
    endMousePan,
    trackTouchStart,
    trackTouchMove,
    trackTouchEnd,
    suppressGestureClick,
    hasMultipleTouches,
  } = useBoardCamera(() => {
    cardTextScrollRef.current = null;
    dragRef.current = null;
    setDragging(null);
    dragMovedRef.current = true;
  }, () => {
    dragMovedRef.current = false;
  });

  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0];
  const drawPile = activeDeck ? drawPiles[activeDeck.id] ?? [] : [];
  const hasStoryOracle = ["18-oracle-event", "19-oracle-focus", "20-oracle-twist"].every((deckId) =>
    decks.some((deck) => deck.id === deckId),
  );
  const canDrawSituation = Boolean(drawPiles["18-oracle-event"]?.length && drawPiles["19-oracle-focus"]?.length);
  const canDrawEncounter = Boolean(canDrawSituation && drawPiles["20-oracle-twist"]?.length);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(gameStorageKey(game.id));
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

        const width = boardRef.current?.clientWidth || window.innerWidth;
        const height = boardRef.current?.clientHeight || window.innerHeight;
        const restorePosition = <T extends BoardPoint,>(item: T): T => parsed.coordinateSpace === "world-pixels"
          ? item
          : { ...item, x: (item.x / 100) * width, y: (item.y / 100) * height };

        setActiveDeckId(decks.some((deck) => deck.id === parsed.activeDeckId) ? parsed.activeDeckId : decks[0].id);
        setDrawPiles(pileState);
        setTableCards(parsed.tableCards.map(restorePosition));
        setCharacters(parsed.characters.map(restorePosition));
        setGridSize(parsed.gridSize ?? DEFAULT_GRID_SIZE);
        setShowGrid(parsed.showGrid ?? true);
        setSnapToGrid(parsed.snapToGrid ?? false);
      } else {
        setDrawPiles(shuffledDrawPiles(decks));
      }
    } catch (reason) {
      setDrawPiles(shuffledDrawPiles(decks));
      setMessage(reason instanceof Error ? reason.message : "Could not restore the saved table.");
    } finally {
      setLoaded(true);
    }
  }, [decks, boardRef, game.id]);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        gameStorageKey(game.id),
        JSON.stringify({
          coordinateSpace: "world-pixels",
          activeDeckId,
          drawPiles,
          tableCards,
          characters,
          gridSize,
          showGrid,
          snapToGrid,
        } satisfies SavedGame),
      );
    } catch (reason) {
      setMessage(reason instanceof Error ? `Could not save the table: ${reason.message}` : "Could not save the table.");
    }
  }, [loaded, activeDeckId, drawPiles, tableCards, characters, gridSize, showGrid, snapToGrid, game.id]);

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
        x: position.x,
        y: position.y,
        flipped: false,
      },
    ]);
    setDrawPiles((current) => ({ ...current, [activeDeck.id]: drawPile.slice(1) }));
    setMessage(`${definition.name} drawn onto the board.`);
  }

  function drawOracle(includeTwist: boolean) {
    const deckIds = includeTwist
      ? ["18-oracle-event", "19-oracle-focus", "20-oracle-twist"]
      : ["18-oracle-event", "19-oracle-focus"];
    const oracleDecks = deckIds.map((deckId) => decks.find((deck) => deck.id === deckId));
    if (oracleDecks.some((deck) => !deck)) {
      setMessage("The Story Oracle requires Event, Focus, and Twist decks.");
      return;
    }

    const nextDrawPiles = { ...drawPiles };
    const definitions: CardDefinition[] = [];
    for (const deck of oracleDecks as Deck[]) {
      const pile = nextDrawPiles[deck.id] ?? [];
      const definition = deck.cards.find((card) => card.id === pile[0]);
      if (!definition) {
        setMessage("Reset the table to refill an empty oracle deck.");
        return;
      }
      definitions.push(definition);
      nextDrawPiles[deck.id] = pile.slice(1);
    }

    const mobile = window.matchMedia("(max-width: 800px)").matches;
    const cardWidth = mobile
      ? Math.min(140, Math.max(92, window.innerWidth * 0.28))
      : Math.min(168, Math.max(104, window.innerWidth * 0.12));
    const gap = mobile ? 10 : 16;
    const groupWidth = definitions.length * cardWidth + (definitions.length - 1) * gap;
    const board = boardRef.current;
    const position = board
      ? randomVisiblePosition(
          board.clientWidth,
          board.clientHeight,
          groupWidth,
          cardWidth / 0.69,
          boardViewRef.current,
        )
      : { x: 0, y: 0 };
    const drawnCards = definitions.map((definition, index) => ({
      ...definition,
      id: createId(),
      x: position.x + index * (cardWidth + gap),
      y: position.y,
      flipped: false,
    }));

    setTableCards((current) => [...current, ...drawnCards]);
    setDrawPiles(nextDrawPiles);
    setMessage(`${definitions.map((definition) => definition.name).join(" + ")} drawn.`);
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
        x: position.x,
        y: position.y,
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

  function startCardTextScroll(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch" || hasMultipleTouches()) return;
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
    if (event.pointerType === "touch" && hasMultipleTouches()) return;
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
    if (!drag || drag.itemId !== itemId || drag.itemType !== itemType) return;
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 4) {
      dragMovedRef.current = true;
    }
    if (!dragMovedRef.current) return;

    const point = screenToBoard(event.clientX, event.clientY);
    if (!point) return;
    const rawPosition = { x: point.x - drag.offsetX, y: point.y - drag.offsetY };
    const nextPosition = showGrid && snapToGrid
      ? {
          x: Math.round(rawPosition.x / gridSize) * gridSize,
          y: Math.round(rawPosition.y / gridSize) * gridSize,
        }
      : rawPosition;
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
    if ((event.target as HTMLElement).closest("button, .card-copy")) return;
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
        className={`table-surface${isPanning ? " is-panning" : ""}${showGrid ? "" : " grid-hidden"}`}
        style={{
          "--grid-cell-size": `${gridSize * boardView.scale}px`,
          "--grid-offset-x": `${boardView.x}px`,
          "--grid-offset-y": `${boardView.y}px`,
        } as CSSProperties}
        ref={boardRef}
        onPointerDown={startMousePan}
        onPointerMove={moveMousePan}
        onPointerUp={endMousePan}
        onPointerCancel={endMousePan}
        aria-label="Playtest board. Drag empty space or use two fingers to pan; scroll or pinch to zoom."
      >
        <div
          className="table-content"
          style={{ transform: `translate(${boardView.x}px, ${boardView.y}px) scale(${boardView.scale})` }}
        >
        {characters.map((character) => (
          <div
            key={character.id}
            className={`character-token${dragging === character.id ? " is-dragging" : ""}`}
            style={{ left: character.x, top: character.y }}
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
            className={`play-card${dragging === card.id ? " is-dragging" : ""}${card.accent === "red" ? " red-card" : ""}${card.brandLabel === "STORY ORACLE" ? " oracle-card" : ""}`}
            style={{ left: card.x, top: card.y }}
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
                    <span className="card-type">{card.typeLabel ?? "STORY CARD"}</span>
                    <span className="card-index">{card.symbol ?? "✳"}</span>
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
                  <div className="card-bottomline">{card.brandLabel ?? "DECK & LORE"}</div>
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
        <div className="board-navigation">
          <Link className="brand" href="/" aria-label="Deck and Lore">
            <span className="brand-mark"><Layers2 size={18} strokeWidth={2} /></span>
            <span className="brand-name">deck<span>&amp;</span>lore</span>
            <span className="brand-tag">PLAYTEST</span>
          </Link>
          <label className="game-picker">
            <span className="game-picker-label">GAME</span>
            <select
              aria-label="Select game"
              value={game.id}
              onChange={(event) => onGameChange(event.target.value)}
            >
              {games.map((option) => <option key={option.id} value={option.id}>{option.name}</option>)}
            </select>
          </label>
        </div>
        <div className="board-status">
          <span className="save-status"><span className="status-dot" />{loaded ? "SAVED LOCALLY" : "RESTORING TABLE"}</span>
          <span className="status-divider" />
          <span className="card-total">{tableCards.length} CARDS · {characters.length} CHARACTERS</span>
        </div>
      </header>

      <section className={`tool-dock${hasStoryOracle ? " has-story-oracle" : ""}`} aria-label="Deck controls">
        <div className="dock-deck-select">
          <span className="dock-label">CURRENT DECK</span>
          <select aria-label="Select deck" value={activeDeck.id} onChange={changeDeck}>
            {hasDeckGroups
              ? deckGroups.map((group) => (
                <optgroup key={group.name} label={group.name}>
                  {group.decks.map((deck) => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
                </optgroup>
              ))
              : decks.map((deck) => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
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
        {hasStoryOracle && (
          <StoryOracleControls
            canDrawSituation={canDrawSituation}
            canDrawEncounter={canDrawEncounter}
            onDraw={drawOracle}
          />
        )}
        <DiceRoller />
        <BoardSettings
          gridSize={gridSize}
          showGrid={showGrid}
          snapToGrid={snapToGrid}
          onGridSizeChange={setGridSize}
          onShowGridChange={setShowGrid}
          onSnapToGridChange={setSnapToGrid}
        />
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
        <span>Drag map to pan <i>·</i> Scroll to zoom <i>·</i> Drag cards to arrange <i>·</i> Tap to flip</span>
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
