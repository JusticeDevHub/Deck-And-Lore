"use client";

import {
  ArrowUpFromLine,
  Check,
  ChevronDown,
  ChevronUp,
  FlipHorizontal2,
  Layers2,
  MousePointer2,
  RotateCcw,
  Shuffle,
  SlidersHorizontal,
  Trash2,
  Undo2,
  UserRoundPlus,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ChangeEvent, CSSProperties, MouseEvent, PointerEvent } from "react";
import type { CardDefinition, Deck, TableCard } from "@/lib/csv";
import { createId } from "@/lib/csv";
import type { Game } from "@/lib/games";
import type { BoardPoint } from "@/lib/board-layout";
import {
  DEFAULT_GRID_SIZE,
  DEFAULT_SNAP_TO_GRID,
  MAX_GRID_SIZE,
  MIN_GRID_SIZE,
  getCardSize,
  snapPointToGrid,
} from "@/lib/board-layout";
import { INITIAL_BOARD_VIEW, useBoardCamera } from "@/components/use-board-camera";
import { DiceRoller } from "@/components/dice-roller";
import { DrawSetControls } from "@/components/draw-set-controls";
import { DRAW_PRESETS, planTopOfDeckDraw } from "@/lib/draw-presets";
import type { DrawPlan } from "@/lib/draw-presets";
import { CardSearch } from "@/components/card-search";
import { BoardSettings } from "@/components/board-settings";
import { MobileToolsSheet } from "@/components/mobile-tools-sheet";

const STORAGE_KEY = "deck-and-lore-playtest-v3";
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

type PendingDrawItem = {
  deckId: string;
  card: CardDefinition;
};

type PendingDraw = {
  items: PendingDrawItem[];
  amount: number;
  perSet: number;
  positions: BoardPoint[] | null;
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
        (card.sourceDeckId === undefined || typeof card.sourceDeckId === "string") &&
        (card.sourceCardId === undefined || typeof card.sourceCardId === "string") &&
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
    /\s+(?=(?:Stage 1 Character|Setting|Present|Call|Situation|On success|Reward on success|On failure|Requires|Echo|Transformation|Use for|Desire|Call script|Fulfillment|Virtue|Corruption|Redemption|Double-down|Resolve|Abilities|Weapons):|(?:Subtract|Add)\s+\d)/g,
    "\n\n",
  );
}

