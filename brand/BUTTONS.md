# One Team US — Button system

Shared styles: [`buttons.css`](buttons.css). Load it after [`brand-colours.css`](brand-colours.css).

```html
<link rel="stylesheet" href="../brand/brand-colours.css">
<link rel="stylesheet" href="../brand/buttons.css">
```

## Which one to use

| Need | Use | Example |
|---|---|---|
| The single most important action in a section | `.btn.btn--primary` | Start Project, Contact Us, Book a Discovery Call, Subscribe |
| A real alternative to the primary | `.btn.btn--secondary` | Book a Quick Meet, Schedule a call |
| A low-emphasis control that still needs button behaviour | `.btn.btn--tertiary` | Optional form actions (use sparingly) |
| Navigation to more content | `.text-link` (not a button) | Service card links, "Explore Our Work", "Explore Client Reviews" |

Rules:
- One primary per section. Add a secondary only if there is a genuine second action.
- Use `<a>` for navigation and `<button>` for actions. Never a clickable `<div>`.
- Don't change a CTA's label, destination or tracking when restyling it.

## Sizes

| Class | Height | Use |
|---|---|---|
| `.btn--compact` | 40px | Desktop navbar |
| (none) | 48px | Default: hero, forms, mobile menu, mobile bars |
| `.btn--large` | 56px | A section's main conversion button |
| `.btn--block` | full width | Narrow layouts |

Pairs: wrap in `.btn-group`; add `.btn-group--stack-mobile` to stack full-width under 600px.

## Light and dark surfaces

Light is the default. Add `.surface-dark` to any navy container, and secondary text, outlines, text-link colours and the focus ring switch automatically.

| Token | Light surface | Dark surface |
|---|---|---|
| Secondary text | Deep Navy | White |
| Secondary border | `#2E9A20` (3.4:1 on light grey) | Brand green at 70% |
| Text link | Forest Green `#037305` | Brand green |
| Focus ring | Forest Green | Brand green |

Brand green `#4FCD3A` is only 1.9:1 against light grey, so it is not used as a button outline on light surfaces.

## States

| State | How to trigger | Primary | Secondary |
|---|---|---|---|
| Hover | — | `#43B932`, lifts 1px | Faint green tint, stronger border |
| Pressed | — | `#38A82A`, no lift | Stronger tint |
| Focus | keyboard | 2px ring, 3px offset | same |
| Disabled | `disabled` (button) or `aria-disabled="true"` (link) | Grey fill and text | Grey border and text |
| Loading | `aria-busy="true"` (pair with `disabled` to block repeats) | Label hidden, spinner, same size | same |

Navy text on the primary stays at least 6.2:1 in every state. Transitions are 200ms and are switched off for `prefers-reduced-motion`.

## Arrows

Add `class="btn-arrow"` to a trailing arrow icon (with `aria-hidden="true"`) inside a `.btn` or `.text-link` and it nudges 3px on hover.
