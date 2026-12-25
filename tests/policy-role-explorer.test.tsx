import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Providers } from "@/components/Providers";
import { PolicyContent } from "@/components/pages/PolicyContent";

const ROLE_IDS = [
  "software-engineer",
  "devops-engineer",
  "hr-specialist",
  "external-relations-coordinator",
  "market-research-analyst",
  "content-manager",
  "graphic-designer",
];

function renderPolicy() {
  return render(
    <Providers>
      <PolicyContent />
    </Providers>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("Policy page — role explorer", () => {
  it("shows the policy tab menu", () => {
    renderPolicy();
    expect(screen.getByTestId("policy-tab-employees")).toBeTruthy();
    expect(screen.getByTestId("policy-tab-applicants")).toBeTruthy();
    expect(screen.getByTestId("policy-tab-roles")).toBeTruthy();
  });

  it("shows a card (with its representative logo) for every role LoBot offers", () => {
    renderPolicy();
    ROLE_IDS.forEach((id) => {
      const card = screen.getByTestId(`policy-role-${id}`);
      expect(card).toBeTruthy();
      expect(card.querySelector("svg")).toBeTruthy();
    });
  });

  it("opens the timeline chart and the requirement map when a role card is clicked", () => {
    renderPolicy();
    fireEvent.click(screen.getByTestId("policy-role-software-engineer"));

    expect(screen.getByTestId("policy-return-to-menu")).toBeTruthy();
    // 5 milestones on the application timeline chart.
    expect(document.querySelectorAll("[data-timeline-node]").length).toBe(5);
    // 3 branches on the requirement mind map (shared / role specific / EB meeting).
    expect(document.querySelectorAll("[data-mindmap-branch]").length).toBe(3);
  });

  it("keeps the requirements that are uniform across all roles on every role map", () => {
    renderPolicy();

    ROLE_IDS.forEach((id) => {
      fireEvent.click(screen.getByTestId(`policy-role-${id}`));

      const leaves = Array.from(document.querySelectorAll("[data-mindmap-leaf]")).map(
        (node) => node.textContent ?? "",
      );

      // Uniform first-round requirements (CV + e-mail, respect, wait for the result).
      expect(leaves.some((leaf) => leaf.includes("CV"))).toBe(true);
      expect(leaves.some((leaf) => leaf.includes("respectful"))).toBe(true);
      expect(leaves.some((leaf) => leaf.includes("Wait for our email"))).toBe(true);

      // Uniform second-round requirements (Executive Board meeting).
      expect(leaves.some((leaf) => leaf.includes("online or offline"))).toBe(true);

      // Role-specific proof of work is present as well.
      expect(leaves.length).toBeGreaterThanOrEqual(8);

      fireEvent.click(screen.getByTestId("policy-return-to-menu"));
    });
  });

  it("returns to the policy menu and the role list", () => {
    renderPolicy();
    fireEvent.click(screen.getByTestId("policy-role-hr-specialist"));
    expect(screen.queryByTestId("policy-return-to-menu")).toBeTruthy();

    fireEvent.click(screen.getByTestId("policy-return-to-menu"));
    expect(screen.queryByTestId("policy-return-to-menu")).toBeNull();
    expect(screen.getByTestId("policy-role-hr-specialist")).toBeTruthy();
  });
});
