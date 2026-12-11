# North Legon Little Campus — website revamp

A clean, modern, fully responsive replacement for the school's current site at
`https://www.nllittlecampus.edu.gh` (Joomla 3, PHP 7.4, **expired TLS certificate** —
which is why browsers flag it as "not secure").

Static HTML/CSS/JS. No build step, no framework, no dependencies.

---

## Why the old site is flagged "not secure"

The origin serves an expired Let's Encrypt certificate:

```
subject=CN=nllittlecampus.edu.gh
issuer=C=US, O=Let's Encrypt, CN=R3
verify error:num=10:certificate has expired
```

`curl https://www.nllittlecampus.edu.gh` fails with exit code 60 (cert verification).
This revamp is served over Vercel's managed TLS, so the warning disappears.

---

## Content

**Every fact, figure, date, name, subject list and contact detail on this site was taken
from the school's own website.** Nothing has been invented. Where the school has not
published something, the page shows a clearly-marked placeholder rather than filler.

Sources used:

| Section | Source page |
|---|---|
| School profile, vision, mission, accreditation | `/index.php/pages` (About Us) |
| Location, facilities, subjects | `/index.php/2013-01-31-07-20-51` (School Info) |
| Curriculum / assessment table | `/index.php/curriculum` |
| Pre-School department | `/index.php/department` |
| Primary department | `/index.php/primary-department` |
| Secondary department | `/index.php/secondary-department` |
| Admissions, documents, fees | `/index.php/features` |
| Policies (enrolment, uniforms, reports, counselling, houses) | `/.../2016-06-30-06-47-24` |
| Academic calendar | `/.../2016-06-30-06-46-14` |
| FAQs | `/index.php/pages/2016-06-30-06-35-56` |
| Clubs | `/index.php/pages/2016-07-04-19-22-22` |
| Teaching staff | `/index.php/pages/2016-06-30-06-28-21` |
| Contact details, email addresses | `/index.php/joomla` (Contact) |
| Photos | Phoca Gallery albums + the old homepage slider |
| Logo, Cambridge logo | `/images/logo_updateFinal.jpg`, `/images/cambridge_newlogo.png` |
| PDF forms | Phoca Download (`assets/docs/`) |

### Details the school still needs to confirm

The page reads as finished throughout — these are the points where the school's own site
publishes nothing, so the copy routes the reader to the office instead of inventing facts.
Send these over and they can be filled in properly:

1. **Fee schedule** — no amounts are published anywhere on the current site, so the
   admissions card points parents to the school office. **No figures were invented.**
2. **Term dates** — the latest calendar the school published is 2023/2024. Rather than
   show stale dates as if current, the calendar shows the real shape of the year
   (three terms, mid-term breaks, Christmas programme, July graduation).
3. **Exact map pin** — no street address or GPS coordinates are published, so the map
   points at North Legon with the CEM landmark the school itself uses.
4. **Contact form endpoint** — see below; currently composes an email.
5. **News / announcements** — the only item on the old site is "Admissions Open 2021/2022",
   which is stale, so no news section was built.

Also worth confirming: the old site's **Management** page names no one — it says only
"The Directors are responsible for the formulation of strategic, administration and
financial policies for the school" — so no leadership section was built.

---

## Brand

Taken from the school crest and the site's active Joomla colour preset (`preset5.css`):

| Token | Value | Source |
|---|---|---|
| `--brand` | `#f56600` | crest orange / site accent |
| `--brand-700` | `#c25100` | site hover accent |
| `--ink` | `#17120e` | crest black |
| `--crest-red` | `#d4332a` | crest outline |

Motto: **Trust and Excellence** (from the crest banner).
Fonts: Fraunces (display) + Plus Jakarta Sans (body).

Logo assets were extracted from the school's JPEG logo and converted to transparent PNG
(`logo-lockup.png`, `logo-mark.png`) plus favicons.

---

## Contact form

Static hosting has no backend, so the form composes an email to
`info@nllittlecampus.edu.gh` via `mailto:`.

To receive submissions on the site instead, set one constant in
[`assets/js/main.js`](assets/js/main.js):

```js
var ENDPOINT = 'https://formspree.io/f/xxxxxxx';   // or Basin, Web3Forms, etc.
```

The form will then POST JSON and show inline success/error states. No other change needed.

---

## Structure

```
index.html              all sections, semantic landmarks, JSON-LD School schema
assets/css/styles.css   design system + responsive rules (no framework)
assets/js/main.js       nav, gallery + lightbox, scroll reveal, scroll spy, form
assets/img/             hero (3 widths), gallery/, campus/, logos, favicons
assets/docs/            the school's registration + medical consent PDFs
vercel.json             security headers + asset caching
robots.txt, sitemap.xml
```

## Accessibility & performance

- Skip link, semantic landmarks, labelled form fields, `aria-invalid` on validation.
- Keyboard-operable lightbox (Esc / ← / →) with focus trap and focus restore.
- Scroll animations are opt-out via `prefers-reduced-motion`, and are applied only when
  JavaScript is available — with JS off, all content is visible.
- WebP with JPEG fallback via `<picture>`, lazy loading below the fold, hero preloaded,
  explicit `width`/`height` on images to avoid layout shift.
- Print stylesheet.
- Verified: no console errors, no failed requests, no horizontal overflow at 360/390/768px.

## Local development

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deployment

Deployed on Vercel as a static site at https://nllittlecampus-revamp.vercel.app. `vercel.json` adds HSTS, `X-Content-Type-Options`,
`X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and immutable caching for
`/assets/*`.

To point the real domain at this site, add `nllittlecampus.edu.gh` and
`www.nllittlecampus.edu.gh` as domains in the Vercel project and update the DNS records.
Vercel issues and renews the TLS certificate automatically, which permanently fixes the
"not secure" warning.
