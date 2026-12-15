#!/usr/bin/env python3
"""Build the structured Obsidian vault in stufe-3-obsidian-vault/ from the fetched corpus."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
MANIFEST_PATH = ROOT / "scripts" / "corpus_manifest.json"
RAW_DIR = ROOT / "stufe-3-obsidian-vault" / "raw"
VAULT_DIR = ROOT / "stufe-3-obsidian-vault"
WIKI_DIR = VAULT_DIR / "wiki"
OBSIDIAN_DIR = VAULT_DIR / ".obsidian"

CATEGORY_SUBDIR = {
    "lebensraum": "lebensraeume",
    "tierart": "tierarten",
    "konzept": "konzepte",
}

HABITAT_SLUG = {
    "Arktis": "arktis",
    "Tropischer Regenwald": "tropischer-regenwald",
    "Korallenriff": "korallenriff",
    "Alpen": "alpen",
    "Savanne": "savanne",
    "Tiefsee": "tiefsee",
    "Mangrovenwald": "mangroven",
}

# Explicit high-value domain cross-links to enrich the knowledge graph
CURATED_LINKS: dict[str, list[str]] = {
    "arktis": ["eisbaer", "ringelrobbe", "polarfuchs", "narwal", "klimawandel", "raeuber-beute-beziehung"],
    "tropischer-regenwald": ["jaguar", "faultiere", "blattschneiderameisen", "orang-utans", "biodiversitaet", "artensterben"],
    "korallenriff": ["steinkorallen", "anemonenfische", "seeanemonen", "korallenbleiche", "symbiose", "schluesselart"],
    "alpen": ["alpensteinbock", "alpenmurmeltier", "steinadler", "bartgeier", "winterschlaf", "klimawandel"],
    "savanne": ["afrikanischer-elefant", "loewe", "gepard", "steppenzebra", "streifengnu", "schluesselart"],
    "eisbaer": ["arktis", "ringelrobbe", "walross", "polarfuchs", "klimawandel", "nahrungskette"],
    "ringelrobbe": ["arktis", "eisbaer", "polarfuchs", "raeuber-beute-beziehung"],
    "polarfuchs": ["arktis", "lemminge", "eisbaer", "tarnung-biologie"],
    "lemminge": ["arktis", "polarfuchs", "schneeeule", "nahrungskette"],
    "schneeeule": ["arktis", "lemminge", "vogelzug", "tarnung-biologie"],
    "anemonenfische": ["korallenriff", "seeanemonen", "symbiose", "steinkorallen"],
    "seeanemonen": ["korallenriff", "anemonenfische", "symbiose", "steinkorallen"],
    "steinkorallen": ["korallenriff", "korallenbleiche", "symbiose", "dornenkronenseestern"],
    "dornenkronenseestern": ["korallenriff", "steinkorallen", "korallenbleiche", "raeuber-beute-beziehung"],
    "papageifische": ["korallenriff", "steinkorallen", "schluesselart", "oekosystem"],
    "riesenmanta": ["korallenriff", "schwarzspitzen-riffhai", "papageifische", "oekosystem"],
    "alpenmurmeltier": ["alpen", "winterschlaf", "steinadler", "nahrungskette"],
    "steinadler": ["alpen", "alpenmurmeltier", "gaemse", "schneehase", "nahrungskette"],
    "alpensteinbock": ["alpen", "gaemse", "bartgeier", "rote-liste-gefaehrdeter-arten"],
    "bartgeier": ["alpen", "alpensteinbock", "gaemse", "artensterben"],
    "schneehase": ["alpen", "tarnung-biologie", "steinadler", "eurasischer-luchs"],
    "afrikanischer-elefant": ["savanne", "schluesselart", "loewe", "biodiversitaet"],
    "loewe": ["savanne", "steppenzebra", "streifengnu", "tuepfelhyaene", "raeuber-beute-beziehung"],
    "gepard": ["savanne", "loewe", "tarnung-biologie", "rote-liste-gefaehrdeter-arten"],
    "steppenzebra": ["savanne", "streifengnu", "loewe", "tarnung-biologie"],
    "blattschneiderameisen": ["tropischer-regenwald", "symbiose", "oekosystem"],
    "baumsteigerfroesche": ["tropischer-regenwald", "mimikry", "biodiversitaet"],
    "grosse-anakonda": ["tropischer-regenwald", "jaguar", "raeuber-beute-beziehung"],
    "korallenbleiche": ["korallenriff", "steinkorallen", "klimawandel", "symbiose"],
    "symbiose": ["anemonenfische", "seeanemonen", "steinkorallen", "blattschneiderameisen", "oekosystem"],
    "winterschlaf": ["alpen", "alpenmurmeltier", "klimawandel"],
    "klimawandel": ["arktis", "eisbaer", "korallenbleiche", "alpen", "artensterben"],
    "schluesselart": ["steinkorallen", "afrikanischer-elefant", "papageifische", "raeuber-beute-beziehung"],
    "nahrungskette": ["raeuber-beute-beziehung", "eisbaer", "ringelrobbe", "alpenmurmeltier", "steinadler"],
    "raeuber-beute-beziehung": ["nahrungskette", "oekosystem", "schluesselart", "biodiversitaet"],
    "tarnung-biologie": ["mimikry", "schneehase", "polarfuchs", "gepard"],
    "mimikry": ["tarnung-biologie", "morphofalter", "baumsteigerfroesche"],
    "vogelzug": ["schneeeule", "klimawandel", "oekosystem"],
    "invasive-art": ["biodiversitaet", "artensterben", "oekosystem"],
    "artensterben": ["rote-liste-gefaehrdeter-arten", "biodiversitaet", "klimawandel", "invasive-art"],
    "biodiversitaet": ["oekosystem", "tropischer-regenwald", "korallenriff", "artensterben"],
    "oekosystem": ["raeuber-beute-beziehung", "biodiversitaet", "schluesselart", "symbiose"],
    "rote-liste-gefaehrdeter-arten": ["artensterben", "eisbaer", "orang-utans", "gepard"],
}

ABBR_PROTECT_RE = re.compile(
    r"(?:\b(?:z\.\s*B\.|u\.\s*a\.|d\.\s*h\.|i\.\s*d\.|i\.\s*d\.\s*R\.|u\.\s*v\.\s*m\.|u\.\s*ä\.|o\.\s*ä\.|et\s+al\.|Mrd\.|Mio\.|ca\.|bzw\.|vgl\.|etc\.|Nr\.|S\.|ggf\.|sog\.|usw\.|Dr\.|Prof\.|P\.\s*h\.|O\.\s*r\.)|\b\d{1,2}\.(?=\s+[A-ZÄÖÜ][a-zäöüß]))"
)
DOT_PLACEHOLDER = "\x00"

HIGH_SIGNAL_FACT_PATTERNS = (
    "squalen",
    "schwarzen haut",
    "42 zähne",
    "5 bis 10",
    "eisnukleation",
    "hydrophob",
    "lichtleiter",
    "2030",
    "hochargktis",
    "hochargtis",
    "hocharset",
    "hocha",
    "tuvaijuittuq",
    "sialinsäuren",
    "ektosymbiose",
    "endosymbiose",
    "zooxanthellen",
    "acht wochen",
    "20 °c",
    "29 °",
    "70 bis 90",
    "9,6 mrd",
    "photoinhibition",
    "oxidativ",
    "abgestoßen",
    "borstenbart",
    "stoßzähn",
    "rotmoosferner",
    "ziegenbart",
    "stichodactylidae",
    "tiefwasserriffe",
    "600.000",
    "geburtshöhlen",
    "hocharktis",
)

MECHANISM_KEYWORDS = (
    "symbiose",
    "mechanismus",
    "dadurch",
    "deshalb",
    "infolge",
    "führt",
    "ermöglicht",
    "schützt",
    "schützen",
    "ursache",
    "folge",
    "anpassung",
    "bedroht",
    "klimawandel",
    "erwärmung",
    "nahrung",
    "fortpflanzung",
    "ökosystem",
    "überleben",
)


def yaml_quote(value: str) -> str:
    clean = re.sub(r"\s+", " ", str(value)).strip()
    escaped = clean.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{escaped}"'


def split_raw_sections(raw_text: str) -> tuple[str, str]:
    """Split raw article into intro paragraph(s) and non-intro body text, removing top H1 & footer."""
    lines = raw_text.splitlines()
    if lines and lines[0].startswith("# "):
        lines = lines[1:]
    cleaned: list[str] = []
    for i, line in enumerate(lines):
        s = line.strip()
        if s.startswith("*(Hinweis: Gekürzte Fassung"):
            continue
        if s == "---" and i + 1 < len(lines) and lines[i + 1].startswith("Quelle:"):
            break
        cleaned.append(line)

    body_text = "\n".join(cleaned).strip()
    if "\n## " in body_text:
        parts = body_text.split("\n## ", 1)
        intro = parts[0].strip()
        rest = "## " + parts[1].strip()
        return intro, rest

    paragraphs = [p.strip() for p in re.split(r"\n+", body_text) if p.strip()]
    if len(paragraphs) >= 2:
        return paragraphs[0], "\n\n".join(paragraphs[1:])
    return body_text, ""


def split_sentences(text: str) -> list[str]:
    """Split markdown text (excluding headings) into clean sentences."""
    units: list[str] = []
    for raw_line in text.splitlines():
        s = raw_line.strip()
        if not s or s.startswith("#") or s.startswith("*(Hinweis:"):
            continue
        if len(s) < 140 and (s.startswith("Familie ") or s.startswith("Überfamilie ") or s.startswith("Unterordnung ")):
            units.append(s)
            continue
        protected = ABBR_PROTECT_RE.sub(lambda m: m.group(0).replace(".", DOT_PLACEHOLDER), s)
        parts = re.split(r"(?<=[.!?])\s+(?=[A-ZÄÖÜ0-9„(])", protected)
        for p in parts:
            sent = p.replace(DOT_PLACEHOLDER, ".").strip()
            if len(sent) >= 28:
                units.append(sent)
    return units


def condense_intro(intro: str, max_chars: int = 1150) -> str:
    """Keep concise intro paragraphs up to max_chars on sentence boundary."""
    clean_intro = re.sub(r"\n{3,}", "\n\n", intro).strip()
    if len(clean_intro) <= max_chars:
        return clean_intro
    sents = split_sentences(clean_intro)
    chosen: list[str] = []
    total = 0
    for s in sents:
        add_len = len(s) + (1 if chosen else 0)
        if total + add_len > max_chars and chosen:
            break
        chosen.append(s)
        total += add_len
    return " ".join(chosen) if chosen else clean_intro[:max_chars].strip()


def _score_fact_sentence(sent: str) -> int:
    low = sent.lower()
    score = 0
    for pat in HIGH_SIGNAL_FACT_PATTERNS:
        if pat in low:
            score += 20
    if re.search(r"\d", sent):
        score += 5
    if re.search(r"\b(?:kein|keine|keinen|nicht|ohne|fehlen|fehlt|hingegen|jedoch|trotz)\b", low):
        score += 4
    if 55 <= len(sent) <= 260:
        score += 3
    elif len(sent) > 360:
        score -= 4
    return score


def _score_mechanism_sentence(sent: str) -> int:
    low = sent.lower()
    score = 0
    for kw in MECHANISM_KEYWORDS:
        if kw in low:
            score += 4
    if re.search(r"\d", sent):
        score += 2
    if 60 <= len(sent) <= 280:
        score += 3
    elif len(sent) > 360:
        score -= 4
    return score


def extract_curated_bullets(
    intro_used: str,
    rest_text: str,
    max_facts: int = 5,
    max_mechanisms: int = 3,
) -> tuple[list[str], list[str]]:
    """Extract non-duplicate factual bullets and distilled mechanism takeaways solely from non-intro sections."""
    intro_norm = {re.sub(r"\s+", " ", s).strip().lower() for s in split_sentences(intro_used)}
    rest_sentences = [
        s for s in split_sentences(rest_text)
        if re.sub(r"\s+", " ", s).strip().lower() not in intro_norm
    ]

    # Pick top factual sentences, preserving original article order
    scored_facts = sorted(
        enumerate(rest_sentences),
        key=lambda item: (_score_fact_sentence(item[1]), -item[0]),
        reverse=True,
    )
    chosen_fact_indices: list[int] = []
    fact_chars = 0
    for idx, sent in scored_facts:
        if len(chosen_fact_indices) >= max_facts and fact_chars >= 420:
            break
        if len(chosen_fact_indices) >= max_facts + 1:
            break
        # Keep total facts compact while preserving critical short facts
        if fact_chars + len(sent) > 1250 and len(chosen_fact_indices) >= 3:
            continue
        chosen_fact_indices.append(idx)
        fact_chars += len(sent)

    chosen_fact_indices.sort()
    facts = [rest_sentences[i] for i in chosen_fact_indices]
    used_indices = set(chosen_fact_indices)

    # Pick 2-3 distilled mechanism/takeaway sentences not used in facts or intro
    remaining = [(idx, s) for idx, s in enumerate(rest_sentences) if idx not in used_indices]
    scored_mech = sorted(
        remaining,
        key=lambda item: (_score_mechanism_sentence(item[1]), -item[0]),
        reverse=True,
    )
    chosen_mech_indices: list[int] = []
    mech_chars = 0
    for idx, sent in scored_mech:
        if len(chosen_mech_indices) >= max_mechanisms:
            break
        if mech_chars + len(sent) > 850 and len(chosen_mech_indices) >= 2:
            continue
        chosen_mech_indices.append(idx)
        mech_chars += len(sent)
        used_indices.add(idx)

    chosen_mech_indices.sort()
    mechanisms = [rest_sentences[i] for i in chosen_mech_indices]

    # Ensure every wiki article body comfortably clears the 500-char minimum
    total_body_chars = len(intro_used) + sum(len(x) for x in facts) + sum(len(x) for x in mechanisms)
    if total_body_chars < 560:
        for idx, sent in remaining:
            if idx in used_indices:
                continue
            mechanisms.append(sent)
            used_indices.add(idx)
            total_body_chars += len(sent)
            if total_body_chars >= 620:
                break

    return facts, mechanisms


def ground_status(item: dict[str, Any], raw_text: str) -> str:
    """Verify species protection status against raw full text to avoid ungrounded IUCN labels."""
    raw_status = str(item.get("status", "")).strip()
    if item.get("category") != "tierart":
        return raw_status
    m = re.search(r"\((LC|NT|VU|EN|CR|DD)\)", raw_status)
    if not m:
        return raw_status
    code = m.group(1)
    label_prefix = re.sub(r"\s*\([^)]+\)\s*", "", raw_status).strip().lower()
    raw_l = raw_text.lower()
    if f"({code.lower()})" in raw_l:
        return raw_status
    has_authority = "iucn" in raw_l or "rote liste" in raw_l
    has_label = bool(label_prefix and re.search(rf"\b{re.escape(label_prefix)}\b", raw_l))
    has_code = re.search(rf"\b{re.escape(code)}\b", raw_text) is not None
    if has_authority and (has_label or has_code):
        return raw_status
    return "Tierart (Schutzstatus: [Nicht in Quelle])"


def find_related_slugs(
    item: dict[str, Any],
    all_items: dict[str, dict[str, Any]],
    raw_text: str,
) -> list[str]:
    """Select verified, non-self related article slugs."""
    slug = item["slug"]
    chosen: list[str] = []

    def add(candidate: str) -> None:
        if candidate != slug and candidate in all_items and candidate not in chosen:
            chosen.append(candidate)

    for c in CURATED_LINKS.get(slug, []):
        add(c)

    habitat_slug = HABITAT_SLUG.get(item["habitat"])
    if habitat_slug:
        add(habitat_slug)

    raw_lower = raw_text.lower()
    for other_slug, other in all_items.items():
        if len(chosen) >= 14:
            break
        title_clean = re.sub(r"\s*\([^)]*\)$", "", other["title"]).strip().lower()
        if len(title_clean) >= 5 and re.search(rf"\b{re.escape(title_clean)}\b", raw_lower):
            add(other_slug)

    if len(chosen) < 14:
        for other_slug, other in all_items.items():
            if other["habitat"] == item["habitat"] or other["category"] == "konzept":
                add(other_slug)
            if len(chosen) >= 15:
                break

    return chosen[:15]


def build_wiki_article(
    item: dict[str, Any],
    all_items: dict[str, dict[str, Any]],
    raw_text: str,
    related_slugs: list[str],
) -> str:
    """Format one concise Obsidian atomic note with YAML frontmatter, deduplicated facts, takeaways, and [[Wikilinks]]."""
    tags_yaml = "\n".join(f"  - {t}" for t in item["tags"])
    related_yaml = "\n".join(f"  - {r}" for r in related_slugs)
    frontmatter = "\n".join(
        [
            "---",
            f"title: {yaml_quote(item['title'])}",
            f"category: {item['category']}",
            f"habitat: {yaml_quote(item['habitat'])}",
            f"status: {yaml_quote(item['status'])}",
            "tags:",
            tags_yaml,
            f"summary: {yaml_quote(item['summary'])}",
            "related:",
            related_yaml,
            f"source_file: {yaml_quote('raw/' + item['slug'] + '.md')}",
            "---",
        ]
    )

    intro, rest_text = split_raw_sections(raw_text)
    intro_concise = condense_intro(intro or item["summary"])
    facts, mechanisms = extract_curated_bullets(intro_concise, rest_text)

    facts_block = "\n".join(f"- {pt}" for pt in facts) if facts else f"- {item['summary']}"
    takeaways_block = (
        "\n".join(f"- {pt}" for pt in mechanisms)
        if mechanisms
        else f"- {item['summary']}"
    )

    link_lines = []
    for r_slug in related_slugs:
        rel = all_items[r_slug]
        cat_label = {"lebensraum": "Lebensraum", "tierart": "Tierart", "konzept": "Konzept"}[rel["category"]]
        link_lines.append(f"- [[{r_slug}|{rel['title']}]] ({cat_label} · {rel['habitat']})")

    habitat_slug = HABITAT_SLUG.get(item["habitat"])
    habitat_ref = f"[[{habitat_slug}|{item['habitat']}]]" if habitat_slug and habitat_slug != item["slug"] else item["habitat"]

    sections = [
        frontmatter,
        "",
        f"# {item['title']}",
        "",
        f"> **Kategorie:** `{item['category']}` · **Lebensraum:** {habitat_ref} · **Status:** {item['status']} · **Volltext-Quelle:** `raw/{item['slug']}.md`",
        "",
        "## Kurzüberblick",
        "",
        intro_concise,
        "",
        "## Wichtige Fakten auf einen Blick",
        "",
        facts_block,
        "",
        "## Zentrale Mechanismen & Zusammenhänge",
        "",
        takeaways_block,
        "",
        f"> **Volltext-Quelle:** `raw/{item['slug']}.md`",
        "",
        "## Vernetzte Themen im Vault",
        "",
        "\n".join(link_lines),
        "",
        "---",
        f"Quelle (unverändert): `raw/{item['slug']}.md` · Wikipedia: {item['fullurl']}",
        "",
    ]
    return "\n".join(sections)


def build_index_md(items: list[dict[str, Any]], relations_map: dict[str, list[str]]) -> str:
    """Create central Map of Content (_index.md) for stufe-3-obsidian-vault."""
    habitats = [x for x in items if x["category"] == "lebensraum"]
    species = [x for x in items if x["category"] == "tierart"]
    concepts = [x for x in items if x["category"] == "konzept"]

    lines: list[str] = [
        "# _index — Wissens-Vault: Tierwelt & Ökosysteme (Map of Content)",
        "",
        "Zentrale Einstiegskarte für den Obsidian-Vault (`stufe-3-obsidian-vault`).",
        "Navigiere über die Kategorien, folge `[[Wikilinks]]` in `wiki/` und nutze `raw/` nur für Detailabgleiche.",
        "",
        f"- **Gesamtbestand:** {len(items)} Artikel ({len(habitats)} Lebensräume, {len(species)} Tierarten, {len(concepts)} ökologische Konzepte)",
        "- **Such-Regel:** Immer zuerst hier starten, passende `[[Wikilinks]]` auswählen und Frontmatter (`category`, `habitat`, `status`, `tags`) nutzen.",
        "",
        "## 1. Lebensräume (`wiki/lebensraeume/`)",
        "",
    ]
    for h in habitats:
        lines.append(f"- [[{h['slug']}|{h['title']}]] — {h['summary']}")

    lines.extend(["", "## 2. Tierarten nach Lebensraum (`wiki/tierarten/`)", ""])
    habitat_slug_map = {**HABITAT_SLUG, **{h["title"]: h["slug"] for h in habitats}}
    preferred_order = ["Arktis", "Tropischer Regenwald", "Korallenriff", "Alpen", "Savanne"]
    extra_habitats = sorted({s["habitat"] for s in species if s["habitat"] not in preferred_order})
    for hab in [*preferred_order, *extra_habitats]:
        hab_species = [s for s in species if s["habitat"] == hab]
        if not hab_species:
            continue
        h_slug = habitat_slug_map.get(hab)
        if h_slug:
            lines.append(f"### Lebensraum: [[{h_slug}|{hab}]]")
        else:
            lines.append(f"### Lebensraum: {hab}")
        lines.append("")
        for sp in hab_species:
            lines.append(f"- [[{sp['slug']}|{sp['title']}]] *({sp['status']})* — {sp['summary']}")
        lines.append("")

    lines.extend(["## 3. Ökologische Konzepte (`wiki/konzepte/`)", ""])
    for c in concepts:
        top_links = ", ".join(f"[[{r}]]" for r in relations_map.get(c["slug"], [])[:3])
        extra = f" · Verknüpft: {top_links}" if top_links else ""
        lines.append(f"- [[{c['slug']}|{c['title']}]] — {c['summary']}{extra}")

    lines.append("")
    return "\n".join(lines)


def write_obsidian_config() -> None:
    """Create minimal .obsidian configuration with virtual7-inspired Graph View colors."""
    OBSIDIAN_DIR.mkdir(parents=True, exist_ok=True)
    app_cfg = {
        "alwaysUpdateLinks": True,
        "newLinkFormat": "shortest",
        "useMarkdownLinks": False,
        "showFrontmatter": True,
    }
    graph_cfg = {
        "collapse-filter": False,
        "search": "",
        "showTags": True,
        "showAttachments": False,
        "hideUnresolved": False,
        "showOrphans": True,
        "collapse-color-groups": False,
        "colorGroups": [
            {"query": "path:wiki/lebensraeume", "color": {"a": 1, "rgb": 11125311}},  # #A9C23F
            {"query": "path:wiki/tierarten", "color": {"a": 1, "rgb": 5723990}},      # #575756
            {"query": "path:wiki/konzepte", "color": {"a": 1, "rgb": 9084472}},       # #8A9E38
        ],
        "collapse-display": False,
        "showArrow": True,
        "textFadeMultiplier": 0,
        "nodeSizeMultiplier": 1.15,
        "lineSizeMultiplier": 1,
        "collapse-forces": False,
        "centerStrength": 0.52,
        "repelStrength": 10,
        "linkStrength": 1,
        "linkDistance": 250,
    }
    (OBSIDIAN_DIR / "app.json").write_text(json.dumps(app_cfg, indent=2), encoding="utf-8")
    (OBSIDIAN_DIR / "graph.json").write_text(json.dumps(graph_cfg, indent=2), encoding="utf-8")


def main() -> None:
    manifest: list[dict[str, Any]] = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    all_items = {item["slug"]: item for item in manifest}

    for sub in CATEGORY_SUBDIR.values():
        target = WIKI_DIR / sub
        target.mkdir(parents=True, exist_ok=True)
        for old in target.glob("*.md"):
            old.unlink()

    relations_map: dict[str, list[str]] = {}
    for item in manifest:
        slug = item["slug"]
        raw_text = (RAW_DIR / f"{slug}.md").read_text(encoding="utf-8")
        item["status"] = ground_status(item, raw_text)
        rel_slugs = find_related_slugs(item, all_items, raw_text)
        relations_map[slug] = rel_slugs
        item["related"] = rel_slugs

        wiki_md = build_wiki_article(item, all_items, raw_text, rel_slugs)
        sub = CATEGORY_SUBDIR[item["category"]]
        (WIKI_DIR / sub / f"{slug}.md").write_text(wiki_md, encoding="utf-8")

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")

    index_md = build_index_md(manifest, relations_map)
    (VAULT_DIR / "_index.md").write_text(index_md, encoding="utf-8")
    write_obsidian_config()
    print(f"Vault built successfully: {len(manifest)} wiki articles, _index.md, and .obsidian/ config.")


if __name__ == "__main__":
    main()
