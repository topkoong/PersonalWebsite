// These functions run inside the page, so each one has to be complete on its own.

/** Draws an outline around each component, with its name and its file in client/src/. */
export function labelComponents(components) {
  const outlineColors = ['#ffd23f', '#ff7ab6', '#5cc8ff', '#ff9f43', '#b48cff', '#9be15d'];
  const labels = [];
  const add = (element, style) => {
    element.style.cssText = `position:absolute;pointer-events:none;${style}`;
    document.body.append(element);
  };
  const cover = (a, b) =>
    a.offsetLeft < b.offsetLeft + b.offsetWidth &&
    b.offsetLeft < a.offsetLeft + a.offsetWidth &&
    a.offsetTop < b.offsetTop + b.offsetHeight &&
    b.offsetTop < a.offsetTop + a.offsetHeight;

  components.forEach(({ name, file, selector }, index) => {
    const element = document.querySelector(selector);
    if (!element) throw new Error(`Nothing on the page matches ${selector}`);
    const color = outlineColors[index % outlineColors.length];
    const { x, y, width, height } = element.getBoundingClientRect();
    const box = { left: x + scrollX - 3, top: y + scrollY - 3, width: width + 6, height: height + 6 };
    add(
      document.createElement('div'),
      `z-index:98;left:${box.left}px;top:${box.top}px;width:${box.width}px;height:${box.height}px;
      outline:3px solid ${color}`
    );

    const label = document.createElement('p');
    label.innerHTML = `<b style="font-size:13px">${name}</b><br>${file}`;
    add(
      label,
      `z-index:99;margin:0;padding:2px 7px 3px;background:${color};color:#111;
      font:500 11px/1.35 system-ui;white-space:nowrap`
    );
    // In the top right corner. Beside something low, below something small, and in the header
    // between the name and the menu, so that the label doesn't hide what it is about.
    const isLow = box.height < 80;
    let left = box.left + box.width - label.offsetWidth;
    let { top } = box;
    if (element.matches('header')) left = box.left + box.width * 0.4;
    else if (isLow && box.width > 200 && box.width < 700) left = box.left + box.width + 3;
    else if (isLow && box.width <= 200) top += box.height;
    label.style.left = `${Math.max(4, left)}px`;
    label.style.top = `${top}px`;
    while (labels.some(other => cover(label, other))) label.style.top = `${(top += 8)}px`;
    labels.push(label);
  });
}

export function drawColors() {
  const styles = getComputedStyle(document.documentElement);
  const names = [
    'background',
    'surface',
    'border',
    'border-strong',
    'heading',
    'text',
    'text-muted',
    'accent',
    'band',
    'danger',
  ];
  const swatch = name => `<li style="border:1px solid var(--color-border)">
    <div style="height:90px;background:var(--color-${name})"></div>
    <p style="padding:10px 12px"><strong>--color-${name}</strong><br>
    <span class="detail">${styles.getPropertyValue(`--color-${name}`)}</span></p></li>`;
  document.body.innerHTML = `<ul id="drawing" style="display:grid;grid-template-columns:repeat(5,1fr);gap:16px;padding:24px;width:1240px">
    ${names.map(swatch).join('')}</ul>`;
}

export function drawType() {
  const samples = [
    ['--font-display, Anton', 'font:400 84px/1 var(--font-display)', 'Large headlines'],
    ['--font-sans, Hanken Grotesk', 'font:700 30px/1.2 var(--font-sans)', 'Story headlines, menus and forms'],
    [
      '--font-serif, Newsreader',
      'font:400 24px/1.45 var(--font-serif);max-width:38em',
      'Reading text. It is a serif, so long posts are comfortable to read and look different from the rest of the page.',
    ],
    [
      '--font-mono, Space Mono',
      'font:700 15px/1.4 var(--font-mono);letter-spacing:.06em;text-transform:uppercase',
      'Buttons and small labels',
    ],
  ];
  document.body.innerHTML = `<div id="drawing" style="display:grid;gap:32px;padding:32px;width:1100px">${samples
    .map(
      ([name, style, text]) =>
        `<div><p class="detail">${name}</p><p style="margin-top:8px;color:var(--color-heading);${style}">${text}</p></div>`
    )
    .join('')}</div>`;
}

export function drawComponents() {
  const group = (title, html) =>
    `<div><p class="detail" style="margin-bottom:12px">${title}</p>${html}</div>`;
  document.body.innerHTML = `<div id="drawing" style="display:grid;grid-template-columns:1fr 1fr;gap:36px 48px;padding:32px;width:1200px">
    ${group('.button-primary, .button, .button-danger', '<div class="actions"><button class="button button-primary">Publish post</button><button class="button">Cancel</button><button class="button button-danger">Delete post</button></div>')}
    ${group('.tool-primary, .tool', '<a class="tool tool-primary">Write a post</a> &nbsp; <a class="tool">Sign in</a>')}
    ${group('.section-heading', '<div class="section-heading" style="margin:0"><h2>Projects<span> <i>/</i> What people here are building</span></h2></div>')}
    ${group('.byline', '<p class="byline"><a href="#">Mali Sample</a><time>December 30, 2026</time><span>Screens</span></p>')}
    ${group('.field with a hint', '<div class="field"><label>Tag</label><input value="Gadgets"><p class="field-hint">One word or two, such as Music</p></div>')}
    ${group('.field with an error', '<div class="field"><label>Title</label><input aria-invalid="true"><p class="field-error">Title is required</p></div>')}
    ${group('.avatar, with a picture and without', '<div class="actions"><img class="avatar" src="/api/images/5a5a5a5a5a5a5a5a5a5a0501" alt=""><span class="avatar">T</span></div>')}
    ${group('.form-problem', '<p class="form-problem">Please check the highlighted fields</p>')}
  </div>`;
}
