/**
 * Parser — raw JSON → flat `ParsedDocument`.
 * See docs/LLD.md §2. Iterative (no recursion → no stack overflow on deep docs).
 * Async interface from day 1 so a Web Worker implementation is a drop-in later.
 */
import type { JsonNode, JsonType, ParsedDocument } from "./types.js";

export interface LoadOptions {
  /** Reserved for lazy deep-parsing (worker phase). Unused in the inline v1 build. */
  maxEagerDepth?: number;
  /** Sort object keys alphabetically. Default false (preserve document order). */
  sortKeys?: boolean;
}

/** Root path/id per RFC 9535. */
const ROOT_PATH = "$";

/** A safe object key can use dot notation; anything else uses bracket notation. */
const SAFE_KEY = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

function jsonTypeOf(value: unknown): JsonType {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  const t = typeof value;
  if (t === "object") return "object";
  if (t === "string") return "string";
  if (t === "number") return "number";
  if (t === "boolean") return "boolean";
  // Non-JSON values (undefined, function, bigint, symbol) shouldn't appear in
  // parsed JSON; treat them as null so the tree stays well-formed.
  return "null";
}

/** Build the RFC 9535 path for an object member. */
function memberPath(parentPath: string, key: string): string {
  if (SAFE_KEY.test(key)) return `${parentPath}.${key}`;
  const escaped = key.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
  return `${parentPath}['${escaped}']`;
}

/** Build the RFC 9535 path for an array element. */
function elementPath(parentPath: string, index: number): string {
  return `${parentPath}[${index}]`;
}

interface WorkItem {
  value: unknown;
  key: string;
  path: string;
  parent: string | undefined;
  depth: number;
}

function build(root: unknown, sortKeys = false): ParsedDocument {
  const nodes = new Map<string, JsonNode>();
  const stack: WorkItem[] = [
    { value: root, key: ROOT_PATH, path: ROOT_PATH, parent: undefined, depth: 0 },
  ];

  while (stack.length > 0) {
    // Non-null asserted: guarded by the while condition.
    const item = stack.pop()!;
    const type = jsonTypeOf(item.value);
    const isContainer = type === "object" || type === "array";

    const node: JsonNode = {
      id: item.path,
      key: item.key,
      value: isContainer ? undefined : item.value,
      path: item.path,
      parent: item.parent,
      depth: item.depth,
      type,
      childIds: [],
    };
    nodes.set(node.id, node);

    if (item.parent !== undefined) {
      // Parent is always created before its children (popped earlier).
      nodes.get(item.parent)!.childIds.push(node.id);
    }

    // Push children REVERSED so they pop in document order, which makes each
    // child append to parent.childIds in document order too.
    if (type === "array") {
      const arr = item.value as unknown[];
      for (let i = arr.length - 1; i >= 0; i--) {
        stack.push({
          value: arr[i],
          key: String(i),
          path: elementPath(item.path, i),
          parent: node.id,
          depth: item.depth + 1,
        });
      }
    } else if (type === "object") {
      const obj = item.value as Record<string, unknown>;
      const keys = Object.keys(obj);
      if (sortKeys) keys.sort();
      for (let i = keys.length - 1; i >= 0; i--) {
        const k = keys[i]!;
        stack.push({
          value: obj[k],
          key: k,
          path: memberPath(item.path, k),
          parent: node.id,
          depth: item.depth + 1,
        });
      }
    }
  }

  return { nodes, rootIds: [ROOT_PATH], nodeCount: nodes.size };
}

/**
 * Parse JSON into a `ParsedDocument`.
 * @param input a raw JSON string (parsed with JSON.parse) or an already-parsed value.
 * Async so switching to a Worker later never changes the call site.
 */
export async function load(input: string | unknown, opts?: LoadOptions): Promise<ParsedDocument> {
  const root = typeof input === "string" ? (JSON.parse(input) as unknown) : input;
  return build(root, opts?.sortKeys);
}

/** Synchronous variant for tests / small inline use. Same result as `load`. */
export function loadSync(input: string | unknown, opts?: LoadOptions): ParsedDocument {
  const root = typeof input === "string" ? (JSON.parse(input) as unknown) : input;
  return build(root, opts?.sortKeys);
}
