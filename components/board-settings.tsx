"use client";

import { Settings2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const MIN_GRID_SIZE = 20;
const MAX_GRID_SIZE = 200;

export function BoardSettings({
  gridSize,
  showGrid,
  snapToGrid,
  onGridSizeChange,
  onShowGridChange,
  onSnapToGridChange,
}: {
  gridSize: number;
  showGrid: boolean;
  snapToGrid: boolean;
  onGridSizeChange: (size: number) => void;
  onShowGridChange: (show: boolean) => void;
  onSnapToGridChange: (snap: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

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
  }, [open]);

  return (
    <div className="board-settings" ref={rootRef}>
      {open && (
        <section className="settings-popover" id="board-settings-panel" role="dialog" aria-label="Board settings">
          <div className="settings-header">
            <div>
              <span className="dock-label">BOARD SETTINGS</span>
              <strong>Grid</strong>
            </div>
            <button className="settings-close" type="button" onClick={() => setOpen(false)} aria-label="Close board settings">
              <X size={15} />
            </button>
          </div>
          <label className="setting-toggle">
            <span>Show grid</span>
            <input type="checkbox" checked={showGrid} onChange={(event) => onShowGridChange(event.target.checked)} />
          </label>
          <div className="grid-size-setting">
            <div className="grid-size-heading">
              <label htmlFor="grid-size">CELL SIZE</label>
              <output htmlFor="grid-size">{gridSize} px</output>
            </div>
            <input
              id="grid-size"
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
            <span>Snap dragged items</span>
            <input
              type="checkbox"
              checked={snapToGrid}
              disabled={!showGrid}
              onChange={(event) => onSnapToGridChange(event.target.checked)}
            />
          </label>
          <p className="settings-note">The grid pans and zooms with the board. Cell size is measured at 100% zoom.</p>
        </section>
      )}

      <button
        className="tool-button settings-tool"
        type="button"
        aria-label="Open board settings"
        aria-expanded={open}
        aria-controls="board-settings-panel"
        title="Board settings"
        onClick={() => setOpen((current) => !current)}
      >
        <Settings2 size={17} />
      </button>
    </div>
  );
}
