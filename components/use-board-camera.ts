"use client";

import { useRef, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";

export type BoardPoint = {
  x: number;
  y: number;
};

export type BoardView = BoardPoint & {
  scale: number;
};

type PinchGesture = {
  pointerIds: [number, number];
  startDistance: number;
  startScale: number;
  anchor: BoardPoint;
};

export const INITIAL_BOARD_VIEW: BoardView = { scale: 1, x: 0, y: 0 };

export function useBoardCamera(cancelItemInteraction: () => void, onMultiTouchEnd: () => void) {
  const boardRef = useRef<HTMLDivElement>(null);
  const [boardView, setBoardView] = useState(INITIAL_BOARD_VIEW);
  const boardViewRef = useRef(INITIAL_BOARD_VIEW);
  const touchPointsRef = useRef(new Map<number, BoardPoint>());
  const pinchGestureRef = useRef<PinchGesture | null>(null);
  const multiTouchRef = useRef(false);
  const suppressBoardClickRef = useRef(false);

  function updateBoardView(view: BoardView) {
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
  }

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

  function trackTouchStart(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "touch") return;
    if ((event.target as Element).closest("button, a, select, input, .tool-dock, .board-topbar, .toast")) {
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
    const scale = gesture.startScale * (distance / gesture.startDistance);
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
    updateBoardView,
    screenToBoard,
    trackTouchStart,
    trackTouchMove,
    trackTouchEnd,
    suppressGestureClick,
    hasMultipleTouches,
  };
}
