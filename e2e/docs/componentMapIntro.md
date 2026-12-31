# Component map

Which component draws each part of a page, and which file it is in.

Every picture below is the real site with an outline around each component. The label has the component's name,
and under it the file, counted from `client/src/`. So `components/stories/Story.jsx` is
`client/src/components/stories/Story.jsx`. When a component appears many times, only the first one has an outline.

**Watch it:** [a video through all of these pages](videos/component-tour.mp4), 1 minute and 40 seconds. GitHub downloads it instead
of playing it.

To find the code of something you see on the site:

1. Find the page below, and the outline around the part you mean.
2. Open the file on its label. The comment at the top of the component says what it does.
3. To see who uses it, look it up in [every component, by name](#every-component-by-name).

What the files do, and how data reaches them, is in the [code tour](code-tour.md).

> This page is made by `npm run docs:components`, from the site and from the comments in the code. Don't edit it by
> hand. Change the comment, [`componentMaps.js`](../e2e/docs/componentMaps.js) or
> [`componentMapIntro.md`](../e2e/docs/componentMapIntro.md), and run the command again.
