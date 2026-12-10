"use client";

import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  FileUp,
  FlipHorizontal2,
  Layers2,
  LoaderCircle,
  MousePointer2,
  RotateCcw,
  Shuffle,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import {
  type Deck,
  type TableCard,
  cardsFromCsv,
  createId,
  toCsv,
} from "@/lib/csv";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, MouseEvent, PointerEvent } from "react";

const STORAGE_KEY = "deck-and-lore-playtest-v1";

const starterDeck: Deck = {
  id: "starter-story-deck",
  name: "Story prompts",
  cards: [
    { id: "starter-1", name: "A strange arrival", front: "Someone arrives after the doors have been locked.", back: "What did they bring that should not exist?" },
    { id: "starter-2", name: "A familiar place", front: "Return to a place that once felt safe.", back: "Something here remembers you differently." },
    { id: "starter-3", name: "An uneasy bargain", front: "A stranger offers exactly what you need.", back: "The price is something you have not lost yet." },
    { id: "starter-4", name: "The old road", front: "Take the path everyone else avoids.", back: "You find signs that someone is following your footsteps." },
    { id: "starter-5", name: "A hidden truth", front: "A small detail does not fit the story you were told.", back: "Who benefits if nobody asks about it?" },
    { id: "starter-6", name: "A moment of quiet", front: "The danger passes, for now.", back: "What do you notice when you finally stop moving?" },
    { id: "starter-7", name: "A difficult choice", front: "Two people need your help at the same time.", back: "What will the one you cannot help remember?" },
    { id: "starter-8", name: "The turning point", front: "You have reached the place where the story changes.", back: "What are you no longer willing to sacrifice?" },
  ],
};

type SavedGame = {
  decks: Deck[];
  activeDeckId: string;
  drawPiles: Record<string, string[]>;
  tableCards: TableCard[];
};

type DragState = {
  cardId: string;
  offsetX: number;
  offsetY: number;
  startX: number;
  startY: number;
};

