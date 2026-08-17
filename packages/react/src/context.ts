import { createContext } from "react";
import type { LensController } from "@jsonlens/core";

/** Provides the active lens controller to the component subtree. */
export const LensContext = createContext<LensController | null>(null);
