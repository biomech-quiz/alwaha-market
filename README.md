# سوق الواحة — Supermarket demo

نموذج موقع سوبر ماركت عربي (RTL) لفرع في العريش: واجهة عربية، أسعار بالجنيه، سلة مشتريات، وطلب على واتساب.

A demo supermarket storefront: Arabic RTL, Egyptian product catalogue, cart, and WhatsApp ordering.

## Pages

- `index.html` — hero with a three.js product carousel, categories, offers, best sellers, a CSS-3D shelf carousel, ordering steps, branch info.
- `shop.html` — full catalogue with category chips, search, and sorting.
- `product.html?id=<id>` — product page with quantity, add to cart, and direct WhatsApp order.
- `cart.html` — cart with quantity controls, delivery calculation, and a WhatsApp order message.

## Stack

Static HTML/CSS/JS. No build step, no framework. `three.js` r160 is vendored in `js/vendor/`.

- `js/data.js` — products and store settings (the WhatsApp number is a placeholder: `201000000000`).
- `js/shell.js` — header, footer, cart store (localStorage), drawer, toasts.
- `js/pages.js` — page rendering and the CSS-3D shelf.
- `js/hero.js` — the three.js hero scene (pauses off-screen, respects reduced motion, falls back to CSS when WebGL is unavailable).
- `css/style.css` — all styles.

## Notes

- Product photographs are AI-generated for this demo; the products and prices are illustrative.
- The WhatsApp number, address and opening hours are placeholders.
- Cart data lives in `localStorage` on the visitor's device; nothing is sent anywhere.
