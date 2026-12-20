# Design — GEC Sem-3 Study Archive

Locked design system. Future Hallmark runs read this file first; pages defer
to it. Amend intentionally — `tokens.css` is the runtime source of truth.

## System
- Genre · editorial
- Macrostructure · Ecosystem Index
- Theme · custom (archival warmth · collegiate · hand-set · deliberate)
- Axes · light / roman-serif / warm oxide red
- Audience · GEC Semester 3 Computer Engineering students
- Use · find, preview, and download course materials
- Structure · compact masthead, single semester hero (edition + title + lede), course register, recent files, quick filters
- Navigation · N6 newspaper masthead; preserve bottom-navigation order
- Footer · Ft4 dense colophon
- Enrichment · none; typography and real course data carry the page

## Tokens
`tokens.css` is canonical. It contains paired light/dark palettes, semantic
spacing, type scale, motion, and component tokens.

```css
:root {
  --color-paper: oklch(97% 0.012 72);
  --color-paper-2: oklch(95% 0.014 72);
  --color-paper-3: oklch(92% 0.018 72);
  --color-ink: oklch(20% 0.014 45);
  --color-ink-2: oklch(33% 0.014 52);
  --color-muted: oklch(43% 0.015 63);
  --color-rule: oklch(83% 0.018 68);
  --color-accent: oklch(47% 0.16 27);
  --color-accent-ink: oklch(98% 0.008 72);
  --color-focus: oklch(50% 0.17 27);

  --font-display: "Newsreader", ui-serif, Georgia, serif;
  --font-body: "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif;
  --font-code: "JetBrains Mono", ui-monospace, monospace;

  --space-3xs: 0.125rem;
  --space-2xs: 0.25rem;
  --space-xs: 0.5rem;
  --space-sm: 0.75rem;
  --space-md: 1rem;
  --space-lg: 1.5rem;
  --space-xl: 2.5rem;
  --space-2xl: 4rem;

  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in: cubic-bezier(0.7, 0, 0.84, 0);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --dur-fast: 180ms;
  --dur-med: 240ms;
  --dur-long: 320ms;

  --radius-card: 0;
  --radius-input: 2px;
}
```

## CTA voice
- Primary · oxide-red fill · square corners · compact, single-line labels
- Secondary · paper surface and hairline border
- Focus · visible oxide-red ring; never animated

## Motion stance
- Motion-cut for the editorial page; interaction feedback stays brief.
- Reduced motion · spatial transitions collapse to ≤150ms.
- Preserve visible hover, focus, active, disabled, loading, error, and success states.

## Exports

### Tailwind v4 `@theme`
```css
@theme {
  --color-paper: oklch(97% 0.012 72);
  --color-paper-2: oklch(95% 0.014 72);
  --color-ink: oklch(20% 0.014 45);
  --color-accent: oklch(47% 0.16 27);
  --font-display: "Newsreader", ui-serif, Georgia, serif;
  --font-body: "IBM Plex Sans", ui-sans-serif, system-ui, sans-serif;
  --font-code: "JetBrains Mono", ui-monospace, monospace;
  --spacing-sm: 0.75rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --radius-card: 0;
  --radius-input: 2px;
}
```

### DTCG `tokens.json`
```json
{
  "$schema": "https://design-tokens.github.io/community-group/format/",
  "color": {
    "paper": { "$value": "oklch(97% 0.012 72)", "$type": "color" },
    "paper-2": { "$value": "oklch(95% 0.014 72)", "$type": "color" },
    "ink": { "$value": "oklch(20% 0.014 45)", "$type": "color" },
    "accent": { "$value": "oklch(47% 0.16 27)", "$type": "color" }
  },
  "font": {
    "display": { "$value": "Newsreader, ui-serif, Georgia, serif", "$type": "fontFamily" },
    "body": { "$value": "IBM Plex Sans, ui-sans-serif, system-ui, sans-serif", "$type": "fontFamily" },
    "code": { "$value": "JetBrains Mono, ui-monospace, monospace", "$type": "fontFamily" }
  }
}
```

### shadcn/ui CSS variables
```css
:root {
  --background: 97% 0.012 72;
  --foreground: 20% 0.014 45;
  --card: 95% 0.014 72;
  --card-foreground: 20% 0.014 45;
  --popover: 95% 0.014 72;
  --popover-foreground: 20% 0.014 45;
  --primary: 47% 0.16 27;
  --primary-foreground: 98% 0.008 72;
  --secondary: 92% 0.018 72;
  --secondary-foreground: 33% 0.014 52;
  --muted: 83% 0.018 68;
  --muted-foreground: 43% 0.015 63;
  --border: 83% 0.018 68;
  --input: 83% 0.018 68;
  --ring: 50% 0.17 27;
  --radius: 0.125rem;
}
```
