# Karvon Logistics

**🔗 Live demo:** [https://abdudev0989.github.io/karvon-logistics/](https://abdudev0989.github.io/karvon-logistics/)

Landing page for a freight company running road and rail routes between Central Asia, Russia, Turkey and China.

## Features
- **Live route map**: SVG routes draw themselves on load; trucks move along the paths with SVG `<animateMotion>`.
- **Shipment tracking**: enter `KRV-48213` or `KRV-77560`. The status timeline fills step by step and the destination city lights up on the map. Unknown codes show a clear error.
- **Quote calculator**: price, distance, transit time and vehicle update as you type; the price counts smoothly to the new value with `requestAnimationFrame`.
- **Scroll-driven animations** (CSS `animation-timeline: scroll()` / `view()`): reading progress bar, service rows and the process line.
- **Fleet photo band** with scroll parallax, and service rows whose photos switch from grayscale to colour on hover.
- Border wait-time ticker, responsive mobile menu, `prefers-reduced-motion` support.

## Tech
HTML, CSS (custom properties, grid, scroll-driven animations), vanilla JavaScript. No frameworks or build step.

## Run
Open `index.html` in a browser, or deploy the folder to GitHub Pages / Vercel / Netlify.

## Photos
Photos from [Unsplash](https://unsplash.com) (free to use under the Unsplash License). The company is fictional.
