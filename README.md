# WAXSAM official website

A static, responsive one-page website for WAXSAM Trading Co., Ltd. — a Shantou-based OEM/ODM manufacturer and exporter of cartoon novelty fans, portable and desktop fans, mini lamps and night lights since 2008.

## Structure

```
index.html                  Main page
products/index.html         Full product catalogue (all 245 products)
about/index.html            About hub / photo gallery index
about/tradeshows/           Trade shows & fairs gallery
about/factory/              Factory gallery
about/office/               Privacy-conscious office gallery
about/production/           Production & quality control gallery
styles.css                  Design system and responsive layout
script.js                   Navigation, product filters, scroll reveal, contact form, gallery protections, catalogue filters and product dialog
assets/products/            Optimized WebP product photos
assets/catalog/             Optimized 600 px WebP thumbnails for the full catalogue
assets/gallery/             Optimized WebP gallery photos
assets/logo.jpg             WAXSAM logo used in the styled header mark
assets/favicon.svg          Site icon
```

No build step or dependencies. Product cards use optimized real photos from `assets/products/`; the gallery pages live under `about/` and are kept off the homepage. The `products/` page lists every product from the previous website, with family filters and a specification dialog.

## Local preview

Open `index.html` in a browser, or serve the folder locally (recommended, as external SVG references may be blocked on `file://`):

