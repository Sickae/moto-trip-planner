# Design System

Moto uses Tailwind CSS with a dark-first design language optimized for long-duration trip planning sessions.

---

## Color Palette

### Primary Colors

| Name | Hex | Tailwind | Usage |
|---|---|---|---|
| Orange 500 | `#f97316` | `orange-500` | Route line, primary buttons, markers, elevation chart, logo accent |
| Orange 400 | `#fb923c` | `orange-400` | Button hover states, highlights |
| Orange 600 | `#ea580c` | `orange-600` | Button active/pressed state |

Orange is the single brand color. It is used consistently across the map (route line color), UI actions (buttons), and data visualizations (elevation chart), creating a visual connection between the map and the interface.

### Neutral Colors (Dark Theme)

| Name | Hex | Tailwind | Usage |
|---|---|---|---|
| Background | `#0f172a` | `slate-900` | Page and sidebar background |
| Surface | `#1e293b` | `slate-800` | Cards, panels, inputs |
| Border | `#334155` | `slate-700` | Dividers, input borders |
| Text Primary | `#f1f5f9` | `slate-100` | Main text |
| Text Secondary | `#94a3b8` | `slate-400` | Labels, hints, secondary info |
| Text Muted | `#475569` | `slate-600` | Placeholder text, disabled states |

### Semantic Colors

| Role | Hex | Tailwind | Usage |
|---|---|---|---|
| Success | `#22c55e` | `green-500` | Start waypoint marker |
| Danger | `#ef4444` | `red-500` | End waypoint marker, error states |
| Warning | `#eab308` | `yellow-500` | Route warnings (future) |
| Info | `#3b82f6` | `blue-500` | Informational messages (future) |

---

## Typography

**Font family:** Inter (Google Fonts, variable font)

| Role | Size | Weight | Tailwind |
|---|---|---|---|
| Logo | 20px | 700 | `text-xl font-bold` |
| Section heading | 14px | 600 | `text-sm font-semibold` |
| Body text | 14px | 400 | `text-sm` |
| Small/label | 12px | 400 | `text-xs` |
| Stat value | 18px | 700 | `text-lg font-bold` |

---

## Spacing

Tailwind's default spacing scale. Key usages:

| Context | Value | Tailwind |
|---|---|---|
| Sidebar padding | 16px | `p-4` |
| Section gap | 16px | `gap-4` or `space-y-4` |
| Component inner padding | 12px | `p-3` |
| Button padding (md) | 8px 16px | `py-2 px-4` |
| Waypoint item padding | 8px | `p-2` |

---

## Component Patterns

### Sidebar Item

```
bg-slate-800  rounded-lg  p-3  mb-2
hover:bg-slate-700  transition-colors
```

### Buttons

**Primary** — used for main actions (Compute Route, Import):
```
bg-orange-500  text-white  rounded-md  px-4 py-2
hover:bg-orange-400  active:bg-orange-600
disabled:opacity-50  disabled:cursor-not-allowed
```

**Secondary** — used for secondary actions (Export):
```
bg-slate-700  text-slate-100  rounded-md  px-4 py-2
hover:bg-slate-600
```

**Ghost** — used for icon buttons (remove waypoint, toggle):
```
text-slate-400  hover:text-slate-100  rounded
transition-colors
```

### Input Fields

```
bg-slate-700  border border-slate-600  rounded-md
text-slate-100  placeholder:text-slate-500
focus:outline-none  focus:ring-2  focus:ring-orange-500
px-3 py-2  text-sm
```

### Position Badges (waypoint markers)

| Position | Background | Text |
|---|---|---|
| Start (S) | `#22c55e` | white |
| End (E) | `#ef4444` | white |
| Intermediate | `#f97316` | white |

Circular, 24×24px, `text-xs font-bold`, centered.

---

## Map Style Guidelines

The MapTiler Outdoor v2 style is chosen specifically for its:
- **Terrain shading** — elevation changes are visible at a glance
- **Road type hierarchy** — scenic roads vs motorways are visually distinct
- **Trail rendering** — footpaths and off-road tracks are shown
- **Contour lines** — visible at zoom 12+, relevant for mountain routing

The orange route line (`#f97316`, 4px) is legible against both light (rural terrain) and dark (city) map backgrounds.

---

## Elevation Panel Design

The elevation panel sits at the bottom of the viewport, overlapping the map. Design goals:
- **Non-blocking** — collapsed by default, expands on user demand
- **Consistent styling** — same dark background + orange accent as the sidebar
- **Information density** — key stats (distance, time, ascent, descent) visible even when collapsed

Chart aesthetic: Area fill with orange-to-transparent gradient matches the route line color, reinforcing that this data corresponds to the orange line on the map.

---

## Clerk Theme Configuration

Clerk's auth components (sign-in, sign-up, user button) are themed to match the dark UI:

```typescript
<ClerkProvider
  appearance={{
    variables: {
      colorPrimary: "#f97316",      // Orange primary
      colorBackground: "#0f172a",   // slate-900
      colorInputBackground: "#1e293b",
      colorText: "#f1f5f9",
    }
  }}
>
```

This ensures Clerk's modals and user button feel native to the app, not like an external widget.

---

## Responsiveness

Phase 1 targets desktop browsers only (≥1024px wide). The layout is not mobile-responsive:
- Sidebar is fixed 320px — does not collapse on narrow viewports
- Map canvas requires sufficient width for planning utility
- Mobile responsiveness is planned for Phase 2+

**Minimum recommended viewport:** 1280×800px
