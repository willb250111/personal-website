import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

// Smoke test for step 1: proves Vitest, jsdom and React Testing Library work.
// Replaced by the acceptance-criteria tests in step 2.
test("renders a React component in jsdom", () => {
  render(<h1>Tooling works</h1>);

  expect(screen.getByRole("heading", { level: 1, name: "Tooling works" })).toBeDefined();
});
