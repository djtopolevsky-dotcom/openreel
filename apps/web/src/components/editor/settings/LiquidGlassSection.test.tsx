import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { initLanguage, languageStore } from "@openreel/i18n";
import { useSettingsStore } from "../../../stores/settings-store";
import { LiquidGlassSection } from "./LiquidGlassSection";

beforeEach(() => {
  initLanguage({ storage: localStorage, systemLanguages: ["uk-UA"] });
  languageStore.setPreference("uk");
  useSettingsStore.setState({
    liquidGlassEnabled: true,
    liquidGlassMaterial: "regular",
    liquidGlassQuality: "medium",
  });
});

afterEach(() => {
  cleanup();
});

describe("LiquidGlassSection", () => {
  it("renders Ukrainian controls, updates material & quality, and toggles Liquid Glass", async () => {
    render(<LiquidGlassSection />);

    expect(screen.getByText("Liquid Glass")).toBeInTheDocument();
    const preview = screen.getByTestId("liquid-glass-preview");
    expect(preview).toHaveAttribute("data-liquid-glass", "regular");

    await act(async () => {
      fireEvent.keyDown(screen.getByRole("combobox", { name: "Матеріал скла" }), { key: "ArrowDown" });
    });
    await act(async () => {
      fireEvent.click(await screen.findByRole("option", { name: "Товсте" }));
    });
    expect(useSettingsStore.getState().liquidGlassMaterial).toBe("thick");
    expect(screen.getByTestId("liquid-glass-preview")).toHaveAttribute("data-liquid-glass", "thick");

    await act(async () => {
      fireEvent.keyDown(screen.getByRole("combobox", { name: "Якість оптики" }), { key: "ArrowDown" });
    });
    await act(async () => {
      fireEvent.click(await screen.findByRole("option", { name: "Висока" }));
    });
    expect(useSettingsStore.getState().liquidGlassQuality).toBe("high");

    await act(async () => {
      fireEvent.click(screen.getByRole("switch", { name: "Увімкнути Liquid Glass" }));
    });
    expect(useSettingsStore.getState().liquidGlassEnabled).toBe(false);
    expect(screen.queryByTestId("liquid-glass-preview")).toBeNull();
  });
});
