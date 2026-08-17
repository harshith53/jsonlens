/**
 * @jsonlens/react — React adapter + components.
 * Binds the framework-free @jsonlens/core store to React via useSyncExternalStore.
 */
export const REACT_ADAPTER_VERSION = "0.1.0" as const;

export { JsonLens } from "./JsonLens.js";
export type { JsonLensProps } from "./JsonLens.js";

export { Tree } from "./Tree.js";
export type { TreeProps } from "./Tree.js";

export { Node } from "./Node.js";
export type { NodeProps } from "./Node.js";

export { LensContext } from "./context.js";
export { useLensController, useLensState } from "./hooks.js";

export type { RenderConfig, IconStyle } from "./config.js";
export { DEFAULT_RENDER_CONFIG, RenderConfigContext, useRenderConfig } from "./config.js";
