import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ModelCatalog } from "../../src/features/ai/model-catalog";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, values?: { percent?: number }) =>
      values ? `${key}:${values.percent}` : key,
  }),
}));

afterEach(cleanup);

const catalog = [
  {
    contextTokens: 4096,
    descriptionKey: "modelDescription",
    displayName: "Wattle Writer",
    downloadBytes: 1_073_741_824,
    fits: false,
    id: "writer:small",
    installed: false,
    pullCommand: "writer:small",
    recommended: true,
  },
];

const renderCatalog = (
  overrides: Partial<React.ComponentProps<typeof ModelCatalog>> = {}
) =>
  render(
    <ModelCatalog
      activeModel=""
      busy={null}
      canManage
      catalog={catalog}
      onCancelPull={vi.fn()}
      onInstall={vi.fn()}
      onRemove={vi.fn()}
      unmanaged={[]}
      {...overrides}
    />
  );

describe("AI model catalogue", () => {
  it("offers installation and keeps a memory warning informational", () => {
    const onInstall = vi.fn();
    renderCatalog({ onInstall });

    expect(screen.getByText("aiMayNotFit")).toBeTruthy();
    expect(screen.getByText("aiRecommendedHint")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "aiInstall" }));
    expect(onInstall).toHaveBeenCalledWith("writer:small");
  });

  it("shows download progress and a cancel action for the busy model", () => {
    const onCancelPull = vi.fn();
    renderCatalog({
      busy: { id: "writer:small", kind: "installing", percent: 42 },
      onCancelPull,
    });

    expect(screen.getByText("aiInstalling:42")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "cancel" }));
    expect(onCancelPull).toHaveBeenCalledOnce();
  });

  it("does not offer management actions while another model is busy", () => {
    renderCatalog({
      busy: { id: "another-model", kind: "removing", percent: 0 },
    });

    expect(
      (screen.getByRole("button", { name: "aiInstall" }) as HTMLButtonElement)
        .disabled
    ).toBe(true);
  });
});
