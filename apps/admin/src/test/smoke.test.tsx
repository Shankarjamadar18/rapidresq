import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

describe("frontend test foundation", () => {
  it("renders a basic element", () => {
    render(<button type="button">Test</button>);
    expect(screen.getByRole("button", { name: "Test" })).toBeTruthy();
  });
});
