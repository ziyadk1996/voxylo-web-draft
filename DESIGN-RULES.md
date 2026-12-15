# VOXYLO design rules (strict)

These rules are enforced by `assets/css/tokens.css` and `assets/css/global.css`.
`global.css` loads last on every page, so a page's own `<style>` cannot override them.
When you add a page or section, follow these rules exactly. Do not invent new values.

## 1. Colour

| Use | Token | Value |
|---|---|---|
| Page background | `--color-bg` | `#FFFFFF` |
| Alternate section background | `--color-bg-alt` | `#F5F8F2` |
| Small tinted chip / note / number badge | `--color-surface-tint` | `#ECF3E4` |
| Dark section (max **one** per page) | `--color-dark` | `#004A40` |
| Footer | `--brand-teal-ink` | `#003D35` |
| Primary button, links, emphasis | `--color-primary` | `#006A5E` |
| Lime: decoration and buttons on dark only | `--brand-lime` | `#8DBF58` |

**Rules**
- Section backgrounds go in this order only: white → alt → white … plus at most one dark section. No other greens as section backgrounds.
- Never put body text in lime on a light background. For lime as text use `--color-accent-text` (`#4D7A1F`) on light and `--color-accent-on-dark` (`#C8E6A4`) on dark.

## 2. Text contrast (WCAG 2.1 AA)

- Body text (under 24px, or under 18.66px if bold): contrast **≥ 4.5 : 1**.
- Large text (24px or more, or 18.66px bold): contrast **≥ 3 : 1**.
- Allowed text colours:

| On | Text | Ratio |
|---|---|---|
| White / alt | `--color-text` `#0B2B26` | 15.1 / 14.1 |
| White / alt | `--color-text-muted` `#4F625C` | 6.5 / 6.1 |
| White / alt | `--color-primary` `#006A5E` | 6.5 / 6.1 |
| Dark / teal / footer | `#FFFFFF` | 6.5 – 12.2 |
| Dark / teal / footer | `--color-text-muted-on-dark` `#D3E3DC` | 4.9 – 9.2 |
| Dark / teal / footer | `--color-accent-on-dark` `#C8E6A4` | 4.75 – 8.9 |

- White text on a photo needs a dark overlay that reaches at least `rgba(6,40,35,.75)` behind the text.
- The smallest text size is **12px**.

## 3. Typography

- One font: **Plus Jakarta Sans**, self-hosted.
- Hero `h1`: `--fs-display`, 34 → 48px, **max 3 lines**. A hero heading over 60 characters gets `class="is-long"` (30 → 38px).
- Section `h2`: `--fs-h2`, 28 → 40px, max 3 lines.
- `h3`: 20 → 24px. Body: 16px, line-height 1.65. Lead paragraph: 17 → 19px.
- Eyebrow label: 12px, uppercase, bold, teal. **No dash line in front.**

## 4. Spacing

- Padding, margin and gap use only: **4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 56 · 64 · 80 · 96 · 120 px**.
- Every section's vertical padding is `--section-y` (64 → 96px).
- Card padding: 24px (32px for large cards). Gap between cards: 16px or 24px.
- Page width: 1180px max, with 24px side gutters (16px on phones).

## 5. Corners and shadows

| Element | Radius |
|---|---|
| Buttons, chips, pills, the header bar | `999px` (pill), always |
| Cards, images, panels | `18px` (`--radius-lg`) |
| Menus, notes, inputs | `12px` (`--radius`) |
| Small chips inside cards | `8px` (`--radius-sm`) |

- **No sharp (0px) corner** on any button, card, image, box or input.
- Shadows: `--shadow-sm` on cards and `--shadow-hover` on hover and floating notes. No other shadows.

## 6. Components

- **Card**: white, 1px `--color-border`, radius 18px, `--shadow-sm`. On hover it moves up 3px with `--shadow-hover` and a teal border. No coloured top or left accent bars.
- **Numbers in steps and lists**: a 32px round badge (tint background, teal 13px number). Never a big coloured numeral.
- **Images**: every content photo has radius 18px and `--shadow-hover`. A photo inside a card is clipped by the card.
- **Hero note card**: overlaps the photo's left edge by **64px only**. On phones it sits under the photo, overlapping its bottom by 32px.
- **Proof strip** (under the hero): one white card with dividers. Each item is a label (12px, lime-dark, uppercase) above a value (16px, semibold).
- **CTA above the footer**: the gradient card (`.cta-band > .wrap > .cta-card`). Lime main button, outline second button.
- **Mega menu**: every dropdown has columns of `vx-head` + plain links, plus one gradient feature card. No icons and no descriptions.
- **Header**: a floating white pill, 64px tall (58px once scrolled), 12px from the top.

## 7. Motion

- Sections fade up 16px over 0.6s once (`.reveal`). Cards and buttons lift on hover over 0.2s. Menus slide in 6px over 0.2s.
- Nothing else moves. All motion is off when the visitor has "reduce motion" turned on.

## 8. Content

- No email addresses visible anywhere. Contact goes through `/contact/`.
- `[confirm: …]` placeholders show highlighted in yellow and are listed by `node build.js`. Replace them before launch.
