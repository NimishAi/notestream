# Theme and typography reference: frontendmasters.com

Extracted from the public site's stylesheets (`cdn.master.dev/assets/fm-md/js/core.*.css` and `design-system-additional.*.css`), fetched on 2026-12-19.

**Use:** a reference for how a mature learning site organizes its design tokens, and a starting point for the look of this app. **Do not** copy the brand: the names, logo, red accent, and course-category colors belong to Frontend Masters. For notestream, take the structure (tokens, scales, light and dark pairs) and choose our own palette.

Machine-readable tokens: [`tokens.json`](tokens.json).

## How the site is themed

- Colors are CSS custom properties. Semantic names (`--bg-color`, `--btn-bg`, `--border-color`) point to raw palette names (`--fm-gray-0`, `--ds-red-600`).
- Dark and light are paired with `light-dark(light, dark)`, so one token gives both modes.
- Base font size is 16px with `line-height: normal`; paragraphs use `line-height: 1.4`.
- No web fonts are loaded. Text uses the **system UI font stack**, so the page looks native on every platform.

## Color

### Palette (raw values)

| Group | Tokens | Values |
|---|---|---|
| Brand red | `--fm-red-1`…`--fm-red-6` | `#c02d28`, `#d4312b`, `#fc706b`, `#e58480`, `#ff0d05`, `#ff3e38` |
| Brand orange | `--fm-orange-1`…`--fm-orange-3` | `#c95018`, `#e6682d`, `#e66225` |
| Blue | `--fm-blue-1`…`--fm-blue-4` | `#2f6fef`, `#0a57a3`, `#132c51`, `#39baff` |
| Green | `--fm-green-1`…`--fm-green-3` | `#04ba71`, `#00db83`, `#1cffa4` |
| Gray (dark scale) | `--fm-gray-0`…`--fm-gray-8` | `#111`, `#222`, `#333`, `#3e3e3e`, `#8a8a8a`, `#aaa`, `#ccc`, `#d9d9d9`, `#e6e6e6` |
| Design system neutrals | `--ds-neutral-0`…`--ds-neutral-1000` | `#fff`, `#f9fafb`, `#f3f4f6`, `#e5e7eb`, `#d1d5db`, `#90a3af`, `#6b7280`, `#4b5563`, `#3a4350`, `#2c3440`, `#222832`, `#1a1e24`, `#111419` |
| Design system scales | `--ds-red-300`…`700`, `--ds-blue-500`…`700`, `--ds-green-500`…`700`, `--ds-purple-400`…`700`, `--ds-orange-500`…`700` | see `tokens.json` |

### Semantic roles (light / dark)

| Role | Token | Light | Dark |
|---|---|---|---|
| Page background | `--bg-color` | `#fff` | `#111` |
| Text | `--color` | `#111` | `#e6e6e6` |
| Border | `--border-color` | `#e6e6e6` | `#3e3e3e` |
| Primary button | `--btn-bg` | `#c02d28` | `#c02d28` |
| Primary button hover | `--btn-bg-hover` | `#d4312b` | `#d4312b` |
| Primary button text | `--btn-text` | `#000` | `#fff` |
| Link | `--fm-text-link-dark` | `#fc706b` | `#fc706b` |
| Link hover | `--fm-text-link-hover-dark` | `#e58480` | `#e58480` |
| Form error | `--fm-form-error` | `#ff3e38` | `#ff3e38` |
| Disabled | `--fm-btn-disabled` | `#8a8a8a` | `#8a8a8a` |

### Shadows

| Token | Value |
|---|---|
| `--fm-shadow-light` | `0 5px 10px 5px rgba(0,0,0,.1)` |
| `--fm-shadow-medium` | `0 5px 10px 5px rgba(0,0,0,.2)` |
| `--fm-shadow-strong` | `0 5px 10px 5px rgba(0,0,0,.3)` |

### Gradients (dark surfaces)

`--fm-gradient-1` to `--fm-gradient-5` use near-black and gray stops, for example `linear-gradient(90deg, #1f1f1f 0.04%, #101010)`.

## Typography

| Token | Value |
|---|---|
| `--fm-font-sans` | `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, ...` |
| `--fm-font-mono` | `ui-monospace, Menlo, Monaco, "Cascadia Mono", ...` |

**Size scale (px):** 12, 14, 16, 18, 24, 28, 36, 48.

**Weights:** light 300, regular 400, medium 500, semi-bold 600, bold 700, extra-bold 800.

**Body:** 16px, `line-height: normal`. **Paragraphs:** `line-height: 1.4`, 12px vertical margin.

**Links:** no underline, inherit color, regular weight.

## Spacing and shape

- **Spacing scale (px):** 6, 8, 12, 16, 18, 24, 36, 48, 64, 78.
- **Radius:** small 4px (buttons use small), medium 8px, large 16px.
- **Layout widths:** content max 1248px (1440px at wide breakpoints); reading widths 496, 658, 896, 1140px.
- **Header height:** 96px.
- **Desktop margin:** 48px.

## Motion

- Fade transitions: `--fade-speed: 0.3s`.

## Applying this to notestream

1. **Keep the structure:** semantic tokens (`bg`, `text`, `border`, `primary`, `danger`) mapped to raw palette values, with a light and a dark value for each.
2. **Use the system font stack** for body text. It's already the default in React Native; keep it unless a brand font is chosen.
3. **Use the size and spacing scales** above as a starting point (for example 12, 14, 16, 18, 24, 28, 36) so screens stay consistent.
4. **Choose our own accent colors.** Frontend Masters uses red for primary actions; notestream should pick its own.
5. **Check contrast.** For text on each background, aim for WCAG AA (4.5:1 for body text, 3:1 for large text).
6. **Map into code** in one module (for example `src/shared/theme.ts`), and import it everywhere. The login feature currently hard-codes colors in `src/features/auth/components/ui.tsx`; move them there when the theme exists.

## Source

- Stylesheets: `https://cdn.master.dev/assets/fm-md/js/core.4a673c5342.css` and `.../core/design-system-additional.931b0ad560.css`.
- Site: `https://frontendmasters.com/`.
