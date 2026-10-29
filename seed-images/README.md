# seed-images

Drop your real photos here, then run `npm run assets` (logo) and `npm run seed` (products).
Any product without a photo gets a branded placeholder illustration.

| File | Used for |
| --- | --- |
| `logo.png` | Logo → favicons, app icons, header logo, OG images (square PNG, at least 512×512, transparent background) |
| `<product-slug>.jpg` | Main photo for a product, e.g. `nachos.jpg`, `pani-puri-flavour-chivda.jpg` |
| `<product-slug>-2.jpg`, `-3.jpg` … | Extra gallery photos for that product |
| `category-<slug>.jpg` | Category card image, e.g. `category-namkeen.jpg` |

Accepted formats: `.jpg`, `.jpeg`, `.png`, `.webp`. Photos are resized to max 1600 px, converted to WebP and
uploaded with SEO-friendly names like `nachos-crunchy-snackzzz-katni-1.webp`.

Product slugs: nachos, saloni, chiwda, chakli, pani-puri-flavour-chivda, pakwan, chaat-katori, layers-mathri,
mathri, sweet-mathri, sabudana-mathri, ghujiya, dry-fruit-laddu, besan-laddu, dry-fruit-cake.

The seed only adds images to products that have none yet. To replace a photo later, use the admin portal
(Products → Edit → Images).
