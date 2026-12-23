# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** KRobo
**Generated:** 2026-12-23 20:29:05
**Category:** Digital Products/Downloads

---

## Global Rules

### Color Palette

| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary / cobalt | `#2855D9` | `--color-primary` |
| On Primary | `#FFFFFF` | `--color-on-primary` |
| Secondary / deep teal | `#116C67` | `--color-secondary` |
| On Secondary | `#FFFFFF` | `--color-on-secondary` |
| Accent / pale mint | `#D9F0EA` | `--color-accent` |
| On Accent | `#172333` | `--color-on-accent` |
| Background | `#F7F9FC` | `--color-background` |
| Foreground / ink | `#172333` | `--color-foreground` |
| Card | `#FFFFFF` | `--color-card` |
| Card Foreground | `#172333` | `--color-card-foreground` |
| Muted | `#EDF2F7` | `--color-muted` |
| Muted Foreground | `#4D5B6C` | `--color-muted-foreground` |
| Border | `#D6DFEA` | `--color-border` |
| Destructive | `#B42318` | `--color-destructive` |
| On Destructive | `#FFFFFF` | `--color-on-destructive` |
| Ring | `#2855D9` | `--color-ring` |

Dark mode uses `#111A26` for the canvas, `#1B2736` for surfaces, `#F2F5F9` for primary text, and `#AEBAC8` for secondary text. Keep cobalt and teal for actions and status, not large background fills.

**Color Notes:** A precise, light workbench for showing real digital products. Cobalt marks the primary action; teal is reserved for secondary actions and successful states. Avoid the default neon-on-black developer aesthetic.

### Typography

- **Heading Font:** Space Grotesk
- **Body Font:** DM Sans
- **Mood:** precise, calm, technical, Vietnamese-friendly
- **Google Fonts:** [Space Grotesk + DM Sans](https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&display=swap)

Use the Vietnamese glyph subsets and a system sans-serif fallback when configuring the fonts. In Next.js, self-host with `next/font` to avoid layout shift.

**CSS Import reference:**
```css
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
```

### Spacing Variables

| Token | Value | Usage |
|-------|-------|-------|
| `--space-xs` | `4px` / `0.25rem` | Tight gaps |
| `--space-sm` | `8px` / `0.5rem` | Icon gaps, inline spacing |
| `--space-md` | `16px` / `1rem` | Standard padding |
| `--space-lg` | `24px` / `1.5rem` | Section padding |
| `--space-xl` | `32px` / `2rem` | Large gaps |
| `--space-2xl` | `48px` / `3rem` | Section margins |
| `--space-3xl` | `64px` / `4rem` | Hero padding |

### Shadow Depths

| Level | Value | Usage |
|-------|-------|-------|
| `--shadow-sm` | `0 1px 2px rgba(23,35,51,0.06)` | Small floating controls |
| `--shadow-md` | `0 8px 24px rgba(23,35,51,0.10)` | Menus and dialogs only |
| `--shadow-lg` | `0 16px 40px rgba(23,35,51,0.14)` | Confirmation dialogs |

Product and project surfaces use whitespace, a fine border, and real screenshots instead of a generic shadow on every card.

---

## Component Specs

### Buttons

```css
/* Primary Button */
.btn-primary {
  background: #2855D9;
  color: #FFFFFF;
  padding: 12px 24px;
  border-radius: 6px;
  font-weight: 600;
  transition: background-color 160ms ease, color 160ms ease;
  cursor: pointer;
}

.btn-primary:hover {
  background: #1F45B8;
}

/* Secondary Button */
.btn-secondary {
  background: transparent;
  color: #2855D9;
  border: 1px solid #2855D9;
  padding: 12px 24px;
  border-radius: 6px;
  font-weight: 600;
  transition: all 200ms ease;
  cursor: pointer;
}
```

### Cards

```css
.card {
  background: #FFFFFF;
  border: 1px solid #D6DFEA;
  border-radius: 8px;
  padding: 24px;
  transition: border-color 160ms ease;
}

.card:hover {
  border-color: #2855D9;
}
```

### Inputs

```css
.input {
  padding: 12px 16px;
  border: 1px solid #E2E8F0;
  border-radius: 6px;
  font-size: 16px;
  transition: border-color 200ms ease;
}

.input:focus {
  border-color: #2855D9;
  outline: 3px solid #2855D9;
  outline-offset: 2px;
}
```

### Modals

```css
.modal-overlay {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
}

.modal {
  background: #FFFFFF;
  border: 1px solid #D6DFEA;
  border-radius: 8px;
  padding: 32px;
  box-shadow: var(--shadow-xl);
  max-width: 500px;
  width: 90%;
}
```

---

## Style Guidelines

**Style:** Product workbench

**Keywords:** Minimal, technical, editorial, image-led, quiet grid, clear hierarchy

**Best For:** A creator's portfolio and a small shop for real website templates and tools

**Key Effects:** 48-64px section spacing on desktop, 24-32px on mobile, restrained 160ms color transitions, no autoplay or parallax. Respect `prefers-reduced-motion`.

### Page Pattern

**Pattern Name:** Portfolio workbench

- **Conversion Strategy:** Make the work and product previews easy to inspect, then offer a direct next step.
- **CTA Placement:** One primary action in the hero; purchase actions appear with their products.
- **Section Order:** Intro > Featured products > Selected projects > Purchase steps > FAQ > Contact.
- **Layout:** Left-align content in a 12-column grid. Use asymmetrical editorial groupings on wide screens; collapse to one column at 360px. Show actual product/project imagery, not decorative gradients or invented metrics.
- **Product listing:** Search and filters remain visible and keyboard-accessible. Product previews carry the visual weight; avoid a wall of identical cards.
- **Content integrity:** Until the owner supplies bio, skills, projects, product details, prices, and testimonials, render `[CẦN BỔ SUNG]` or an honest empty state. Never invent work, reviews, customer counts, or achievements.
- **Accessibility:** Normal text contrast at least 4.5:1; visible focus; semantic headings and form labels; keyboard operation; reduced-motion support; no horizontal overflow from 360px up.

---

## Anti-Patterns (Do NOT Use)

- ❌ Generic funnel steps replacing the requested portfolio and storefront
- ❌ Invented testimonials, project results, customer counts, prices, or credentials
- ❌ Product cards without a real screenshot or an honest placeholder
- ❌ One shadow, gradient, or rounded-card treatment applied to every section

### Additional Forbidden Patterns

- ❌ **Emojis as icons** — Use SVG icons (Heroicons, Lucide, Simple Icons)
- ❌ **Missing cursor:pointer** — All clickable elements must have cursor:pointer
- ❌ **Layout-shifting hovers** — Avoid scale transforms that shift layout
- ❌ **Low contrast text** — Maintain 4.5:1 minimum contrast ratio
- ❌ **Instant state changes** — Always use transitions (150-300ms)
- ❌ **Invisible focus states** — Focus states must be visible for a11y

---

## Pre-Delivery Checklist

Before delivering any UI code, verify:

- [ ] No emojis used as icons (use SVG instead)
- [ ] All icons from consistent icon set (Heroicons/Lucide)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard navigation
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px
- [ ] No content hidden behind fixed navbars
- [ ] No horizontal scroll on mobile
