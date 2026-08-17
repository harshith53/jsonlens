# @jsonlens/react

React components for **JSONLens** — a headless, virtualized, themeable JSON inspection framework.

```bash
npm install @jsonlens/react
```

```tsx
import { JsonLens } from "@jsonlens/react";

<JsonLens data={{ name: "Ada", roles: ["admin"] }} theme="dracula" defaultExpandDepth={2} />;
```

- ⚡ Virtualized (smooth from 10 to 1,000,000 nodes) with correct variable row heights
- 🔎 Search (keys / values / regex) with reveal + highlight + ⌘F
- ⌨️ Keyboard nav + copy value / copy JSONPath
- 🎨 4 built-in themes + full CSS-variable theming
- 🧩 Powered by the framework-free `@jsonlens/core` engine

**Full prop reference and docs:** https://github.com/harshith53/jsonlens

## License

MIT © JSONLens contributors
