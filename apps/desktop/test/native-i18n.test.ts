import { beforeAll } from "vitest";
import { loadDictionary } from "@openreel/i18n/translate";
import { describe, expect, it } from "vitest";
import { nativeT, setCurrentLocale } from "../src/main/language-state";

beforeAll(() => Promise.all([loadDictionary("uk"), loadDictionary("zh-CN")]));

describe("nativeT", () => {
  it("translates native dialog copy with the current locale", () => {
    setCurrentLocale("uk");
    expect(nativeT("Unsaved changes")).toBe("Незбережені зміни");
    expect(nativeT("Could not save")).toBe("Не вдалося зберегти");
    expect(nativeT("Open project")).toBe("Відкрити проєкт");

    setCurrentLocale("en");
    expect(nativeT("Unsaved changes")).toBe("Unsaved changes");

    setCurrentLocale("zh-CN");
    expect(nativeT("Unsaved changes")).toBe("未保存的更改");
    expect(nativeT("Could not save")).toBe("无法保存");
    expect(nativeT("Open project")).toBe("打开项目");

    setCurrentLocale("uk");
    expect(nativeT("Unsaved changes")).toBe("Незбережені зміни");
    expect(nativeT("Could not save")).toBe("Не вдалося зберегти");
    expect(nativeT("Open project")).toBe("Відкрити проєкт");

    setCurrentLocale("en");
  });
});
