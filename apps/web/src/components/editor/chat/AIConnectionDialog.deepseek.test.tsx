import "../../../test/install-local-storage-mock";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { initLanguage, languageStore } from "@openreel/i18n";
import { AIConnectionDialog } from "./AIConnectionDialog";
import { aiProviderLabel } from "./ai-connection-labels";
import { useAIConnectionStore } from "../../../stores/ai-connection-store";
import { useEditorWorkspaceStore } from "../../../stores/editor-workspace-store";

beforeEach(() => {
  initLanguage({ storage: localStorage, systemLanguages: ["uk-UA"] });
  languageStore.setPreference("uk");
  useAIConnectionStore.setState({
    provider: "openai",
    baseUrl: "https://api.openai.com/v1",
    model: "gpt-4o",
    apiKey: "",
    remember: false,
  });
  useEditorWorkspaceStore.getState().setAIConnectionOpen(true);
});

afterEach(() => {
  useEditorWorkspaceStore.getState().setAIConnectionOpen(false);
  cleanup();
});

describe("AIConnectionDialog DeepSeek", () => {
  it("supports DeepSeek models and switching between OpenAI and Anthropic formats", async () => {
    render(<AIConnectionDialog />);

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /DeepSeek/ }));
    });

    expect(screen.getByLabelText("Базова URL-адреса")).toHaveValue("https://api.deepseek.com");
    expect(screen.getByRole("combobox", { name: "Модель для ШІ-редагування" })).toHaveTextContent("DeepSeek-V4.1-Flash-1017");

    await act(async () => {
      fireEvent.change(screen.getByLabelText("Ключ API сеансу"), { target: { value: "ds-test-key" } });
    });

    await act(async () => {
      fireEvent.click(screen.getByRole("combobox", { name: "Модель для ШІ-редагування" }));
    });
    const proBtn = await screen.findByRole("button", { name: /DeepSeek-V4-Pro-0813/ });
    await act(async () => {
      fireEvent.click(proBtn);
    });
    expect(screen.getByRole("combobox", { name: "Модель для ШІ-редагування" })).toHaveTextContent("DeepSeek-V4-Pro-0813");

    await act(async () => {
      fireEvent.click(screen.getByRole("combobox", { name: "Формат API" }));
    });
    const anthropicOpt = await screen.findByRole("option", { name: "Формат Anthropic" });
    await act(async () => {
      fireEvent.click(anthropicOpt);
    });

    expect(screen.getByLabelText("Базова URL-адреса")).toHaveValue("https://api.deepseek.com/anthropic");

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Підключити й почати" }));
    });

    const saved = useAIConnectionStore.getState();
    expect(saved).toMatchObject({
      provider: "anthropic",
      baseUrl: "https://api.deepseek.com/anthropic",
      model: "deepseek-v4-pro",
      apiKey: "ds-test-key",
    });
    expect(aiProviderLabel(saved.provider, saved.baseUrl)).toBe("DeepSeek");
  });
});
