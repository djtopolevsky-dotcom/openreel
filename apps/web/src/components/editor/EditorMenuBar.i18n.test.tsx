import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { initLanguage, languageStore } from "@openreel/i18n";
import { useProjectStore } from "../../stores/project-store";
import { EditorMenuBar } from "./EditorMenuBar";

afterEach(() => {
  localStorage.removeItem("openreel.language");
  cleanup();
  initLanguage({ storage: localStorage, systemLanguages: ["en-US"] });
});

it("renders the top-level menus and items in Simplified Chinese", async () => {
  initLanguage({ storage: localStorage, systemLanguages: ["en-US"] });
  useProjectStore.getState().createNewProject("i18n");
  languageStore.setPreference("zh-CN");
  render(<EditorMenuBar onExport={() => {}} onCompress={() => {}} />);

  for (const label of ["文件", "编辑", "片段", "序列", "效果", "视图", "窗口", "帮助"]) {
    expect(screen.getByText(label)).toBeInTheDocument();
  }

  const file = screen.getByText("文件");
  await act(async () => {
    file.focus();
    fireEvent.keyDown(file, { key: "ArrowDown" });
  });
  expect(await screen.findByRole("menuitem", { name: /新建项目…/ })).toBeInTheDocument();
});

it("opens the Menu reference dialog from Довідка in Ukrainian", async () => {
  initLanguage({ storage: localStorage, systemLanguages: ["uk-UA"] });
  useProjectStore.getState().createNewProject("uk-menu");
  languageStore.setPreference("uk");
  render(<EditorMenuBar onExport={() => {}} onCompress={() => {}} />);

  const help = screen.getByText("Довідка");
  await act(async () => {
    help.focus();
    fireEvent.keyDown(help, { key: "ArrowDown" });
  });

  const item = await screen.findByRole("menuitem", { name: /Довідник меню програми/ });
  await act(async () => {
    fireEvent.click(item);
  });

  const dialog = await screen.findByTestId("menu-reference-dialog");
  expect(dialog).toBeInTheDocument();
  expect(dialog).toHaveTextContent("Новий проєкт…");
  expect(dialog).toHaveTextContent("Зсувне видалення");

  const search = screen.getByPlaceholderText("Пошук пунктів меню та описів…");
  await act(async () => {
    fireEvent.change(search, { target: { value: "CEA-608" } });
  });
  expect(dialog).toHaveTextContent("Вбудувати субтитри CEA-608…");
  expect(dialog).not.toHaveTextContent("Зсувне видалення");
});

it("opens Рецепти -> Малюнок-відео from Довідка in Ukrainian", async () => {
  initLanguage({ storage: localStorage, systemLanguages: ["uk-UA"] });
  useProjectStore.getState().createNewProject("uk-recipes");
  languageStore.setPreference("uk");
  render(<EditorMenuBar onExport={() => {}} onCompress={() => {}} />);

  const help = screen.getByText("Довідка");
  await act(async () => {
    help.focus();
    fireEvent.keyDown(help, { key: "ArrowDown" });
  });

  const recipesTrigger = await screen.findByRole("menuitem", { name: /Рецепти/ });
  await act(async () => {
    recipesTrigger.focus();
    fireEvent.keyDown(recipesTrigger, { key: "ArrowRight" });
  });

  const imageToVideoItem = await screen.findByRole("menuitem", { name: /Малюнок-відео/ });
  expect(screen.getByRole("menuitem", { name: /Рух камери по малюнку/ })).toBeInTheDocument();
  await act(async () => {
    fireEvent.click(imageToVideoItem);
  });

  const dialog = await screen.findByTestId("help-recipes-dialog");
  expect(dialog).toBeInTheDocument();
  expect(dialog).toHaveTextContent("Малюнок-відео");
  expect(dialog).toHaveTextContent("Швидкий експорт");

  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Рух камери по малюнку" }));
  });
  expect(dialog).toHaveTextContent("Ключові кадри");
  expect(dialog).toHaveTextContent("Ken Burns");
});
