/**
 * Spatial Keyboard & Smart TV Remote D-Pad Navigation Helper
 * Enables ArrowUp / ArrowDown / ArrowLeft / ArrowRight focus movement across
 * buttons, cards, and navigation links without breaking forms, maps, or carousels.
 */

type Direction = 'up' | 'down' | 'left' | 'right';

const FOCUSABLE_SELECTOR = [
  'button:not([disabled]):not([aria-hidden="true"])',
  'a[href]:not([aria-hidden="true"])',
  '[role="button"]:not([aria-disabled="true"]):not([aria-hidden="true"])',
  'select:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  '[tabindex]:not([tabindex="-1"]):not([aria-hidden="true"])',
].join(',');

function isElementTextEditing(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'textarea' || tag === 'select') return true;
  if (tag === 'input') {
    const type = ((el as HTMLInputElement).type || 'text').toLowerCase();
    return !['button', 'submit', 'reset', 'checkbox', 'radio'].includes(type);
  }
  return Boolean((el as HTMLElement).isContentEditable);
}

function isFocusableCandidate(el: HTMLElement): boolean {
  if (!el || !el.isConnected) return false;
  if (el.getAttribute('aria-hidden') === 'true') return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') {
    return false;
  }
  const rect = el.getBoundingClientRect();
  return rect.width > 4 && rect.height > 4;
}

function findNextFocusable(current: HTMLElement | null, dir: Direction): HTMLElement | null {
  const candidates = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    isFocusableCandidate
  );
  if (candidates.length === 0) return null;

  if (!current || current === document.body || !isFocusableCandidate(current)) {
    return candidates[0];
  }

  const curRect = current.getBoundingClientRect();
  const curCx = curRect.left + curRect.width / 2;
  const curCy = curRect.top + curRect.height / 2;

  let best: HTMLElement | null = null;
  let bestScore = Infinity;

  for (const el of candidates) {
    if (el === current) continue;
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const dx = cx - curCx;
    const dy = cy - curCy;

    let primary = 0;
    let orthogonal = 0;

    if (dir === 'right') {
      if (dx <= 8) continue;
      primary = dx;
      orthogonal = Math.abs(dy);
    } else if (dir === 'left') {
      if (dx >= -8) continue;
      primary = -dx;
      orthogonal = Math.abs(dy);
    } else if (dir === 'down') {
      if (dy <= 8) continue;
      primary = dy;
      orthogonal = Math.abs(dx);
    } else {
      if (dy >= -8) continue;
      primary = -dy;
      orthogonal = Math.abs(dx);
    }

    const score = primary + orthogonal * 2.25;
    if (score < bestScore) {
      bestScore = score;
      best = el;
    }
  }

  return best;
}

export function installTvSpatialNavigation(onBackRequest?: () => void): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    const active = document.activeElement as HTMLElement | null;
    if (isElementTextEditing(active)) return;

    // Avoid hijacking interactive WebGL/Map canvases when focused directly
    if (active && active.tagName.toLowerCase() === 'canvas') return;

    if (e.key === 'Escape' || e.key === 'Backspace' || e.key === 'BrowserBack') {
      if (onBackRequest) {
        onBackRequest();
      }
      return;
    }

    let dir: Direction | null = null;
    if (e.key === 'ArrowUp') dir = 'up';
    else if (e.key === 'ArrowDown') dir = 'down';
    else if (e.key === 'ArrowLeft') dir = 'left';
    else if (e.key === 'ArrowRight') dir = 'right';
    if (!dir) return;

    // Only activate spatial D-pad movement when on TV/Desktop keyboard focus or explicit TV mode
    const isTvMode = document.documentElement.getAttribute('data-tv-mode') === 'true';
    const hasFocusedControl =
      Boolean(active && active !== document.body && active !== document.documentElement);
    if (!isTvMode && !hasFocusedControl) return;

    // If inside an interactive map/cesium container, let map handle arrow pan
    if (active?.closest('.maplibregl-map, .cesium-viewer')) return;

    const next = findNextFocusable(active, dir);
    if (!next) return;

    e.preventDefault();
    next.focus({ preventScroll: true });
    const isLowPerf = document.documentElement.getAttribute('data-perf-tier') === 'low';
    next.scrollIntoView({
      behavior: isLowPerf ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'nearest',
    });
  };

  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}