function cardParagraphs(front: string): string[] {
  return formatCardFront(front)
    .split(/\n\s*\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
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

function restoreCardSource(card: TableCard, decks: Deck[]): TableCard {
  const savedDeck = decks.find((deck) => deck.id === card.sourceDeckId);
  if (savedDeck && card.sourceCardId && savedDeck.cards.some((definition) => definition.id === card.sourceCardId)) {
    return card;
  }

  const matches = decks.flatMap((deck) =>
    deck.cards
      .filter((definition) =>
        definition.name === card.name &&
        definition.front === card.front &&
        definition.typeLabel === card.typeLabel &&
        definition.symbol === card.symbol &&
        definition.brandLabel === card.brandLabel &&
        definition.accent === card.accent
      )
      .map((definition) => ({ sourceDeckId: deck.id, sourceCardId: definition.id })),
  );
  const match = matches.length === 1 ? matches[0] : undefined;
  return {
    ...card,
    sourceDeckId: match?.sourceDeckId,
    sourceCardId: match?.sourceCardId,
  };
}

function refreshIncidentCardText(card: TableCard, decks: Deck[]): TableCard {
  if (card.sourceDeckId !== "03-major-incident") return card;
  const deck = decks.find((item) => item.id === "03-major-incident");
  if (!deck) return card;
  const definition =
    deck.cards.find((item) => item.id === card.sourceCardId) ??
    deck.cards.find((item) => item.symbol === card.symbol);
  if (!definition) return card;
  return {
    ...card,
    name: definition.name,
    front: definition.front,
    typeLabel: definition.typeLabel,
    symbol: definition.symbol,
    brandLabel: definition.brandLabel,
    accent: definition.accent,
    sourceCardId: definition.id,
  };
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

function gameStorageKey(gameId: string): string {
  return gameId === "deck-and-lore" ? STORAGE_KEY : `${STORAGE_KEY}-${gameId}`;
}

const MOBILE_LAYOUT_QUERY = "(max-width: 800px), (max-height: 540px) and (pointer: coarse)";

function subscribeMobileLayout(onChange: () => void): () => void {
  const query = window.matchMedia(MOBILE_LAYOUT_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useIsMobileLayout(): boolean {
  return useSyncExternalStore(
    subscribeMobileLayout,
    () => window.matchMedia(MOBILE_LAYOUT_QUERY).matches,
    () => false,
  );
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
  const [snapToGrid, setSnapToGrid] = useState(DEFAULT_SNAP_TO_GRID);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const [pendingDraw, setPendingDraw] = useState<PendingDraw | null>(null);
  const [pendingCharacter, setPendingCharacter] = useState<{ label: string; position: BoardPoint | null } | null>(null);
  const [dockMinimized, setDockMinimized] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(false);
  const isMobileLayout = useIsMobileLayout();
  const [browserZoom, setBrowserZoom] = useState({ scale: 1, centerX: 0, centerY: 0 });
  const placingCards = pendingDraw !== null;
  const placingCharacter = pendingCharacter !== null;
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
    startPan,
    movePan,
    endPan,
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
  const hasDrawSets = decks.length >= 2;

  useEffect(() => {
    try {
      setDockMinimized(localStorage.getItem(`${gameStorageKey(game.id)}-dock-minimized`) === "1");
    } catch {
      setDockMinimized(false);
    }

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
        setTableCards(parsed.tableCards.map(restorePosition).map((card) => restoreCardSource(card, decks)).map((card) => refreshIncidentCardText(card, decks)));
        setCharacters(parsed.characters.map(restorePosition));
        setGridSize(parsed.gridSize ?? DEFAULT_GRID_SIZE);
        setShowGrid(parsed.showGrid ?? true);
        setSnapToGrid(parsed.snapToGrid ?? DEFAULT_SNAP_TO_GRID);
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

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;

    function updateBrowserZoom() {
      setBrowserZoom({
        scale: viewport!.scale,
        centerX: viewport!.offsetLeft + viewport!.width / 2,
        centerY: viewport!.offsetTop + viewport!.height / 2,
      });
    }

    updateBrowserZoom();
    viewport.addEventListener("resize", updateBrowserZoom);
    viewport.addEventListener("scroll", updateBrowserZoom);
    return () => {
      viewport.removeEventListener("resize", updateBrowserZoom);
      viewport.removeEventListener("scroll", updateBrowserZoom);
    };
  }, []);

  const closeMobileTools = useCallback(() => setMobileToolsOpen(false), []);

  useEffect(() => {
    if (!isMobileLayout || placingCards || placingCharacter) setMobileToolsOpen(false);
  }, [isMobileLayout, placingCards, placingCharacter]);

  useEffect(() => {
    if (!placingCards && !placingCharacter) return;

    function cancelOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const wasCharacter = placingCharacter;
      setPendingDraw(null);
      setPendingCharacter(null);
      setMessage(wasCharacter ? "Character placement cancelled." : "Placement cancelled. The cards remain in their decks.");
    }

    document.addEventListener("keydown", cancelOnEscape);
    return () => document.removeEventListener("keydown", cancelOnEscape);
  }, [placingCards, placingCharacter]);

  function alignPosition(position: BoardPoint): BoardPoint {
    return snapToGrid ? snapPointToGrid(position, gridSize) : position;
  }

  function applyPlan(plan: DrawPlan, amount: number, perSet: number) {
    setPendingDraw({
      items: plan.items,
      amount,
      perSet: plan.perSet ?? perSet,
      positions: null,
    });
    setMessage(plan.message);
  }

  function startPresetDraw(presetId: string, amount: number) {
    if (pendingDraw || pendingCharacter) return;
    const preset = DRAW_PRESETS.find((item) => item.id === presetId);
    if (!preset) return;
    const plan = preset.plan({ decks, drawPiles, tableCards }, amount);
    if (!plan) {
      setMessage(preset.unavailableDescription);
      return;
    }
    const presetPerSet = plan.perSet ?? plan.items.length;
    applyPlan(plan, plan.items.length / presetPerSet, presetPerSet);
  }

  function startTopOfDeckDraw(deckIds: string[], amount: number) {
    if (pendingDraw || pendingCharacter) return;
    const plan = planTopOfDeckDraw({ decks, drawPiles, tableCards }, deckIds, amount);
    if (!plan) {
      setMessage("Not enough cards remaining in one or more decks. Return cards to their decks or reset the table.");
      return;
    }
    applyPlan(plan, amount, deckIds.length);
  }

  function drawCard() {
    if (!activeDeck || drawPile.length === 0) return;
    startTopOfDeckDraw([activeDeck.id], 1);
  }

  function updateDockMinimized(minimized: boolean) {
    setDockMinimized(minimized);
    try {
      localStorage.setItem(`${gameStorageKey(game.id)}-dock-minimized`, minimized ? "1" : "0");
    } catch {
      // Keeping the control usable matters more than persisting its layout preference.
    }
  }

  function findCard(deckId: string, cardId: string) {
    if (pendingDraw || pendingCharacter) return;
    const deck = decks.find((item) => item.id === deckId);
    const definition = deck?.cards.find((card) => card.id === cardId);
    if (!deck || !definition || !(drawPiles[deckId] ?? []).includes(cardId)) {
      setMessage("That card is no longer available in its deck.");
      return;
    }

    setPendingDraw({
      items: [{ deckId, card: definition }],
      amount: 1,
      perSet: 1,
      positions: null,
    });
    setMessage(`Move over the grid and click to place ${definition.name} face down. Esc or right-click to cancel.`);
  }

  function getDrawPositions(draw: PendingDraw, clientX: number, clientY: number): BoardPoint[] | null {
    const point = screenToBoard(clientX, clientY);
    if (!point) return null;

    const mobile = window.matchMedia("(max-width: 800px)").matches;
    const cardSize = getCardSize(window.innerWidth);
    const gap = mobile ? 10 : 16;
    const viewportWidth = boardRef.current?.clientWidth ?? window.innerWidth;
    const visibleWidth = viewportWidth / boardViewRef.current.scale;
    const availableColumns = Math.max(1, Math.floor((visibleWidth + gap) / (cardSize.width + gap)));
    const columns = Math.min(draw.perSet, availableColumns);
    const rowsPerSet = Math.ceil(draw.perSet / columns);
    const rows = draw.amount * rowsPerSet;
    const groupWidth = columns * cardSize.width + (columns - 1) * gap;
    const groupHeight = rows * cardSize.height + (rows - 1) * gap + (draw.amount - 1) * gap;
    const origin = alignPosition({ x: point.x - groupWidth / 2, y: point.y - groupHeight / 2 });

    return draw.items.map((_, index) => {
      const setIndex = Math.floor(index / draw.perSet);
      const cardIndex = index % draw.perSet;
      return {
        x: origin.x + (cardIndex % columns) * (cardSize.width + gap),
        y: origin.y + (setIndex * rowsPerSet + Math.floor(cardIndex / columns)) * (cardSize.height + gap) + setIndex * gap,
      };
    });
  }

  function movePendingDraw(event: PointerEvent<HTMLDivElement>) {
    if (!pendingDraw) return;
    const positions = getDrawPositions(pendingDraw, event.clientX, event.clientY);
    setPendingDraw((current) => current ? { ...current, positions } : current);
  }

  function hidePendingDraw() {
    setPendingDraw((current) => current ? { ...current, positions: null } : current);
  }

  function placePendingDraw(event: MouseEvent<HTMLDivElement>) {
    if (!pendingDraw || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    const positions = getDrawPositions(pendingDraw, event.clientX, event.clientY);
    if (!positions) return;

    const drawnCards = pendingDraw.items.map((item, index) => ({
      ...item.card,
      id: createId(),
      sourceDeckId: item.deckId,
      sourceCardId: item.card.id,
      x: positions[index].x,
      y: positions[index].y,
      flipped: true,
    }));
    setTableCards((current) => [...current, ...drawnCards]);
    setDrawPiles((current) => {
      const next = { ...current };
      for (const item of pendingDraw.items) {
        next[item.deckId] = (next[item.deckId] ?? []).filter((cardId) => cardId !== item.card.id);
      }
      return next;
    });
    setPendingDraw(null);
    setMessage(`${drawnCards.length} ${drawnCards.length === 1 ? "card" : "cards"} placed face down on the board.`);
  }

  function cancelPlacementMenu(event: MouseEvent<HTMLElement>) {
    if (!pendingDraw && !pendingCharacter) return;
    event.preventDefault();
    const wasCharacter = pendingCharacter !== null;
    setPendingDraw(null);
    setPendingCharacter(null);
    setMessage(wasCharacter ? "Character placement cancelled." : "Placement cancelled. The cards remain in their decks.");
  }

  function shuffleDeck() {
    if (!activeDeck || pendingDraw || pendingCharacter) return;
    setDrawPiles((current) => ({ ...current, [activeDeck.id]: shuffle(drawPile) }));
    setMessage("The remaining deck has been shuffled.");
  }

  function flipCard(cardId: string) {
    setTableCards((current) =>
      current.map((card) => (card.id === cardId ? { ...card, flipped: !card.flipped } : card)),
    );
  }

  function returnCardToDeck(cardId: string) {
    const card = tableCards.find((item) => item.id === cardId);
    if (!card) return;
    const { sourceDeckId, sourceCardId } = card;
    const sourceDeck = decks.find((deck) => deck.id === sourceDeckId);
    if (!sourceDeckId || !sourceCardId || !sourceDeck) {
      setMessage("The original deck for this card could not be determined.");
      return;
    }

    setTableCards((current) => current.filter((item) => item.id !== cardId));
    setDrawPiles((current) => {
      const pile = current[sourceDeckId] ?? [];
      if (pile.includes(sourceCardId)) return current;
      return { ...current, [sourceDeckId]: [...pile, sourceCardId] };
    });
    setMessage(`${card.name} returned to the bottom of ${sourceDeck.name}.`);
  }

  function removeCard(cardId: string) {
    setTableCards((current) => current.filter((card) => card.id !== cardId));
    setMessage("Card removed from the board.");
  }

  function characterTopLeftForScreenPoint(clientX: number, clientY: number): BoardPoint | null {
    const point = screenToBoard(clientX, clientY);
    if (!point) return null;
    const size = window.innerWidth <= 800 ? 52 : 58;
    const center = snapToGrid ? snapPointToGrid(point, gridSize) : point;
    return { x: center.x - size / 2, y: center.y - size / 2 };
  }

  function cancelCharacterPlacement() {
    setPendingCharacter(null);
    setMessage("Character placement cancelled.");
  }

  function movePendingCharacter(event: PointerEvent<HTMLElement>) {
    if (!pendingCharacter) return;
    const position = characterTopLeftForScreenPoint(event.clientX, event.clientY);
    if (position) setPendingCharacter((current) => (current ? { ...current, position } : current));
  }

  function placePendingCharacter(event: MouseEvent<HTMLElement>) {
    if (!pendingCharacter || event.button !== 0) return;
    const position = characterTopLeftForScreenPoint(event.clientX, event.clientY);
    if (!position) return;
    event.preventDefault();
    event.stopPropagation();

    const { label } = pendingCharacter;
    setCharacters((current) => [
      ...current,
      {
        id: createId(),
        label,
        x: position.x,
        y: position.y,
      },
    ]);
    setPendingCharacter(null);
    setMessage(`Character ${label} placed on the board.`);
  }

  function addCharacter() {
    if (pendingCharacter) {
      cancelCharacterPlacement();
      return;
    }
    if (pendingDraw) return;
    const usedLabels = new Set(characters.map((character) => character.label));
    const availableLabels = [...CHARACTER_LABELS].filter((label) => !usedLabels.has(label));
    if (availableLabels.length === 0) {
      setMessage("All unique character labels are in use. Remove a character before adding another.");
      return;
    }

    const board = boardRef.current;
    const bounds = board?.getBoundingClientRect();
    const position = bounds
      ? characterTopLeftForScreenPoint(bounds.left + bounds.width / 2, bounds.top + bounds.height * 0.45)
      : null;
    const label = availableLabels[Math.floor(Math.random() * availableLabels.length)];
    setPendingCharacter({ label, position });
    setMessage("");
  }

  function removeCharacter(characterId: string) {
    setCharacters((current) => current.filter((character) => character.id !== characterId));
    setMessage("Character removed from the board.");
  }

  function resetTable(): boolean {
    if (!window.confirm("Reset the whole table? This clears all cards and characters and shuffles every deck.")) {
      return false;
    }
    setActiveDeckId(decks[0]?.id ?? "");
    setDrawPiles(shuffledDrawPiles(decks));
    setTableCards([]);
    setCharacters([]);
    setPendingDraw(null);
    setPendingCharacter(null);
    updateBoardView(INITIAL_BOARD_VIEW);
    setMessage("Table reset. Every deck has been shuffled.");
    return true;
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
    if (pendingDraw || pendingCharacter) return;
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
    const nextPosition = alignPosition(rawPosition);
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

  function selectDeckById(deckId: string) {
    setActiveDeckId(deckId);
    setMessage("");
  }

  function changeDeck(event: ChangeEvent<HTMLSelectElement>) {
    selectDeckById(event.target.value);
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
      onContextMenu={cancelPlacementMenu}
    >
      <div
        className={`table-surface${isPanning ? " is-panning" : ""}${placingCards || placingCharacter ? " is-placing" : ""}${showGrid ? "" : " grid-hidden"}`}
        style={{
          "--grid-cell-size": `${gridSize * boardView.scale}px`,
          "--grid-offset-x": `${boardView.x}px`,
          "--grid-offset-y": `${boardView.y}px`,
        } as CSSProperties}
        ref={boardRef}
        onPointerDown={(event) => {
          if (!placingCards) startPan(event);
        }}
        onPointerMove={(event) => {
          movePan(event);
          movePendingDraw(event);
          movePendingCharacter(event);
        }}
        onPointerUp={endPan}
        onPointerCancel={endPan}
        onPointerLeave={hidePendingDraw}
        onClickCapture={(event) => {
          if (pendingCharacter) placePendingCharacter(event);
          else if (pendingDraw) placePendingDraw(event);
        }}
        aria-label="Playtest board. Drag empty space with mouse or one finger to pan; scroll or pinch with two fingers to zoom."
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
        {pendingCharacter?.position && (
          <div
            className="character-token character-placement-ghost"
            style={{ left: pendingCharacter.position.x, top: pendingCharacter.position.y }}
            aria-hidden="true"
          >
            <span className="character-label">{pendingCharacter.label}</span>
          </div>
        )}
        {pendingDraw?.positions?.map((position, index) => {
          const card = pendingDraw.items[index]?.card;
          if (!card) return null;
          return (
            <article
              key={`${card.id}-${index}`}
              className="play-card placement-ghost"
              style={{ left: position.x, top: position.y }}
              aria-hidden="true"
            >
              <div className="card-face card-back">
                <div className="card-back-pattern">
                  <span className="back-frame">
                    <span className="back-emblem"><Layers2 size={26} strokeWidth={1.2} /></span>
                  </span>
                </div>
              </div>
            </article>
          );
        })}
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
                    {card.brandLabel === "STORY SENTENCE" ? (
                      <>
                        <h2 className="sentence-fragment">
                          {formatCardFront(cardParagraphs(card.front)[0])}
                        </h2>
                        {cardParagraphs(card.front).slice(1).map((paragraph, index) => (
                          <p key={`${card.id}-p-${index}`}>{paragraph}</p>
                        ))}
                      </>
                    ) : (
                      <>
                        <h2>{card.name}</h2>
                        {cardParagraphs(card.front).map((paragraph, index) => (
                          <p key={`${card.id}-p-${index}`}>{paragraph}</p>
                        ))}
                      </>
                    )}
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
                {!card.flipped && (
                  <button
                    className="card-action"
                    onClick={() => returnCardToDeck(card.id)}
                    disabled={!card.sourceDeckId || !card.sourceCardId}
                    aria-label={`Return ${card.name} to deck`}
                    title={card.sourceDeckId && card.sourceCardId
                      ? "Return to the bottom of its deck"
                      : "Original deck could not be determined"}
                  >
                    <Undo2 size={14} />
                  </button>
                )}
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
                      suppressHydrationWarning               aria-label="Select game"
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

      {dockMinimized ? (
        <section className="tool-dock is-minimized mobile-chrome" aria-label="Deck controls">
          <button
            type="button"
            className="dock-expand-button"
            onClick={() => updateDockMinimized(false)}
            aria-expanded={false}
            aria-label={`Expand deck controls. Current deck: ${activeDeck?.name ?? "none"}. ${drawPile.length} cards left.`}
            title="Expand deck controls"
          >
            <ChevronUp size={18} />
            <span className="dock-expand-count" aria-hidden="true">{drawPile.length}</span>
          </button>
        </section>
      ) : isMobileLayout ? (
        <section className="mobile-tool-dock mobile-chrome" aria-label="Mobile deck controls">
          <button
            type="button"
            className="mobile-minimise-tab"
            onClick={() => updateDockMinimized(true)}
            aria-label="Minimise bottom controls"
            title="Minimise bottom controls"
          >
            <ChevronDown size={15} />
          </button>
          <div className="mobile-deck-control">
            <span className="mobile-deck-caption" aria-live="polite">{drawPile.length} cards left</span>
            <div className="mobile-deck-select-wrap">
              <select suppressHydrationWarning aria-label="Select deck" value={activeDeck.id} onChange={changeDeck} disabled={placingCards || placingCharacter}>
                {hasDeckGroups
                  ? deckGroups.map((group) => (
                    <optgroup key={group.name} label={group.name}>
                      {group.decks.map((deck) => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
                    </optgroup>
                  ))
                  : decks.map((deck) => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </div>
          </div>
          <button
            type="button"
            className="mobile-draw-button"
            onClick={drawCard}
            disabled={drawPile.length === 0 || placingCards || placingCharacter}
          >
            <ArrowUpFromLine size={18} />
            <span>{placingCards ? "Place on grid" : drawPile.length ? "Draw card" : "Deck empty"}</span>
          </button>
          <button
            type="button"
            className="mobile-tools-button"
            onClick={() => setMobileToolsOpen((current) => !current)}
            aria-expanded={mobileToolsOpen}
            aria-controls="mobile-tools-sheet"
            aria-label="Tools"
          >
            <SlidersHorizontal size={18} />
            <span>Tools</span>
          </button>
        </section>
      ) : (
        <section className={`tool-dock${hasDrawSets ? " has-draw-sets" : ""}`} aria-label="Deck controls">
          <div className="dock-deck-select">
            <span className="dock-label">CURRENT DECK</span>
            <select suppressHydrationWarning aria-label="Select deck" value={activeDeck.id} onChange={changeDeck} disabled={placingCards || placingCharacter}>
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
            disabled={drawPile.length < 2 || placingCards || placingCharacter}
            title="Shuffle remaining cards"
            aria-label="Shuffle remaining cards"
          >
            <Shuffle size={17} />
          </button>
          <CardSearch decks={decks} drawPiles={drawPiles} onSelect={findCard} disabled={placingCards || placingCharacter} />
          <button className="tool-button draw-tool" onClick={drawCard} disabled={drawPile.length === 0 || placingCards || placingCharacter}>
            <ArrowUpFromLine size={17} />
            <span>{placingCards ? "Place on grid" : drawPile.length ? "Draw card" : "Deck empty"}</span>
          </button>
          <button
            className={`tool-button character-tool${placingCharacter ? " is-active" : ""}`}
            onClick={addCharacter}
            disabled={placingCards}
            aria-pressed={placingCharacter}
            title={placingCharacter ? "Cancel character placement" : "Add character to the board"}
          >
            {placingCharacter ? <X size={16} /> : <UserRoundPlus size={16} />}
            <span>{placingCharacter ? "Cancel spawn" : "Add character"}</span>
          </button>
          {hasDrawSets && (
            <DrawSetControls
              decks={decks}
              drawPiles={drawPiles}
              tableCards={tableCards}
              onSelectPreset={startPresetDraw}
              onDrawCustomSet={startTopOfDeckDraw}
              disabled={placingCards || placingCharacter}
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
          <button
            type="button"
            className="dock-minimize-button"
            onClick={() => updateDockMinimized(true)}
            aria-expanded={true}
            aria-label="Minimise bottom controls"
            title="Minimise bottom controls"
          >
            <ChevronDown size={13} />
            <span>Minimise</span>
          </button>
        </section>
      )}

      <div className="board-hint">
        <MousePointer2 size={14} />
        <span>
          {placingCards
            ? <>Move to position <i>·</i> Click to place <i>·</i> Esc or right-click to cancel</>
            : placingCharacter
              ? <>Click board to place <i>·</i> Drag empty space to pan <i>·</i> Esc or right-click to cancel</>
              : <>Drag map to pan <i>·</i> Scroll to zoom <i>·</i> Drag cards to arrange <i>·</i> Tap to flip</>}
        </span>
      </div>

      {pendingCharacter && (
        <div className="placement-banner" role="region" aria-label="Character placement">
          <div className="placement-banner-copy">
            <strong>Placing Character {pendingCharacter.label}</strong>
            <span>Tap or click board to place <i>·</i> Drag to pan</span>
          </div>
          <button
            type="button"
            className="placement-cancel-button"
            onClick={cancelCharacterPlacement}
            aria-label="Cancel character placement"
          >
            Cancel
          </button>
        </div>
      )}

      {browserZoom.scale > 1.02 && (
        <button
          type="button"
          className="browser-zoom-reset"
          style={{ left: browserZoom.centerX, top: browserZoom.centerY }}
          onClick={() => window.location.reload()}
          title="Reload from the saved table to reset browser page zoom"
        >
          Reset page zoom ({browserZoom.scale.toFixed(1)}×)
        </button>
      )}

      {mobileToolsOpen && isMobileLayout && !placingCards && !placingCharacter && (
        <MobileToolsSheet
          decks={decks}
          deckGroups={deckGroups}
          hasDeckGroups={hasDeckGroups}
          activeDeckId={activeDeck.id}
          drawPileLength={drawPile.length}
          onSelectDeck={selectDeckById}
          onShuffle={shuffleDeck}
          shuffleDisabled={drawPile.length < 2 || placingCards || placingCharacter}
          onDrawCard={drawCard}
          drawCardDisabled={drawPile.length === 0 || placingCards || placingCharacter}
          drawCardLabel={placingCards ? "Place on grid" : drawPile.length ? `Draw from ${activeDeck.name}` : "Deck empty"}
          onFindCard={findCard}
          drawPiles={drawPiles}
          tableCards={tableCards}
          hasDrawSets={hasDrawSets}
          onSelectPreset={startPresetDraw}
          onDrawCustomSet={startTopOfDeckDraw}
          onAddCharacter={addCharacter}
          placingDisabled={placingCards || placingCharacter}
          gridSize={gridSize}
          showGrid={showGrid}
          snapToGrid={snapToGrid}
          onGridSizeChange={setGridSize}
          onShowGridChange={setShowGrid}
          onSnapToGridChange={setSnapToGrid}
          onReset={resetTable}
          onMinimise={() => {
            setMobileToolsOpen(false);
            updateDockMinimized(true);
          }}
          onClose={closeMobileTools}
        />
      )}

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
