export type BoardPoint = {
  x: number;
  y: number;
};

export type BoardView = BoardPoint & {
  scale: number;
};

export const CARD_ASPECT_RATIO = 0.716;
export const DEFAULT_GRID_SIZE = 30;
export const MIN_GRID_SIZE = 20;
export const MAX_GRID_SIZE = 200;
export const DEFAULT_SNAP_TO_GRID = true;

const MOBILE_BREAKPOINT = 800;

export function getCardSize(viewportWidth: number): { width: number; height: number } {
  const width = viewportWidth <= MOBILE_BREAKPOINT
    ? Math.min(172, Math.max(148, viewportWidth * 0.44))
    : Math.min(248, Math.max(204, viewportWidth * 0.172));
  return { width, height: width / CARD_ASPECT_RATIO };
}

export function snapPointToGrid(point: BoardPoint, gridSize: number): BoardPoint {
  return {
    x: Math.round(point.x / gridSize) * gridSize,
    y: Math.round(point.y / gridSize) * gridSize,
  };
}

export function randomVisiblePosition(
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
