// These functions run inside the page, so each one has to be complete on its own.

/** Draws a frame with the step's number around each element, and the step's text at the bottom. */
export function highlight(elements, { number, text }) {
  const add = (tag, style, content = '') => {
    const drawn = document.createElement(tag);
    drawn.className = 'guide-mark';
    drawn.ariaHidden = 'true';
    drawn.style.cssText = `position:fixed;z-index:999;pointer-events:none;box-sizing:border-box;${style}`;
    drawn.innerHTML = content;
    // Next to <body>, so that nothing the site draws can cover it.
    document.documentElement.append(drawn);
  };
  const badge = `width:34px;height:34px;border-radius:50%;background:#ffd23f;color:#111;
    display:grid;place-items:center;font:800 17px/1 system-ui;`;
  // One element stands out more when the rest of the page is darker.
  const darkRest = elements.length === 1 ? '0 0 0 200vmax #0007,' : '';
  for (const element of elements) {
    const box = element.getBoundingClientRect();
    const [left, top] = [box.left - 8, box.top - 8];
    add(
      'div',
      `left:${left}px;top:${top}px;width:${box.width + 16}px;height:${box.height + 16}px;border-radius:12px;
      border:4px solid #ffd23f;box-shadow:${darkRest} 0 0 22px #ffd23f`
    );
    // At the right corner, because names and labels are on the left.
    const badgeLeft = Math.min(innerWidth - 38, box.right - 2);
    add('div', `left:${badgeLeft}px;top:${Math.max(4, top - 18)}px;${badge}`, String(number));
  }
  add(
    'div',
    `left:50%;bottom:26px;transform:translateX(-50%);width:max-content;max-width:1000px;display:flex;gap:16px;
    align-items:center;padding:14px 24px 14px 14px;border-radius:12px;background:#fff;color:#111;
    font:500 20px/1.35 system-ui;box-shadow:0 6px 40px #000c`,
    `<span style="${badge}flex:none">${number}</span>
    <span>${text.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')}</span>`
  );
}

export function removeHighlight() {
  document.querySelectorAll('.guide-mark').forEach(mark => mark.remove());
}

/** A mouse pointer, because a recording has none. It glides to where the next click is. */
export function movePointer(element) {
  const box = element.getBoundingClientRect();
  let pointer = document.querySelector('.guide-pointer');
  if (!pointer) {
    pointer = document.createElement('div');
    pointer.className = 'guide-pointer';
    pointer.ariaHidden = 'true';
    pointer.style.cssText = 'position:fixed;z-index:1000;pointer-events:none;left:0;top:0';
    pointer.innerHTML = `<svg width="30" height="30" viewBox="0 0 24 24"><path d="M4 2l16 11-7 1.200 4 7-3 1.500-4-7-6 5z"
      fill="#fff" stroke="#111" stroke-width="1.500"/></svg>`;
    document.documentElement.append(pointer);
  }
  const [left, top] = globalThis.guidePointer ?? [innerWidth / 2, innerHeight / 2];
  const place = [box.left + Math.min(box.width / 2, 300), box.top + Math.min(box.height / 2, 120)];
  globalThis.guidePointer = place;
  const at = (x, y) => ({ transform: `translate(${x}px, ${y}px)` });
  return pointer
    .animate([at(left, top), at(...place)], { duration: 700, easing: 'ease-in-out', fill: 'forwards' })
    .finished.then(() => {});
}
