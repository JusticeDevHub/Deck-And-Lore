"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";
import type { BoardPoint, BoardView } from "@/lib/board-layout";

export type { BoardPoint, BoardView } from "@/lib/board-layout";

type PinchGesture = {
  pointerIds: [number, number];
  startDistance: number;
  startScale: number;
  anchor: BoardPoint;
};

type BoardPan = {
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  startView: BoardView;
  moved: boolean;
};

const MIN_BOARD_SCALE = 0.4;
const MAX_BOARD_SCALE = 2.5;

export const INITIAL_BOARD_VIEW: BoardView = { scale: 1, x: 0, y: 0 };

export function useBoardCamera(cancelItemInteraction: () => void, onMultiTouchEnd: () => void) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [boardView, setBoardView] = useState(INITIAL_BOARD_VIEW);
  const [isPanning, setIsPanning] = useState(false);
  const boardViewRef = useRef(INITIAL_BOARD_VIEW);
  const touchPointsRef = useRef(new Map<number, BoardPoint>());
  const pinchGestureRef = useRef<PinchGesture | null>(null);
  const panRef = useRef<BoardPan | null>(null);
  const multiTouchRef = useRef(false);
  const suppressBoardClickRef = useRef(false);

  const updateBoardView = useCallback((view: BoardView) => {
    if (
      !Number.isFinite(view.scale) ||
      view.scale <= 0 ||
      !Number.isFinite(view.x) ||
      !Number.isFinite(view.y)
    ) {
      return;
    }
    boardViewRef.current = view;
    setBoardView(view);
  }, []);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const boardElement: HTMLDivElement = board;

    function zoomWithWheel(event: WheelEvent) {
      if ((event.target as Element).closest(".card-copy")) return;
      const bounds = boardElement.getBoundingClientRect();
      const view = boardViewRef.current;
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? boardElement.clientHeight : 1);
      if (delta === 0) return;

      event.preventDefault();
      const anchor = {
        x: (event.clientX - bounds.left - view.x) / view.scale,
        y: (event.clientY - bounds.top - view.y) / view.scale,
      };
      const scale = Math.min(MAX_BOARD_SCALE, Math.max(MIN_BOARD_SCALE, view.scale * Math.exp(-delta * 0.0015)));
      updateBoardView({
        scale,
        x: event.clientX - bounds.left - anchor.x * scale,
        y: event.clientY - bounds.top - anchor.y * scale,
      });
    }

    boardElement.addEventListener("wheel", zoomWithWheel, { passive: false });
    return () => boardElement.removeEventListener("wheel", zoomWithWheel);
  }, [updateBoardView]);

  function screenToBoard(clientX: number, clientY: number): BoardPoint | null {
    const board = boardRef.current;
    if (!board) return null;
    const bounds = board.getBoundingClientRect();
    const view = boardViewRef.current;
    return {
      x: (clientX - bounds.left - view.x) / view.scale,
      y: (clientY - bounds.top - view.y) / view.scale,
    };
  }

  function startPan(event: PointerEvent<HTMLElement>) {
    if (multiTouchRef.current || panRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.pointerType !== "mouse" && event.pointerType !== "touch" && event.pointerType !== "pen") return;
    if ((event.target as Element).closest("button, a, select, input, .tool-dock, .board-topbar, .toast, .placement-banner, .mobile-chrome")) return;
    if ((event.target as Element).closest(".play-card, .character-token")) return;
    const board = boardRef.current;
    if (!board) return;

    panRef.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      startView: boardViewRef.current,
      moved: false,
    };
    board.setPointerCapture(event.pointerId);
    setIsPanning(true);
    if (event.pointerType !== "touch") event.preventDefault();
  }

  function movePan(event: PointerEvent<HTMLElement>) {
    const pan = panRef.current;
    if (!pan || pan.pointerId !== event.pointerId) return;
    const deltaX = event.clientX - pan.startX;
    const deltaY = event.clientY - pan.startY;
    const threshold = pan.pointerType === "touch" ? 7 : 3;
    if (!pan.moved && Math.hypot(deltaX, deltaY) < threshold) return;

    pan.moved = true;
    suppressBoardClickRef.current = true;
    updateBoardView({
      scale: pan.startView.scale,
      x: pan.startView.x + deltaX,
      y: pan.startView.y + deltaY,
    });
    event.preventDefault();
  }

  function endPan(event: PointerEvent<HTMLElement>) {
    const pan = panRef.current;
    if (!pan || pan.pointerId !== event.pointerId) return;
    panRef.current = null;
    setIsPanning(false);
    if (pan.moved) {
      window.setTimeout(() => {
        suppressBoardClickRef.current = false;
      }, 0);
    }
  }

  function trackTouchStart(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "touch") return;
    if ((event.target as Element).closest("button, a, select, input, .tool-dock, .board-topbar, .toast, .placement-banner, .mobile-chrome")) {
      return;
    }

    const touchPoints = touchPointsRef.current;
    touchPoints.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (touchPoints.size < 2 || pinchGestureRef.current) return;

    const [firstId, secondId] = [...touchPoints.keys()];
    const first = firstId === undefined ? undefined : touchPoints.get(firstId);
    const second = secondId === undefined ? undefined : touchPoints.get(secondId);
    const board = boardRef.current;
    const view = boardViewRef.current;
    if (firstId === undefined || secondId === undefined || !first || !second || !board) return;

    // A second finger transitions a one-finger pan (or item drag) into a pinch gesture.
    panRef.current = null;
    setIsPanning(false);

    const midpoint = {
      x: (first.x + second.x) / 2,
      y: (first.y + second.y) / 2,
    };
    const anchor = screenToBoard(midpoint.x, midpoint.y);
    if (!anchor) return;

    pinchGestureRef.current = {
      pointerIds: [firstId, secondId],
      startDistance: Math.max(1, Math.hypot(second.x - first.x, second.y - first.y)),
      startScale: view.scale,
      anchor,
    };
    multiTouchRef.current = true;
    suppressBoardClickRef.current = true;
    cancelItemInteraction();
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
    const scale = Math.min(
      MAX_BOARD_SCALE,
      Math.max(MIN_BOARD_SCALE, gesture.startScale * (distance / gesture.startDistance)),
    );
    const bounds = board.getBoundingClientRect();
    updateBoardView({
      scale,
      x: (first.x + second.x) / 2 - bounds.left - gesture.anchor.x * scale,
      y: (first.y + second.y) / 2 - bounds.top - gesture.anchor.y * scale,
    });
    event.preventDefault();
  }

  function trackTouchEnd(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "touch") return;
    const gesture = pinchGestureRef.current;
    touchPointsRef.current.delete(event.pointerId);
    if (gesture?.pointerIds.includes(event.pointerId)) {
      pinchGestureRef.current = null;
    }
    if (multiTouchRef.current && touchPointsRef.current.size === 0) {
      multiTouchRef.current = false;
      window.setTimeout(() => {
        suppressBoardClickRef.current = false;
        onMultiTouchEnd();
      }, 0);
    }
  }

  function suppressGestureClick(event: MouseEvent<HTMLElement>) {
    if (!suppressBoardClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
  }

  function hasMultipleTouches() {
    return touchPointsRef.current.size > 1;
  }

  return {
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
  };
}
