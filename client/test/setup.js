import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// jsdom can't draw, so the board on Home is replaced here. e2e/motion.spec.js tests the real one.
vi.mock('../src/components/home/ledBoard.js', () => ({
  createLedBoard: () => ({ play() {}, pause() {}, pointAt() {}, destroy() {} }),
}));
window.matchMedia = () => ({ matches: false });
window.IntersectionObserver = class {
  observe() {}
  disconnect() {}
};

// jsdom doesn't draw pages, so it leaves these out.
window.scrollTo = () => {};
Range.prototype.getClientRects = () => [];
Range.prototype.getBoundingClientRect = () => new DOMRect();
document.elementFromPoint = () => null;
