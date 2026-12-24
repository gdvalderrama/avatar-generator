# avatar-generator

Live at https://guiomar.xyz/avatar-generator/

Built with [Vue 3](https://vuejs.org/), [Quasar](https://quasar.dev/), and [Vite](https://vitejs.dev/).

## Features

- Pick a style for each part of the alpaca, with a preview on each option
- Randomize, reset, and download the result as a 720x720 PNG
- The page URL holds the current design, so you can share or bookmark it
- Add your own image on top (it stays in your browser)
- Light and dark mode

## Adding styles

Put a PNG in `src/assets/alpaca/<layer>/<style>.png` and it shows up in
the picker. Images should be 720x720 with a transparent background
(except backgrounds). Draw order and default styles live in
`src/alpaca/layers.js`.

## Setup
```
npm install
```

### Development server
```
npm run dev
```

### Build for production
```
npm run build
```

### Preview production build
```
npm run preview
```

### Lint
```
npm run lint
```

### Tests
```
npm test
```

### Deploy to GitHub Pages
Every push to `main` runs `.github/workflows/deploy.yml`, which lints,
tests, builds, and publishes `dist` to the `gh-pages` branch.
