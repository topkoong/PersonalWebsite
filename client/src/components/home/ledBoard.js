// Draws the board of lights on Home. It knows nothing about React: LedBoard.jsx
// starts and stops it.

const WORD_TIME = 3200; // how long each word stays, in milliseconds
const SWEEP_TIME = 700; // how long a new word takes to run across the board
const POINTER_REACH = 90; // how far the pointer lights things up, in pixels

/** Returns { play, pause, pointAt, destroy }. */
export function createLedBoard(canvas, words) {
  const context = canvas.getContext('2d');
  const style = getComputedStyle(canvas);
  const colorOf = name => style.getPropertyValue(`--color-${name}`);
  const wordColors = [colorOf('accent'), colorOf('band'), colorOf('heading')];
  const offColor = colorOf('surface');

  let lights = [];
  let size = { width: 0, height: 0, step: 0 };
  let pointer = { x: -Infinity, y: -Infinity };
  let clock = 0; // stands still while paused
  let lastFrame = 0;
  let request = 0;

  /** Fits the lights to the canvas, and works out which ones each word needs. */
  function build() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const step = Math.max(7, Math.round(height / 28));
    const columns = Math.ceil(width / step);
    const rows = Math.floor(height / step);
    const scale = window.devicePixelRatio || 1;
    canvas.width = width * scale;
    canvas.height = height * scale;
    context.setTransform(scale, 0, 0, scale, 0, 0);
    size = { width, height, step };

    const shapes = words.map(word =>
      readShape(word, columns, rows, style.getPropertyValue('--font-display'))
    );
    lights = Array.from({ length: columns * rows }, (_, index) => {
      const column = index % columns;
      return {
        x: (column + 0.5) * step,
        y: (Math.floor(index / columns) + 0.5) * step,
        isOn: shapes.map(shape => shape[index]),
        delay: (column / columns) * SWEEP_TIME + Math.random() * 250,
        level: shapes[wordAt(clock)][index] ? 1 : 0,
        color: wordColors[wordAt(clock) % wordColors.length],
      };
    });
    draw(0);
  }

  const wordAt = time => Math.floor(Math.max(0, time) / WORD_TIME) % words.length;

  function draw(elapsed) {
    const { width, height, step } = size;
    const ease = 1 - Math.exp(-elapsed / 90); // the same speed on any screen
    context.clearRect(0, 0, width, height);

    for (const light of lights) {
      const word = wordAt(clock - light.delay);
      const isOn = light.isOn[word];
      if (isOn) light.color = wordColors[word % wordColors.length];
      light.level += ((isOn ? 1 : 0) - light.level) * ease;

      const distance = Math.hypot(light.x - pointer.x, light.y - pointer.y);
      const glow = Math.max(0, 1 - distance / POINTER_REACH);
      // Lights that are off breathe a little, in a slow wave.
      const wave = 0.05 * Math.sin(clock / 700 + light.x / 90 + light.y / 60);
      const side = step * Math.min(0.92, 0.3 + wave + 0.5 * light.level + 0.45 * glow);

      drawLight(light, side, offColor, 1);
      drawLight(light, side, light.level > 0.05 ? light.color : wordColors[0], Math.max(light.level, glow));
    }
    context.globalAlpha = 1;
  }

  function drawLight({ x, y }, side, color, opacity) {
    if (opacity < 0.02) return;
    context.globalAlpha = opacity;
    context.fillStyle = color;
    context.fillRect(x - side / 2, y - side / 2, side, side);
  }

  function nextFrame(now) {
    // After a pause, continue where it was instead of jumping ahead.
    const elapsed = Math.min(now - lastFrame, 50);
    lastFrame = now;
    clock += elapsed;
    draw(elapsed);
    request = requestAnimationFrame(nextFrame);
  }

  function pause() {
    cancelAnimationFrame(request);
    request = 0;
  }

  const resizeObserver = new ResizeObserver(build);
  resizeObserver.observe(canvas);
  let isDestroyed = false;
  // The words are read from drawn text, so draw them again once the font is there.
  document.fonts?.load('40px Anton').then(() => !isDestroyed && build());

  return {
    play() {
      if (request) return;
      lastFrame = performance.now();
      request = requestAnimationFrame(nextFrame);
    },
    pause,
    pointAt(x, y) {
      pointer = { x, y };
    },
    destroy() {
      isDestroyed = true;
      pause();
      resizeObserver.disconnect();
    },
  };
}

/** Writes a word on a tiny canvas with one pixel for each light: true where there is ink. */
function readShape(word, columns, rows, font) {
  const small = document.createElement('canvas');
  small.width = columns;
  small.height = rows;
  const context = small.getContext('2d', { willReadFrequently: true });
  let fontSize = rows * 1.02;
  context.font = `${fontSize}px ${font}`;
  // Long words get smaller letters, so that they fit.
  fontSize *= Math.min(1, (columns * 0.94) / context.measureText(word).width);
  context.font = `${fontSize}px ${font}`;
  context.textAlign = 'center';
  context.textBaseline = 'alphabetic';
  context.fillStyle = '#fff';
  const { actualBoundingBoxAscent: ascent, actualBoundingBoxDescent: descent } = context.measureText(word);
  context.fillText(word, columns / 2, (rows + ascent - descent) / 2);
  const { data } = context.getImageData(0, 0, columns, rows);
  return Array.from({ length: columns * rows }, (_, index) => data[index * 4 + 3] > 110);
}
