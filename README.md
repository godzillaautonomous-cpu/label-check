# Label check

Scan a product's barcode, or paste its ingredients, and see whether it contains anything on the watch list: artificial colors, likely GMO ingredients, risky additives, and additives banned or restricted in other countries.

- `rules.js`: the watch list and the verdict. Run its tests with `node --test`.
- `app.js`, `index.html`: the page. It is static and needs no build step; any HTTPS host works.

Product data comes from [Open Food Facts](https://world.openfoodfacts.org), which volunteers edit, so compare it with the pack. A clear result means nothing on the list was found. It does not prove a product is safe: labels don't show PFAS, pesticide residue or heavy metals.
