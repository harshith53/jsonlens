# `<JsonLens>` Props Reference

Full prop surface of `@jsonlens/react`'s `<JsonLens>` component. Every prop here is adjustable live in
the [playground](../apps/playground) props panel, which also generates the matching code.

```tsx
import { JsonLens } from "@jsonlens/react";

<JsonLens data={myJson} theme="dracula" defaultExpandDepth={3} displayDataTypes />;
```

---

## Data

| Prop   | Type                | Default      | Description                             |
| ------ | ------------------- | ------------ | --------------------------------------- |
| `data` | `string \| unknown` | — (required) | JSON string or an already-parsed value. |

## Appearance

| Prop          | Type                                 | Default      | Description                                                               |
| ------------- | ------------------------------------ | ------------ | ------------------------------------------------------------------------- |
| `theme`       | `string`                             | `"github"`   | Theme name: `github`, `dracula`, `nord`, `tokyo-night`. Unknown → github. |
| `fontSize`    | `number`                             | theme's      | Font size in px (overrides the theme).                                    |
| `height`      | `number`                             | `400`        | Viewport height in px (the scroll container).                             |
| `indentWidth` | `number`                             | `16`         | Pixels of indent per depth level.                                         |
| `iconStyle`   | `"triangle" \| "circle" \| "square"` | `"triangle"` | Expand/collapse chevron glyphs.                                           |
| `style`       | `CSSProperties`                      | —            | Custom styles merged onto the root (win over theme defaults).             |
| `className`   | `string`                             | —            | Class on the root element.                                                |

## Structure

| Prop                 | Type              | Default | Description                                                                                                             |
| -------------------- | ----------------- | ------- | ----------------------------------------------------------------------------------------------------------------------- |
| `defaultExpandDepth` | `number`          | `1`     | Expand every container below this depth on load. `0` = collapsed, `1` = root, `Infinity` = all. Overrides `expandRoot`. |
| `expandRoot`         | `boolean`         | `true`  | Expand the root only. Ignored when `defaultExpandDepth` is set.                                                         |
| `sortKeys`           | `boolean`         | `false` | Sort object keys alphabetically (re-parses).                                                                            |
| `rootName`           | `string \| false` | `false` | Label for the root row; `false` hides the root key.                                                                     |

## Display

| Prop                         | Type      | Default | Description                                                                      |
| ---------------------------- | --------- | ------- | -------------------------------------------------------------------------------- |
| `displayDataTypes`           | `boolean` | `false` | Show a small type badge (`str`/`num`/`bool`/…) per row.                          |
| `displaySize`                | `boolean` | `true`  | Show container child counts (`{3}` / `[5]`).                                     |
| `quotesOnKeys`               | `boolean` | `false` | Wrap object keys in quotes.                                                      |
| `collapseStringsAfterLength` | `number`  | `0`     | Truncate string values longer than N chars (`0` = never; full value in `title`). |

## Interaction

| Prop              | Type      | Default | Description                                                           |
| ----------------- | --------- | ------- | --------------------------------------------------------------------- |
| `enableClipboard` | `boolean` | `true`  | Enable copy shortcuts (⌘/Ctrl+C value, ⌘/Ctrl+Shift+C path).          |
| `search`          | `boolean` | `true`  | Show the built-in search bar (⌘/Ctrl+F).                              |
| `overscan`        | `number`  | `8`     | Rows rendered beyond the viewport, each side (virtualization tuning). |

## Callbacks

| Prop       | Type                                              | Description                                                                             |
| ---------- | ------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `onReady`  | `(controller: LensController) => void`            | Fires once after parse with the controller (drive `expandAll`, read `nodeCount`, etc.). |
| `onCopy`   | `(kind: "value" \| "path", text: string) => void` | Fires after a copy action.                                                              |
| `onSelect` | `(node: JsonNode \| null) => void`                | Fires when the selected node changes.                                                   |

---

## Where each prop is implemented

- **Core options** (`data` handling): `sortKeys` → parser; `defaultExpandDepth` / `expandRoot` /
  `theme` → `createLens`.
- **Display options** flow through a `RenderConfig` React context
  ([`config.ts`](../packages/react/src/config.ts)) consumed by `<Node>` — so custom layouts can wrap
  their own components in `RenderConfigContext` too. Overridable via `useRenderConfig()`.
- **Styling** (`style`/`className`) applies to the `<JsonLens>` root; theme variables are set there as
  `--jsonlens-*` custom properties, so `style` can override any of them.

## Custom styling example

```tsx
<JsonLens
  data={data}
  theme="tokyo-night"
  style={{
    minWidth: "fit-content",
    padding: "16px",
    borderRadius: "8px",
    background: "transparent",
    overflowX: "auto",
  }}
/>
```

Because the root exposes the theme as CSS variables, you can also restyle internals from your own CSS:

```css
.my-lens {
  --jsonlens-key: #7aa2f7;
  --jsonlens-string: #9ece6a;
  --jsonlens-selection: rgba(122, 162, 247, 0.25);
}
```

```tsx
<JsonLens data={data} className="my-lens" />
```

---

## Controller (via `onReady`)

For imperative control (toolbars, custom shortcuts):

```tsx
const ref = useRef<LensController | null>(null);
<JsonLens data={data} onReady={(c) => (ref.current = c)} />;

ref.current?.expandAll();
ref.current?.collapseAll();
ref.current?.setSearch("error", "values");
ref.current?.nextMatch();
```

See [LLD.md §3.4](./LLD.md) for the full controller API.
