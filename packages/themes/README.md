# @jsonlens/themes

CSS-variable theme token sets for [JSONLens](https://github.com/harshith53/jsonlens). Built-in themes:
**github**, **dracula**, **nord**, **tokyo-night**.

```bash
npm install @jsonlens/themes
```

```ts
import { themes, getTheme, themeVars } from "@jsonlens/themes";

getTheme("dracula"); // { name, dark, vars: { "--jsonlens-key": "#8be9fd", ... } }
themeVars("nord"); // the CSS-variable map to apply to an element's style
```

A theme is just a map of `--jsonlens-*` custom properties — switching one swaps variable values with no
re-parse. `@jsonlens/react` consumes these automatically via its `theme` prop.

## License

MIT © JSONLens contributors
