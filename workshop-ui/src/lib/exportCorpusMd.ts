import { toast } from "sonner";
import type { CorpusSearchIndex, StarterArticle, VaultArticle } from "@/types/workshop";

export function downloadMarkdownFile(filename: string, content: string, description?: string) {
  const mimeType = filename.toLowerCase().endsWith(".json")
    ? "application/json;charset=utf-8"
    : "text/markdown;charset=utf-8";
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.style.display = "none";
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast.success(description || `${filename} heruntergeladen — jetzt per „+“ oder 📎 im Chat hochladen.`);
}

export function buildAllArticlesMarkdown(
  vaultArticles: VaultArticle[],
  corpusIndex: CorpusSearchIndex = {},
  moduleTitle = "Prompt-Werkstatt · Gesamte Wissensbasis"
): string {
  const header = [
    `# ${moduleTitle} (${vaultArticles.length} Dokumente)`,
    "",
    "> Hinweis: 100 % öffentliche / synthetische Klartext-Dokumente zum Hochladen in Web-Chats oder Projekte.",
    "",
  ].join("\n");

  const sections = vaultArticles.map((art) => {
    const body = corpusIndex[art.slug] || art.summary;
    const grp = art.group || art.habitat || "Allgemein";
    return `=== ${art.slug}.md · ${art.title} ===\nKategorie: ${art.category} | Bereich: ${grp}\n\n# ${art.title}\n\n${body}\n\n[Quelle: ${art.slug}.md]`;
  });

  return `${header}${sections.join("\n\n---\n\n")}\n`;
}

/** Backwards-compatible alias */
export function buildAll68ArticlesMarkdown(
  vaultArticles: VaultArticle[],
  corpusIndex: CorpusSearchIndex = {},
  moduleTitle?: string
): string {
  return buildAllArticlesMarkdown(vaultArticles, corpusIndex, moduleTitle);
}

export function buildStarterBundleMarkdown(
  starterArticles: StarterArticle[],
  moduleTitle = "Prompt-Werkstatt · Fokus-Dokumente"
): string {
  const header = [
    `# ${moduleTitle} (${starterArticles.length} Fokus-Dokumente)`,
    "",
    "> Ideal für den schnellen Upload in Claude.ai, ChatGPT, Langdock oder Microsoft Copilot.",
    "",
  ].join("\n");

  const sections = starterArticles.map(
    (art) => `=== ${art.slug}.md · ${art.title} ===\n\n${art.content}\n\n[Quelle: ${art.slug}.md]`
  );

  return `${header}${sections.join("\n\n---\n\n")}\n`;
}

export interface CleanCorpusBundleOptions {
  vaultArticles: VaultArticle[];
  corpusIndex?: CorpusSearchIndex;
  moduleTitle?: string;
  indexMd?: string;
  chatRulesTemplate?: string;
  includeIndex?: boolean;
  includeRules?: boolean;
}

/**
 * Builds a script-free (zero `.bat`/`.sh`/`.ps1` or CLI setup steps) Markdown corpus bundle
 * suitable for corporate environments where executable archives are blocked.
 */
export function buildCleanCorpusBundleMarkdown(opts: CleanCorpusBundleOptions): string {
  const {
    vaultArticles,
    corpusIndex = {},
    moduleTitle = "Prompt-Werkstatt · Reines Wissens-Paket",
    indexMd,
    chatRulesTemplate,
    includeIndex = true,
    includeRules = true,
  } = opts;

  const parts: string[] = [
    `# ${moduleTitle} (${vaultArticles.length} Dokumente · Reines Text-Paket)`,
    "",
    "> 100 % script-freies Klartext-Paket (ohne .bat/.sh/.ps1 oder CLI-Befehle) für Web-Chat, Langdock, M365 Copilot & Knowledge Folders.",
    "",
  ];

  if (includeRules && chatRulesTemplate?.trim()) {
    parts.push("=== hausregeln-system-prompt.md ===");
    parts.push(chatRulesTemplate.trim());
    parts.push("");
    parts.push("---");
    parts.push("");
  }

  if (includeIndex && indexMd?.trim()) {
    parts.push("=== _index.md · Inhaltsverzeichnis ===");
    parts.push(indexMd.trim());
    parts.push("");
    parts.push("---");
    parts.push("");
  }

  const docSections = vaultArticles.map((art) => {
    const body = corpusIndex[art.slug] || art.summary;
    const grp = art.group || art.habitat || "Allgemein";
    return `=== ${art.slug}.md · ${art.title} ===\nKategorie: ${art.category} | Bereich: ${grp}\n\n# ${art.title}\n\n${body}\n\n[Quelle: ${art.slug}.md]`;
  });

  parts.push(docSections.join("\n\n---\n\n"));
  return `${parts.join("\n")}\n`;
}

export function buildCorpusJsonBundle(
  vaultArticles: VaultArticle[],
  corpusIndex: CorpusSearchIndex = {},
  moduleId = "workshop",
  moduleTitle = "Prompt-Werkstatt · Wissensbasis"
): string {
  const payload = {
    moduleId,
    moduleTitle,
    documentCount: vaultArticles.length,
    note: "Reines Klartext-Wissenspaket ohne ausführbare Skripte.",
    documents: vaultArticles.map((art) => ({
      slug: art.slug,
      filename: `${art.slug}.md`,
      title: art.title,
      category: art.category,
      group: art.group || art.habitat || "Allgemein",
      status: art.status,
      tags: art.tags,
      summary: art.summary,
      content: corpusIndex[art.slug] || art.summary,
    })),
  };
  return `${JSON.stringify(payload, null, 2)}\n`;
}

export function downloadCorpusBundle(
  opts: CleanCorpusBundleOptions & { filename?: string; description?: string }
): void {
  const filename = opts.filename || "wissensbasis-komplett-ohne-skripte.md";
  const content = buildCleanCorpusBundleMarkdown(opts);
  downloadMarkdownFile(
    filename,
    content,
    opts.description ||
      `${filename} heruntergeladen — reines Klartext-Paket (ohne Skripte) für Web-Chat & Knowledge Folders.`
  );
}
