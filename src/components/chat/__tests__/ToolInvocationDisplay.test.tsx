import { test, expect, afterEach, describe } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolInvocationDisplay, getDisplayInfo } from "../ToolInvocationDisplay";

afterEach(() => {
  cleanup();
});

describe("getDisplayInfo", () => {
  test("str_replace_editor create command shows 'Creating' with filename", () => {
    const result = getDisplayInfo("str_replace_editor", {
      command: "create",
      path: "/components/App.tsx",
    });
    expect(result.label).toBe("Creating App.tsx");
  });

  test("str_replace_editor str_replace command shows 'Editing' with filename", () => {
    const result = getDisplayInfo("str_replace_editor", {
      command: "str_replace",
      path: "/components/Button.tsx",
    });
    expect(result.label).toBe("Editing Button.tsx");
  });

  test("str_replace_editor insert command shows 'Editing' with filename", () => {
    const result = getDisplayInfo("str_replace_editor", {
      command: "insert",
      path: "/utils/helpers.ts",
    });
    expect(result.label).toBe("Editing helpers.ts");
  });

  test("str_replace_editor view command shows 'Reading' with filename", () => {
    const result = getDisplayInfo("str_replace_editor", {
      command: "view",
      path: "/index.tsx",
    });
    expect(result.label).toBe("Reading index.tsx");
  });

  test("str_replace_editor unknown command shows 'Modifying' with filename", () => {
    const result = getDisplayInfo("str_replace_editor", {
      command: "undo_edit",
      path: "/App.tsx",
    });
    expect(result.label).toBe("Modifying App.tsx");
  });

  test("file_manager rename command shows both old and new filenames", () => {
    const result = getDisplayInfo("file_manager", {
      command: "rename",
      path: "/old-name.tsx",
      new_path: "/new-name.tsx",
    });
    expect(result.label).toBe("Renaming old-name.tsx → new-name.tsx");
  });

  test("file_manager delete command shows 'Deleting' with filename", () => {
    const result = getDisplayInfo("file_manager", {
      command: "delete",
      path: "/components/OldComponent.tsx",
    });
    expect(result.label).toBe("Deleting OldComponent.tsx");
  });

  test("file_manager unknown command shows 'Managing' with filename", () => {
    const result = getDisplayInfo("file_manager", {
      command: "unknown",
      path: "/file.tsx",
    });
    expect(result.label).toBe("Managing file.tsx");
  });

  test("unknown tool name falls back to raw tool name", () => {
    const result = getDisplayInfo("some_other_tool", { path: "/file.tsx" });
    expect(result.label).toBe("some_other_tool");
  });

  test("handles missing path gracefully", () => {
    const result = getDisplayInfo("str_replace_editor", { command: "create" });
    expect(result.label).toBe("Creating ");
  });

  test("handles missing args gracefully", () => {
    const result = getDisplayInfo("str_replace_editor");
    expect(result.label).toBe("Modifying ");
  });

  test("extracts filename from deeply nested path", () => {
    const result = getDisplayInfo("str_replace_editor", {
      command: "create",
      path: "/src/components/ui/forms/LoginForm.tsx",
    });
    expect(result.label).toBe("Creating LoginForm.tsx");
  });
});

describe("ToolInvocationDisplay rendering", () => {
  test("shows spinner when tool is in progress", () => {
    render(
      <ToolInvocationDisplay
        toolInvocation={{
          toolName: "str_replace_editor",
          args: { command: "create", path: "/App.tsx" },
          state: "call",
        }}
      />
    );

    expect(screen.getByText("Creating App.tsx")).toBeDefined();
    const spinner = document.querySelector(".animate-spin");
    expect(spinner).not.toBeNull();
  });

  test("shows green dot when tool is complete", () => {
    render(
      <ToolInvocationDisplay
        toolInvocation={{
          toolName: "str_replace_editor",
          args: { command: "create", path: "/App.tsx" },
          state: "result",
          result: "File created successfully",
        }}
      />
    );

    expect(screen.getByText("Creating App.tsx")).toBeDefined();
    const greenDot = document.querySelector(".bg-emerald-500");
    expect(greenDot).not.toBeNull();
    const spinner = document.querySelector(".animate-spin");
    expect(spinner).toBeNull();
  });

  test("shows spinner when state is result but result is falsy", () => {
    render(
      <ToolInvocationDisplay
        toolInvocation={{
          toolName: "str_replace_editor",
          args: { command: "view", path: "/App.tsx" },
          state: "result",
          result: undefined,
        }}
      />
    );

    const spinner = document.querySelector(".animate-spin");
    expect(spinner).not.toBeNull();
  });

  test("renders file_manager rename with arrow notation", () => {
    render(
      <ToolInvocationDisplay
        toolInvocation={{
          toolName: "file_manager",
          args: { command: "rename", path: "/old.tsx", new_path: "/new.tsx" },
          state: "result",
          result: { success: true },
        }}
      />
    );

    expect(screen.getByText("Renaming old.tsx → new.tsx")).toBeDefined();
  });

  test("renders file_manager delete", () => {
    render(
      <ToolInvocationDisplay
        toolInvocation={{
          toolName: "file_manager",
          args: { command: "delete", path: "/components/Unused.tsx" },
          state: "result",
          result: { success: true },
        }}
      />
    );

    expect(screen.getByText("Deleting Unused.tsx")).toBeDefined();
  });
});
