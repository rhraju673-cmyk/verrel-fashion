# Maison Verrel — The Rail

A luxury fashion storefront demo: a hand-built "rail" hero (garments that swing, turn and fly into the bag), followed by a scroll-driven editorial site with collections, products, product detail, story, lookbook, a persistent cart and a demo checkout.

**Demo only:** checkout and the payment gateway take no payment and send nothing. Test cards: `4242 4242 4242 4242` (approves), `4000 0000 0000 0002` (declines).

## Run locally

No build step. Serve the folder with any static server, for example:

```
python -m http.server 5517
```

Then open http://localhost:5517.

## Stack

Plain HTML, CSS and JavaScript. GSAP + ScrollTrigger and Lenis are loaded from a CDN for scroll motion; the page still works without them. Respects `prefers-reduced-motion`.

## Credits

Photography via Unsplash. Garment renders from the Maison Verrel rail sheets.
