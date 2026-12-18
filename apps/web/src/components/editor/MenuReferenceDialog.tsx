import { useMemo, useState } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { BookOpen, Search, X } from "@/icons/lucide-compat";
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Input,
} from "@openreel/ui";
import { useT } from "@openreel/i18n/react";
import menuReferenceMd from "../../../../../docs/menu-reference.md?raw";

interface MenuSection {
  id: string;
  title: string;
  body: string;
}

function parseMenuSections(markdown: string): MenuSection[] {
  const parts = markdown.split(/^## /m);
  const sections: MenuSection[] = [];
  for (let i = 1; i < parts.length; i += 1) {
    const part = parts[i];
    const newline = part.indexOf("\n");
    const title = (newline === -1 ? part : part.slice(0, newline)).trim();
    const body = (newline === -1 ? "" : part.slice(newline + 1)).trim();
    sections.push({
      id: title.toLowerCase().replace(/\s+/g, "-"),
      title,
      body,
    });
  }
  return sections;
}

function filterSectionBody(body: string, query: string): string | null {
  const needle = query.trim().toLowerCase();
  if (!needle) return body;

  const lines = body.split("\n");
  const out: string[] = [];
  let inTable = false;
  let tableHeader: string[] = [];
  let matchedRows: string[] = [];

  const flushTable = () => {
    if (matchedRows.length > 0) {
      out.push(...tableHeader, ...matchedRows);
    }
    inTable = false;
    tableHeader = [];
    matchedRows = [];
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("|")) {
      if (!inTable) {
        inTable = true;
        tableHeader = [line];
      } else if (tableHeader.length === 1 && /^\|[\s:-]+\|/.test(trimmed)) {
        tableHeader.push(line);
      } else if (line.toLowerCase().includes(needle)) {
        matchedRows.push(line);
      }
    } else {
      if (inTable) flushTable();
      if (trimmed && trimmed !== "---" && line.toLowerCase().includes(needle)) {
        out.push(line);
      }
    }
  }
  if (inTable) flushTable();

  const result = out.join("\n").trim();
  return result.length > 0 ? result : null;
}

const markdownComponents: Components = {
  p: ({ children }) => <p className="my-2 text-xs leading-5 text-fg-2 first:mt-0">{children}</p>,
  table: ({ children }) => (
    <div className="my-2 overflow-x-auto rounded-lg border border-border">
      <table className="w-full border-collapse text-left text-xs">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-bg-2 text-fg">{children}</thead>,
  th: ({ children }) => (
    <th className="border-b border-border px-3 py-2 font-semibold whitespace-nowrap">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-t border-border/60 px-3 py-2 align-top text-fg-2">{children}</td>
  ),
  code: ({ children }) => (
    <code className="rounded bg-bg-2 px-1.5 py-0.5 font-mono text-[11px] text-fg">{children}</code>
  ),
  strong: ({ children }) => <strong className="font-semibold text-fg">{children}</strong>,
};

interface MenuReferenceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MenuReferenceDialog({ open, onOpenChange }: MenuReferenceDialogProps) {
  const t = useT();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSection, setActiveSection] = useState<string>("all");

  const sections = useMemo(() => parseMenuSections(menuReferenceMd), []);

  const visibleSections = useMemo(() => {
    const scoped =
      activeSection === "all" ? sections : sections.filter((s) => s.id === activeSection);
    const trimmed = searchQuery.trim();
    if (!trimmed) return scoped;
    const filtered: MenuSection[] = [];
    for (const sec of scoped) {
      if (sec.title.toLowerCase().includes(trimmed.toLowerCase())) {
        filtered.push(sec);
        continue;
      }
      const nextBody = filterSectionBody(sec.body, trimmed);
      if (nextBody) {
        filtered.push({ ...sec, body: nextBody });
      }
    }
    return filtered;
  }, [activeSection, searchQuery, sections]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        hideCloseButton
        data-testid="menu-reference-dialog"
        className="flex max-h-[90vh] w-[calc(100vw-32px)] max-w-[860px] flex-col gap-0 overflow-hidden border-border bg-bg-1 p-0 text-fg shadow-xl"
      >
        <DialogHeader className="flex-row items-start gap-3 space-y-0 border-b border-border px-5 py-4 text-left">
          <BookOpen size={20} className="mt-0.5 shrink-0 text-primary" aria-hidden />
          <div className="min-w-0 flex-1">
            <DialogTitle className="truncate text-[15px] font-semibold leading-5 text-fg">
              {t("Menu reference")}
            </DialogTitle>
            <DialogDescription className="mt-1 text-[12px] leading-4 text-fg-muted">
              {t("Complete guide to every menu item and toolbar button in YAROVISION Reels.")}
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

        <div className="space-y-3 border-b border-border px-5 py-3">
          <div className="relative">
            <Search
              size={15}
              aria-hidden
              className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-muted"
            />
            <Input
              aria-label={t("Search menu items and descriptions…")}
              placeholder={t("Search menu items and descriptions…")}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-8 pl-8 text-xs"
            />
          </div>
          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t("Menu reference")}>
            <Button
              type="button"
              size="sm"
              variant={activeSection === "all" ? "secondary" : "ghost"}
              className="h-7 px-2.5 text-xs"
              onClick={() => setActiveSection("all")}
            >
              {t("All")}
            </Button>
            {sections.map((sec) => (
              <Button
                key={sec.id}
                type="button"
                size="sm"
                variant={activeSection === sec.id ? "secondary" : "ghost"}
                className="h-7 px-2.5 text-xs"
                onClick={() => setActiveSection(sec.id)}
              >
                {sec.title}
              </Button>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 max-h-[62vh]">
          {visibleSections.length === 0 ? (
            <p className="py-8 text-center text-xs text-fg-muted">
              {t("No matching menu items found")}
            </p>
          ) : (
            <div className="space-y-6">
              {visibleSections.map((sec) => (
                <section key={sec.id} aria-label={sec.title}>
                  <h3 className="mb-1.5 text-sm font-semibold text-fg">{sec.title}</h3>
                  <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                    {sec.body}
                  </ReactMarkdown>
                </section>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
