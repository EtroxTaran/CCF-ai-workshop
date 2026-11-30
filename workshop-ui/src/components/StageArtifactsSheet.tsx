import { useEffect, useState } from "react";
import { Download, FileText } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  buildCompactIndex,
  buildUltraCompactPack,
  compactToCharLimit,
  compactToM365Limit,
  MAX_M365_COPILOT_CHARS,
  MAX_SAFE_CLIPBOARD_CHARS,
  sliceExpressBySlugs,
} from "@/lib/compactPacks";
import {
  buildAllArticlesMarkdown,
  downloadCorpusBundle,
  downloadMarkdownFile,
} from "@/lib/exportCorpusMd";
import { useM365CompactMode } from "@/hooks/useWorkshopState";
import type {
  CorpusSearchIndex,
  ExpressPackage,
  StagePackSpecItem,
  StageSpec,
  ToolMode,
  VaultArticle,
} from "@/types/workshop";

interface StageArtifactsSheetProps {
  stage: StageSpec;
  expressArcticReef: ExpressPackage;
  arcticPack: string;
  reefPack: string;
  all12Pack: string;
  customPacks?: { item: StagePackSpecItem; content: string }[];
  vaultArticles?: VaultArticle[];
  corpusIndex?: CorpusSearchIndex;
  onLoadCorpusIndex?: () => Promise<CorpusSearchIndex>;
  moduleTitle?: string;
  unitLabel?: string;
  toolMode: ToolMode;
}

