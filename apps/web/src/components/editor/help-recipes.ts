import helpRecipesMd from "../../../../../docs/help-recipes.md?raw";

export interface HelpRecipe {
  readonly id: string;
  readonly title: string;
  readonly labelKey?: string;
  readonly descriptionKey?: string;
  readonly summary: string;
  readonly body: string;
}

const BUILT_IN_I18N: Record<string, { labelKey: string; descriptionKey: string }> = {
  "Малюнок-відео": {
    labelKey: "Image to video",
    descriptionKey: "Convert a static image into a video clip",
  },
  "Рух камери по малюнку": {
    labelKey: "Camera movement on image",
    descriptionKey: "Zoom and pan across parts of a static image with keyframes",
  },
};

function parseHelpRecipes(markdown: string): HelpRecipe[] {
  const parts = markdown.split(/^## /m);
  const recipes: HelpRecipe[] = [];
  for (let i = 1; i < parts.length; i += 1) {
    const part = parts[i];
    const newline = part.indexOf("\n");
    const title = (newline === -1 ? part : part.slice(0, newline)).trim();
    const rest = (newline === -1 ? "" : part.slice(newline + 1)).trim();
    const lines = rest.split("\n");
    let summary = "";
    let bodyStart = 0;
    for (let j = 0; j < lines.length; j += 1) {
      const trimmed = lines[j].trim();
      if (!trimmed) continue;
      if (trimmed.startsWith(">")) {
        summary = trimmed.replace(/^>\s*/, "").trim();
        bodyStart = j + 1;
      }
      break;
    }
    const body = lines.slice(bodyStart).join("\n").trim();
    const i18nMeta = BUILT_IN_I18N[title];
    recipes.push({
      id: title.toLowerCase().replace(/\s+/g, "-"),
      title,
      ...(i18nMeta ?? {}),
      summary,
      body,
    });
  }
  return recipes;
}

export const HELP_RECIPES: readonly HelpRecipe[] = parseHelpRecipes(helpRecipesMd);