function isSavedGame(value: unknown): value is SavedGame {
  if (!value || typeof value !== "object") return false;
  const game = value as Partial<SavedGame>;
  return (
    Array.isArray(game.decks) &&
    typeof game.activeDeckId === "string" &&
    Boolean(game.drawPiles) &&
    typeof game.drawPiles === "object" &&
    Array.isArray(game.tableCards)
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

function downloadCsv(deck: Deck) {
  const blob = new Blob([toCsv(deck.cards)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${deck.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "deck"}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function Home() {
  const [decks, setDecks] = useState<Deck[]>([starterDeck]);
  const [activeDeckId, setActiveDeckId] = useState(starterDeck.id);
  const [drawPiles, setDrawPiles] = useState<Record<string, string[]>>({
    [starterDeck.id]: starterDeck.cards.map((card) => card.id),
  });
  const [tableCards, setTableCards] = useState<TableCard[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const dragMovedRef = useRef(false);

  const activeDeck = decks.find((deck) => deck.id === activeDeckId) ?? decks[0];
  const drawPile = activeDeck ? drawPiles[activeDeck.id] ?? [] : [];

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (!isSavedGame(parsed) || parsed.decks.length === 0) {
          throw new Error("Saved playtest data has an unexpected format.");
        }
        setDecks(parsed.decks);
        setActiveDeckId(parsed.activeDeckId);
        setDrawPiles(parsed.drawPiles);
        setTableCards(parsed.tableCards);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not load saved playtest data.");
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ decks, activeDeckId, drawPiles, tableCards } satisfies SavedGame),
      );
    } catch (reason) {
      setError(reason instanceof Error ? `Could not save playtest: ${reason.message}` : "Could not save playtest.");
    }
  }, [loaded, decks, activeDeckId, drawPiles, tableCards]);

  function drawCard() {
    if (!activeDeck || drawPile.length === 0) return;
    const cardId = drawPile[0];
    const definition = activeDeck.cards.find((card) => card.id === cardId);
    if (!definition) {
      setError("A card in this deck could not be found. Try importing the deck again.");
      return;
    }

    const boardBounds = boardRef.current?.getBoundingClientRect();
    const cardWidth = window.matchMedia("(max-width: 680px)").matches
      ? Math.min(185, Math.max(140, window.innerWidth * 0.42))
      : Math.min(204, Math.max(148, window.innerWidth * 0.17));
    const maxX = boardBounds ? Math.max(0, boardBounds.width - cardWidth) : 0;
    const maxY = boardBounds ? Math.max(0, boardBounds.height - cardWidth / 0.69) : 0;

    setTableCards((current) => [
      ...current,
      {
        ...definition,
        id: createId(),
        x: boardBounds ? (Math.random() * maxX / boardBounds.width) * 100 : 0,
        y: boardBounds ? (Math.random() * maxY / boardBounds.height) * 100 : 0,
        flipped: false,
      },
    ]);
    setDrawPiles((current) => ({
      ...current,
      [activeDeck.id]: (current[activeDeck.id] ?? []).slice(1),
    }));
    setMessage(`${definition.name} drawn onto the field.`);
    setError("");
  }

  function shuffleDeck() {
    if (!activeDeck) return;
    setDrawPiles((current) => ({
      ...current,
      [activeDeck.id]: shuffle(current[activeDeck.id] ?? []),
    }));
    setMessage("The remaining deck has been shuffled.");
    setError("");
  }

  function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const cards = cardsFromCsv(String(reader.result ?? ""));
        const name = file.name.replace(/\.csv$/i, "").replace(/[-_]+/g, " ").trim() || "Imported deck";
        const deck: Deck = { id: createId(), name, cards };
        setDecks((current) => [...current, deck]);
        setActiveDeckId(deck.id);
        setDrawPiles((current) => ({ ...current, [deck.id]: cards.map((card) => card.id) }));
        setMessage(`${name} imported with ${cards.length} cards.`);
        setError("");
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : "Could not read this CSV file.");
      }
    };
    reader.onerror = () => setError("Could not read this CSV file.");
    reader.readAsText(file);
  }

  function flipCard(cardId: string) {
    setTableCards((current) =>
      current.map((card) => (card.id === cardId ? { ...card, flipped: !card.flipped } : card)),
    );
  }

  function removeCard(cardId: string) {
    setTableCards((current) => current.filter((card) => card.id !== cardId));
    setMessage("Card removed from the field.");
  }

  function startDrag(event: PointerEvent<HTMLElement>, cardId: string) {
    if ((event.target as HTMLElement).closest("button")) return;
    const cardBounds = event.currentTarget.getBoundingClientRect();
    dragRef.current = {
      cardId,
      offsetX: event.clientX - cardBounds.left,
      offsetY: event.clientY - cardBounds.top,
      startX: event.clientX,
      startY: event.clientY,
    };
    dragMovedRef.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(cardId);
  }

  function moveCard(event: PointerEvent<HTMLElement>, cardId: string) {
    const drag = dragRef.current;
    const board = boardRef.current;
    if (!drag || drag.cardId !== cardId || !board) return;
    if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 4) {
      dragMovedRef.current = true;
    }
    if (!dragMovedRef.current) return;
    const boardBounds = board.getBoundingClientRect();
    const cardBounds = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(boardBounds.width - cardBounds.width, event.clientX - boardBounds.left - drag.offsetX));
    const y = Math.max(0, Math.min(boardBounds.height - cardBounds.height, event.clientY - boardBounds.top - drag.offsetY));
    setTableCards((current) =>
      current.map((card) =>
        card.id === cardId
          ? { ...card, x: (x / boardBounds.width) * 100, y: (y / boardBounds.height) * 100 }
          : card,
      ),
    );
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
    const id = event.target.value;
    const deck = decks.find((item) => item.id === id);
    if (!deck) return;
    setActiveDeckId(id);
    setMessage(`Ready to draw from ${deck.name}.`);
    setError("");
  }

  if (!activeDeck) return null;

  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Deck and Lore home">
          <span className="brand-mark"><Layers2 size={19} strokeWidth={2.2} /></span>
          <span>deck<span className="brand-amp">&</span>lore</span>
          <span className="brand-tag">PLAYTEST TABLE</span>
        </Link>
        <div className="topbar-status">
          <span className="save-indicator"><span className="status-dot" /> Autosaved</span>
          <span className="topbar-divider" />
          <span className="table-label">Untitled table</span>
        </div>
      </header>

      <section className="workspace">
        <aside className="control-panel">
          <div className="panel-heading">
            <div className="eyebrow">YOUR PLAYTEST</div>
            <h1>Set the scene.</h1>
            <p>Draw a card straight onto the table. Move it, turn it over, see what happens.</p>
          </div>

          <div className="deck-control">
            <label className="field-label" htmlFor="deck-select">CURRENT DECK</label>
            <div className="select-wrap">
              <select id="deck-select" value={activeDeck.id} onChange={changeDeck}>
                {decks.map((deck) => <option key={deck.id} value={deck.id}>{deck.name}</option>)}
              </select>
              <Layers2 size={16} aria-hidden="true" />
            </div>
            <div className="deck-meta">
              <span>{activeDeck.cards.length} cards total</span>
              <button className="text-button" onClick={() => downloadCsv(activeDeck)} title="Export this deck as CSV">
                Export CSV <ArrowDownToLine size={13} />
              </button>
            </div>
          </div>

          <div className="deck-stack-card">
            <div className="deck-stack-art">
              <div className="stack-sheet stack-sheet-back" />
              <div className="stack-sheet stack-sheet-mid" />
              <div className="stack-sheet stack-sheet-front">
                <Layers2 size={23} strokeWidth={1.5} />
                <span>DRAW<br />FROM THE DECK</span>
              </div>
              <span className="deck-count">{drawPile.length}</span>
            </div>
            <div className="stack-caption">
              <div>
                <span className="stack-name">{activeDeck.name}</span>
                <span className="stack-remaining">{drawPile.length} cards remaining</span>
              </div>
              <button className="icon-button shuffle-button" onClick={shuffleDeck} disabled={drawPile.length < 2} title="Shuffle remaining cards">
                <Shuffle size={16} />
              </button>
            </div>
          </div>

          <button className="draw-button" onClick={drawCard} disabled={drawPile.length === 0}>
            <ArrowUpFromLine size={17} />
            {drawPile.length ? "Draw onto field" : "Deck is empty"}
          </button>

          <div className="panel-rule" />

          <div className="import-section">
            <div className="section-title-row">
              <span className="field-label">DECK LIBRARY</span>
              <span className="deck-library-count">{decks.length}</span>
            </div>
            <p className="import-description">Bring your own cards with a CSV, or export a deck to edit it.</p>
            <input ref={fileInputRef} className="visually-hidden" type="file" accept=".csv,text/csv" onChange={handleImport} />
            <button className="import-button" onClick={() => fileInputRef.current?.click()}>
              <FileUp size={15} /> Import deck CSV
            </button>
            <p className="csv-hint"><code>name, front, back</code> columns required</p>
          </div>

          <div className="panel-footer">
            <div className="help-icon"><MousePointer2 size={15} /></div>
            <span>Drag cards to arrange your story.<br />Tap a card to reveal its other side.</span>
          </div>
        </aside>

        <section className="table-area" aria-label="Playtest table">
          <div className="table-toolbar">
            <div className="table-title-group">
              <span className="table-kicker">THE TABLE</span>
              <h2>Story in progress <span className="field-count">{tableCards.length}</span></h2>
            </div>
            <div className="toolbar-right">
              <span className="move-hint"><MousePointer2 size={14} /> Drag to move</span>
              <span className="toolbar-divider" />
              <span className="live-status"><span className="status-dot" /> LIVE</span>
            </div>
          </div>

          <div className="table-frame">
            <div className="table-surface" ref={boardRef}>
              {tableCards.length === 0 ? (
                <div className="empty-table">
                  <div className="empty-orbit orbit-one" />
                  <div className="empty-orbit orbit-two" />
                  <div className="empty-card-placeholder">
                    <Layers2 size={24} strokeWidth={1.4} />
                    <span>YOUR TABLE<br />STARTS HERE</span>
                  </div>
                  <div className="empty-copy">
                    <h3>A blank page, for now.</h3>
                    <p>Draw a card and let the story find its shape.</p>
                    <button className="empty-draw" onClick={drawCard} disabled={drawPile.length === 0}>
                      {drawPile.length ? "Draw your first card" : "This deck is empty"}
                      {drawPile.length > 0 && <ArrowUpFromLine size={15} />}
                    </button>
                  </div>
                </div>
              ) : (
                tableCards.map((card) => (
                  <article
                    key={card.id}
                    className={`play-card${dragging === card.id ? " is-dragging" : ""}`}
                    style={{ left: `${card.x}%`, top: `${card.y}%` }}
                    onPointerDown={(event) => startDrag(event, card.id)}
                    onPointerMove={(event) => moveCard(event, card.id)}
                    onPointerUp={stopDrag}
                    onPointerCancel={() => { stopDrag(); dragMovedRef.current = false; }}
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
                    aria-label={`${card.name}, ${card.flipped ? "back" : "front"} side`}
                  >
                    <div className={`card-face${card.flipped ? " card-back" : ""}`}>
                      <div className="card-topline">
                        <span className="card-type">{card.flipped ? "REVERSE" : "STORY CARD"}</span>
                        <div className="card-actions">
                          <button
                            className="card-action"
                            onClick={() => flipCard(card.id)}
                            aria-label={card.flipped ? "Flip to front" : "Flip to back"}
                            title={card.flipped ? "Flip to front" : "Flip to back"}
                          >
                            <FlipHorizontal2 size={14} />
                          </button>
                          <button
                            className="card-action remove-action"
                            onClick={() => removeCard(card.id)}
                            aria-label="Remove card from field"
                            title="Remove from field"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <div className="card-ornament"><span /><span /><span /></div>
                      <div className="card-copy">
                        <h3>{card.name}</h3>
                        <p>{card.flipped ? card.back : card.front}</p>
                      </div>
                      <div className="card-bottomline">
                        <span>DECK &amp; LORE</span>
                        <span className="card-number">✳</span>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
            <div className="board-coordinates" aria-hidden="true">
              <span>FIELD NOTES</span>
              <span>{tableCards.length} {tableCards.length === 1 ? "CARD" : "CARDS"} ON TABLE</span>
            </div>
          </div>

          <div className="table-bottom">
            <span><span className="bottom-dot" /> Your table is ready when you are.</span>
            <span>NO HANDS. NO DISCARD PILE. JUST THE STORY.</span>
          </div>
        </section>
      </section>

      {(message || error) && (
        <div className={`toast${error ? " toast-error" : ""}`} role={error ? "alert" : "status"}>
          {error ? <RotateCcw size={15} /> : <Check size={15} />}
          <span>{error || message}</span>
          <button onClick={() => { setError(""); setMessage(""); }} aria-label="Dismiss message">×</button>
        </div>
      )}
      {!loaded && <div className="loading-indicator"><LoaderCircle size={14} /> Restoring table…</div>}
    </main>
  );
}