```bash
npx serve .
# or
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deploy

GitHub holds the source code. The live test site is served by a Cloudflare Worker with static assets:

```bash
npx wrangler deploy
```

`wrangler.jsonc` names the Worker `website` and serves the repository root as static assets; `.assetsignore` lists repository files that should not be published when deploying with Wrangler.## Inquiry form endpoint

`worker.js` handles `POST /api/inquiry` in front of the static assets (`run_worker_first` covers `/api/*`). It validates submissions, applies a honeypot and a basic per-IP rate limit, and forwards inquiries by email.

The Web3Forms access key (`WEB3FORMS_ACCESS_KEY`) is a public form identifier, safe to expose per Web3Forms documentation, and is set in `vars` in `wrangler.jsonc`. A Resend key is an alternative and must stay secret:

```bash
# Option B: Resend (requires a verified sending domain)
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put MAIL_FROM      # optional, e.g. site@your-verified-domain.com
npx wrangler secret put INQUIRY_TO     # optional, defaults to waxsam@outlook.com
```

If neither delivery option is configured, `/api/inquiry` returns HTTP 503 and the form shows the WhatsApp fallback link rather than silently losing messages.


The live test domain is `https://thrivingelephant.xyz` (apex), served through Cloudflare. The `www` subdomain is not configured yet; add a Cloudflare redirect rule from `www.thrivingelephant.xyz/*` to `https://thrivingelephant.xyz/$1` if both forms are needed.

GitHub Pages is kept only as a secondary preview at `https://ljcheng1988.github.io/website/`; its custom domain setting has been removed to avoid conflicts with Cloudflare.

## Contact details shown on the site

- Email: waxsam@outlook.com
- Tel: +86 754 87216469
- WhatsApp / Mobile: +86 15815304222
- Address: Wenguan Road, Chenghai, Shantou City, Guangdong Province, China 515800

## Version history

- `v1.0` — archived first version (static site before photo galleries).
- `v1.0A` — adds three photo gallery anchors inside About: `#tradeshows`, `#factory`, `#production`. Product/trade-show/factory/production photos are optimised WebP files in `assets/gallery/`; the original uploads remain untouched in `assets/`.
- `v1.0B` — replaces product illustrations with real optimized WebP photos, moves all photo galleries out of the homepage into `about/` subpages, styles the WAXSAM logo into the header, and replaces the office gallery with small, softened, privacy-conscious images.
- `v1.0C` — adds the latest trade-show, factory and office photos, reduces office blur to a very light touch, rewrites the office introduction, puts `Our office` last in the About grid, and hardens Cloudflare publishing so raw uploads and Wrangler local files are never served.
- `v1.0D` — previous published version: changes the hero badge to `18+ years experiences`, adds slow-rotating fan blades, fixes product-image/text overlap, updates the trade-show description and photo order/captions, replaces the office photos with three new unblurred images, and regenerates the factory gallery from the original workshop 1–6 files in order.
- `v1.0E` — previous published version: adds a top-of-hero Hong Kong Toys & Games Fair 2027 announcement with three lines (event, company, booth number) that fade in sequentially on a slow 12-second loop. The announcement shares the hero background and has no card shadow, with a static fallback for reduced motion.
- `v1.0F` — makes all three fair announcement lines link to the Trade shows &amp; fairs gallery, adds five new fair photos to that gallery (`tradeshow-6` to `tradeshow-10`) with captions, rewrites the factory copy to describe WAXSAM's own 20,000 sqm factory, refreshes the factory gallery captions, and replaces the production gallery with 11 new photos. Each new photo is resized to 1200 px wide and saved as an optimised WebP; the large originals stay local only in `assets/`.
- `v1.0G` — uses the manufacturing-experience photo as the production cover and reorders the production gallery.
- `v1.0H` — shows the three office photos in a single row.
- `v1.0I` — switches the factory photo to an optimised 147 KB JPEG.
- `v1.0J` — replaces the homepage hero illustrations with cartoon artwork: a cheese fan (top left), a cartoon night-light character (top right), a blue animal lamp (bottom left) and a handheld fan (bottom right, tilted with a slow sway). The cartoons are transparent WebP files in `assets/`; the original AI-generated JPGs stay local only. Also repositions the `OEM / ODM`, `18+ years experiences` and `280+ products` badges.
- `v1.0K` — adds a year-collapsible trade-show timeline to `about/tradeshows/` listing all 15 shows since 2019 (HKTDC Toys &amp; Games Fair, HKTDC Electronics Fair Spring/Autumn and Hong Kong Mega Show) with date, venue and booth number, plus a `View our HKTDC profile` button linking to the HKTDC supplier store. The photo gallery below is now titled `Booth Highlights` / `All the cool moments from all the fairs`.
- `v1.0L` — replaces the office gallery with eight new photos in order, exported at three-quarter of the original pixel size and shown in a compact responsive grid. The office section is renamed `Where Ideas Happen.` with new copy about creativity, focus and collaboration. Right-click saving and dragging are discouraged in the office gallery, while the original uploads stay local only. Also refreshes four trade-show gallery images (`tradeshow-3`, `tradeshow-5`, `tradeshow-banner-1` and `tradeshow-banner-2`) as 1200 px wide WebP files to match the other fair photos.
- `v1.0M` — adds `products/`, a catalogue of all 245 products from the previous website, grouped into portable fans, desktop fans, mini lamps, desktop lamps and a small lifestyle selection. Products keep their old-site item number, size, packaging, carton, age, colour and delivery details in an accessible detail dialog, with family filters and a live result count. Thumbnails are 600 px WebP files in `assets/catalog/`; the original JPGs stay local only. The homepage products section and the About pages now link to the catalogue.
- `v1.0N` — keeps products that the old site listed in several families visible in every relevant filter, but shows products whose main family matches the selected filter first.
- `v1.0O` — adds a Products dropdown to the main navigation on every page (All Products, New Products, Best Sellers). The catalogue shows 36 products per page with numbered pagination, and the New Products (36 newest designs) and Best Sellers (36 curated classics, nine per family) views use `?view=new` and `?view=best`. The homepage `Ordering & shipping` FAQ is rewritten for B2B buyers (MOQ, samples, quotation, production lead time, payment terms, shipping terms, export documents and test reports, packaging customization, pre-shipment inspection, after-sales). Footer copyright now reads `WAXSAM Industrial Co., Ltd.` on all pages.
- `v1.0P` — replaces all 245 catalogue product images with updated versions carrying the `WAXSAM Industries Co., Ltd.` watermark. Thumbnails remain 600 px WebP files in `assets/catalog/`, and the original JPGs stay local only.
- `v1.0Q` — makes the Products dropdown easier to hit: 44 px rows, a wider menu and an invisible bridge over the gap between the trigger and the menu, so the menu no longer closes while the pointer crosses it. The catalogue filters now show only the five product families (Portable fans, Desktop fans, Mini lamps, Desktop lamps, Lifestyle) under a `5 product families` label; tapping an active family again clears the filter. The hero meta now reads `5 product families`.
- `v1.0R` — adds a Quality dropdown to the main navigation (QC Process, Safety Testing, Factory Audit & Compliance, Certifications) and five new pages under `quality/`: an overview plus one page per topic, covering the QC checkpoints, market safety testing, buyer audits and the compliance documents available per order. The QC Process hero uses a short muted factory video background (blurred under a light overlay, compressed to 396 KB H.264 in `assets/video/`).
- `v1.0S` — adds market badges (EN71/CE/REACH/RoHS, ASTM/CPSIA/Prop 65, UKCA/RoHS, AS/NZS 8124/RCM) to the Safety Testing cards, an 18-report test carousel on Safety Testing and a 3-document audit carousel (amfori BSCI, SMETA/Sedex, NBCUniversal waiver) on Factory Audit & Compliance. Images are optimised WebP in `assets/certificates/`.
- `v1.0T` — restores the QC Process hero video after it was lost when the Quality pages were regenerated. The video hero is now part of the page generator, so it survives future rebuilds.
- `v1.0U` — replaces the amfori BSCI audit image (`assets/certificates/audit-01.webp`) with the newly uploaded original. The image content is unchanged; it is only converted to WebP at its original 848 × 1216 size.
- `v1.0V` — links the eight homepage product cards and the hero CTA to `products/`. Adds `sitemap.xml` and `robots.txt`, canonical tags on every page, shareable product deep links (`products/?product=<slug>` with a Copy link button), and English keyword copy on the trade-show page.
- `v1.0W` — adds the Bing Webmaster Tools verification file (`BingSiteAuth.xml`) to the site root.
- `v1.0X` — unifies the company identity across the site: the legal name `Waxsam Industries Co., Ltd.` is used everywhere, manufacturing is described as our own 20,000 m² Shantou factory plus specialised partner capacity, product counts are `245 product lines · 5 product families`, the header brand text no longer reads as `WAXSAMFAN`, the homepage H1 includes the brand, and the About page opens with an entity line. Also adds the LinkedIn company link to every footer.
- `v1.0Y` — adds the buyer-answer layer: `/oem-odm/`, `/pricing/` (MOQ and FOB price bands), a sourcing guide, four family hubs under `/fans/` and `/lamps/`, `/about/company/` and `/faq/`. Generates 245 individual product pages at `/products/<slug>/` with Product and BreadcrumbList structured data, adds Organization and FAQPage JSON-LD to the homepage, explicit AI-crawler rules in `robots.txt`, `llms.txt`, native data tables and a 266-URL sitemap.
- `v1.0Z` — tidies the product dialog actions: the inquiry button takes a full row and Copy link / View full page sit side by side underneath.
- `v1.1A` — points each homepage product card to its matching family hub (`/fans/portable/`, `/fans/desktop/`, `/lamps/mini/`, `/lamps/desktop/`) instead of the catalogue index.
- `v1.1B` — adds direct category CTAs on the homepage hero, turns the homepage Fans / Lamps filter buttons into real category links, adds a category entry band to `/about/tradeshows/` and `/pricing/`, and replaces the mailto inquiry form with a `POST /api/inquiry` Cloudflare Worker endpoint (Web3Forms or Resend via secrets) plus a WhatsApp fallback link.
- `v1.1C` — sets the public Web3Forms access key in `wrangler.jsonc` vars so the inquiry endpoint can deliver mail without a secret-put step.