export function StageArtifactsSheet({
  stage,
  expressArcticReef,
  arcticPack,
  reefPack,
  all12Pack,
  customPacks,
  vaultArticles,
  corpusIndex,
  onLoadCorpusIndex,
  moduleTitle,
  unitLabel = "Artikel",
  toolMode,
}: StageArtifactsSheetProps) {
  const isWeb = toolMode === "web";
  const [m365Compact, setM365Compact] = useM365CompactMode();
  const copyLimit = m365Compact ? MAX_M365_COPILOT_CHARS : MAX_SAFE_CLIPBOARD_CHARS;
  const packLimit = m365Compact ? MAX_M365_COPILOT_CHARS : 7000;
  const [tab, setTab] = useState<string>(isWeb ? "packs" : "agents");
  useEffect(() => {
    setTab(isWeb ? "packs" : "agents");
  }, [isWeb]);
  const tabCount = stage.skills.length + (stage.indexMd ? 3 : 2);
  const starterCount =
    (all12Pack.match(/^=== .+ ===$/gm) || []).length || expressArcticReef.sources.length;
  const packList =
    customPacks && customPacks.length > 0
      ? customPacks
      : [
          {
            item: {
              id: "arctic",
              filename: "arktis-4-artikel.md",
              title: "Paket Arktis & Klima (4 Artikel)",
              subtitle: "Frage 1 & 4",
              slugs: ["arktis", "eisbaer", "ringelrobbe", "klimawandel"],
            },
            content: arcticPack,
          },
          {
            item: {
              id: "reef",
              filename: "korallenriff-6-artikel.md",
              title: "Paket Korallenriff & Symbiose (6 Artikel)",
              subtitle: "Frage 2",
              slugs: [
                "anemonenfische",
                "seeanemonen",
                "symbiose",
                "steinkorallen",
                "korallenbleiche",
                "korallenriff",
              ],
            },
            content: reefPack,
          },
        ];

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button type="button" size="sm" variant="outline">
          <FileText className="h-3.5 w-3.5" />
          <span>
            {isWeb ? `Alle Texte & Regeln (${tabCount})` : `Dateien & Pakete (${tabCount})`}
          </span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="max-w-[580px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{stage.title}</SheetTitle>
          <SheetDescription>
            {isWeb ? (
              "Kompakte Text-Pakete zum Kopieren sowie optional die zugehörigen KI-Regeln."
            ) : (
              <>
                Direkter Blick in <code>{stage.folder}/</code> inklusive Kopier-Paketen mit{" "}
                <code>(datei.md)</code>-Tags.
              </>
            )}
          </SheetDescription>
        </SheetHeader>

        <Tabs value={tab} onValueChange={setTab} className="mt-5">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1 p-1.5">
            <TabsTrigger value="packs" className="px-2.5 py-1.5 text-xs">
              {unitLabel}-Pakete
            </TabsTrigger>
            <TabsTrigger value="agents" className="px-2.5 py-1.5 text-xs">
              Regeln (AGENTS.md)
            </TabsTrigger>
            {stage.skills.map((sk) => (
              <TabsTrigger key={sk.name} value={sk.name} className="px-2.5 py-1.5 text-xs">
                {sk.name}
              </TabsTrigger>
            ))}
            {stage.indexMd && (
              <TabsTrigger value="index" className="px-2.5 py-1.5 text-xs">
                Inhaltsverzeichnis (_index.md)
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="agents" className="space-y-3">
            {(() => {
              const agentsCopyText = compactToCharLimit(stage.agentsMd, copyLimit);
              return (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <code className="text-xs text-muted-foreground">{stage.folder}/AGENTS.md</code>
                    <div className="text-[11px] text-muted-foreground">
                      {agentsCopyText.length.toLocaleString("de-DE")} Zeichen in Zwischenablage
                    </div>
                  </div>
                  <CopyButton
                    text={agentsCopyText}
                    label={`AGENTS.md kopieren (${agentsCopyText.length.toLocaleString("de-DE")} Z.)`}
                    variant="default"
                  />
                </div>
              );
            })()}
            <pre className="max-h-[60dvh] overflow-auto whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-4 font-mono text-xs leading-relaxed">
              {stage.agentsMd}
            </pre>
          </TabsContent>

          {stage.skills.map((sk) => {
            const skillCopyText = compactToCharLimit(sk.content, copyLimit);
            return (
              <TabsContent key={sk.name} value={sk.name} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <code className="block truncate text-xs text-muted-foreground">
                      .agents/skills/{sk.name}/SKILL.md
                    </code>
                    <div className="text-[11px] text-muted-foreground">
                      {skillCopyText.length.toLocaleString("de-DE")} Zeichen in Zwischenablage
                    </div>
                  </div>
                  <CopyButton
                    text={skillCopyText}
                    label={`Skill kopieren (${skillCopyText.length.toLocaleString("de-DE")} Z.)`}
                    variant="default"
                  />
                </div>
                <pre className="max-h-[60dvh] overflow-auto whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-4 font-mono text-xs leading-relaxed">
                  {sk.content}
                </pre>
              </TabsContent>
            );
          })}

          {stage.indexMd && (() => {
            const isLargeIndex = stage.indexMd.length > packLimit;
            const indexCopyText = isLargeIndex
              ? buildCompactIndex(stage.indexMd, expressArcticReef.sources, packLimit)
              : stage.indexMd;
            const exactIndexChars = indexCopyText.length.toLocaleString("de-DE");
            return (
              <TabsContent value="index" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <code className="text-xs text-muted-foreground">
                      {stage.folder}/_index.md
                    </code>
                    <div className="text-[11px] text-muted-foreground">
                      {exactIndexChars} Zeichen in Zwischenablage
                      {isLargeIndex
                        ? ` (kompaktiert von ${stage.indexMd.length.toLocaleString("de-DE")} Z.)`
                        : ""}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CopyButton
                      text={indexCopyText}
                      label={
                        isLargeIndex
                          ? `Kompakt kopieren (${exactIndexChars} Z.)`
                          : `_index.md kopieren (${exactIndexChars} Z.)`
                      }
                      variant="default"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        downloadMarkdownFile(
                          "_index.md",
                          stage.indexMd || "",
                          "_index.md (Volltext) heruntergeladen"
                        )
                      }
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>.md</span>
                    </Button>
                  </div>
                </div>
                <pre className="max-h-[60dvh] overflow-auto whitespace-pre-wrap break-words rounded-xl border bg-muted/40 p-4 font-mono text-xs leading-relaxed">
                  {stage.indexMd}
                </pre>
              </TabsContent>
            );
          })()}

          <TabsContent value="packs" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Für Web-Chats und schnelle Tests: Alle Pakete sind mit <code>(datei.md)</code>-Tags
                versehen oder lassen sich direkt als <code>.md</code>-Datei herunterladen.
              </p>
              {isWeb && (
                <button
                  type="button"
                  data-testid="sheet-m365-compact-toggle"
                  aria-pressed={m365Compact}
                  onClick={() => setM365Compact(!m365Compact)}
                  className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                    m365Compact
                      ? "border-brand-lime bg-brand-lime text-brand-obsidian"
                      : "bg-card text-foreground hover:bg-muted"
                  }`}
                >
                  {m365Compact ? "✓ M365-Safe (≤ 3.800 Z.)" : "M365-Safe (≤ 3.800 Z.)"}
                </button>
              )}
            </div>
            <div className="space-y-2.5">
              {(() => {
                const expressCopyText = m365Compact
                  ? buildUltraCompactPack(
                      expressArcticReef.content,
                      undefined,
                      MAX_M365_COPILOT_CHARS
                    ) || compactToM365Limit(expressArcticReef.content)
                  : compactToCharLimit(expressArcticReef.content, MAX_SAFE_CLIPBOARD_CHARS);
                const exactExpressChars = expressCopyText.length.toLocaleString("de-DE");
                return (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#A9C23F]/50 bg-secondary/35 p-3.5">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">{expressArcticReef.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {exactExpressChars} Zeichen · alle{" "}
                        {expressArcticReef.sources.length} Fokus-Dateien
                      </div>
                    </div>
                    <CopyButton
                      text={expressCopyText}
                      label={`Kopieren (${exactExpressChars} Z.)`}
                      variant="default"
                    />
                  </div>
                );
              })()}

              {packList.map(({ item, content }) => {
                const isLargePack = content.length > packLimit;
                const copyContent = isLargePack
                  ? (item.slugs.length > 0
                      ? sliceExpressBySlugs(expressArcticReef.content, item.slugs, packLimit)
                      : "") || compactToCharLimit(content, packLimit)
                  : content;
                const exactCopyChars = copyContent.length.toLocaleString("de-DE");
                return (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">{item.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {exactCopyChars} Zeichen in Zwischenablage
                        {isLargePack
                          ? ` (Volltext .md: ${content.length.toLocaleString("de-DE")} Z.)`
                          : ""}{" "}
                        · {item.subtitle}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <CopyButton
                        text={copyContent}
                        label={
                          isLargePack
                            ? `Kompakt kopieren (${exactCopyChars} Z.)`
                            : `Kopieren (${exactCopyChars} Z.)`
                        }
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          downloadMarkdownFile(
                            item.filename,
                            content,
                            `${item.title} (.md) heruntergeladen`
                          )
                        }
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>.md</span>
                      </Button>
                    </div>
                  </div>
                );
              })}

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">Fokus-Dokumente (.md)</div>
                  <div className="text-xs text-muted-foreground">
                    ~{Math.max(1, Math.round(all12Pack.length / 1000)).toLocaleString("de-DE")}k Zeichen ({starterCount} Volltexte)
                  </div>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    downloadMarkdownFile(
                      "fokus-dokumente.md",
                      all12Pack,
                      "Fokus-Dokumente (.md) heruntergeladen"
                    )
                  }
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Fokus (.md)</span>
                </Button>
              </div>

              {vaultArticles && vaultArticles.length > 0 && (
                <div className="space-y-2 rounded-xl border border-brand-lime/40 bg-secondary/25 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold">
                        Gesamte Wissensbasis ({vaultArticles.length} Dokumente · .md)
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Komplettdatei zum Hochladen in Claude Projects, ChatGPT oder Gemini Gems
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={async () => {
                          const idx =
                            corpusIndex || (onLoadCorpusIndex ? await onLoadCorpusIndex() : {});
                          downloadMarkdownFile(
                            `alle-${vaultArticles.length}-dokumente-wissensbasis.md`,
                            buildAllArticlesMarkdown(vaultArticles, idx, moduleTitle),
                            `Alle ${vaultArticles.length} Dokumente (.md) heruntergeladen`
                          );
                        }}
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Alle {vaultArticles.length} (.md)</span>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={async () => {
                          const idx =
                            corpusIndex || (onLoadCorpusIndex ? await onLoadCorpusIndex() : {});
                          downloadCorpusBundle({
                            vaultArticles,
                            corpusIndex: idx,
                            moduleTitle,
                            indexMd: stage.indexMd,
                          });
                        }}
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Reines Wissens-Paket (ohne Skripte)</span>
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}
