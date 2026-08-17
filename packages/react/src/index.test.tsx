import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { JsonLens, REACT_ADAPTER_VERSION } from "./index.js";

// Layout mocks (offsetWidth/Height, ResizeObserver) live in vitest.setup.ts.

describe("@jsonlens/react public entry", () => {
  it("exposes adapter version", () => {
    expect(REACT_ADAPTER_VERSION).toBe("0.1.0");
  });
});

describe("<JsonLens>", () => {
  it("parses and renders a tree (root expanded by default)", async () => {
    render(<JsonLens data={{ users: [{ name: "Ada" }], count: 2 }} />);
    // Async parse → loading first, then the tree.
    await waitFor(() => expect(screen.getByRole("tree")).toBeTruthy());
    // Root is expanded by default → direct children visible.
    await waitFor(() => expect(screen.getByText("users")).toBeTruthy());
    expect(screen.getByText("count")).toBeTruthy();
  });

  it("expands a container when its chevron is clicked", async () => {
    render(<JsonLens data={{ users: [{ name: "Ada" }] }} />);
    await waitFor(() => expect(screen.getByText("users")).toBeTruthy());
    // "name" is nested under $.users[0], not visible until expanded.
    expect(screen.queryByText("name")).toBeNull();

    // Expand $.users, then $.users[0].
    fireEvent.click(screen.getAllByLabelText("Expand")[0]!);
    await waitFor(() => expect(screen.getByText("0")).toBeTruthy());
    fireEvent.click(screen.getAllByLabelText("Expand")[0]!);
    await waitFor(() => expect(screen.getByText("name")).toBeTruthy());
  });

  it("sets ARIA tree attributes on rows", async () => {
    render(<JsonLens data={{ a: 1 }} />);
    await waitFor(() => expect(screen.getByRole("tree")).toBeTruthy());
    const items = screen.getAllByRole("treeitem");
    const root = items[0]!;
    expect(root.getAttribute("aria-level")).toBe("1");
    expect(root.getAttribute("aria-expanded")).toBe("true"); // root has children, expanded
  });

  it("selects a row on click", async () => {
    render(<JsonLens data={{ a: 1 }} />);
    await waitFor(() => expect(screen.getByText("a")).toBeTruthy());
    const leaf = screen.getByText("a").closest("[role=treeitem]")!;
    fireEvent.click(leaf);
    await waitFor(() => expect(leaf.getAttribute("aria-selected")).toBe("true"));
  });

  it("copies value (⌘/Ctrl+C) and path (⌘/Ctrl+Shift+C) of the selected node", async () => {
    const copied: Record<string, string> = {};
    const onCopy = (kind: string, text: string) => {
      copied[kind] = text;
    };
    render(<JsonLens data={{ name: "Ada" }} onCopy={onCopy} />);
    await waitFor(() => expect(screen.getByText("name")).toBeTruthy());

    const leaf = screen.getByText("name").closest("[role=treeitem]")!;
    fireEvent.click(leaf); // select
    const tree = screen.getByRole("tree");

    fireEvent.keyDown(tree, { key: "c", ctrlKey: true });
    await waitFor(() => expect(copied.value).toBe("Ada"));

    fireEvent.keyDown(tree, { key: "c", ctrlKey: true, shiftKey: true });
    await waitFor(() => expect(copied.path).toBe("$.name"));
  });

  it("honors display props: defaultExpandDepth, displayDataTypes, rootName", async () => {
    render(
      <JsonLens data={{ a: { b: 1 } }} defaultExpandDepth={2} displayDataTypes rootName="root" />,
    );
    await waitFor(() => expect(screen.getByText("root")).toBeTruthy()); // rootName shown
    // defaultExpandDepth=2 → a and b visible
    await waitFor(() => expect(screen.getByText("b")).toBeTruthy());
    // type badges rendered (obj + num at least)
    expect(screen.getAllByText("num").length).toBeGreaterThan(0);
  });

  it("searches keys and reveals + counts matches", async () => {
    render(<JsonLens data={{ users: [{ name: "Ada" }], count: 2 }} />);
    await waitFor(() => expect(screen.getByRole("tree")).toBeTruthy());

    const box = screen.getByPlaceholderText(/Search/);
    fireEvent.change(box, { target: { value: "name" } });

    // Match count shows, and the deep "name" row is revealed (ancestors expanded).
    await waitFor(() => expect(screen.getByText("1/1")).toBeTruthy());
    await waitFor(() => expect(screen.getByText("name")).toBeTruthy());
    // The matched key is highlighted via <mark>.
    expect(document.querySelector("mark")).toBeTruthy();
  });

  it("renders a parse error state and calls onError for invalid JSON strings", async () => {
    const onError = vi.fn();
    render(<JsonLens data="{" onError={onError} />);

    await waitFor(() => expect(screen.getByText(/Failed to parse JSON:/)).toBeTruthy());
    expect(onError).toHaveBeenCalledTimes(1);
  });
});
