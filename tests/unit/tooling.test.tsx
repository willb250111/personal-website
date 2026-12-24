import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

// Smoke test: proves Vitest, jsdom and React Testing Library work.
// Remove it once the first real unit tests exist.
test("renders a React component in jsdom", () => {
  render(<h1>Tooling works</h1>);

  expect(screen.getByRole("heading", { level: 1, name: "Tooling works" })).toBeNull(); // AC7: deliberate break, reverted next commit
});
