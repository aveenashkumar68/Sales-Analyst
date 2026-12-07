# DESIGN: SalesAnalyst

The UI follows the supplied reference: a dark, card-based dashboard with glowing circular KPI icons, pill-shaped stacked bars, a segmented share bar, and overlapping rounded blocks. The same visual language is applied to the whole app, with a left sidebar.

## 1. Design principles

1. Dark first: near-black canvas with slightly lighter cards.
2. Big numbers, quiet labels: values are large and white, labels small and muted.
3. Four accent colors only: orange-red, yellow, green, purple.
4. Everything is rounded: cards, bars, blocks, buttons.
5. Generous spacing and no borders except on secondary cards and dashed chart guides.

## 2. Design tokens and use stitch mcp

```css
:root {
  /* Surfaces */
  --bg-app: #121212;
  --bg-card: #1c1c1e;
  --bg-card-raised: #232326;
  --border-subtle: #2c2c30;

  /* Text */
  --text-primary: #ffffff;
  --text-secondary: #a1a1a8;
  --text-muted: #6e6e76;

  /* Accents (from the reference) */
  --accent-orange: #ff4a1c;
  --accent-yellow: #ffd02b;
  --accent-green: #3ddc97;
  --accent-purple: #8b5cff;
  --accent-purple-light: #b9a2ff;
  --accent-yellow-light: #ffe27a;

  /* Shape */
  --radius-card: 20px;
  --radius-bar: 14px;
  --radius-pill: 999px;

  /* Spacing scale */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px;
  --space-4: 16px; --space-5: 24px; --space-6: 32px;

  /* Glow for KPI icons */
  --glow-orange: 0 0 24px rgba(255, 74, 28, 0.45);
  --glow-yellow: 0 0 24px rgba(255, 208, 43, 0.40);
  --glow-green: 0 0 24px rgba(61, 220, 151, 0.40);
}
```

## 3. Typography

- Font: a rounded geometric sans such as **Urbanist** (fallback: Outfit, Inter, system-ui).
- Card title: 20px, weight 500.
- KPI value: 32px, weight 500, with a muted "$" prefix style.
- Label: 13px, weight 400, `--text-secondary`.
- Axis and caption text: 12px, `--text-muted`.

## 4. Layout

```
+--------------------------------------------------------------+
| Sidebar (240px)  |  Top bar: page title, dataset name, export |
|                  +--------------------------------------------+
|  Logo            |  Sales statistic card                      |
|  Dashboard       |   - 3 KPI items                            |
|  Upload          |   - Segmented share bar                    |
|  Roles           |   - Chart area + Transactions card         |
|  Quality         +--------------------------------------------+
|  Insights        |  Breakdown card (stepped blocks) | Filters |
|  Export          |                                            |
|                  |                                            |
|  Dataset chip    |                                            |
+--------------------------------------------------------------+
```

- App background `--bg-app`, content padding 24px, card gap 24px.
- Content max width: fluid, with cards in a 12-column grid.

## 5. Sidebar

- Width 240px, background `--bg-card`, rounded 20px, inset 16px from the screen edge.
- Top: logo mark (small rounded square with gradient-free purple fill) and the name **SalesAnalyst**.
- Nav items: Dashboard, Upload, Roles, Quality, Insights, Export. Each has an outline icon (Lucide) and a label.
- Active item: `--bg-card-raised` background, a small purple dot or 3px left accent, white text. Inactive: `--text-secondary`.
- Bottom: a "Current dataset" chip showing file name, rows, and columns.
- Below 900px width: collapses to icons only. Below 640px: becomes a bottom tab bar.

## 6. Components

### 6.1 KPI item (top of Sales statistic card)
- 56px circle icon, solid accent color, soft glow (`--glow-*`), white outline icon inside.
- Label above the value, value large and white.
- Three items in a row: orange (primary metric total), yellow (second metric), green (average).

### 6.2 Segmented share bar
- Three rounded segments, widths proportional to the share of the top 3 dimension values.
- Colors: yellow, green, purple. Above each segment: label, then "share% / value" in muted text.
- Height 6px, fully rounded, 8px gap between segments.

### 6.3 Grouped stacked bar chart (trend)
- Two bars per period: purple stack (dark base, light top) and yellow stack (dark base, light top).
- Bars are rounded capsules (radius 14px), width about 36px, gap about 8px within a group.
- Dashed vertical guide at every group, one dashed horizontal reference line (average).
- Y-axis labels on the left in muted text with a currency or unit prefix. Month labels below.
- Tooltip: `--bg-card-raised`, rounded 12px, accent dot plus value.
- Built with Recharts, using custom rounded bar shapes.

### 6.4 Transactions card
- Outlined card (1px `--border-subtle`, transparent background), radius 20px.
- Title, a muted line such as "4 months", and a large row count (e.g. 242,2K).

### 6.5 Stepped block chart ("Device type" style)
- Left: two or three stat lines (dimension value and its total, large white number).
- Right: three overlapping rounded rectangles in yellow, orange, and purple.
- Heights are proportional to share, and blocks overlap and align to the bottom edge.
- Each block has a small outline icon at the top-left and a percent label.
- Largest share is yellow, second is orange, third is purple.

### 6.6 Filters panel
- Dimension: multi-select dropdown with chips.
- Date: range picker.
- Metric: dual-handle slider.
- Controls use `--bg-card-raised`, rounded 12px, purple focus ring.

### 6.7 Data-quality card
- Small stat tiles (missing values, duplicates, dropped rows) with accent dots, plus a per-column missing-values bar list.

### 6.8 Insights card
- List of short sentences, each with a colored bullet dot, in `--text-primary` over `--text-secondary` detail.

## 7. States

| State | Treatment |
|---|---|
| Loading | Skeleton cards with a subtle pulse (opacity only) |
| Empty (no filter match) | Centered muted message plus "Reset filters" button |
| Error | Card with orange accent icon, message, and Retry |
| Upload dragging | Dashed purple border, brighter card background |

## 8. Pages

1. **Upload**: large drop zone card, file rules text, sample dataset buttons.
2. **Roles**: table of columns with type badge and a role dropdown, a preview of 5 rows, and a "Build dashboard" primary button.
3. **Dashboard**: the layout in section 4.
4. **Quality**, **Insights**, **Export**: single-card pages using the same components.

## 9. Responsive rules

- At 1200px and above: full layout as shown.
- 900 to 1199px: sidebar collapses to icons, KPI row stays three-up.
- Below 900px: KPI items stack, charts go full width, filters move to a slide-over panel.
- Below 640px: sidebar becomes a bottom tab bar.

## 10. Accessibility

- Text contrast of at least 4.5:1 against card backgrounds (check `--text-muted` on small text).
- Do not rely on color alone: charts also have legends and tooltips with labels.
- Keyboard focus ring: 2px purple outline on all interactive elements.
- Charts have an accessible text summary and a "view as table" option.
- Respect `prefers-reduced-motion`.

## 11. Icons and assets

- Icon set: Lucide (outline), 20px in nav, 24px in KPI circles.
- No images or illustrations are required, so the app is lightweight.
