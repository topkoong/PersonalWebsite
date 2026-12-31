# Design system

How the site looks, and why. It borrows the spirit of [The Verge](https://www.theverge.com): a black
page, very large headlines, thin lines, and one loud color. None of The Verge's own fonts, logos or
pictures are used.

Every color and font, and the usual spaces and corners, have names in [`client/src/styles/tokens.css`](../client/src/styles/tokens.css). Change them
there, and they change everywhere. Text sizes are set where they are used.

## Ideas behind it

1. **Headlines do the work.** Size and weight show what matters, not boxes or shadows.
2. **One accent.** Green means "you can use this", or "this is a person". When it is everywhere, it means nothing.
3. **Lines, not cards.** Things are separated by thin lines and space.
4. **Always dark.** There is no light version.

## Colors

![Ten colors with their names and values](images/design/colors.jpg)

Colors are named for their job, so `--color-accent` stays right even if it stops being green.

| Name | Use it for | Contrast on the background |
| --- | --- | --- |
| `--color-background` | The page | |
| `--color-surface` | Fields, the editor, empty avatars | |
| `--color-border` | Lines between things | decoration only |
| `--color-border-strong` | Edges of fields and buttons | 5.4 |
| `--color-heading` | Headings and the menu | 18.6 |
| `--color-text` | Normal text | 15.3 |
| `--color-text-muted` | Dates, hints, empty lists | 7.4 |
| `--color-accent` | Main buttons, names of authors, lines above sections | 13.3 |
| `--color-band` | The band behind page headings. The color of the 2018 header. Not for small text | 4.3 |
| `--color-danger` | Errors and deleting | 8.2 |

Text needs a contrast of at least 4.5, and large headings and edges at least 3. The browser tests check
this on every public page.

## Type

![The four fonts with an example of each](images/design/type.jpg)

| Name | Font | Use it for |
| --- | --- | --- |
| `--font-display` | Anton | The site's name, page headings, the lead story |
| `--font-sans` | Hanken Grotesk | Everything else: smaller headlines, menu, forms |
| `--font-serif` | Newsreader | Text meant for reading |
| `--font-mono` | Space Mono | Buttons and small labels, in capitals |

All four are free fonts installed from npm, so readers' browsers don't contact a font service.

## Space, corners and sizes

| Names | Values |
| --- | --- |
| `--space-1` to `--space-24` | The number times 4 is the size in pixels: `--space-4` is 16 |
| `--radius-small` | 2 pixels: pictures, fields, toolbar buttons |
| `--radius-pill` | Buttons |
| `--radius-round` | Avatars |
| `--page-gutter` | The space at both sides. It grows on wide screens, so everything lines up |

| Screen | What changes |
| --- | --- |
| Under 768 pixels | The name fills the width, and the menu goes below it |
| 1024 pixels and up | Home gets its right column, and the name on its side |

## Components

![Buttons, fields and other small components](images/design/components.jpg)

| Class | Component | When |
| --- | --- | --- |
| `.button-primary` | | The one main thing to do on a page |
| `.button` | | Everything else you can do |
| `.button-danger` | `DeleteButton` | Deleting. It always asks first |
| `.tool`, `.tool-primary` | `SiteLayout` | The small row at the top of the site |
| `.section-heading` | `SectionHeading` | The start of a part of a page |
| `.byline` | `Byline` | Who and when |
| `.field` | `Field` | Any input. Hint and error share one place, so nothing jumps |
| `.avatar` | `Avatar` | A person. The first letter when there is no picture |
| `.form-problem` | `FormPage` | A message about the whole form |
| `.story-lead`, `.story-card`, `.story-row` | `LeadStory`, `StoryCard`, `StoryRow` | A post or project: the most important one, one with a large picture, or one of many |

To see them in place, look at the [marked pictures of each page](code-tour.md#what-renders-where).

## Accessibility

- Everything works with a keyboard, and the focused item has a visible outline.
- Icons in the editor have names, which also appear when you point at them.
- Errors are text beside the field, never only a color.
- Pictures next to a headline are hidden from screen readers, because the headline says it. Cover
  pictures on a post can have a description.
- Headings go down one level at a time.

## Adding something new

1. Look for a component that already does it.
2. Use the names from `tokens.css`, never a color or font directly.
3. Put the style in the file for its kind (`layout`, `stories`, `components` or `editor`).
4. Check it at 390 pixels wide, and with only the keyboard.
5. Run `npm run test:e2e`, then `npm run docs:screenshots` to update these pictures.
