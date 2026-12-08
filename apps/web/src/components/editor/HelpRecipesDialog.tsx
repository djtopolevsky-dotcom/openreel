import { useEffect, useMemo, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookText, X } from "@/icons/lucide-compat";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@openreel/ui";
import { useT } from "@openreel/i18n/react";
import { HELP_RECIPES } from "./help-recipes";

const markdownComponents: Components = {
  p: ({ children }) => <p className="my-2 text-xs leading-5 text-fg-2 first:mt-0">{children}</p>,
  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-2.5 pl-5 text-xs leading-5 text-fg-2 marker:font-semibold marker:text-fg">
      {children}
    </ol>
  ),
  ul: ({ children }) => (
    <ul className="my-1.5 list-disc space-y-1 pl-5 text-xs leading-5 text-fg-2 marker:text-fg-muted">
      {children}
    </ul>
  ),
  li: ({ children }) => <li className="pl-0.5">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-2 border-primary/50 pl-3 text-xs text-fg-2">
      {children}
    </blockquote>
  ),
  code: ({ children }) => (
    <code className="rounded bg-bg-2 px-1.5 py-0.5 font-mono text-[11px] text-fg">{children}</code>
  ),
  strong: ({ children }) => <strong className="font-semibold text-fg">{children}</strong>,
};

interface HelpRecipesDialogProps {
  open: boolean;
  initialRecipeId: string | null;
  onOpenChange: (open: boolean) => void;
}

export function HelpRecipesDialog({
  open,
  initialRecipeId,
  onOpenChange,
}: HelpRecipesDialogProps) {
  const t = useT();
  const [selectedId, setSelectedId] = useState<string>(
    () => initialRecipeId ?? HELP_RECIPES[0]?.id ?? "",
  );

  useEffect(() => {
    if (open && initialRecipeId) {
      setSelectedId(initialRecipeId);
    }
  }, [initialRecipeId, open]);

  const activeRecipe = useMemo(
    () => HELP_RECIPES.find((r) => r.id === selectedId) ?? HELP_RECIPES[0],
    [selectedId],
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideCloseButton
        data-testid="help-recipes-dialog"
        className="flex max-h-[90vh] w-[calc(100vw-32px)] max-w-[760px] flex-col gap-0 overflow-hidden border-border bg-bg-1 p-0 text-fg shadow-xl"
      >
        <DialogHeader className="flex-row items-start gap-3 space-y-0 border-b border-border px-5 py-4 text-left">
          <BookText size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate text-[15px] font-semibold leading-5 text-fg">
              {t("Recipes")}
            </DialogTitle>
            <DialogDescription className="mt-1 text-[12px] leading-4 text-fg-muted">
              {t("Step-by-step workflow guides for common editing tasks.")}
            </DialogDescription>
          </div>
          <DialogClose asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("Close dialog")}
              className="h-7 w-7 shrink-0 rounded-[7px] text-fg-muted hover:bg-bg-2 hover:text-fg"
            >
              <X size={15} aria-hidden />
            </Button>
          </DialogClose>
        </DialogHeader>

        <div className="flex min-h-0 flex-1 flex-col sm:flex-row max-h-[68vh]">
          <nav
            aria-label={t("Workflow guides")}
            className="flex shrink-0 gap-1 overflow-x-auto border-b border-border bg-bg-2/40 p-2 sm:w-52 sm:flex-col sm:overflow-y-auto sm:border-b-0 sm:border-r"
          >
            {HELP_RECIPES.map((recipe) => {
              const active = activeRecipe?.id === recipe.id;
              return (
                <Button
                  key={recipe.id}
                  type="button"
                  size="sm"
                  variant={active ? "secondary" : "ghost"}
                  onClick={() => setSelectedId(recipe.id)}
                  className="h-auto justify-start whitespace-normal px-2.5 py-2 text-left text-xs"
                >
                  {recipe.labelKey ? t(recipe.labelKey) : recipe.title}
                </Button>
              );
            })}
          </nav>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
            {activeRecipe && (
              <article className="space-y-2">
                <h3 className="text-sm font-semibold text-fg">
                  {activeRecipe.labelKey ? t(activeRecipe.labelKey) : activeRecipe.title}
                </h3>
                {(activeRecipe.descriptionKey || activeRecipe.summary) && (
                  <p className="text-xs text-fg-muted">
                    {activeRecipe.descriptionKey
                      ? t(activeRecipe.descriptionKey)
                      : activeRecipe.summary}
                  </p>
                )}
                <div className="pt-1">
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                    {activeRecipe.body}
                  </ReactMarkdown>
                </div>
              </article>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
