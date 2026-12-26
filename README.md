# Color Match

You have seen the logo a thousand times. Can you pick its exact colour from memory?

Five well-known logos appear without their colour. Mix the one you remember, compare it with the real one, and get a score in percent. At the end you can repaint the page with one of your own colours.

![A logo waiting for its colour, next to the colour picker](docs/screenshot.jpg)

## Run it

```bash
npm install
npm run dev
```

`npm test` checks the colour maths, `npm run build` writes a static site to `dist`.

## How the score works

Comparing hex codes would be unfair: two greens can be far apart in RGB and look identical. The game measures the distance between the two colours in [OKLab](https://bottosson.github.io/posts/oklab/), a colour space built around human perception, then turns it into a percentage:

```
score = 100 × exp(−(distance / 0.13)^1.2)
```

A barely visible difference costs a few points. A completely different hue scores under 20%.

## Where things are

- `src/color.ts`: colour conversions and the score
- `src/brands.ts`: the logos and their colours
- `src/ColorPicker.tsx`: the picker, usable with a mouse, a finger or the keyboard
- `src/ColorMatch.tsx`: the rounds, the reveal and the summary

To add a logo, add an entry to `src/brands.ts` with a name, a colour and an SVG path drawn in a 24 × 24 box. A logo with several colours takes several `parts`, and the game asks for one of them.

## Built with

React, TypeScript, Vite and Tailwind CSS. No server: the best score stays in the browser.

## Logos

Most shapes come from [Simple Icons](https://simpleicons.org) (CC0), the others are drawn by hand. Logos and brand names belong to their respective owners. This is a fan game, with no affiliation or endorsement.

## License

The code is under the [MIT license](LICENSE). It does not cover the logos and brand names above.
