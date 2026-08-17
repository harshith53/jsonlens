# @jsonlens/core

The **framework-free** engine behind [JSONLens](https://github.com/harshith53/jsonlens). Zero React, zero
DOM — pure TypeScript. Use it directly, or via a framework adapter like `@jsonlens/react`.

```bash
npm install @jsonlens/core
```

```ts
import { load, flatten, search, createLens } from "@jsonlens/core";

const doc = await load({ users: [{ name: "Ada" }] }); // flat, addressable document
const rows = flatten(doc, new Set(["$"])); // visible rows for a given expand-state
const hits = search(doc, "ada", "values"); // matching node ids, in document order

const lens = createLens(doc); // subscribable controller (store + actions)
lens.expandAll();
```

Includes: parser (RFC 9535 JSONPaths), tree engine, flatten, virtualization height contract, search,
clipboard, keyboard registry, and a subscribable store — the substrate any UI can build on.

## License

MIT © JSONLens contributors
