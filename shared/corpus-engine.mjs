/**
 * Pure ESM corpus search and claim verification engine (zero dependencies, zero node:* imports).
 * Shared source of truth for mcp-server/server.mjs, build/validation scripts, and workshop-ui/src/lib/offlineSearch.ts.
 */

export const STOPWORDS = new Set([
  // German stopwords
  "aber", "alle", "allem", "allen", "aller", "alles", "als", "also", "auch", "auf", "aus",
  "ausgeloest", "ausloesen", "ausloest", "ausfuehren", "ausgefuehrt", "ausfuehrt", "ausdruecklich", "ausdrücklich",
  "bei", "beim", "beide", "beiden", "beschrieben", "besitzen", "besitzt", "bestehen", "besteht", "betraegt", "beträgt", "betragen",
  "bietet", "bieten", "bis", "bist", "bleiben", "bleibt", "bzw", "circa", "dabei",
  "dadurch", "dafuer", "dafür", "dagegen", "daher", "damit", "danach", "dann",
  "darauf", "daraus", "darin", "darf", "darum", "das", "dass", "dazu", "dauert", "dauern", "dauerte", "deckt", "decken", "dein", "deine", "dem",
  "den", "denn", "der", "deren", "des", "dessen", "deshalb", "die", "dies", "diese",
  "diesem", "diesen", "dieser", "dieses", "doch", "dort", "duerfen", "dürfen", "duerfte", "duerften", "durch", "durfte", "durften", "ein", "eine", "einem",
  "einen", "einer", "eines", "einige", "einmal", "endet", "enden", "enthaelt", "enthalten", "erfolgt", "erfolgen", "erfolgte", "erforderlich", "erhoben",
  "erklaere", "etwa", "etwas", "euch", "euer", "eure", "findet", "finden", "fuer",
  "für", "ganz", "geben", "gegen", "gemaess", "gemäß", "genannt", "genau", "genutzt", "gestartet", "gibt", "gilt", "gelten", "haben", "haette", "haetten",
  "hat", "hatte", "hatten", "haengen", "heisst", "heissen", "heute", "hier",
  "hierdurch", "hinter", "hoch", "ihm", "ihn", "ihnen", "ihr", "ihre", "ihrem",
  "ihren", "ihrer", "immer", "indem", "infolge", "innen", "ins", "ist", "jaehrlich",
  "jaehrlichen", "jede", "jedem", "jeden", "jeder", "jedes", "jedoch", "jetzt",
  "kann", "kein", "keine", "keinem", "keinen", "keiner", "koennen", "können", "koennte", "koennten",
  "kommen", "kommt", "konnte", "kostet", "kosten", "korpus", "lassen", "laufen", "laeuft", "laut",
  "leben", "lebt", "lebte", "lebten", "lief", "liegen", "liegt", "machen", "macht", "mehr",
  "mehrere", "mein", "meine", "mit", "moechte", "moechten", "muss", "muessen", "müssen", "muesste", "muessten", "nach", "nachdem",
  "neben", "nein", "nenne", "nennen", "nennt", "nicht", "nichts", "nimmt", "nehmen",
  "noch", "nun", "nur", "nutzen", "nutzt", "oder", "ohne", "pro", "pruefe", "pruefen",
  "rund", "sagen", "sagt", "sehr", "sein", "seine", "seinem", "seinen", "seiner",
  "seit", "selbst", "sich", "sie", "sind", "sobald", "sodass", "sofern", "solche",
  "solchen", "soll", "sollen", "sollte", "sondern", "sonst", "sowie", "spielen",
  "spielt", "startet", "starten", "startete", "stehen", "steht", "traegt", "tragen", "ueber", "über", "um", "umfasst", "umfassen", "und", "uns", "unser", "unsere",
  "unter", "vereinbart", "verfuegt", "verfuegen", "vergleiche", "verwendet", "viel", "viele", "vielen", "vom", "von", "vor", "vorkommen",
  "vorkommt", "waehrend", "während", "waere", "waeren", "wann", "war", "waren", "warum", "was", "wegen",
  "weil", "weit", "weiter", "welche", "welchem", "welchen", "welcher", "welches",
  "weniger", "wenn", "wer", "werden", "weshalb", "wie", "wieder", "wieso", "will",
  "wird", "wir", "wobei", "wofuer", "wofür", "woher", "wohin", "wuerde", "wuerden", "wurde", "wurden",
  "zaehlen", "zaehlt", "zeigen", "zeigt", "zudem", "zum", "zur", "zusammen", "zwar",
  "zwischen", "aktuell", "aktuelle", "aktuellen", "aktueller", "dokument",
  "dokumente", "dokumenten", "artikel", "artikeln", "datei", "dateien", "frage",
  "antwort", "stufe", "track", "beleg", "belegt", "quelle", "quellen",
  // English stopwords
  "about", "above", "across", "after", "again", "against", "all", "almost", "alone",
  "along", "already", "also", "although", "always", "among", "and", "another", "any",
  "anyone", "anything", "approx", "are", "around", "because", "been", "before", "being",
  "below", "between", "both", "but", "can", "cannot", "could", "did", "does", "doing",
  "done", "down", "during", "each", "either", "else", "enough", "etc", "even", "ever",
  "every", "few", "for", "from", "further", "get", "gets", "got", "had", "has", "have",
  "having", "her", "here", "hers", "herself", "him", "himself", "his", "how", "however",
  "into", "its", "itself", "just", "keep", "keeps", "known", "knows", "less", "like",
  "made", "make", "makes", "many", "may", "might", "more", "most", "much", "must",
  "need", "needs", "neither", "never", "new", "none", "nor", "not", "now", "off",
  "often", "once", "one", "only", "other", "others", "our", "ours", "out", "over",
  "own", "part", "per", "perhaps", "put", "quite", "rather", "really", "same", "say",
  "says", "seem", "seems", "several", "shall", "she", "should", "show", "shows",
  "since", "some", "someone", "something", "source", "sources", "such", "take", "takes",
  "than", "that", "the", "their", "theirs", "them", "themselves", "then", "there",
  "these", "they", "this", "those", "though", "through", "thus", "too", "under",
  "until", "upon", "use", "used", "uses", "using", "very", "want", "was", "way",
  "were", "what", "whatever", "when", "where", "whereas", "whether", "which", "while",
  "who", "whom", "whose", "why", "will", "with", "within", "without", "would", "you",
  "your", "yours",
]);

export function stripMarkdownAndCitations(text) {
  return String(text || "")
    .normalize("NFC")
    // Remove URLs before citation stripping
    .replace(/https?:\/\/[^\s)>\]]+/gi, " ")
    // Remove parenthesized citations containing .md filenames: (eisbaer.md), (wiki/tierarten/eisbaer.md), (Quelle: ...)
    .replace(/\([^)\n]*\.md[^)\n]*\)/gi, " ")
    // Remove single-bracketed .md citations: [eisbaer.md]
    .replace(/\[[^\]\n]*\.md[^\]\n]*\]/gi, " ")
    // Remove explicit Quelle:/Source: .md lists
    .replace(/\b(?:quellen?|sources?)\s*:\s*(?:[a-z0-9äöüß_/-]+\.md)(?:\s*[,;]\s*(?:[a-z0-9äöüß_/-]+\.md))*/gi, " ")
    // Remove path-prefixed .md paths like wiki/tierarten/eisbaer.md or corpus/runbook-zahlungslauf.md
    .replace(/(?<![:/a-z0-9äöüß_-])(?:[a-z0-9äöüß_-]+\/)+[a-z0-9äöüß_-]+\.md\b/gi, " ")
    // Remove bare .md filenames like eisbaer.md
    .replace(/\b[a-z0-9äöüß_-]+\.md\b/gi, " ")
    // Unwrap wikilinks with alias [[slug#anchor|alias]] -> alias; strip bare [[slug]] / [[slug#anchor]]
    .replace(/\[\[[^\]|\n#]+(?:#[^\]|\n]*)?\|([^\]\n]+)\]\]/g, " $1 ")
    .replace(/\[\[[^\]\n]+\]\]/g, " ")
    // Unwrap markdown links [label](url) -> label
    .replace(/\[([^\]\n]+)\]\([^)\n]+\)/g, " $1 ")
    // Strip inline code backticks & emphasis markers without inserting spaces (preserves "`2` h" -> "2 h", "**42**" -> "42")
    .replace(/`+/g, "")
    .replace(/\*{1,3}|__|~~/g, "")
    // Strip leading markdown headings / blockquotes / list bullets
    .replace(/^[ \t]{0,3}(?:#{1,6}\s+|>\s?|[-*+]\s+)/gm, "")
    // Collapse horizontal whitespace while keeping line breaks
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

export function normalize(text) {
  return String(text || "")
    .normalize("NFC")
    .replace(/\u2212/g, "-")
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss");
}

function preserveCaseNormalize(text) {
  return String(text || "")
    .normalize("NFC")
    .replace(/\u2212/g, "-")
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/Ä/g, "Ae")
    .replace(/Ö/g, "Oe")
    .replace(/Ü/g, "Ue")
    .replace(/ß/g, "ss")
    .replace(/ẞ/g, "Ss");
}

export function stemDe(word) {
  if (word.length < 6) return word;
  return word.replace(/(?:ern|em|en|er|es|e|n|s|t)$/, "");
}

function deUmlautExpanded(word) {
  return word.replace(/ae/g, "a").replace(/oe/g, "o").replace(/ue/g, "u");
}

function stemDeUmlaut(word) {
  const de = deUmlautExpanded(word);
  if (de.length < 5) return de;
  return de.replace(/(?:ern|em|en|er|es|e|n)$/, "");
}

const UMLAUT_VERB_COLLISION_STEM_RX =
  /^(?:spuer|waehl|zaehl|fuehr|hoer|fuehl|ruehr|kuehl|wuehl|stoer|loes|toet|naehr)$/;

function umlautStemMatch(word, tok) {
  if (
    word.length < 4 ||
    tok.length < 4 ||
    Math.abs(word.length - tok.length) > 3 ||
    !/(?:ae|oe|ue)/.test(word + tok)
  ) {
    return false;
  }
  const deW = deUmlautExpanded(word);
  const deT = deUmlautExpanded(tok);
  if (deW === word && deT === tok) return false;
  if (deW !== word && deT !== tok) {
    return stemDeUmlaut(word) === stemDeUmlaut(tok);
  }
  const umlautForm = deW !== word ? word : tok;
  const plainForm = deW !== word ? tok : word;
  if (STOPWORDS.has(umlautForm)) return false;
  const deUmlaut = deW !== word ? deW : deT;
  if (deUmlaut === plainForm) {
    return !/(?:en|te|ten|tet|test|st|t|e)$/.test(umlautForm);
  }
  if (
    /(?:e|en|er|ern)$/.test(umlautForm) &&
    UMLAUT_VERB_COLLISION_STEM_RX.test(umlautForm.replace(/(?:ern|en|er|e)$/, ""))
  ) {
    return false;
  }
  const strippedUmlaut =
    deUmlaut.length >= 5 ? deUmlaut.replace(/(?:ern|en|er|e)$/, "") : deUmlaut;
  if (strippedUmlaut === plainForm) return true;
  if (
    plainForm.length >= 5 &&
    /(?:es|s)$/.test(plainForm) &&
    !plainForm.endsWith("en") &&
    strippedUmlaut === plainForm.replace(/(?:es|s)$/, "")
  ) {
    return true;
  }
  return false;
}

function stripInflect4(word) {
  const m = word.match(/^([a-z0-9]{4})(?:es|er|en|em|e|n|s)$/);
  return m ? m[1] : word;
}

const UNIT_SYNONYM_GROUPS = [
  new Set(["eur", "euro", "euros"]),
  new Set(["usd", "dollar", "dollars"]),
  new Set(["pct", "prozent", "percent"]),
  new Set(["h", "hr", "hrs", "hour", "hours", "std", "stunde", "stunden"]),
  new Set(["min", "minute", "minuten", "minutes"]),
  new Set(["s", "sek", "sekunde", "sekunden", "sec", "second", "seconds"]),
  new Set(["byte", "bytes"]),
  new Set(["kb", "kilobyte", "kilobytes"]),
  new Set(["mb", "megabyte", "megabytes"]),
  new Set(["gb", "gigabyte", "gigabytes"]),
  new Set(["tb", "terabyte", "terabytes"]),
  new Set(["ms", "millisekunde", "millisekunden", "millisecond", "milliseconds"]),
  new Set(["tag", "tage", "tagen", "tags", "tages", "day", "days"]),
  new Set(["woche", "wochen", "week", "weeks"]),
  new Set(["monat", "monate", "monaten", "monats", "month", "months"]),
  new Set(["jahr", "jahre", "jahren", "jahrs", "jahres", "year", "years"]),
  new Set(["mio", "million", "millionen", "millions"]),
  new Set(["mrd", "milliarde", "milliarden", "billion", "billions", "billionen"]),
  new Set(["w", "watt", "watts"]),
  new Set(["kw", "kilowatt", "kilowatts"]),
  new Set(["mw", "megawatt", "megawatts"]),
  new Set(["gw", "gigawatt", "gigawatts"]),
];

function sameUnitConcept(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  return UNIT_SYNONYM_GROUPS.some((g) => g.has(a) && g.has(b));
}

export function wordsMatch(word, tok) {
  if (word === tok) return true;
  if (tok.length >= 6 && word.length >= 6 && stemDe(word) === stemDe(tok)) return true;
  if (tok.length >= 5 && word.startsWith(tok) && word.length - tok.length <= 2) return true;
  if (word.length >= 5 && tok.startsWith(word) && tok.length - word.length <= 2) return true;
  const shorter = word.length <= tok.length ? word : tok;
  const longer = word.length <= tok.length ? tok : word;
  if (shorter.length === 4 && longer.startsWith(shorter)) {
    const suffix = longer.slice(4);
    if (/^(?:e|s|n|en|er|es|em)$/.test(suffix)) return true;
  }
  if (word.length >= 4 && tok.length >= 4 && word.length <= 6 && tok.length <= 6) {
    const s1 = stripInflect4(word);
    const s2 = stripInflect4(tok);
    if (s1.length === 4 && s1 === s2) return true;
  }
  if (umlautStemMatch(word, tok)) {
    return true;
  }
  return false;
}

function wordsOrUnitMatch(word, tok) {
  return wordsMatch(word, tok) || sameUnitConcept(word, tok);
}

export function matchesWordSet(wordSet, wordList, tok) {
  if (wordSet.has(tok)) return true;
  for (const w of wordList) {
    if (wordsMatch(w, tok)) return true;
  }
  return false;
}

const FUGEN_ELEMENTS = ["", "s", "es", "n", "en", "er", "e"];
const ANTONYM_PREFIX_RX = /^(?:un|miss|fehl|nicht|kein|anti|gegen|pseudo)/;

function articleMatchesCompoundOrSuffix(art, tok, useProse = false) {
  if (!art || !tok) return false;
  const wSet = useProse ? art.proseWordSet || art.bodyWordSet : art.bodyWordSet;
  const wList = useProse ? art.proseWords || art.bodyWords : art.bodyWords;
  const hasPart = (part) =>
    matchesWordSet(art.titleWordSet, art.titleWords, part) ||
    matchesWordSet(art.tagWordSet, art.tagWords, part) ||
    matchesWordSet(wSet, wList, part);

  if (tok.length >= 9) {
    for (let idx = 4; idx <= tok.length - 4; idx++) {
      const left = tok.slice(0, idx);
      if (STOPWORDS.has(left)) continue;
      const rest = tok.slice(idx);
      for (const fugen of FUGEN_ELEMENTS) {
        if (!rest.startsWith(fugen)) continue;
        const right = rest.slice(fugen.length);
        if (right.length < 4 || STOPWORDS.has(right)) continue;
        if (hasPart(left) && hasPart(right)) return true;
      }
    }
  }

  if (tok.length >= 6) {
    const searchWords = useProse ? art.proseWords || art.bodyWords : art.bodyWords;
    const tokStem = stemDe(tok);
    for (const w of searchWords) {
      if (w.length < tok.length + 3) continue;
      if (w.endsWith(tok)) {
        const prefix = w.slice(0, w.length - tok.length);
        if (prefix.length >= 3 && !ANTONYM_PREFIX_RX.test(prefix)) return true;
      } else if (tokStem.length >= 5) {
        const wStem = stemDe(w);
        if (wStem.length >= tokStem.length + 3 && wStem.endsWith(tokStem)) {
          const prefix = wStem.slice(0, wStem.length - tokStem.length);
          if (prefix.length >= 3 && !ANTONYM_PREFIX_RX.test(prefix)) return true;
        }
      }
    }
  }

  return false;
}

function compactMeasureMatchesArticle(art, tok) {
  const m = String(tok || "").match(/^(\d+(?:[.,]\d+)?)(h|hr|hrs|std|m|min|ms|s|sek|sec|km|cm|kg|kb|mb|gb|tb|w|kw|mw|gw|eur|usd|pct)$/);
  if (!m || !art?.articleFacts?.length) return false;
  const facts = extractNumberFacts(tok);
  if (!facts.length) return false;
  const cf = facts[0];
  if (art.articleFacts.some((sf) => factsMatch(cf, sf))) return true;
  if (m[2] === "m") {
    const meterFact = { ...cf, dimension: "meters", canonicalUnitTokens: ["meter"] };
    if (art.articleFacts.some((sf) => factsMatch(meterFact, sf))) return true;
  }
  return false;
}

export function tokenize(text) {
  const norm = normalize(text);
  const rawTokens = norm.match(/[a-z0-9]{3,}/g) || [];
  return [...new Set(rawTokens.filter((t) => !/^\d+$/.test(t) && !STOPWORDS.has(t)))];
}

export function parseFrontmatter(markdown) {
  const content = String(markdown || "");
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { meta: {}, body: content };
  const metaLines = match[1].split(/\r?\n/);
  const meta = {};
  let currentKey = null;
  const stripYamlComment = (raw) => {
    const s = String(raw || "");
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === "'" && !inDouble) {
        if (inSingle && s[i + 1] === "'") {
          i++;
          continue;
        }
        inSingle = !inSingle;
      } else if (ch === '"' && !inSingle) {
        if (inDouble && s[i - 1] === "\\") continue;
        inDouble = !inDouble;
      } else if (ch === "#" && !inSingle && !inDouble && (i === 0 || /\s/.test(s[i - 1]))) {
        return s.slice(0, i).trim();
      }
    }
    return s.trim();
  };
  const splitYamlInlineArray = (inner) => {
    const items = [];
    let current = "";
    let inSingle = false;
    let inDouble = false;
    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (ch === "'" && !inDouble) {
        if (inSingle && inner[i + 1] === "'") {
          current += "''";
          i++;
          continue;
        }
        inSingle = !inSingle;
        current += ch;
      } else if (ch === '"' && !inSingle) {
        if (inDouble && inner[i - 1] === "\\") {
          current += ch;
          continue;
        }
        inDouble = !inDouble;
        current += ch;
      } else if (ch === "," && !inSingle && !inDouble) {
        items.push(current);
        current = "";
      } else {
        current += ch;
      }
    }
    if (current.trim() || items.length > 0) items.push(current);
    return items;
  };
  const cleanScalar = (raw) => {
    const trimmed = String(raw || "").trim();
    if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
      return trimmed.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    }
    if (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2) {
      return trimmed.slice(1, -1).replace(/''/g, "'");
    }
    return trimmed;
  };
  for (const line of metaLines) {
    const trimmedLine = line.trim();
    if (!trimmedLine || trimmedLine.startsWith("#")) continue;
    const kv = line.match(/^([a-zA-Z0-9_-]+):\s*(.*)$/);
    if (kv) {
      currentKey = kv[1];
      const rawVal = stripYamlComment(kv[2]);
      if (rawVal === "") {
        meta[currentKey] = [];
      } else if (rawVal.startsWith("[") && rawVal.endsWith("]")) {
        const inner = rawVal.slice(1, -1).trim();
        meta[currentKey] = inner
          ? splitYamlInlineArray(inner)
              .map((part) => cleanScalar(part))
              .filter(Boolean)
          : [];
      } else {
        meta[currentKey] = cleanScalar(rawVal);
      }
    } else if (currentKey && trimmedLine.startsWith("- ")) {
      if (!Array.isArray(meta[currentKey])) meta[currentKey] = [];
      const itemVal = cleanScalar(stripYamlComment(trimmedLine.slice(2)));
      if (itemVal) meta[currentKey].push(itemVal);
    }
  }
  return { meta, body: match[2] };
}

const DEFAULT_CATEGORY_DIRS = {
  lebensraum: "lebensraeume",
  tierart: "tierarten",
  konzept: "konzepte",
};

function categoryDir(category, categoryDirMap = DEFAULT_CATEGORY_DIRS) {
  if (categoryDirMap && Object.prototype.hasOwnProperty.call(categoryDirMap, category)) {
    return categoryDirMap[category];
  }
  return String(category || "artikel").toLowerCase().replace(/[^a-z0-9_-]+/g, "-") || "artikel";
}

function slugifyTitle(title) {
  return normalize(title)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "artikel";
}

function extractHeadingTitle(body) {
  const m = String(body || "").match(/^#\s+(.+)$/m);
  return m ? m[1].trim() : "";
}

function extractWikilinks(text) {
  const matches = String(text || "").match(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g) || [];
  return [...new Set(matches.map((w) => w.slice(2, -2).split("|")[0].trim()).filter(Boolean))];
}

function parseDocDateKey(rawDate) {
  const s = String(rawDate || "").trim();
  if (!s) return 0;
  const dmy = s.match(/\b(\d{1,2})\.(\d{1,2})\.(\d{4})\b/);
  if (dmy) {
    const d = Number.parseInt(dmy[1], 10);
    const m = Number.parseInt(dmy[2], 10);
    const y = Number.parseInt(dmy[3], 10);
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
      return y * 10000 + m * 100 + d;
    }
  }
  const ymd = s.match(/\b(\d{4})-(\d{2})-(\d{2})\b/);
  if (ymd) {
    const y = Number.parseInt(ymd[1], 10);
    const m = Number.parseInt(ymd[2], 10);
    const d = Number.parseInt(ymd[3], 10);
    if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1900 && y <= 2100) {
      return y * 10000 + m * 100 + d;
    }
  }
  return 0;
}

function extractBodyMetadata(body) {
  const text = String(body || "");
  let status = "";
  let dateRaw = "";
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length - 2; i++) {
    const hdr = lines[i].trim();
    const sep = lines[i + 1].trim();
    if (!hdr.startsWith("|") || !/^\|[\s:|-]+\|?$/.test(sep)) continue;
    const cols = hdr.split("|").map((c) => normalize(c.trim()));
    const statusCol = cols.findIndex((c) => c === "status");
    const dateCol = cols.findIndex(
      (c) => c === "stand" || c === "datum" || c === "date" || c === "updated"
    );
    if (statusCol >= 0 || dateCol >= 0) {
      const row = lines[i + 2].trim().split("|").map((c) => c.trim());
      if (statusCol >= 0 && row[statusCol] && !status) {
        status = row[statusCol].replace(/\*{1,3}|`|__/g, "").trim();
      }
      if (dateCol >= 0 && row[dateCol] && !dateRaw) {
        dateRaw = row[dateCol].replace(/\*{1,3}|`|__/g, "").trim();
      }
      if (status || dateRaw) break;
    }
  }
  if (!status) {
    const sm = text.match(/^\s*(?:\*{0,2})status(?:\*{0,2})\s*:\s*(.+)$/im);
    if (sm) status = sm[1].replace(/\*{1,3}|`|__/g, "").trim();
  }
  if (!dateRaw) {
    const dm = text.match(
      /^\s*(?:\*{0,2})(?:stand|datum|date|updated)(?:\*{0,2})\s*:\s*([^\n]+)$/im
    );
    if (dm) dateRaw = dm[1].replace(/\*{1,3}|`|__/g, "").trim();
  }
  return { status, dateKey: parseDocDateKey(dateRaw) };
}

const articleIndexCache = new WeakMap();

function buildIndexedArticle(rawInput) {
  let artObj;
  if (typeof rawInput === "string") {
    const { meta, body } = parseFrontmatter(rawInput);
    const title = meta.title || extractHeadingTitle(body) || "Artikel";
    const slug = meta.slug || slugifyTitle(title);
    const category = meta.category || "konzept";
    artObj = {
      slug,
      title,
      category,
      habitat: meta.habitat || "",
      status: meta.status || "",
      updated: meta.updated || meta.date || meta.stand || "",
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      source_file: meta.source_file || `raw/${slug}.md`,
      rel_path: meta.rel_path || `wiki/${categoryDir(category)}/${slug}.md`,
      body,
    };
  } else if (
    rawInput &&
    typeof rawInput === "object" &&
    typeof rawInput.body !== "string" &&
    (typeof rawInput.markdown === "string" || typeof rawInput.raw === "string" || typeof rawInput.rawMarkdown === "string")
  ) {
    const md = rawInput.markdown ?? rawInput.rawMarkdown ?? rawInput.raw;
    const { meta, body } = parseFrontmatter(md);
    const title = rawInput.title || meta.title || extractHeadingTitle(body) || rawInput.slug || "Artikel";
    const slug = rawInput.slug || meta.slug || slugifyTitle(title);
    const category = rawInput.category || meta.category || "konzept";
    artObj = {
      ...rawInput,
      slug,
      title,
      category,
      habitat: rawInput.habitat ?? meta.habitat ?? "",
      status: rawInput.status ?? meta.status ?? "",
      updated: rawInput.updated ?? rawInput.date ?? rawInput.stand ?? meta.updated ?? meta.date ?? meta.stand ?? "",
      tags: Array.isArray(rawInput.tags) ? rawInput.tags : (Array.isArray(meta.tags) ? meta.tags : []),
      source_file: rawInput.source_file || meta.source_file || `raw/${slug}.md`,
      rel_path: rawInput.rel_path || meta.rel_path || `wiki/${categoryDir(category)}/${slug}.md`,
      body,
    };
  } else {
    const src = rawInput && typeof rawInput === "object" ? rawInput : {};
    const title = src.title || extractHeadingTitle(src.body || "") || src.slug || "Artikel";
    const slug = src.slug || slugifyTitle(title);
    const category = src.category || "konzept";
    artObj = {
      ...src,
      slug,
      title,
      category,
      habitat: src.habitat || "",
      status: src.status || "",
      updated: src.updated || src.date || src.stand || "",
      tags: Array.isArray(src.tags) ? src.tags : [],
      source_file: src.source_file || `raw/${slug}.md`,
      rel_path: src.rel_path || `wiki/${categoryDir(category)}/${slug}.md`,
      body: typeof src.body === "string" ? src.body : "",
    };
  }

  const bodyMeta = extractBodyMetadata(artObj.body);
  const effectiveStatus = String(artObj.status || bodyMeta.status || "").trim();
  const docDateKey = parseDocDateKey(artObj.updated) || bodyMeta.dateKey || 0;

  const keyPoints = Array.isArray(artObj.key_points) ? artObj.key_points : [];
  const searchableBody = [artObj.summary, ...keyPoints, artObj.body].filter(Boolean).join("\n");
  const snippetBody = artObj.body || [artObj.summary, ...keyPoints].filter(Boolean).join("\n");
  const wikilinks = Array.isArray(artObj.wikilinks)
    ? artObj.wikilinks
    : Array.isArray(artObj.related)
      ? artObj.related
      : extractWikilinks(searchableBody);

  const normTitle = normalize(artObj.title);
  // Strip generic Steckbrief markdown table header/separator rows so column labels
  // like "Kennzahl" do not pollute every article's word index.
  const indexableBody = String(searchableBody || "")
    .replace(/^\|\s*Merkmal\s*\|\s*Ausprägung\s*\/\s*Kennzahl\s*\|\s*$/gim, "")
    .replace(/^\|\s*---[\s|:-]*\|\s*$/gm, "");
  const normBody = normalize(indexableBody);
  const proseOnlyBody = String(searchableBody || "").replace(
    /(?:^|\r?\n)##\s+(?:Vernetzte Themen|Steckbrief\s*&\s*ökologische Vernetzung|Ökologische Vernetzung)[^\n]*\r?\n[\s\S]*?(?=\r?\n##\s+|\r?\n---|$)/gi,
    ""
  );
  const normProse = normalize(proseOnlyBody);
  const normHabitat = normalize(artObj.habitat || "");
  const habitatWords = normHabitat ? normHabitat.match(/[a-z0-9]{2,}/g) || [] : [];
  const titleWords = [...new Set([...(normTitle.match(/[a-z0-9]{2,}/g) || []), ...artObj.slug.split("-").filter(Boolean)])];
  const bodyWords = [...new Set(normBody.match(/[a-z0-9]{2,}/g) || [])];
  const tagWords = [...new Set(artObj.tags.flatMap((t) => normalize(t).match(/[a-z0-9]{2,}/g) || []))];
  const proseWords = [
    ...new Set([
      ...titleWords,
      ...tagWords,
      ...habitatWords,
      ...(normProse.match(/[a-z0-9]{2,}/g) || []),
    ]),
  ];

  const unitDims = new Set();
  for (const w of [...titleWords, ...bodyWords]) {
    const d = UNIT_TOKEN_DIMENSION.get(w);
    if (d) unitDims.add(d);
  }
  const articleFacts = extractNumberFacts(`${artObj.title}\n${searchableBody}`);
  for (const f of articleFacts) {
    if (f.dimension) unitDims.add(f.dimension);
    if (Number.isFinite(f.canonicalValue) && f.dimension !== "bytes") {
      if (Math.abs(f.canonicalValue) >= 1e9) unitDims.add("scale:billion");
      else if (Math.abs(f.canonicalValue) >= 1e6) unitDims.add("scale:million");
    }
  }

  return {
    slug: artObj.slug,
    title: artObj.title,
    category: artObj.category,
    habitat: artObj.habitat,
    group: artObj.group || artObj.habitat || "",
    status: effectiveStatus,
    docDateKey,
    tags: artObj.tags,
    source_file: artObj.source_file,
    rel_path: artObj.rel_path,
    summary: artObj.summary || "",
    wikilinks,
    body: searchableBody,
    snippetBody,
    normTitle,
    titleWords,
    titleWordSet: new Set(titleWords),
    bodyWords,
    bodyWordSet: new Set(bodyWords),
    proseWords,
    proseWordSet: new Set(proseWords),
    tagWords,
    tagWordSet: new Set(tagWords),
    unitDims,
    articleFacts,
  };
}

function prepareArticle(input) {
  if (input && typeof input === "object") {
    let cached = articleIndexCache.get(input);
    if (!cached) {
      cached = buildIndexedArticle(input);
      articleIndexCache.set(input, cached);
    }
    return cached;
  }
  return buildIndexedArticle(input);
}

function buildNormalizedIndexMap(nfcStr) {
  const normChars = [];
  const normToRawIdx = [];
  for (let i = 0; i < nfcStr.length; i++) {
    const ch = nfcStr[i];
    const low = ch.toLowerCase();
    const mapped =
      low === "ä"
        ? "ae"
        : low === "ö"
          ? "oe"
          : low === "ü"
            ? "ue"
            : low === "ß"
              ? "ss"
              : low;
    for (let k = 0; k < mapped.length; k++) {
      normChars.push(mapped[k]);
      normToRawIdx.push(i);
    }
  }
  return { norm: normChars.join(""), normToRawIdx };
}

export function extractSnippet(body, queryTokens = [], maxLen = 280) {
  const tokens = Array.isArray(queryTokens) ? queryTokens : [];
  const limitLen = Number.isFinite(maxLen) && maxLen > 20 ? Math.floor(maxLen) : 280;
  const lines = String(body || "")
    .normalize("NFC")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(
      (l) =>
        l &&
        !l.startsWith("#") &&
        !l.startsWith("---") &&
        !l.startsWith("> **Kategorie") &&
        !l.startsWith("*(Hinweis:") &&
        !l.startsWith("Quelle:")
    );

  let bestLine = lines[0] || "";
  let bestScore = -1;
  let firstNormMatchIdx = -1;

  for (const line of lines) {
    const nl = normalize(line);
    const wordRx = /[a-z0-9]{2,}/g;
    const lineWordEntries = [];
    let wm;
    while ((wm = wordRx.exec(nl)) !== null) {
      lineWordEntries.push({ word: wm[0], idx: wm.index });
    }
    let score = 0;
    let earliest = Infinity;
    for (const tok of tokens) {
      const hitEntry = lineWordEntries.find((e) => wordsMatch(e.word, tok));
      if (hitEntry) {
        score += tok.length;
        if (hitEntry.idx < earliest) earliest = hitEntry.idx;
      } else {
        const subPos = nl.indexOf(tok.slice(0, Math.min(5, tok.length)));
        if (subPos >= 0 && lineWordEntries.some((e) => wordsMatch(e.word, tok))) {
          score += tok.length;
          if (subPos < earliest) earliest = subPos;
        }
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestLine = line;
      firstNormMatchIdx = earliest === Infinity ? -1 : earliest;
    }
  }

  if (bestLine.length <= limitLen) return bestLine;
  let rawAnchor = 0;
  if (firstNormMatchIdx >= 0) {
    const { normToRawIdx } = buildNormalizedIndexMap(bestLine);
    rawAnchor =
      firstNormMatchIdx < normToRawIdx.length
        ? normToRawIdx[firstNormMatchIdx]
        : bestLine.length - 1;
  }
  const anchor = Math.max(0, Math.min(bestLine.length - 1, rawAnchor));
  const lead = Math.floor(limitLen * 0.27);
  const windowSize = limitLen - 5;
  let start = Math.max(0, Math.min(Math.max(0, bestLine.length - windowSize), anchor - lead));
  if (start > 0) {
    const nextSpace = bestLine.indexOf(" ", start);
    if (nextSpace > 0 && nextSpace < anchor) start = nextSpace + 1;
  }
  let end = Math.min(bestLine.length, start + windowSize);
  if (end < bestLine.length) {
    const prevSpace = bestLine.lastIndexOf(" ", end);
    if (prevSpace > start + Math.floor(limitLen * 0.5)) end = prevSpace;
  }
  return `${start > 0 ? "…" : ""}${bestLine.slice(start, end)}${end < bestLine.length ? "…" : ""}`;
}

function scoreCorpus(articles, query, options = {}) {
  const preparedAll = Array.isArray(articles) ? articles.map(prepareArticle) : [];
  const category = typeof options.category === "string" ? options.category.trim() : "";
  const filtered = category
    ? preparedAll.filter(
        (a) =>
          a.category === category ||
          normalize(a.habitat) === normalize(category) ||
          normalize(a.group) === normalize(category)
      )
    : preparedAll;

  const surfaceMap = buildSurfaceTokenMap(query);
  const tokens = tokenize(query);
  const claimFacts = extractNumberFacts(query);
  const normQuery = normalize(query).trim();
  if (!tokens.length && !normQuery) return [];

  const total = filtered.length || 1;
  const docFreq = new Map();
  for (const tok of tokens) {
    let df = 0;
    for (const art of filtered) {
      if (
        matchesWordSet(art.titleWordSet, art.titleWords, tok) ||
        matchesWordSet(art.bodyWordSet, art.bodyWords, tok) ||
        articleMatchesCompoundOrSuffix(art, tok, false) ||
        compactMeasureMatchesArticle(art, tok)
      ) {
        df += 1;
      }
    }
    docFreq.set(tok, df);
  }

  const scored = [];
  for (const art of filtered) {
    let score = 0;
    let hasTitleHit = false;
    const matchedTokens = [];

    if (normQuery && art.normTitle === normQuery) {
      score += 36;
      hasTitleHit = true;
    }

    let hasNonUnitHit = false;
    const unitMatchedTokens = [];
    for (const tok of tokens) {
      let hit = false;
      if (matchesWordSet(art.titleWordSet, art.titleWords, tok)) {
        score += 16;
        hasTitleHit = true;
        hit = true;
      } else if (tok.length >= 6) {
        const hasCompoundTitleHit = art.titleWords.some((tw) => {
          if (tw.length < 6 || STOPWORDS.has(tw)) return false;
          if (tok.endsWith(tw) && tok.length >= tw.length + 3) {
            const prefix = tok.slice(0, tok.length - tw.length);
            return prefix.length >= 3 && !ANTONYM_PREFIX_RX.test(prefix);
          }
          if (tw.endsWith(tok) && tw.length >= tok.length + 3) {
            const prefix = tw.slice(0, tw.length - tok.length);
            return prefix.length >= 3 && !ANTONYM_PREFIX_RX.test(prefix);
          }
          return false;
        });
        if (hasCompoundTitleHit) {
          score += 10;
          hit = true;
        }
      }
      if (matchesWordSet(art.bodyWordSet, art.bodyWords, tok)) {
        const df = docFreq.get(tok) || 1;
        score += Math.round(4 + Math.log((total + 1) / (df + 1)) * 2);
        hit = true;
      } else if (articleMatchesCompoundOrSuffix(art, tok, false)) {
        const df = docFreq.get(tok) || 1;
        score += Math.round(4 + Math.log((total + 1) / (df + 1)) * 2);
        hit = true;
      } else if (compactMeasureMatchesArticle(art, tok)) {
        score += 4;
        hit = true;
      }
      if (matchesWordSet(art.tagWordSet, art.tagWords, tok)) {
        score += 5;
        hit = true;
      }
      if (hit) {
        matchedTokens.push(tok);
        if (!UNIT_TOKEN_DIMENSION.has(tok)) hasNonUnitHit = true;
      } else {
        const unitDim = UNIT_TOKEN_DIMENSION.get(tok);
        if (unitDim && art.unitDims?.has(unitDim)) {
          unitMatchedTokens.push(tok);
        }
      }
    }

    if (unitMatchedTokens.length > 0 && (hasNonUnitHit || tokens.every((t) => UNIT_TOKEN_DIMENSION.has(t)))) {
      for (const tok of unitMatchedTokens) {
        score += 4;
        matchedTokens.push(tok);
      }
    }

    if (score > 0 && tokens.length >= 2) {
      const coverageRatio = matchedTokens.length / tokens.length;
      score += Math.round(coverageRatio * 12);
      if (coverageRatio >= 1) score += 8;
    }

    const nonTitleFacts = claimFacts.filter((cf) => !cf.isTitleYear);
    if (score > 0 && nonTitleFacts.length > 0 && art.articleFacts?.length) {
      const matchedFactCount = nonTitleFacts.filter((cf) =>
        art.articleFacts.some((sf) => factsMatch(cf, sf))
      ).length;
      if (matchedFactCount > 0) {
        score += matchedFactCount * 8;
      }
    }

    const hasDateOverlap =
      matchedTokens.length >= 1 &&
      tokens.length <= 3 &&
      claimFacts.some((cf) => cf.dimension === "date" && art.unitDims?.has("date"));
    const hasTagAndFactDimOverlap =
      matchedTokens.length >= 1 &&
      tokens.length <= 3 &&
      matchedTokens.some((t) => !UNIT_TOKEN_DIMENSION.has(t) && art.tagWordSet?.has(t)) &&
      claimFacts.some((cf) => cf.dimension && art.unitDims?.has(cf.dimension));
    const queryHasMidCap = (query.trim().match(/[\p{L}\p{N}]+/gu) || [])
      .slice(1)
      .some((w) => /^\p{Lu}/u.test(w) && !UNIT_TOKEN_DIMENSION.has(normalize(w)));
    const allCapNonUnitQueryMatched =
      queryHasMidCap &&
      tokens.every(
        (t) =>
          UNIT_TOKEN_DIMENSION.has(t) ||
          !/^[A-ZÄÖÜ]/.test(surfaceMap.get(t) || "") ||
          matchedTokens.includes(t)
      );
    const hasNonUnitAndFactDimOverlap =
      matchedTokens.length >= 1 &&
      (tokens.length <= 3 || (allCapNonUnitQueryMatched && tokens.length <= 6)) &&
      matchedTokens.some(
        (t) =>
          !UNIT_TOKEN_DIMENSION.has(t) &&
          (t.length >= 5 || (t.length === 4 && /^[A-ZÄÖÜ]/.test(surfaceMap.get(t) || "")))
      ) &&
      claimFacts.some(
        (cf) =>
          cf.dimension &&
          cf.dimension !== "calendar-year" &&
          !cf.isTitleYear &&
          art.unitDims?.has(cf.dimension)
      );
    const minTokensOk =
      tokens.length <= 1 ||
      hasTitleHit ||
      matchedTokens.length >= 2 ||
      hasDateOverlap ||
      hasTagAndFactDimOverlap ||
      hasNonUnitAndFactDimOverlap;
    if (score > 0 && minTokensOk) {
      const snippet = extractSnippet(
        art.snippetBody,
        matchedTokens.length ? matchedTokens : tokens
      );
      scored.push({
        slug: art.slug,
        title: art.title,
        category: art.category,
        habitat: art.habitat,
        group: art.group,
        status: art.status,
        rel_path: art.rel_path,
        source_file: art.source_file,
        wikilink: `[[${art.slug}|${art.title}]]`,
        related_wikilinks: art.wikilinks.slice(0, 5).map((s) => `[[${s}]]`),
        matched_tokens: matchedTokens,
        hasTitleHit,
        score,
        snippet: snippet || art.summary,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

export function searchCorpus(articles, query, limitOrOptions = 5) {
  const isOpts = limitOrOptions && typeof limitOrOptions === "object";
  const rawLimit = isOpts ? limitOrOptions.limit : limitOrOptions;
  const limit = Math.min(Math.max(Number(rawLimit) || 5, 1), 15);
  const options = isOpts ? limitOrOptions : {};

  return scoreCorpus(articles, query, options)
    .slice(0, limit)
    .map(({ hasTitleHit: _ignored, ...rest }) => rest);
}

const NEGATION_MARKERS = new Set([
  // German negation markers
  "kein", "keine", "keinen", "keiner", "keinem", "keines",
  "nicht", "ohne", "fehlt", "fehlen", "fehlte", "fehlten", "niemals", "nie",
  "weder", "verbietet", "verboten", "untersagt", "ausgeschlossen",
  // English negation markers
  "no", "not", "never", "without", "lack", "lacks", "lacking",
  "absent", "absence", "cannot", "can't", "cant", "don't", "doesn't",
  "didn't", "isn't", "aren't", "wasn't", "weren't", "won't",
  "wouldn't", "couldn't", "shouldn't", "hasn't", "haven't",
  "neither", "nor", "none", "forbidden", "prohibited", "excluded",
  "missing", "unable",
]);

const BOUND_MODIFIER_WORDS = new Set([
  "maximal", "hoechstens", "mindestens", "bound_mod",
]);

function neutralizeBoundNegations(normText) {
  return String(normText || "")
    .replace(
      /\b(?:nicht|not|no)\s+(?:mehr|weniger|laenger|kuerzer|groesser|kleiner|hoeher|niedriger|frueher|spaeter|more|less|longer|shorter|higher|lower)\s+als\b/gi,
      " bound_mod "
    )
    .replace(/\b(?:no|not)\s+(?:more|less)\s+than\b/gi, " bound_mod ")
    .replace(/\b(?:nicht|not)\s+(?:ueber|unter|above|below|under|over)(?=\s+\d)/gi, " bound_mod ");
}

const NUMBER_WORD_MAP = {
  null: "0",
  zero: "0",
  eins: "1",
  zwei: "2",
  two: "2",
  drei: "3",
  three: "3",
  vier: "4",
  four: "4",
  fuenf: "5",
  five: "5",
  sechs: "6",
  six: "6",
  sieben: "7",
  seven: "7",
  acht: "8",
  eight: "8",
  neun: "9",
  nine: "9",
  zehn: "10",
  ten: "10",
  elf: "11",
  eleven: "11",
  zwoelf: "12",
  twelve: "12",
  dreizehn: "13",
  thirteen: "13",
  vierzehn: "14",
  fourteen: "14",
  fuenfzehn: "15",
  fifteen: "15",
  sechzehn: "16",
  sixteen: "16",
  siebzehn: "17",
  seventeen: "17",
  achtzehn: "18",
  eighteen: "18",
  neunzehn: "19",
  nineteen: "19",
  zwanzig: "20",
  twenty: "20",
  dreissig: "30",
  thirty: "30",
  vierzig: "40",
  forty: "40",
  fuenfzig: "50",
  fifty: "50",
  sechzig: "60",
  sixty: "60",
  siebzig: "70",
  seventy: "70",
  achtzig: "80",
  eighty: "80",
  neunzig: "90",
  ninety: "90",
  hundert: "100",
  hundred: "100",
};

const GERMAN_ONES = {
  ein: 1, eins: 1, zwei: 2, drei: 3, vier: 4,
  fuenf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9,
};
const GERMAN_TENS = {
  zwanzig: 20, dreissig: 30, vierzig: 40, fuenfzig: 50,
  sechzig: 60, siebzig: 70, achtzig: 80, neunzig: 90,
};
const GERMAN_SIMPLE_DE = {
  null: 0, eins: 1, zwei: 2, drei: 3, vier: 4, fuenf: 5,
  sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11,
  zwoelf: 12, dreizehn: 13, vierzehn: 14, fuenfzehn: 15,
  sechzehn: 16, siebzehn: 17, achtzehn: 18, neunzehn: 19,
  ...GERMAN_TENS,
};

function parseGermanCompoundNumberWord(w) {
  if (!w || typeof w !== "string") return null;
  if (Object.prototype.hasOwnProperty.call(NUMBER_WORD_MAP, w)) {
    return NUMBER_WORD_MAP[w];
  }
  const m2 = w.match(
    /^(ein|zwei|drei|vier|fuenf|sechs|sieben|acht|neun)und(zwanzig|dreissig|vierzig|fuenfzig|sechzig|siebzig|achtzig|neunzig)$/
  );
  if (m2) {
    return String(GERMAN_ONES[m2[1]] + GERMAN_TENS[m2[2]]);
  }
  const m3 = w.match(
    /^(ein|zwei|drei|vier|fuenf|sechs|sieben|acht|neun)hundert(?:(?:und)?([a-z]+))?$/
  );
  if (m3) {
    const hundreds = GERMAN_ONES[m3[1]] * 100;
    if (!m3[2]) return String(hundreds);
    if (Object.prototype.hasOwnProperty.call(GERMAN_SIMPLE_DE, m3[2])) {
      return String(hundreds + GERMAN_SIMPLE_DE[m3[2]]);
    }
    const sub = parseGermanCompoundNumberWord(m3[2]);
    if (sub !== null) return String(hundreds + Number(sub));
  }
  return null;
}

function replaceNumberWords(normText) {
  return String(normText || "")
    .replace(
      /\bone(?=\s+(?:hour|hours|hr|hrs|minute|minutes|min|week|weeks|day|days|month|months|year|years|tooth|teeth|percent)\b)/g,
      "1"
    )
    .replace(/\b[a-z]+\b/g, (w) => parseGermanCompoundNumberWord(w) ?? w);
}

function normalizeNumberToken(raw) {
  return String(raw || "")
    .replace(/(?<=\d)\.(?=\d{3}(?!\d))/g, "")
    .replace(",", ".");
}

const UNIT_DIMENSION_GROUPS = {
  duration: [
    "h", "hr", "hrs", "hour", "hours", "std", "stunde", "stunden",
    "stuendig", "stuendige", "stuendigen", "stuendiger",
    "min", "minute", "minuten", "minutes",
    "minuetig", "minuetige", "minuetigen", "minuetiger",
    "s", "sek", "sekunde", "sekunden", "sec", "second", "seconds",
    "ms", "millisekunde", "millisekunden", "millisecond", "milliseconds",
    "tag", "tage", "tagen", "tags", "tages", "day", "days",
    "taegig", "taegige", "taegigen", "taegiger",
    "woche", "wochen", "week", "weeks",
  ],
  percent: ["prozent", "percent", "pct"],
  celsius: ["celsius", "grad", "gradc", "gradcelsius"],
  eur: ["euro", "euros", "eur"],
  usd: ["dollar", "dollars", "usd"],
  km: ["km", "kilometer", "kilometern", "kilometers"],
  cm: ["cm", "zentimeter", "zentimetern", "centimeter", "centimeters"],
  meters: ["meter", "metern", "meters"],
  kg: ["kg", "kilogramm", "kilogram", "kilograms"],
  months: ["monat", "monate", "monaten", "monats", "month", "months"],
  years: ["jahr", "jahre", "jahren", "jahrs", "jahres", "year", "years"],
  clock: ["uhr"],
  "count:teeth": ["zaehne", "zahn", "teeth", "tooth"],
  "scale:million": ["mio", "million", "millions", "millionen"],
  "scale:billion": ["mrd", "milliarde", "milliarden", "billion", "billions", "billionen"],
  bytes: ["byte", "bytes", "kb", "kilobyte", "kilobytes", "mb", "megabyte", "megabytes", "gb", "gigabyte", "gigabytes", "tb", "terabyte", "terabytes"],
  power: ["w", "watt", "watts", "kw", "kilowatt", "kilowatts", "mw", "megawatt", "megawatts", "gw", "gigawatt", "gigawatts"],
};

const TEMPORAL_DIMENSIONS = new Set(["duration", "months", "years"]);

const UNIT_TOKEN_DIMENSION = new Map();
for (const [dim, toks] of Object.entries(UNIT_DIMENSION_GROUPS)) {
  for (const tok of toks) {
    UNIT_TOKEN_DIMENSION.set(tok, dim);
  }
}

function classifyUnit(rawUnit) {
  const u = String(rawUnit || "").replace(/\s+/g, "").replace(/\.$/, "").toLowerCase();
  if (!u) return { dimension: null, multiplier: 1, canonicalUnitTokens: [] };
  if (
    u === "h" ||
    u === "hr" ||
    u === "hrs" ||
    u === "hour" ||
    u === "hours" ||
    u === "std" ||
    u === "stunde" ||
    u === "stunden" ||
    /^stuendig(?:e[nr]?)?$/.test(u)
  ) {
    return { dimension: "duration", multiplier: 60, canonicalUnitTokens: ["stunden", "minuten"] };
  }
  if (
    u === "ms" ||
    u === "millisekunde" ||
    u === "millisekunden" ||
    u === "millisecond" ||
    u === "milliseconds"
  ) {
    return { dimension: "duration", multiplier: 1 / 60000, canonicalUnitTokens: ["millisekunden", "sekunden"] };
  }
  if (
    u === "s" ||
    u === "sek" ||
    u === "sekunde" ||
    u === "sekunden" ||
    u === "sec" ||
    u === "second" ||
    u === "seconds"
  ) {
    return { dimension: "duration", multiplier: 1 / 60, canonicalUnitTokens: ["sekunden", "minuten"] };
  }
  if (
    u === "m" ||
    u === "min" ||
    u === "minute" ||
    u === "minuten" ||
    u === "minutes" ||
    /^minuetig(?:e[nr]?)?$/.test(u)
  ) {
    return { dimension: "duration", multiplier: 1, canonicalUnitTokens: ["minuten", "stunden"] };
  }
  if (
    u === "tag" ||
    u === "tage" ||
    u === "tagen" ||
    u === "tags" ||
    u === "tages" ||
    u === "day" ||
    u === "days" ||
    /^taegig(?:e[nr]?)?$/.test(u)
  ) {
    return { dimension: "duration", multiplier: 1440, canonicalUnitTokens: ["tage"] };
  }
  if (u === "woche" || u === "wochen" || u === "week" || u === "weeks") {
    return { dimension: "duration", multiplier: 10080, canonicalUnitTokens: ["wochen"] };
  }
  if (u === "%" || u === "prozent" || u === "percent" || u === "pct") {
    return { dimension: "percent", multiplier: 1, canonicalUnitTokens: ["prozent"] };
  }
  if (u === "°c" || u === "°celsius" || u === "gradc" || u === "gradcelsius" || u === "grad" || u === "celsius") {
    return { dimension: "celsius", multiplier: 1, canonicalUnitTokens: ["celsius"] };
  }
  if (u === "€" || u === "euro" || u === "euros" || u === "eur") {
    return { dimension: "eur", multiplier: 1, canonicalUnitTokens: ["euro"] };
  }
  if (u === "dollar" || u === "dollars" || u === "usd") {
    return { dimension: "usd", multiplier: 1, canonicalUnitTokens: ["dollar"] };
  }
  if (u === "km" || u === "kilometer" || u === "kilometern" || u === "kilometers") {
    return { dimension: "km", multiplier: 1, canonicalUnitTokens: ["kilometer"] };
  }
  if (u === "cm" || u === "zentimeter" || u === "zentimetern" || u === "centimeter" || u === "centimeters") {
    return { dimension: "cm", multiplier: 1, canonicalUnitTokens: ["zentimeter"] };
  }
  if (u === "meter" || u === "metern" || u === "meters") {
    return { dimension: "meters", multiplier: 1, canonicalUnitTokens: ["meter"] };
  }
  if (u === "kg" || u === "kilogramm" || u === "kilogram" || u === "kilograms") {
    return { dimension: "kg", multiplier: 1, canonicalUnitTokens: ["kilogramm"] };
  }
  if (u === "byte" || u === "bytes") {
    return { dimension: "bytes", multiplier: 1, canonicalUnitTokens: ["bytes"] };
  }
  if (u === "kb" || u === "kilobyte" || u === "kilobytes") {
    return { dimension: "bytes", multiplier: 1024, canonicalUnitTokens: ["kb", "mb"] };
  }
  if (u === "mb" || u === "megabyte" || u === "megabytes") {
    return { dimension: "bytes", multiplier: 1024 * 1024, canonicalUnitTokens: ["mb", "gb"] };
  }
  if (u === "gb" || u === "gigabyte" || u === "gigabytes") {
    return { dimension: "bytes", multiplier: 1024 * 1024 * 1024, canonicalUnitTokens: ["gb", "mb"] };
  }
  if (u === "tb" || u === "terabyte" || u === "terabytes") {
    return { dimension: "bytes", multiplier: 1024 * 1024 * 1024 * 1024, canonicalUnitTokens: ["tb", "gb"] };
  }
  if (u === "monat" || u === "monate" || u === "monaten" || u === "monats" || u === "month" || u === "months") {
    return { dimension: "months", multiplier: 1, canonicalUnitTokens: ["monate"] };
  }
  if (u === "jahr" || u === "jahre" || u === "jahren" || u === "jahrs" || u === "jahres" || u === "year" || u === "years") {
    return { dimension: "years", multiplier: 1, canonicalUnitTokens: ["jahre"] };
  }
  if (u === "zaehne" || u === "zahn" || u === "teeth" || u === "tooth") {
    return { dimension: "count:teeth", multiplier: 1, canonicalUnitTokens: ["zaehne"] };
  }
  if (u === "w" || u === "watt" || u === "watts") {
    return { dimension: "power", multiplier: 1, canonicalUnitTokens: ["watt"] };
  }
  if (u === "kw" || u === "kilowatt" || u === "kilowatts") {
    return { dimension: "power", multiplier: 1000, canonicalUnitTokens: ["kw", "watt"] };
  }
  if (u === "mw" || u === "megawatt" || u === "megawatts") {
    return { dimension: "power", multiplier: 1e6, canonicalUnitTokens: ["mw", "kw"] };
  }
  if (u === "gw" || u === "gigawatt" || u === "gigawatts") {
    return { dimension: "power", multiplier: 1e9, canonicalUnitTokens: ["gw", "mw"] };
  }
  return { dimension: null, multiplier: 1, canonicalUnitTokens: [] };
}

const LENGTH_CONTEXT_RX =
  /\b(?:gross(?:e|er|es|en)?|lang(?:e|er|es|en)?|hoch|hoh(?:e|er|es|en)?|breit(?:e|er|es|en)?|tief(?:e|er|es|en)?|hoehe|laenge|breite|tiefe|meter|metern|distanz|abstand|spannweite|koerperlaenge|schulterhoehe|groesse|tall|long|high|wide|deep|height|length)\b/;
const DURATION_CONTEXT_RX =
  /\b(?:dauer(?:t|n|te)?|rpo|rto|eskalation|stoerung(?:en)?|wartezeit|minuten?|laufzeit|ausfallzeit|verzoegerung|zeitfenster|intervall|timeout|delay|duration)\b/;

function extractClauseAfter(text, startIdx, maxLen = 28) {
  const slice = text.slice(startIdx, Math.min(text.length, startIdx + maxLen));
  const firstClause =
    slice.split(/[,;:.!?\r\n]|\b(?:aber|jedoch|allerdings|waehrend|und|and|sowie|oder|or)\b/)[0] || "";
  return (firstClause.match(/[a-z]{3,}/g) || []).filter((t) => !STOPWORDS.has(t));
}

const MONTH_NAME_MAP = {
  januar: 1, january: 1, jan: 1,
  februar: 2, february: 2, feb: 2,
  maerz: 3, march: 3, mar: 3, mrz: 3,
  april: 4, apr: 4,
  mai: 5, may: 5,
  juni: 6, june: 6, jun: 6,
  juli: 7, july: 7, jul: 7,
  august: 8, aug: 8,
  september: 9, sep: 9, sept: 9,
  oktober: 10, october: 10, okt: 10, oct: 10,
  november: 11, nov: 11,
  dezember: 12, december: 12, dez: 12, dec: 12,
};

const CANONICAL_MONTH_NAMES = [
  "", "januar", "februar", "maerz", "april", "mai", "juni",
  "juli", "august", "september", "oktober", "november", "dezember",
];

const TITLE_YEAR_PREFIX_RX =
  /\b(?:q[1-4](?:\s*-\s*q[1-4])?|rfp|projekt|bericht|audit|stand|entwurf)(?:\s+(?:januar|februar|maerz|april|mai|juni|juli|august|september|oktober|november|dezember))?\s*$/i;

export function extractNumberFacts(text) {
  const norm = replaceNumberWords(normalize(stripMarkdownAndCitations(String(text || "").replace(/\u2212/g, "-"))));
  const facts = [];
  const chars = [...norm];
  const maskSpan = (start, len) => {
    for (let i = start; i < start + len && i < chars.length; i++) {
      chars[i] = " ";
    }
  };

  // 0. Mask hyphenated alphanumeric document/risk IDs (e.g. "architektur-entscheidung-01", "r-01", "sla-tier-1")
  const idRx = /\b[a-z][a-z0-9]*(?:-[a-z0-9]+)+\b/g;
  let idm;
  while ((idm = idRx.exec(norm)) !== null) {
    if (/\d/.test(idm[0])) {
      maskSpan(idm.index, idm[0].length);
    }
  }
  const leadingNumIdRx = /(?<![.,:\d-])\b\d+(?:-[a-z][a-z0-9]*){2,}\b/g;
  while ((idm = leadingNumIdRx.exec(norm)) !== null) {
    const firstSeg = idm[0].split("-")[1] || "";
    if (!classifyUnit(firstSeg).dimension) {
      maskSpan(idm.index, idm[0].length);
    }
  }

  // 1a. Clock times with colon: 22:00, 22:00 Uhr, 02:00, 10:30 pm
  const afterIdMask = chars.join("");
  const clockColonRx = /(?<![a-z0-9-:])(\d{1,2}):(\d{2})(?:\s*(uhr|h|am|pm))?\b/g;
  let cm;
  while ((cm = clockColonRx.exec(afterIdMask)) !== null) {
    let hh = Number.parseInt(cm[1], 10);
    const mm = Number.parseInt(cm[2], 10);
    const meridiem = (cm[3] || "").toLowerCase();
    if (hh <= 23 && mm <= 59) {
      if (meridiem === "pm" && hh < 12) hh += 12;
      if (meridiem === "am" && hh === 12) hh = 0;
      const hhStr = String(hh).padStart(2, "0");
      const mmStr = String(mm).padStart(2, "0");
      const afterTokens = extractClauseAfter(afterIdMask, cm.index);
      facts.push({
        raw: `${cm[1]}:${cm[2]}`,
        num: `clock:${hhStr}:${mmStr}`,
        unit: "uhr",
        dimension: "clock",
        canonicalValue: hh * 60 + mm,
        unitTokens: [...new Set(["uhr", ...afterTokens])],
      });
      maskSpan(cm.index, cm[0].length);
    }
  }

  // 1b. Clock times without colon: "22 Uhr", "2 Uhr"
  const afterColonMask = chars.join("");
  const clockUhrRx = /(?<![a-z0-9-:])(\d{1,2})\s+uhr\b/g;
  while ((cm = clockUhrRx.exec(afterColonMask)) !== null) {
    const hh = Number.parseInt(cm[1], 10);
    if (hh <= 23) {
      const hhStr = String(hh).padStart(2, "0");
      const afterTokens = extractClauseAfter(afterColonMask, cm.index);
      facts.push({
        raw: cm[0].trim(),
        num: `clock:${hhStr}:00`,
        unit: "uhr",
        dimension: "clock",
        canonicalValue: hh * 60,
        unitTokens: [...new Set(["uhr", ...afterTokens])],
      });
      maskSpan(cm.index, cm[0].length);
    }
  }

  // 1c. Dates: DMY (15.10.2026) and named month (15. Dezember 2026 / 15 October 2026)
  const afterClockMask = chars.join("");
  const dmyDateRx = /(?<![\d.])(\d{1,2})\.(\d{1,2})\.(\d{4})(?!(?:\.\d|\d))/g;
  let dm;
  while ((dm = dmyDateRx.exec(afterClockMask)) !== null) {
    const day = Number.parseInt(dm[1], 10);
    const month = Number.parseInt(dm[2], 10);
    const year = Number.parseInt(dm[3], 10);
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 1900 && year <= 2100) {
      const mmStr = String(month).padStart(2, "0");
      const ddStr = String(day).padStart(2, "0");
      const afterTokens = extractClauseAfter(afterClockMask, dm.index + dm[0].length);
      facts.push({
        raw: dm[0].trim(),
        num: `date:${year}-${mmStr}-${ddStr}`,
        unit: "datum",
        dimension: "date",
        canonicalValue: year * 10000 + month * 100 + day,
        unitTokens: [...new Set(["datum", CANONICAL_MONTH_NAMES[month], ...afterTokens])],
      });
      maskSpan(dm.index, dm[0].length);
    }
  }
  const afterDmyMask = chars.join("");
  const namedDateRx =
    /(?<![\d.])(\d{1,2})\.?\s+(januar|january|jan|februar|february|feb|maerz|march|mrz|mar|april|apr|mai|may|juni|june|jun|juli|july|jul|august|aug|september|sept|sep|oktober|october|okt|oct|november|nov|dezember|december|dez|dec)\.?\s+(\d{4})(?!(?:\.\d|\d))/g;
  while ((dm = namedDateRx.exec(afterDmyMask)) !== null) {
    const day = Number.parseInt(dm[1], 10);
    const month = MONTH_NAME_MAP[dm[2].toLowerCase()] || 0;
    const year = Number.parseInt(dm[3], 10);
    if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 1900 && year <= 2100) {
      const mmStr = String(month).padStart(2, "0");
      const ddStr = String(day).padStart(2, "0");
      const afterTokens = extractClauseAfter(afterDmyMask, dm.index + dm[0].length);
      facts.push({
        raw: dm[0].trim(),
        num: `date:${year}-${mmStr}-${ddStr}`,
        unit: "datum",
        dimension: "date",
        canonicalValue: year * 10000 + month * 100 + day,
        unitTokens: [...new Set(["datum", CANONICAL_MONTH_NAMES[month], ...afterTokens])],
      });
      maskSpan(dm.index, dm[0].length);
    }
  }

  // 2. General numbers + optional scale + unit + trailing context tokens
  const remaining = chars.join("");
  const rx =
    /(?<![a-z]-)(?<![a-z0-9])((?:(?<!\d)-(?=\d))?(?:\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?))(?:\s*(millionen?|millions?|mio\.?|milliarden?|mrd\.?|billionen?|billions?))?(?:[\s-]*((?:°\s*celsius|°\s*c|grad\s*celsius|grad\s*c|grad|celsius|prozent|percent|pct|stunden?|stuendig(?:e[nr]?)?|std\.?|hours?|hrs?|hr|h|minuten?|minuetig(?:e[nr]?)?|minutes?|min\.?|millisekunden?|millisekunde|milliseconds?|millisecond|ms|sekunden?|sekunde|sek\.?|seconds?|second|sec|wochen?|weeks?|tagen|tages|tags|tage|tag|taegig(?:e[nr]?)?|days?|monaten|monats|monate|monat|months?|jahren|jahres|jahrs|jahre|jahr|years?|zaehne|zahn|teeth|tooth|events?|euros?|eur|dollars?|usd|kilometern?|kilometers?|km|centimeters?|zentimetern?|zentimeter|cm|meters?|metern?|kilogramm|kilograms?|kg|kilobytes?|kb|megabytes?|mb|gigabytes?|gb|terabytes?|tb|bytes?|gigawatts?|gw|megawatts?|mw|kilowatts?|kw|watts?)(?![a-z])|%|€|(?:(?<=[\s-])|(?<=\d))w(?![a-z]))|(?<=\d)(m)(?![a-z])|[\s-]+(m)(?![a-z])|[\s-]+(s)(?![a-z])(?!\.\s*\d)|(?<=\d)(?<!\b(?:19|20)\d{2}|\b[2-9]0)(s)(?![a-z])(?!\.\s*\d))?(?:[\s-]+([a-z]{3,}))?/g;
  const generalFacts = [];
  let m;
  while ((m = rx.exec(remaining)) !== null) {
    const num = normalizeNumberToken(m[1]);
    const baseVal = Number.parseFloat(num);
    const scaleRaw = (m[2] || "").replace(/\.$/, "").toLowerCase();
    const hasScale = Boolean(scaleRaw);
    let scale = 1;
    if (scaleRaw.startsWith("mio") || scaleRaw.startsWith("million")) scale = 1e6;
    else if (scaleRaw.startsWith("mrd") || scaleRaw.startsWith("milliarde") || scaleRaw.startsWith("billion")) {
      scale = 1e9;
    }

    let unitMeta;
    let unitRaw = (m[3] || m[4] || m[5] || m[6] || m[7] || "").trim();
    if (m[4] || m[5]) {
      const ctxBefore = remaining.slice(Math.max(0, m.index - 40), m.index);
      const lastBoundary = Math.max(
        ctxBefore.lastIndexOf("."),
        ctxBefore.lastIndexOf(","),
        ctxBefore.lastIndexOf(";"),
        ctxBefore.lastIndexOf("\n")
      );
      const localBefore = lastBoundary >= 0 ? ctxBefore.slice(lastBoundary + 1) : ctxBefore;
      const ctxAfter = remaining.slice(
        m.index + m[0].length,
        Math.min(remaining.length, m.index + m[0].length + 40)
      );
      const localAfter = ctxAfter.split(/[.,;:\r\n]/)[0] || "";
      const localCtx = `${localBefore} ${m[0]} ${localAfter}`;
      const isLengthCtx = LENGTH_CONTEXT_RX.test(localCtx);
      const isDurationCtx = DURATION_CONTEXT_RX.test(localCtx);
      if (isLengthCtx && !isDurationCtx) {
        unitMeta = { dimension: "meters", multiplier: 1, canonicalUnitTokens: ["meter"] };
      } else if (isDurationCtx && !isLengthCtx) {
        unitMeta = { dimension: "duration", multiplier: 1, canonicalUnitTokens: ["minuten", "stunden"] };
      } else if (m[4]) {
        unitMeta = { dimension: "duration", multiplier: 1, canonicalUnitTokens: ["minuten", "stunden"] };
      } else {
        unitMeta = { dimension: "meters", multiplier: 1, canonicalUnitTokens: ["meter"] };
      }
    } else {
      unitMeta = classifyUnit(m[3] || m[6] || m[7] || "");
    }
    let { dimension, multiplier, canonicalUnitTokens } = unitMeta;
    let isTitleYear = false;
    if (!dimension && !hasScale && /^(?:19|20)\d{2}$/.test(m[1])) {
      dimension = "calendar-year";
      multiplier = 1;
      canonicalUnitTokens = ["jahr"];
      const beforeYear = remaining.slice(Math.max(0, m.index - 28), m.index);
      if (TITLE_YEAR_PREFIX_RX.test(beforeYear)) {
        isTitleYear = true;
      }
    }
    const canonicalValue = Number.isFinite(baseVal) ? baseVal * scale * multiplier : Number.NaN;

    const rawAfterTokens = extractClauseAfter(remaining, m.index);
    const unitTokens = [...new Set([...canonicalUnitTokens, ...rawAfterTokens])];

    const numScalePrefix = m[0].match(
      /^(-?(?:\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?))(?:\s*(?:millionen?|millions?|mio\.?|milliarden?|mrd\.?|billionen?|billions?))?/i
    );
    const anchorEndIdx = m.index + (numScalePrefix ? numScalePrefix[0].length : m[1].length);
    const unitMatchEnd = m[8]
      ? m.index + m[0].length - m[8].length
      : m.index + m[0].length;
    const unitEndIdx = unitRaw ? Math.max(anchorEndIdx, unitMatchEnd) : anchorEndIdx;

    let isLabelId = false;
    let labelKey = "";
    if (!dimension && !hasScale) {
      const beforeNum = remaining.slice(Math.max(0, m.index - 36), m.index);
      const PRECEDING_LABEL_ID_RX =
        /(?:^|[\s(/\[,;:-])(phase|stufe|schritt|kapitel|abschnitt|anhang|anlage|punkt|unterpunkt|teil|version|release|tier|modul|bereich|ebene|kategorie|klasse|typ|nr\.?|no\.|nummer|id|art\.?|artikel|abs\.?|absatz|satz|s\.|ziffer|para|paragraph|priority|prio|wave|welle|runde|iteration|slide|folie|abb\.?|abbildung|tab\.?|tabelle|fig\.?|figure|case|fall|variante|option|szenario|meilenstein|entscheidung|beschluss|adr|rfp|sla|kw|cw|kalenderwoche|ap|risiko|massnahme|dokument|regelung|v\.)\s*$/i;
      const labelMatch = beforeNum.match(PRECEDING_LABEL_ID_RX);
      const isZeroPaddedId = /^0\d+$/.test(m[1]);
      isLabelId = Boolean(labelMatch || isZeroPaddedId);
      labelKey = labelMatch
        ? labelMatch[1].replace(/\.$/, "").toLowerCase()
        : isZeroPaddedId
          ? "id"
          : "";
    }

    let hasNonUnitLabel = false;
    if (!dimension && !isLabelId) {
      const postNumSlice = remaining.slice(anchorEndIdx, Math.min(remaining.length, anchorEndIdx + 24));
      const sameClausePost = postNumSlice.split(/[.!?,;:\r\n]/)[0] || "";
      const prePrepPost =
        sameClausePost.split(
          /\b(?:bei|beim|in|im|am|an|auf|aus|unter|vom|von|zu|zum|zur|with|from|on|at|among|bis|to|und|and|oder|or)\b/
        )[0] || "";
      const postClauseWords = prePrepPost.match(/[a-z]{3,}/g) || [];
      hasNonUnitLabel = postClauseWords.some(
        (t) =>
          !STOPWORDS.has(t) &&
          !UNIT_TOKEN_DIMENSION.has(t) &&
          !/^(?:bis|to|und|and|oder|or|pro|per|je|von|aus|mit|bei|in|am|an|auf|ab|ca)$/.test(t)
      );
    }

    generalFacts.push({
      raw: m[1],
      num,
      unit: unitRaw || canonicalUnitTokens[0] || "",
      dimension,
      isTitleYear,
      isLabelId,
      labelKey,
      canonicalValue,
      unitTokens,
      _hasNonUnitLabel: hasNonUnitLabel,
      _startIdx: m.index,
      _anchorEndIdx: anchorEndIdx,
      _unitEndIdx: unitEndIdx,
      _baseVal: baseVal,
      _scale: scale,
      _hasScale: hasScale,
      _multiplier: multiplier,
      _canonicalUnitTokens: canonicalUnitTokens,
    });
  }

  // Propagate trailing unit/dimension (and scale if absent) backward across numeric range connectors
  for (let i = generalFacts.length - 1; i >= 1; i--) {
    const curr = generalFacts[i];
    const prev = generalFacts[i - 1];
    if (prev.isLabelId || (prev.dimension !== null && prev.dimension !== "calendar-year")) continue;
    if (!curr.dimension || curr.dimension === "clock" || curr.dimension === "calendar-year" || curr.dimension === "date") continue;
    const between = remaining.slice(prev._anchorEndIdx, curr._startIdx);
    if (/^\s*(?:bis|to|und|and|[-–—])\s*$/i.test(between)) {
      const effectiveScale = prev._hasScale ? prev._scale : curr._scale;
      prev.dimension = curr.dimension;
      prev.isTitleYear = false;
      prev.unit = curr.unit;
      prev._hasNonUnitLabel = false;
      prev._scale = effectiveScale;
      prev._hasScale = Boolean(prev._hasScale || curr._hasScale);
      prev._multiplier = curr._multiplier;
      prev._canonicalUnitTokens = curr._canonicalUnitTokens;
      prev.canonicalValue = Number.isFinite(prev._baseVal)
        ? prev._baseVal * effectiveScale * curr._multiplier
        : Number.NaN;
      prev.unitTokens = [...new Set([...curr._canonicalUnitTokens, ...prev.unitTokens])];
    }
  }

  for (const gf of generalFacts) {
    facts.push({
      raw: gf.raw,
      num: gf.num,
      unit: gf.unit,
      dimension: gf.dimension,
      isTitleYear: Boolean(gf.isTitleYear),
      isLabelId: Boolean(gf.isLabelId),
      labelKey: gf.labelKey || "",
      hasScale: Boolean(gf._hasScale),
      canonicalValue: gf.canonicalValue,
      unitTokens: gf.unitTokens,
      hasNonUnitLabel: Boolean(gf._hasNonUnitLabel && !gf.dimension && !gf.isLabelId),
    });
  }

  // Add interval/range facts alongside discrete endpoints
  for (let i = 1; i < generalFacts.length; i++) {
    const prev = generalFacts[i - 1];
    const curr = generalFacts[i];
    const between = remaining.slice(prev._unitEndIdx, curr._startIdx);
    const isRangeConnector =
      /^\s*(?:bis|to|[-–—])\s*$/i.test(between) ||
      (/^\s*(?:und|and)\s*$/i.test(between) &&
        /\b(?:zwischen|between)\s*$/i.test(
          remaining.slice(Math.max(0, prev._startIdx - 16), prev._startIdx)
        ));
    if (!isRangeConnector) continue;
    if (prev.isLabelId || curr.isLabelId) continue;
    if (prev.dimension !== curr.dimension) continue;
    if (curr.dimension === "clock") continue;
    if (!curr.dimension && (prev._hasNonUnitLabel || curr._hasNonUnitLabel)) continue;
    if (!Number.isFinite(prev.canonicalValue) || !Number.isFinite(curr.canonicalValue)) continue;
    if (prev.canonicalValue > curr.canonicalValue) continue;
    const min = prev.canonicalValue;
    const max = curr.canonicalValue;
    facts.push({
      kind: "range",
      raw: remaining.slice(prev._startIdx, curr._unitEndIdx).replace(/\s+/g, " ").trim(),
      num: `range:${min}-${max}`,
      min,
      max,
      unit: curr.unit || prev.unit || "",
      dimension: curr.dimension,
      hasScale: Boolean(prev._hasScale || curr._hasScale),
      canonicalValue: (min + max) / 2,
      unitTokens: [...new Set([...prev.unitTokens, ...curr.unitTokens])],
      hasNonUnitLabel: false,
    });
  }

  return facts;
}

const ABBREV_DOT_RX =
  /\b(ca|bzw|std|approx|etc|dr|prof|nr|abs|art|vgl|ggf|max|min|inkl|exkl|sog|vs|mio|mrd|tsd|tel|fig|tab|kap|usw|evtl|mind)\.(?=\s)/gi;
const SPACED_ABBREV_RX = /\b([zdusvoei])\.(\s*)([bhaeoügem])\./gi;
const ORDINAL_MONTH_RX =
  /\b(\d{1,2})\.(?=\s+(?:januar|februar|m[aä]rz|april|mai|juni|juli|august|september|oktober|november|dezember|january|february|march|may|june|july|october|december|lebensjahr|jahrhundert)\b)/gi;
const PERSON_INITIAL_RX =
  /(^|[\s,(])([A-ZÄÖÜ])\.(?=\s+(?!(?:Der|Die|Das|Ein|Eine|Im|In|Am|An|Bei|Für|Fuer|Mit|Nach|Ohne|Und|Oder|The|A|An|In|On|At)\b)[A-ZÄÖÜ][a-zäöüß-]+)/g;

export function splitSentences(text) {
  const SENTINEL = "\u0000";
  const protectedText = String(text || "")
    .replace(SPACED_ABBREV_RX, (_, a, sp, b) => `${a}${SENTINEL}${sp}${b}${SENTINEL}`)
    .replace(ABBREV_DOT_RX, (_, abbr) => `${abbr}${SENTINEL}`)
    .replace(/\b(s)\.(?=\s+\d)/gi, (_, s) => `${s}${SENTINEL}`)
    .replace(ORDINAL_MONTH_RX, (_, d) => `${d}${SENTINEL}`)
    .replace(PERSON_INITIAL_RX, (_, lead, initial) => `${lead}${initial}${SENTINEL}`);

  return protectedText
    .split(/(?<=[.!?])\s+|\r?\n+/)
    .map((s) => s.replace(/\u0000/g, ".").trim())
    .filter(Boolean);
}

function isPositiveCountWord(w) {
  if (!w) return false;
  if (/^\d+$/.test(w)) return Number.parseInt(w, 10) > 0;
  const resolved = parseGermanCompoundNumberWord(w);
  return resolved !== null && resolved !== "0";
}

function flattenParenCommas(text) {
  return String(text || "").replace(/\(([^()]*)\)/g, (_, inner) => ` ${inner.replace(/[,;:]+/g, " ")} `);
}

function stripParens(text) {
  return String(text || "").replace(/\([^()]*\)/g, " ");
}

const CLAUSE_SPLIT_RX = /[,;:]+|\s+[—–]\s+|\b(?:aber|jedoch|allerdings|waehrend|obwohl|though|although|while|whereas)\b/i;
const HARD_CLAUSE_SPLIT_RX = /[;:]+|\s+[—–]\s+|\b(?:aber|jedoch|allerdings|waehrend|obwohl|though|although|while|whereas)\b/i;
const NUM_RANGE_UND_SENTINEL = "\u0001";
const PREREQ_EXEMPT_AFTER_OHNE_RX = /^(?:ausnahme|einschraenkung|exception|exceptions)$/;
const EVALUATIVE_MANNER_ADJ_RX =
  /^(?:blind(?:e|er|es|en)?|direkt(?:e|er|es|en)?|sofortig(?:e|er|es|en)?|ungeprueft(?:e|er|es|en)?|voreilig(?:e|er|es|en)?|manuell(?:e|er|es|en)?)$/;

function getLastCorrelBranch2Text(clauseStr, pairType) {
  const s = String(clauseStr || "");
  const rx = pairType === "noch" ? /\bnoch\b/gi : /\bnor\b/gi;
  let lastIdx = -1;
  let m;
  while ((m = rx.exec(s)) !== null) {
    lastIdx = m.index;
  }
  return lastIdx >= 0 ? s.slice(lastIdx) : s;
}

const DE_SG_ONLY_DET_RX =
  /^(?:der|das|ein|eine|einen|einem|einer|eines|jeder|jede|jedes|dieser|dieses|jener|jenes|welcher|welches|mein|meines|dein|deines|sein|seines|unser|unseres|euer|eueres)$/;
const DE_STRICT_FEM_SG_DET_ONLY_RX = /^(?:eine|einer|jede)$/;
const DE_MASC_NEUT_SG_DET_RX =
  /^(?:das|dieses|jenes|welches|mein|meines|dein|deines|sein|seines|unser|unseres|euer|eueres|ein|einen|einem|eines|jeden|jedem|jedes|diesen|diesem|jenen|jenem|welchen|welchem|meinen|meinem|deinen|deinem|seinen|seinem|unseren|unserem|eueren|euerem)$/;
const DE_SG_FINITE_VERBS_RX =
  /^(?:ist|war|hat|wird|kann|darf|muss|soll|will|bleibt|gilt|wurde|hatte|konnte|durfte|musste|sollte|wollte|blieb)$/;
const DE_DATIVE_GOV_SG_VERB_RX =
  /^(?:fehlt|fehlte|folgt|folgte|dient|diente|hilft|half|genuegt|genuegte|entspricht|entsprach|gehoert|gehoerte|unterliegt|unterlag|widerspricht|widersprach|gelingt|gelang|misslingt|misslang|schadet|schadete|gleicht|glich|droht|drohte)$/;
const DE_PLURAL_COP_AUX_RX =
  /^(?:sind|waren|haben|hatten|werden|wurden|bleiben|blieben|gelten|galten|koennen|konnten|duerfen|durften|muessen|mussten|sollen|sollten|wollen|wollten)$/;

function classifyDeNounNumberFromClaim(claimContext, headNoun) {
  const clauses = claimContext?.claimVerbCheckClauses;
  const clauseCaps = claimContext?.claimVerbCheckClauseCaps;
  if (!Array.isArray(clauses) || clauses.length === 0 || !headNoun) return "unknown";

  const isAttributiveAdjBeforeCapNoun = (words, caps, k) => {
    if (!caps || k < 0 || k + 1 >= words.length) return false;
    const w = words[k] || "";
    if (caps[k] || !/(?:e|en|es|er|em)$/.test(w)) return false;
    if (
      DE_SG_FINITE_VERBS_RX.test(w) ||
      DE_PLURAL_COP_AUX_RX.test(w) ||
      FINITE_CLAUSE_VERB_RX.test(w) ||
      NP_PREP_BOUNDARY_RX.test(w) ||
      DE_NP_DET_RESET_RX.test(w) ||
      DE_QUANT_DET_RESET_RX.test(w) ||
      OHNE_COORD_CONJ_RX.test(w)
    ) {
      return false;
    }
    let hasDetOrPrepBefore = false;
    for (let b = k - 1; b >= 0; b--) {
      const bw = words[b] || "";
      if (DE_NP_DET_RESET_RX.test(bw) || DE_QUANT_DET_RESET_RX.test(bw) || NP_PREP_BOUNDARY_RX.test(bw)) {
        hasDetOrPrepBefore = true;
        break;
      }
      if (caps[b] || !/(?:e|en|es|er|em)$/.test(bw)) break;
    }
    if (!hasDetOrPrepBefore) return false;
    for (let f = k + 1; f < words.length; f++) {
      if (caps[f]) return true;
      const fw = words[f] || "";
      if (!/(?:e|en|es|er|em)$/.test(fw)) break;
    }
    return false;
  };

  const isClaimDeFiniteVerb = (words, caps, k) => {
    const w = words[k] || "";
    if (!w || (caps && caps[k])) return false;
    if (isAttributiveAdjBeforeCapNoun(words, caps, k)) return false;
    const prevW = k > 0 ? words[k - 1] || "" : "";
    if (DE_NP_DET_RESET_RX.test(prevW) || NP_PREP_BOUNDARY_RX.test(prevW)) return false;
    if (DE_SG_FINITE_VERBS_RX.test(w) || DE_PLURAL_COP_AUX_RX.test(w)) return true;
    if (
      DE_NP_DET_RESET_RX.test(w) ||
      DE_QUANT_DET_RESET_RX.test(w) ||
      DE_ADJ_EN_RX.test(w) ||
      isDePluralNounEn(w) ||
      DE_TEN_NOUN_RX.test(w)
    ) {
      return false;
    }
    if (FINITE_CLAUSE_VERB_RX.test(w)) return true;
    return k >= 1 && isPlausibleDeFiniteVerb(w, true, true);
  };

  const isClaimPluralVerb = (w) =>
    DE_PLURAL_COP_AUX_RX.test(w) || (/(?:en|n)$/.test(w) && !/^(?:bin|kann)$/.test(w));

  const isClaimSgVerb = (w) =>
    DE_SG_FINITE_VERBS_RX.test(w) || (!/(?:en|n)$/.test(w) && !/^(?:sind|seid)$/.test(w));

  let sawSg = false;
  let sawPl = false;

  for (let clIdx = 0; clIdx < clauses.length; clIdx++) {
    const rawCl = clauses[clIdx];
    if (!Array.isArray(rawCl) || !rawCl.includes(headNoun)) continue;
    const rawCaps = clauseCaps?.[clIdx] || null;

    // Split on German subordinators/adversatives first
    const subParts = [];
    let subStart = 0;
    for (let k = 0; k < rawCl.length; k++) {
      if (
        /^(?:aber|jedoch|allerdings|sondern|waehrend|obwohl|weil|da|sobald|sofern|falls|wenn)$/.test(
          rawCl[k] || ""
        )
      ) {
        if (k > subStart) {
          subParts.push({
            words: rawCl.slice(subStart, k),
            caps: rawCaps ? rawCaps.slice(subStart, k) : null,
          });
        }
        subStart = k + 1;
      }
    }
    if (subStart < rawCl.length) {
      subParts.push({
        words: rawCl.slice(subStart),
        caps: rawCaps ? rawCaps.slice(subStart) : null,
      });
    }

    // Split on clause-level und/oder/sowie/bzw ONLY when left side already contains a finite verb
    const finalParts = [];
    for (const sp of subParts) {
      let curStart = 0;
      for (let k = 0; k < sp.words.length; k++) {
        if (/^(?:und|oder|sowie|bzw)$/.test(sp.words[k] || "")) {
          const leftWords = sp.words.slice(curStart, k);
          const leftCaps = sp.caps ? sp.caps.slice(curStart, k) : null;
          const leftHasVerb = leftWords.some((_, lk) => isClaimDeFiniteVerb(leftWords, leftCaps, lk));
          if (leftHasVerb) {
            if (leftWords.length > 0) finalParts.push({ words: leftWords, caps: leftCaps });
            curStart = k + 1;
          }
        }
      }
      if (curStart < sp.words.length) {
        finalParts.push({
          words: sp.words.slice(curStart),
          caps: sp.caps ? sp.caps.slice(curStart) : null,
        });
      }
    }

    for (const part of finalParts) {
      if (!part.words.includes(headNoun)) continue;
      for (let i = 0; i < part.words.length; i++) {
        if (part.words[i] !== headNoun) continue;
        // Strict singular-only determiner immediately before (adj*) headNoun
        let d = i - 1;
        while (
          d >= 0 &&
          !(part.caps && part.caps[d]) &&
          !DE_NP_DET_RESET_RX.test(part.words[d] || "") &&
          !DE_QUANT_DET_RESET_RX.test(part.words[d] || "") &&
          !DE_STRICT_FEM_SG_DET_ONLY_RX.test(part.words[d] || "") &&
          !DE_MASC_NEUT_SG_DET_RX.test(part.words[d] || "") &&
          !NP_PREP_BOUNDARY_RX.test(part.words[d] || "") &&
          !OHNE_COORD_CONJ_RX.test(part.words[d] || "") &&
          !isClaimDeFiniteVerb(part.words, part.caps, d)
        ) {
          d--;
        }
        if (d >= 0 && DE_STRICT_FEM_SG_DET_ONLY_RX.test(part.words[d] || "")) {
          sawSg = true;
          continue;
        }
        if (
          d >= 0 &&
          DE_MASC_NEUT_SG_DET_RX.test(part.words[d] || "") &&
          (d === 0 || !(part.caps && part.caps[d]))
        ) {
          sawPl = true;
          continue;
        }
      }

      const vIdx = part.words.findIndex((_, vk) => isClaimDeFiniteVerb(part.words, part.caps, vk));
      if (vIdx < 0) continue;
      const vWord = part.words[vIdx];
      const vIsSg = isClaimSgVerb(vWord);
      const vIsPl = !vIsSg && isClaimPluralVerb(vWord);
      if (!vIsSg && !vIsPl) continue;

      const beforeVerb = part.words.slice(0, vIdx);
      const hasCoordSubj = beforeVerb.some(
        (bw, bi) =>
          /^(?:und|sowie|oder|bzw)$/.test(bw) &&
          bi >= 1 &&
          !NP_PREP_BOUNDARY_RX.test(beforeVerb[bi + 1] || "")
      );

      const afterVerb = part.words.slice(vIdx + 1);
      const afterVerbCaps = part.caps ? part.caps.slice(vIdx + 1) : null;
      let hasPostVerbNomSgNp = false;
      let hasPostVerbStrictNomSgNp = false;
      if (vIsSg && !DE_COPULA_RX.test(vWord)) {
        for (let ak = 0; ak < afterVerb.length - 1; ak++) {
          const aw = afterVerb[ak] || "";
          if (NP_PREP_BOUNDARY_RX.test(aw) || OHNE_COORD_CONJ_RX.test(aw)) break;
          if (afterVerbCaps && afterVerbCaps[ak]) break;
          const isStrictNomDet =
            /^(?:ein|eine|das|dieses|jedes|jenes|welches|mein|meine|dein|deine|sein|seine|unser|unsere|euer|eure|euere|kein|keine)$/.test(
              aw
            );
          if (isStrictNomDet || /^(?:der|dieser|jeder|jener|welcher|die)$/.test(aw)) {
            for (let nk = ak + 1; nk < afterVerb.length; nk++) {
              const nw = afterVerb[nk] || "";
              if (NP_PREP_BOUNDARY_RX.test(nw) || OHNE_COORD_CONJ_RX.test(nw)) break;
              if (afterVerbCaps && afterVerbCaps[nk]) {
                hasPostVerbNomSgNp = true;
                if (
                  isStrictNomDet ||
                  (DE_DATIVE_GOV_SG_VERB_RX.test(vWord) &&
                    (aw === "der" ||
                      (aw === "die" && !isDePluralNounEn(nw) && !/(?:en|ln|rn|el)$/.test(nw))))
                ) {
                  hasPostVerbStrictNomSgNp = true;
                }
                break;
              }
              if (DE_NP_DET_RESET_RX.test(nw) || DE_QUANT_DET_RESET_RX.test(nw)) break;
            }
            break;
          }
          if (DE_NP_DET_RESET_RX.test(aw) || DE_QUANT_DET_RESET_RX.test(aw)) break;
        }
      }

      // SV agreement: headNoun in the initial subject NP before vIdx (stopping before post-nominal PP / genitive)
      const firstPrepOrMidDet = beforeVerb.findIndex(
        (bw, bi) => bi >= 1 && (NP_PREP_BOUNDARY_RX.test(bw) || DE_NP_DET_RESET_RX.test(bw))
      );
      const svSpan = firstPrepOrMidDet >= 1 ? beforeVerb.slice(0, firstPrepOrMidDet) : beforeVerb;
      const svStartsWithPrep = NP_PREP_BOUNDARY_RX.test(beforeVerb[0] || "");
      const svHeadIdx = svSpan.indexOf(headNoun);
      if (!svStartsWithPrep && svHeadIdx >= 0) {
        const isLastCapInSvSpan =
          !part.caps ||
          !svSpan.slice(svHeadIdx + 1).some((_, rk) => part.caps[svHeadIdx + 1 + rk]);
        if (isLastCapInSvSpan) {
          if (vIsSg && !hasCoordSubj && !hasPostVerbNomSgNp) {
            if (/^(?:der|dieser|jeder|jener|welcher)$/.test(svSpan[0] || "")) sawPl = true;
            else sawSg = true;
          } else if (
            vIsSg &&
            !hasCoordSubj &&
            hasPostVerbStrictNomSgNp &&
            DE_DATIVE_GOV_SG_VERB_RX.test(vWord) &&
            /^(?:der|dieser|jeder|jener|welcher)$/.test(svSpan[0] || "")
          ) {
            sawSg = true;
          } else if (vIsPl && !hasCoordSubj) {
            sawPl = true;
          }
        }
      }

      // VS V2-inverted agreement: only when preVerb has no capitalized subject noun or pronoun subject (PP, adverb, or single copula predicate)
      const preVerbHasPronounSubject =
        !svStartsWithPrep &&
        beforeVerb.some((bw) => /^(?:ich|du|er|sie|es|wir|ihr|man)$/.test(bw));
      const preVerbHasDetSubject =
        !svStartsWithPrep &&
        beforeVerb.some((bw) => DE_NP_DET_RESET_RX.test(bw) || DE_QUANT_DET_RESET_RX.test(bw));
      const preVerbHasCapBareNoun =
        !svStartsWithPrep &&
        beforeVerb.some(
          (bw, bk) =>
            part.caps &&
            part.caps[bk] &&
            !DE_NON_VERB_ADV_RX.test(bw) &&
            !DE_ADV_ADJ_NONVERB_RX.test(bw) &&
            !STOPWORDS.has(bw) &&
            !(DE_COPULA_RX.test(vWord) && beforeVerb.length === 1 && bk === 0)
        );
      if (
        !preVerbHasPronounSubject &&
        !preVerbHasDetSubject &&
        !preVerbHasCapBareNoun &&
        afterVerb.includes(headNoun)
      ) {
        const nRel = afterVerb.indexOf(headNoun);
        if (nRel >= 0) {
          const betweenVerbAndNoun = afterVerb.slice(0, nRel);
          const hasPrepOrNounBetween = betweenVerbAndNoun.some(
            (bw, bk) =>
              NP_PREP_BOUNDARY_RX.test(bw) ||
              /^(?:ich|du|er|sie|es|wir|ihr|man|alle|viele|beide|einige|mehrere|manche|etliche|wenige)$/.test(
                bw
              ) ||
              (afterVerbCaps && afterVerbCaps[bk])
          );
          if (!hasPrepOrNounBetween) {
            const hasMascNomDetBetween = betweenVerbAndNoun.some((bw) =>
              /^(?:der|dieser|jeder|jener|welcher)$/.test(bw)
            );
            const postNounStartsOtherNp =
              !DE_COPULA_RX.test(vWord) &&
              DE_NP_DET_RESET_RX.test(afterVerb[nRel + 1] || "");
            if (vIsSg) {
              if (hasMascNomDetBetween && !postNounStartsOtherNp) sawPl = true;
              else if (!hasMascNomDetBetween) sawSg = true;
            } else if (vIsPl) {
              sawPl = true;
            }
          }
        }
      }
    }
  }

  if (sawSg && !sawPl) return "sg";
  if (sawPl && !sawSg) return "pl";
  return "unknown";
}

function isDeSgNounAfterDie(w, isCap = false, claimContext = null, hasSgVerbInClause = false) {
  if (!w || w.length < 3) return false;
  if (
    (!isCap && STOPWORDS.has(w)) ||
    NP_PREP_BOUNDARY_RX.test(w) ||
    OHNE_COORD_CONJ_RX.test(w) ||
    NEGATION_MARKERS.has(w) ||
    COPULA_AUX_RX.test(w) ||
    FINITE_CLAUSE_VERB_RX.test(w) ||
    DE_NP_DET_RESET_RX.test(w) ||
    DE_QUANT_DET_RESET_RX.test(w) ||
    DE_NON_VERB_ADV_RX.test(w) ||
    (!isCap && isDeInflectedAdjE(w)) ||
    (!isCap && isDeTrailingParticiple(w)) ||
    isDePluralNounEn(w)
  ) {
    return false;
  }
  if (/(?:en|ln|rn|el)$/.test(w)) return false;
  if (/s$/.test(w) && !/(?:sis|xis|tis)$/.test(w)) return false;
  if (
    (/er$/.test(w) && !/(?:^|[^ae])uer$/.test(w)) ||
    /(?:[a-z]{2,}(?:ata|ika|ora)|[a-z]{2,}i)$/.test(w)
  ) {
    return classifyDeNounNumberFromClaim(claimContext, w) === "sg";
  }
  if (!w.endsWith("e")) return true;
  if (hasSgVerbInClause) return true;
  return classifyDeNounNumberFromClaim(claimContext, w) === "sg";
}
function analyzeDeCorrelClause3(segWords, segCap = null, claimContext = null) {
  const DE_SG_FINITE_VERBS = DE_SG_FINITE_VERBS_RX;
  const DE_PLURAL_COP_AUX = DE_PLURAL_COP_AUX_RX;
  const hasSgFiniteVerb = segWords.some(
    (cw, ck) =>
      !(segCap && segCap[ck]) &&
      (DE_SG_FINITE_VERBS.test(cw) ||
        (!/(?:en|n)$/.test(cw) &&
          !/^(?:sind|seid)$/.test(cw) &&
          (FINITE_CLAUSE_VERB_RX.test(cw) ||
            (ck >= 1 && isPlausibleDeFiniteVerb(cw, true, true)))))
  );
  const plVerbIdx = segWords.findIndex((w, k) => {
    if (k < 1 || (segCap && segCap[k])) return false;
    const prevW = segWords[k - 1] || "";
    if (DE_NP_DET_RESET_RX.test(prevW) || NP_PREP_BOUNDARY_RX.test(prevW)) return false;
    if (DE_PLURAL_COP_AUX.test(w)) return true;
    return (
      /(?:en|n)$/.test(w) &&
      !DE_NP_DET_RESET_RX.test(w) &&
      !DE_QUANT_DET_RESET_RX.test(w) &&
      !DE_ADJ_EN_RX.test(w) &&
      !isDePluralNounEn(w) &&
      !DE_TEN_NOUN_RX.test(w) &&
      (FINITE_CLAUSE_VERB_RX.test(w) || isPlausibleDeFiniteVerb(w, true, true)) &&
      ((segCap && segCap[k - 1]) || isDePluralNounEn(prevW))
    );
  });
  const resolveDieSubjSpan = (beforeVerb) => {
    const firstPrepOrDet = beforeVerb.findIndex(
      (bw, bi) => bi >= 1 && (NP_PREP_BOUNDARY_RX.test(bw) || DE_NP_DET_RESET_RX.test(bw))
    );
    const subjSpan = firstPrepOrDet >= 1 ? beforeVerb.slice(0, firstPrepOrDet) : beforeVerb;
    let headIdx = subjSpan.length - 1;
    if (segCap) {
      for (let sk = subjSpan.length - 1; sk >= 1; sk--) {
        if (segCap[sk]) {
          headIdx = sk;
          break;
        }
      }
    }
    const headSubj = headIdx >= 1 ? subjSpan[headIdx] || "" : "";
    const hasPluralModBeforeHead = subjSpan.slice(1, headIdx).some((mw, mRel) => {
      const mk = 1 + mRel;
      return (
        DE_QUANT_DET_RESET_RX.test(mw) ||
        /^\d+$/.test(mw) ||
        (!(segCap && segCap[mk]) && (DE_ADJ_EN_RX.test(mw) || /[a-z]{2,}en$/.test(mw)))
      );
    });
    return { subjSpan, headIdx, headSubj, hasPluralModBeforeHead };
  };
  let hasCoordInSubj = false;
  let startsSgOnlyNP = DE_SG_ONLY_DET_RX.test(segWords[0] || "");
  if (plVerbIdx >= 1) {
    const beforeVerb = segWords.slice(0, plVerbIdx);
    hasCoordInSubj = beforeVerb.some(
      (bw, bi) =>
        /^(?:und|sowie)$/.test(bw) &&
        bi >= 1 &&
        !NP_PREP_BOUNDARY_RX.test(beforeVerb[bi + 1] || "")
    );
    const { subjSpan, headIdx, headSubj, hasPluralModBeforeHead } = resolveDieSubjSpan(beforeVerb);
    const startsDieSgNoun =
      !hasCoordInSubj &&
      segWords[0] === "die" &&
      subjSpan.length >= 2 &&
      headIdx >= 1 &&
      !hasPluralModBeforeHead &&
      isDeSgNounAfterDie(headSubj, Boolean(segCap && segCap[headIdx]), claimContext, false);
    startsSgOnlyNP = (!hasCoordInSubj && DE_SG_ONLY_DET_RX.test(segWords[0] || "")) || startsDieSgNoun;
  } else if (segWords[0] === "die") {
    const sgFiniteIdx = segWords.findIndex(
      (cw, ck) =>
        ck >= 2 &&
        !(segCap && segCap[ck]) &&
        (DE_SG_FINITE_VERBS.test(cw) ||
          (!/(?:en|n)$/.test(cw) &&
            !/^(?:sind|seid)$/.test(cw) &&
            (FINITE_CLAUSE_VERB_RX.test(cw) || isPlausibleDeFiniteVerb(cw, true, true))))
    );
    if (sgFiniteIdx >= 2) {
      const beforeSgVerb = segWords.slice(0, sgFiniteIdx);
      const hasCoord = beforeSgVerb.some(
        (bw, bi) =>
          /^(?:und|sowie)$/.test(bw) &&
          bi >= 1 &&
          !NP_PREP_BOUNDARY_RX.test(beforeSgVerb[bi + 1] || "")
      );
      const { subjSpan, headIdx, headSubj, hasPluralModBeforeHead } = resolveDieSubjSpan(beforeSgVerb);
      if (
        !hasCoord &&
        subjSpan.length >= 2 &&
        headIdx >= 1 &&
        !hasPluralModBeforeHead &&
        isDeSgNounAfterDie(headSubj, Boolean(segCap && segCap[headIdx]), claimContext, true)
      ) {
        startsSgOnlyNP = true;
      }
    }
  }
  return {
    hasSgFiniteVerb,
    plVerbIdx,
    hasCoordInSubj,
    startsSgOnlyNP,
    hasCoordSubjWithPluralPred: plVerbIdx >= 1 && hasCoordInSubj,
  };
}

function shouldMergeIntoCorrelBranch2(branch2Text, nextSegText, claimContext = null) {
  const nextTrim = String(nextSegText || "").trim();
  if (!nextTrim) return false;
  if (/^\s*(?:nor|noch)\b/i.test(nextTrim)) return true;

  const normBranch2 = preserveCaseNormalize(branch2Text);
  const normNext = preserveCaseNormalize(nextTrim);
  const tokRx = /[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g;
  const nRaw = normNext.match(tokRx) || [];
  const nWords = nRaw.map((w) => w.toLowerCase());
  const nCap = nRaw.map((w) => /^[A-Z]/.test(w));
  if (nWords.length === 0) return false;

  const isDeCorrel = /^noch\b/i.test(normBranch2.trim());
  const DE_FINITE_AUX_RX =
    /^(?:kann|koennen|konnte|darf|duerfen|durfte|muss|muessen|musste|soll|sollen|sollte|will|wollen|wollte|wird|werden|wurde|wurden|hat|haben|hatte|hatten)$/;
  const isDeSegMark = (segWords, segCap, segRaw = null) =>
    isDeCorrel ||
    (!segWords.some((w) => EN_UNAMBIGUOUS_FUNC_RX.test(w)) &&
      (segWords.some(
        (w) =>
          DE_NP_DET_RESET_RX.test(w) ||
          DE_QUANT_DET_RESET_RX.test(w) ||
          DE_CLAUSE_MARKER_RX.test(w) ||
          /^(?:im|am|vom|zum|zur|beim|nach|vor|fuer|ueber|unter|durch|mit|von|bei|auf|aus)$/.test(w)
      ) ||
        Boolean(
          segCap &&
            segCap.some(
              (c, ck) =>
                ck >= 1 &&
                c &&
                !(segRaw && /^[A-Z0-9]{2,}$/.test(segRaw[ck] || ""))
            )
        )));
  const isEnParticipleAsideTok = (w) =>
    Boolean(
      w &&
        (EN_PAST_OR_PARTICIPLE_RX.test(w) ||
          (w.length >= 5 && /ed$/.test(w) && !EN_NON_VERB_ED_RX.test(w)))
    );
  const isDeParticipleAsideTok = (w) =>
    Boolean(w && (isDeTrailingParticiple(w) || /^(?:un)?(?:be|er|ver|zer|ent|emp|miss)[a-z]+(?:t|en)$/.test(w)));
  const isEllipticalSubordSeg = (segWords, segCap, segRaw = null) => {
    if (!/^(?:as|when|if|unless|once|while|though|although|wie|sofern|falls|obwohl)$/.test(segWords[0] || "")) {
      return false;
    }
    const deSeg = isDeSegMark(segWords, segCap, segRaw);
    const hasFiniteAux = segWords.some((w, k) => {
      if (deSeg && segCap && segCap[k]) return false;
      return COPULA_AUX_RX.test(w) || EN_DO_AUX_RX.test(w) || EN_MODAL_RX.test(w) || DE_FINITE_AUX_RX.test(w);
    });
    if (hasFiniteAux) return false;
    const hasExplicitFinite = segWords.some((w, k) => {
      if (deSeg && segCap && segCap[k]) return false;
      return FINITE_CLAUSE_VERB_RX.test(w) || (EN_UNAMBIGUOUS_VERB_RX.test(w) && !w.endsWith("ed"));
    });
    if (hasExplicitFinite) return false;
    if (segWords.length <= 4 && !segWords.some((w, k) => !(deSeg && segCap?.[k]) && EN_UNAMBIGUOUS_VERB_RX.test(w))) {
      return true;
    }
    if (!deSeg) {
      const w1 = segWords[1] || "";
      const w2 = segWords[2] || "";
      return (
        NP_PREP_BOUNDARY_RX.test(w1) ||
        isEnParticipleAsideTok(w1) ||
        (/ly$/.test(w1) && isEnParticipleAsideTok(w2))
      );
    }
    const lastSegW = segWords[segWords.length - 1] || "";
    const w1 = segWords[1] || "";
    const hasNonParticipleDeVerb = segWords.some(
      (w, k) =>
        k >= 1 &&
        !(segCap && segCap[k]) &&
        !isDeParticipleAsideTok(w) &&
        !NP_PREP_BOUNDARY_RX.test(w) &&
        !DE_NP_DET_RESET_RX.test(w) &&
        !DE_QUANT_DET_RESET_RX.test(w) &&
        !DE_NON_VERB_ADV_RX.test(w) &&
        !DE_ADV_ADJ_NONVERB_RX.test(w) &&
        isPlausibleDeFiniteVerb(w, true, true)
    );
    return (
      !hasNonParticipleDeVerb &&
      (NP_PREP_BOUNDARY_RX.test(w1) || isDeParticipleAsideTok(lastSegW) || isDeParticipleAsideTok(w1))
    );
  };
  const isPurePpAsideSeg = (segWords, segCap, segRaw = null) => {
    if (!NP_PREP_BOUNDARY_RX.test(segWords[0] || "")) return false;
    const deSeg = isDeSegMark(segWords, segCap, segRaw);
    return !segWords.some((w, k) => {
      if (deSeg && segCap && segCap[k]) return false;
      return COPULA_AUX_RX.test(w) || FINITE_CLAUSE_VERB_RX.test(w) || EN_UNAMBIGUOUS_VERB_RX.test(w) || EN_DO_AUX_RX.test(w) || EN_MODAL_RX.test(w);
    });
  };

  const bCommaSegs = normBranch2.split(/,+/).map((s) => s.trim()).filter(Boolean);
  const coreRaw = [];
  const coreCap = [];
  for (let sIdx = 0; sIdx < bCommaSegs.length; sIdx++) {
    const segRaw = bCommaSegs[sIdx].match(tokRx) || [];
    const segW = segRaw.map((w) => w.toLowerCase());
    const segC = segRaw.map((w) => /^[A-Z]/.test(w));
    if (sIdx > 0 && (isPurePpAsideSeg(segW, segC, segRaw) || isEllipticalSubordSeg(segW, segC, segRaw))) {
      continue;
    }
    coreRaw.push(...segRaw);
    coreCap.push(...segC);
  }
  const coreWords = coreRaw.map((w) => w.toLowerCase());
  const bBody = coreWords.slice(1);
  const bBodyCap = coreCap.slice(1);

  const auxModalIdx = bBody.findIndex((w) =>
    isDeCorrel ? DE_FINITE_AUX_RX.test(w) : EN_DO_AUX_RX.test(w) || EN_MODAL_RX.test(w) || w === "will"
  );
  let branch2Incomplete = false;
  if (auxModalIdx >= 0) {
    const afterAux = bBody.slice(auxModalIdx + 1);
    const afterAuxCap = bBodyCap.slice(auxModalIdx + 1);
    let inPrepPhrase = false;
    let inDetHeadSlot = false;
    const hasLexicalAfterAux = afterAux.some((w, k) => {
      if (/^(?:be|been|being|is|are|was|were|sein|werden|worden)$/.test(w)) return true;
      if (OHNE_COORD_CONJ_RX.test(w)) {
        inPrepPhrase = false;
        inDetHeadSlot = false;
        return false;
      }
      if (NP_PREP_BOUNDARY_RX.test(w)) {
        inPrepPhrase = true;
        inDetHeadSlot = false;
        return false;
      }
      if (NP_DET_RESET_RX.test(w) || DE_QUANT_DET_RESET_RX.test(w)) {
        inDetHeadSlot = true;
        return false;
      }
      if (STOPWORDS.has(w)) {
        return false;
      }
      if (inPrepPhrase) {
        if (isDeCorrel) {
          if (!afterAuxCap[k] && (isPlausibleDeFiniteVerb(w, true, true) || isDeTrailingParticiple(w))) {
            inPrepPhrase = false;
            return true;
          }
          return false;
        }
        if (
          FINITE_CLAUSE_VERB_RX.test(w) ||
          (EN_UNAMBIGUOUS_VERB_RX.test(w) && !w.endsWith("ed")) ||
          CLAUSE_VERB_BASE_RX.test(w)
        ) {
          inPrepPhrase = false;
          return true;
        }
        return false;
      }
      if (isDeCorrel) {
        if (inDetHeadSlot && afterAuxCap[k]) {
          inDetHeadSlot = false;
          return false;
        }
        inDetHeadSlot = false;
        return !afterAuxCap[k] && (isPlausibleDeFiniteVerb(w, true, true) || isDeTrailingParticiple(w));
      }
      if (inDetHeadSlot) {
        if (isEnNonSubjectAdj(w)) {
          return false;
        }
        inDetHeadSlot = false;
        return false;
      }
      return (
        k >= 1 &&
        !(
          isEnParticipleAsideTok(w) &&
          !CLAUSE_VERB_BASE_RX.test(w) &&
          !FINITE_CLAUSE_VERB_RX.test(w) &&
          !/^(?:set|put|read|cut|hit|let|shut|cost|cast|split|spread|hurt|burst)$/.test(w)
        ) &&
        !EN_NON_VERB_BASE_NOUN_RX.test(w) &&
        (!w.endsWith("ment") || EN_VERBAL_MENT_RX.test(w)) &&
        !/(?:tion|sion|ness|ity|ship|ing|ic|ive|ble|ous|ful|less|er|or)$/.test(w)
      );
    });
    if (!hasLexicalAfterAux) branch2Incomplete = true;
  } else {
    const hasAnyBranch2Pred =
      bBody.some((w, k) => !(isDeCorrel && bBodyCap[k]) && (COPULA_AUX_RX.test(w) || FINITE_CLAUSE_VERB_RX.test(w) || EN_UNAMBIGUOUS_VERB_RX.test(w))) ||
      (isDeCorrel && bBody.length >= 2 && !bBodyCap[0] && isPlausibleDeFiniteVerb(bBody[0] || "", true, true)) ||
      hasClauseFinitePredicate(bBody, bBodyCap, false, {
        allowBareTForLowerDe: isDeCorrel,
        ignoreTrailingParticiple: isDeCorrel,
      });
    if (!hasAnyBranch2Pred) branch2Incomplete = true;
  }
  if (branch2Incomplete) {
    if (/^(?:and|und)$/i.test(nWords[0] || "") && nWords.length >= 3) {
      const afterCoord = nWords.slice(1);
      const afterCoordCap = nCap.slice(1);
      const a0 = afterCoord[0] || "";
      const startsWithVerb =
        COPULA_AUX_RX.test(a0) ||
        FINITE_CLAUSE_VERB_RX.test(a0) ||
        EN_UNAMBIGUOUS_VERB_RX.test(a0) ||
        EN_DO_AUX_RX.test(a0) ||
        EN_MODAL_RX.test(a0) ||
        (isDeCorrel && !afterCoordCap[0] && isPlausibleDeFiniteVerb(a0, true, true));
      if (!startsWithVerb) {
        const deC3Info = isDeCorrel ? analyzeDeCorrelClause3(afterCoord, afterCoordCap, claimContext) : null;
        const deStartsSgOnlyDet = Boolean(deC3Info && deC3Info.startsSgOnlyNP);
        const hasOwnSgFiniteClause = isDeCorrel
          ? afterCoord.some((w, k) => {
              if (k < 1 || afterCoordCap[k]) return false;
              const prevW = afterCoord[k - 1] || "";
              if (DE_NP_DET_RESET_RX.test(prevW) || NP_PREP_BOUNDARY_RX.test(prevW)) return false;
              if (
                /^(?:ist|war|hat|wird|kann|darf|muss|soll|will|bleibt|gilt|wurde|hatte|konnte|durfte|musste|sollte|wollte|blieb)$/.test(
                  w
                ) ||
                (!/(?:en|n)$/.test(w) &&
                  !/^(?:sind|seid)$/.test(w) &&
                  (FINITE_CLAUSE_VERB_RX.test(w) || isPlausibleDeFiniteVerb(w, true, true)))
              ) {
                return true;
              }
              const dePluralCopAux =
                /^(?:sind|waren|haben|hatten|werden|wurden|bleiben|blieben|gelten|galten|koennen|konnten|duerfen|durften|muessen|mussten|sollen|sollten|wollen|wollten)$/.test(
                  w
                );
              const dePluralLexVerb =
                /(?:en|n)$/.test(w) &&
                !DE_NP_DET_RESET_RX.test(w) &&
                !DE_QUANT_DET_RESET_RX.test(w) &&
                !DE_ADJ_EN_RX.test(w) &&
                !isDePluralNounEn(w) &&
                !DE_TEN_NOUN_RX.test(w) &&
                (FINITE_CLAUSE_VERB_RX.test(w) || isPlausibleDeFiniteVerb(w, true, true)) &&
                !deStartsSgOnlyDet &&
                (afterCoordCap[k - 1] || isDePluralNounEn(prevW));
              return (dePluralCopAux && !deStartsSgOnlyDet) || dePluralLexVerb;
            })
          : afterCoord.some((w, k) => {
              if (k < 1) return false;
              const prevW = afterCoord[k - 1] || "";
              const nextW = afterCoord[k + 1] || "";
              if (/^(?:is|was|has|does)$/.test(w)) return true;
              if (/^(?:are|were)$/.test(w)) {
                const beforeAre = afterCoord.slice(0, k);
                const hasCoordInSubj = beforeAre.some((bw) => OHNE_COORD_CONJ_RX.test(bw));
                const firstPrepInBeforeAre = beforeAre.findIndex((bw) => NP_PREP_BOUNDARY_RX.test(bw));
                const subjSpanBeforeAre =
                  firstPrepInBeforeAre >= 1 ? beforeAre.slice(0, firstPrepInBeforeAre) : beforeAre;
                const headSubj = subjSpanBeforeAre[subjSpanBeforeAre.length - 1] || "";
                const headDet =
                  subjSpanBeforeAre.length >= 2
                    ? findHeadDetBeforeSubj(subjSpanBeforeAre, subjSpanBeforeAre.length - 1)
                    : "";
                const enStartsSgOnlyDetBeforeAre =
                  !hasCoordInSubj &&
                  /^(?:the|a|an|this|that|each|every|my|your|his|her|its|our|their)$/.test(
                    headDet || subjSpanBeforeAre[0] || ""
                  ) &&
                  isEnSgSubjNotPluralS(headSubj) &&
                  !EN_IRREGULAR_PLURAL_SUBJ_RX.test(headSubj);
                if (!enStartsSgOnlyDetBeforeAre) return true;
              }
              if (
                (isEnModalPredicateAt(afterCoord, k, afterCoordCap) ||
                  w === "will" ||
                  /^(?:have|had|do|did)$/.test(w)) &&
                !EN_NP_DET_RESET_RX.test(prevW) &&
                !NP_PREP_BOUNDARY_RX.test(prevW) &&
                nextW !== ""
              ) {
                return true;
              }
              const adjAllowedAfterSgDet =
                k >= 2 &&
                ((/^(?:a|an|this|that|each|every)$/.test(afterCoord[k - 2] || "")) ||
                  (afterCoord[k - 2] === "the" &&
                    k < afterCoord.length - 1 &&
                    (isMorphologicalEn3sgVerb(w) || EN_UNAMBIGUOUS_VERB_RX.test(w) || CLAUSE_VERB_BASE_RX.test(w))));
              const isOwnSg3sg =
                w.length >= 4 &&
                /[^s]s$/.test(w) &&
                (!STOPWORDS.has(w) || CLAUSE_VERB_BASE_RX.test(w) || EN_STOPWORD_3SG_VERB_RX.test(w)) &&
                isEnSgSubjNotPluralS(prevW) &&
                !EN_NP_DET_RESET_RX.test(prevW) &&
                !NP_PREP_BOUNDARY_RX.test(prevW) &&
                !OHNE_COORD_CONJ_RX.test(prevW) &&
                !NEGATION_MARKERS.has(prevW) &&
                (!isEnNonSubjectAdj(prevW) || adjAllowedAfterSgDet) &&
                !EN_NOMINAL_ATES_RX.test(w) &&
                !EN_NOMINAL_ISES_RX.test(w) &&
                (!EN_NON_VERB_BASE_NOUN_RX.test(w.slice(0, -1)) ||
                  CLAUSE_VERB_BASE_RX.test(w) ||
                  (!EN_MORPH_NON_VERB_BASE_RX.test(w.slice(0, -1)) && nextW !== "")) &&
                !/(?:us|is|as|os|ss|ness|less|ous|ments|tions|sions|ances|ences|ities|ships|hoods|ings|ers|ors|ures|ales|iles|ages|oses|yses|ems|ams|ums)$/.test(
                  w
                ) &&
                (!nextW ||
                  (!COPULA_AUX_RX.test(nextW) && !EN_MODAL_RX.test(nextW) && !EN_DO_AUX_RX.test(nextW)));
              if (isOwnSg3sg) return true;
              const prevIsPlSubj =
                EN_IRREGULAR_PLURAL_SUBJ_RX.test(prevW) ||
                /^(?:they|we|you)$/.test(prevW) ||
                (/[^s]s$/.test(prevW) && !/(?:us|is|as|os|this)$/.test(prevW));
              return (
                prevIsPlSubj &&
                !EN_NP_DET_RESET_RX.test(prevW) &&
                !NP_PREP_BOUNDARY_RX.test(prevW) &&
                hasClauseFinitePredicate(afterCoord, afterCoordCap, false, {
                  allowBareTForLowerDe: false,
                })
              );
            });
        if (hasOwnSgFiniteClause) return false;
      }
    }
    return true;
  }

  const startsWithCoord = /^(?:and|und|or|oder|but|aber|nor|noch)\b/i.test(normNext);
  if (!startsWithCoord) {
    const isDeAside = isDeSegMark(nWords, nCap, nRaw);
    const isEllipticalSubordAside = isEllipticalSubordSeg(nWords, nCap, nRaw);
    const asideHasFinitePred =
      !isEllipticalSubordAside &&
      (nWords.some((w, k) => {
        if (isDeAside && nCap && nCap[k]) return false;
        return COPULA_AUX_RX.test(w) || FINITE_CLAUSE_VERB_RX.test(w) || EN_UNAMBIGUOUS_VERB_RX.test(w);
      }) ||
        hasClauseFinitePredicate(nWords, nCap, false, {
          allowBareTForLowerDe: false,
          ignoreTrailingParticiple: true,
        }));
    if (!asideHasFinitePred) return true;
    return false;
  }

  if (/^(?:und|and)\b/i.test(nWords[0] || "") && nWords.length >= 2) {
    const w1 = nWords[1] || "";
    if (
      FINITE_CLAUSE_VERB_RX.test(w1) ||
      COPULA_AUX_RX.test(w1) ||
      EN_DO_AUX_RX.test(w1) ||
      EN_MODAL_RX.test(w1) ||
      (isDeCorrel && !(nCap && nCap[1]) && isPlausibleDeFiniteVerb(w1, true, true))
    ) {
      return true;
    }
  }
  return false;
}

function splitClausesPreservingOhneLists(text, hardBoundaryRx = HARD_CLAUSE_SPLIT_RX, claimContext = null) {
  const hardParts = String(text || "").split(hardBoundaryRx);
  const out = [];
  const allMergedParts = [];
  const tokRx = /[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g;
  const negHeadRx =
    /^(?:kein(?:e[nrsm]?)?|no|nicht|weder|neither|nor|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/;
  for (const hardPart of hardParts) {
    const commaSegs = hardPart.split(/,+/).map((s) => s.trim()).filter(Boolean);
    const mergedParts = [];
    for (let sIdx = 0; sIdx < commaSegs.length; sIdx++) {
      const seg = commaSegs[sIdx];
      if (mergedParts.length === 0) {
        mergedParts.push(seg);
        continue;
      }
      const acc = mergedParts[mergedParts.length - 1];
      const accWords = (acc.match(tokRx) || []).map((w) => w.toLowerCase());
      let lastOhneIdx = -1;
      for (let k = accWords.length - 1; k >= 0; k--) {
        if (
          (accWords[k] === "ohne" || accWords[k] === "without") &&
          !PREREQ_EXEMPT_AFTER_OHNE_RX.test(accWords[k + 1] || "")
        ) {
          lastOhneIdx = k;
          break;
        }
      }
      let shouldMerge = false;
      if (
        (accWords.includes("weder") && /^noch\b/i.test(seg)) ||
        (accWords.includes("neither") && /^nor\b/i.test(seg))
      ) {
        shouldMerge = true;
      }
      if (!shouldMerge && lastOhneIdx >= 0) {
        const afterLastOhne = accWords.slice(lastOhneIdx + 1);
        const accHasPostOhneVerbOrNeg = afterLastOhne.some(
          (w) =>
            FINITE_CLAUSE_VERB_RX.test(w) ||
            COPULA_AUX_RX.test(w) ||
            (NEGATION_MARKERS.has(w) && w !== "ohne" && w !== "without")
        );
        if (!accHasPostOhneVerbOrNeg) {
          const nextRaw = seg.match(tokRx) || [];
          const nextWords = nextRaw.map((w) => w.toLowerCase());
          const nextCap = nextRaw.map((w) => /^[A-Z]/.test(w));
          const startsWithConjOhne = /^(?:und|oder|sowie|bzw|and|or)\s+(?:ohne|without)\b/i.test(
            seg
          );
          const stripLeadingConj = !startsWithConjOhne && OHNE_COORD_CONJ_RX.test(nextWords[0] || "");
          const nextBodyWords = stripLeadingConj ? nextWords.slice(1) : nextWords;
          const nextBodyCap = stripLeadingConj ? nextCap.slice(1) : nextCap;
          const nextBodyIsDe =
            nextBodyWords.some((w) => DE_NP_DET_RESET_RX.test(w) || DE_QUANT_DET_RESET_RX.test(w)) ||
            /^(?:und|oder|sowie|bzw)$/.test(nextWords[0] || "");
          const nextHasFiniteClausePred =
            nextBodyWords.length >= 2 &&
            (hasClauseFinitePredicate(nextBodyWords, nextBodyCap, false, {
              allowBareTForLowerDe: nextBodyIsDe,
            }) ||
              (!nextBodyIsDe &&
                (nextBodyWords.some((w, k) => {
                  if (k < 2 || k !== nextBodyWords.length - 1) return false;
                  if (!EN_NP_DET_RESET_RX.test(nextBodyWords[k - 2] || "")) return false;
                  const prevW = nextBodyWords[k - 1] || "";
                  return (
                    w.length >= 4 &&
                    /[^s]s$/.test(w) &&
                    (!STOPWORDS.has(w) || CLAUSE_VERB_BASE_RX.test(w) || EN_STOPWORD_3SG_VERB_RX.test(w)) &&
                    isEnSgSubjNotPluralS(prevW) &&
                    !EN_NP_DET_RESET_RX.test(prevW) &&
                    !NP_PREP_BOUNDARY_RX.test(prevW) &&
                    !isEnNonSubjectAdj(prevW) &&
                    !EN_NOMINAL_ATES_RX.test(w) &&
                    !EN_NOMINAL_ISES_RX.test(w) &&
                    !EN_NON_VERB_BASE_NOUN_RX.test(w.slice(0, -1)) &&
                    !/(?:us|is|as|os|ss|ness|less|ous|ments|tions|sions|ances|ences|ities|ships|hoods|ings|ers|ors|ures|ales|iles|ages|oses|yses|ems|ams|ums)$/.test(
                      w
                    )
                  );
                }) ||
                  nextBodyWords.some((_, k) =>
                    isEnDetSgSubjBareHomograph3sgAt(nextBodyWords, k)
                  ))));
          const firstVerbOrNegIdx = nextWords.findIndex(
            (w) =>
              FINITE_CLAUSE_VERB_RX.test(w) ||
              COPULA_AUX_RX.test(w) ||
              (NEGATION_MARKERS.has(w) && w !== "ohne" && w !== "without")
          );
          const nextHasVerbOrNeg = firstVerbOrNegIdx >= 0 || nextHasFiniteClausePred;
          const conjIdx = nextWords.findIndex((w) => /^(?:und|oder|sowie|bzw|and|or)$/.test(w));
          const nextBeforeConj = conjIdx >= 0 ? nextWords.slice(0, conjIdx) : nextWords;
          const startsWithSubord =
            /^(?:dass|weil|da|ob|obwohl|wenn|falls|sobald|sofern|stattdessen|was)$/.test(
              nextBeforeConj[0] || ""
            );
          if (!startsWithSubord && nextWords.length > 0) {
            const accBeforeOhneHasNeg = accWords.slice(0, lastOhneIdx).some((w) => negHeadRx.test(w));
            const restHasNeg = commaSegs
              .slice(sIdx)
              .some((rs) =>
                (rs.match(tokRx) || []).some((w) => negHeadRx.test(w.toLowerCase()))
              );
            if (accBeforeOhneHasNeg) {
              if (!nextHasVerbOrNeg) {
                shouldMerge = true;
              }
            } else if (restHasNeg) {
              if (!nextHasVerbOrNeg) {
                shouldMerge = true;
              } else if (
                firstVerbOrNegIdx === 0 &&
                /^(?:weder|neither)$/.test(nextWords[0] || "")
              ) {
                shouldMerge = true;
              } else if (nextHasVerbOrNeg && firstVerbOrNegIdx > 0) {
                const beforePred = nextWords.slice(0, firstVerbOrNegIdx);
                const segTailHasNeg = nextWords
                  .slice(firstVerbOrNegIdx)
                  .some((w) => negHeadRx.test(w));
                const beforePredContinuesList =
                  beforePred.some((w) => w === "ohne" || w === "without") ||
                  beforePred.some((w) => /^(?:und|oder|sowie|bzw|and|or)$/.test(w));
                if (segTailHasNeg && beforePredContinuesList) {
                  shouldMerge = true;
                }
              }
            }
          }
        }
      }
      if (shouldMerge) {
        mergedParts[mergedParts.length - 1] = `${acc}, ${seg}`;
      } else {
        mergedParts.push(seg);
      }
    }
    for (const mp of mergedParts) {
      allMergedParts.push(mp);
    }
  }
  const hasUpcomingCorrelPair = (startIdx, pairType) => {
    for (let k = startIdx; k < allMergedParts.length; k++) {
      const cand = allMergedParts[k];
      if (pairType === "nor" && /^\s*nor\b/i.test(cand)) return true;
      if (pairType === "noch" && /^\s*noch\b/i.test(cand)) return true;
      const candWords = (cand.match(tokRx) || []).map((w) => w.toLowerCase());
      if (
        (pairType === "nor" && candWords.includes("neither")) ||
        (pairType === "noch" && candWords.includes("weder"))
      ) {
        return false;
      }
    }
    return false;
  };
  let openCorrelIdx = -1;
  let openCorrelPair = "";
  let correlBranch2Idx = -1;
  let correlBranch2Pair = "";
  for (let pIdx = 0; pIdx < allMergedParts.length; pIdx++) {
    const mp = allMergedParts[pIdx];
    const mpWords = (mp.match(tokRx) || []).map((w) => w.toLowerCase());
    if (correlBranch2Idx >= 0) {
      const branch2Text = getLastCorrelBranch2Text(out[correlBranch2Idx], correlBranch2Pair);
      if (shouldMergeIntoCorrelBranch2(branch2Text, mp, claimContext)) {
        out[correlBranch2Idx] = `${out[correlBranch2Idx]}, ${mp}`;
        continue;
      }
      correlBranch2Idx = -1;
      correlBranch2Pair = "";
    }
    if (openCorrelIdx >= 0) {
      const closesOpen =
        (openCorrelPair === "nor" && /^\s*nor\b/i.test(mp)) ||
        (openCorrelPair === "noch" && /^\s*noch\b/i.test(mp));
      if (closesOpen) {
        out[openCorrelIdx] = `${out[openCorrelIdx]}, ${mp}`;
        correlBranch2Idx = openCorrelIdx;
        correlBranch2Pair = openCorrelPair;
        openCorrelIdx = -1;
        openCorrelPair = "";
        continue;
      }
      if (hasUpcomingCorrelPair(pIdx + 1, openCorrelPair)) {
        out[openCorrelIdx] = `${out[openCorrelIdx]}, ${mp}`;
        if (
          (openCorrelPair === "nor" && mpWords.includes("nor")) ||
          (openCorrelPair === "noch" && mpWords.includes("noch"))
        ) {
          correlBranch2Idx = openCorrelIdx;
          correlBranch2Pair = openCorrelPair;
          openCorrelIdx = -1;
          openCorrelPair = "";
        }
        continue;
      }
      openCorrelIdx = -1;
      openCorrelPair = "";
    }
    if (out.length > 0) {
      const prevOut = out[out.length - 1];
      const prevOutWords = (prevOut.match(tokRx) || []).map((w) => w.toLowerCase());
      if (
        (prevOutWords.includes("weder") &&
          !prevOutWords.includes("noch") &&
          /^\s*noch\b/i.test(mp)) ||
        (prevOutWords.includes("neither") &&
          !prevOutWords.includes("nor") &&
          /^\s*nor\b/i.test(mp))
      ) {
        out[out.length - 1] = `${prevOut}, ${mp}`;
        correlBranch2Idx = out.length - 1;
        correlBranch2Pair = /^\s*noch\b/i.test(mp) ? "noch" : "nor";
        continue;
      }
    }
    out.push(mp);
    if (mpWords.includes("neither") && !mpWords.includes("nor") && hasUpcomingCorrelPair(pIdx + 1, "nor")) {
      openCorrelIdx = out.length - 1;
      openCorrelPair = "nor";
    } else if (
      mpWords.includes("weder") &&
      !mpWords.includes("noch") &&
      hasUpcomingCorrelPair(pIdx + 1, "noch")
    ) {
      openCorrelIdx = out.length - 1;
      openCorrelPair = "noch";
    } else if (mpWords.includes("neither") && mpWords.includes("nor")) {
      correlBranch2Idx = out.length - 1;
      correlBranch2Pair = "nor";
    } else if (mpWords.includes("weder") && mpWords.includes("noch")) {
      correlBranch2Idx = out.length - 1;
      correlBranch2Pair = "noch";
    }
  }
  return out;
}

function splitCoordinatedClauses(normText) {
  const protectedText = String(normText || "")
    .replace(
      /\b((?:zwischen|between)\s+\d+(?:[.,]\d+)?\s+)(und|and)(\s+\d+)/gi,
      `$1$2${NUM_RANGE_UND_SENTINEL}$3`
    )
    .replace(/(\d+(?:[.,]\d+)?\s+)(und|and)(\s+\d+)/gi, `$1$2${NUM_RANGE_UND_SENTINEL}$3`)
    .replace(/([a-z0-9]+-\s+)(und|sowie)(\s+[a-z0-9]+)/gi, `$1$2${NUM_RANGE_UND_SENTINEL}$3`);
  return protectedText
    .split(
      new RegExp(
        `[,;:]+|\\s+[—–]\\s+|\\b(?:aber|jedoch|allerdings|waehrend|wobei|while|whereas|und|and|sowie)\\b(?!${NUM_RANGE_UND_SENTINEL})`
      )
    )
    .map((c) => c.replace(/\u0001/g, "").trim())
    .filter(Boolean);
}

const FACT_HARD_CLAUSE_SPLIT_RX =
  /[;:]+|\s+[—–]\s+|\b(?:aber|jedoch|allerdings|waehrend|wobei|while|whereas)\b/i;

function splitClausesForFactNegation(normText, claimContext = null) {
  const tokRx = /[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g;
  const negHeadRx =
    /^(?:kein(?:e[nrsm]?)?|no|nicht|not|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/;
  const hardPreserved = splitClausesPreservingOhneLists(normText, FACT_HARD_CLAUSE_SPLIT_RX, claimContext);
  const out = [];
  for (const part of hardPreserved) {
    const protectedPart = String(part || "")
      .replace(
        /\b((?:zwischen|between)\s+\d+(?:[.,\u0003\u0004]\d+)?\s+)(und|and)(\s+\d+)/gi,
        `$1$2${NUM_RANGE_UND_SENTINEL}$3`
      )
      .replace(
        /(\d+(?:[.,\u0003\u0004]\d+)?\s+)(und|and)(\s+\d+)/gi,
        `$1$2${NUM_RANGE_UND_SENTINEL}$3`
      )
      .replace(/([a-z0-9]+-\s+)(und|sowie)(\s+[a-z0-9]+)/gi, `$1$2${NUM_RANGE_UND_SENTINEL}$3`);
    const conjMatches = [
      ...protectedPart.matchAll(
        new RegExp(`\\b(?:und|and|sowie)\\b(?!${NUM_RANGE_UND_SENTINEL})`, "gi")
      ),
    ];
    if (conjMatches.length === 0) {
      const cleaned = protectedPart.replace(/\u0001/g, "").trim();
      if (cleaned) out.push(cleaned);
      continue;
    }
    const segs = [];
    const delims = [];
    let lastPos = 0;
    for (const m of conjMatches) {
      segs.push(protectedPart.slice(lastPos, m.index).trim());
      delims.push(m[0]);
      lastPos = m.index + m[0].length;
    }
    segs.push(protectedPart.slice(lastPos).trim());

    const merged = [];
    for (let sIdx = 0; sIdx < segs.length; sIdx++) {
      const seg = segs[sIdx];
      if (!seg) continue;
      if (merged.length === 0) {
        merged.push(seg);
        continue;
      }
      const delim = delims[sIdx - 1] || "und";
      const acc = merged[merged.length - 1];
      const accWords = (acc.match(tokRx) || []).map((w) => w.toLowerCase());
      let lastOhneIdx = -1;
      for (let k = accWords.length - 1; k >= 0; k--) {
        if (
          (accWords[k] === "ohne" || accWords[k] === "without") &&
          !PREREQ_EXEMPT_AFTER_OHNE_RX.test(accWords[k + 1] || "")
        ) {
          lastOhneIdx = k;
          break;
        }
      }
      let shouldMerge = false;
      if (lastOhneIdx >= 0) {
        const afterLastOhne = accWords.slice(lastOhneIdx + 1);
        const accHasPostOhneVerbOrNeg = afterLastOhne.some(
          (w) =>
            FINITE_CLAUSE_VERB_RX.test(w) ||
            COPULA_AUX_RX.test(w) ||
            (NEGATION_MARKERS.has(w) && w !== "ohne" && w !== "without")
        );
        if (!accHasPostOhneVerbOrNeg) {
          const nextWords = (seg.match(tokRx) || []).map((w) => w.toLowerCase());
          const firstVerbOrNegIdx = nextWords.findIndex(
            (w) =>
              FINITE_CLAUSE_VERB_RX.test(w) ||
              COPULA_AUX_RX.test(w) ||
              (NEGATION_MARKERS.has(w) && w !== "ohne" && w !== "without")
          );
          const nextHasVerbOrNeg = firstVerbOrNegIdx >= 0;
          const startsWithOhne = /^(?:ohne|without)\b/i.test(seg);
          const startsWithSubord =
            /^(?:dass|weil|da|ob|obwohl|wenn|falls|sobald|sofern|stattdessen|was)$/.test(
              nextWords[0] || ""
            );
          const accHasVerbBeforeOhne = accWords
            .slice(0, lastOhneIdx)
            .some((w) => FINITE_CLAUSE_VERB_RX.test(w) || COPULA_AUX_RX.test(w));
          const accBeforeOhneHasNeg = accWords.slice(0, lastOhneIdx).some((w) => negHeadRx.test(w));
          const restHasNeg = segs
            .slice(sIdx)
            .some((rs) => (rs.match(tokRx) || []).some((w) => negHeadRx.test(w.toLowerCase())));
          if (!startsWithSubord && nextWords.length > 0) {
            if (accBeforeOhneHasNeg) {
              if (!nextHasVerbOrNeg) {
                shouldMerge = true;
              }
            } else if (restHasNeg) {
              if (!accHasVerbBeforeOhne) {
                if (!nextHasVerbOrNeg) {
                  shouldMerge = true;
                } else {
                  const beforePred = nextWords.slice(0, firstVerbOrNegIdx);
                  const beforePredHasVerb = beforePred.some(
                    (w) => FINITE_CLAUSE_VERB_RX.test(w) || COPULA_AUX_RX.test(w)
                  );
                  const segTailHasNeg = nextWords
                    .slice(firstVerbOrNegIdx)
                    .some((w) => negHeadRx.test(w));
                  if (segTailHasNeg && !beforePredHasVerb) {
                    shouldMerge = true;
                  }
                }
              } else {
                const segNegIdx = nextWords.findIndex((w) => negHeadRx.test(w));
                const segHasFiniteVerb = nextWords.some(
                  (w) => FINITE_CLAUSE_VERB_RX.test(w) || COPULA_AUX_RX.test(w)
                );
                if (startsWithOhne) {
                  if (!nextHasVerbOrNeg) {
                    shouldMerge = true;
                  } else if (
                    firstVerbOrNegIdx > 0 &&
                    !nextWords
                      .slice(0, firstVerbOrNegIdx)
                      .some((w) => FINITE_CLAUSE_VERB_RX.test(w) || COPULA_AUX_RX.test(w)) &&
                    nextWords.slice(firstVerbOrNegIdx).some((w) => negHeadRx.test(w))
                  ) {
                    shouldMerge = true;
                  }
                } else if (
                  !segHasFiniteVerb &&
                  (segNegIdx < 0
                    ? !nextHasVerbOrNeg
                    : segNegIdx > 0 &&
                      !nextWords
                        .slice(0, segNegIdx)
                        .some((w) => NEGATION_MARKERS.has(w) && w !== "ohne" && w !== "without"))
                ) {
                  shouldMerge = true;
                }
              }
            }
          }
        }
      }
      if (shouldMerge) {
        merged[merged.length - 1] = `${acc} ${delim} ${seg}`;
      } else {
        merged.push(seg);
      }
    }
    for (const m of merged) {
      const cleaned = m.replace(/\u0001/g, "").trim();
      if (cleaned) out.push(cleaned);
    }
  }
  return out;
}

const CONDITIONAL_SUBORD_RX = /^(?:wenn|falls|sobald|sofern|sollte|if|when|unless|should)$/;
const CONDITIONAL_V1_VERB_RX = /^(?:ueberschreitet|dauert|stockt|schlaegt)$/;

function isConditionalOhneClause(words, ohneIdx) {
  if (ohneIdx <= 0) return false;
  if (
    CONDITIONAL_V1_VERB_RX.test(words[0] || "") ||
    (/^(?:und|oder|and|or)$/.test(words[0] || "") && CONDITIONAL_V1_VERB_RX.test(words[1] || ""))
  ) {
    return true;
  }
  return words.slice(0, ohneIdx).some((w) => CONDITIONAL_SUBORD_RX.test(w));
}

const OHNE_NP_BOUNDARY_RX =
  /^(?:des|der|von|vom|fuer|im|in|ins|an|ans|auf|am|beim|bei|zu|zur|zum|mit|nach|ueber|unter|durch|vor|aus|seit|gegen|zwischen|of|for|in|to|on|at|from|by|with|into|upon|about|over|under|through)$/;
const OHNE_NOM_HEAD_RX =
  /^(?:unterbrechung|ausfall|verlust|fehler|stoerung|verzoegerung|einschraenkung|schaden|aenderung|pruefung|freigabe|genehmigung|risiko|gefahr|interruption|loss|failure|error|risk)$/;
const OHNE_COORD_CONJ_RX = /^(?:und|oder|bzw|sowie|and|or)$/;
const SCOPED_EXCLUSION_RX =
  /\b(?:ausserhalb\s+(?:von\s+)?(?:phase\s+\d+|des\s+(?:projekts?|projekt-scopes?|scopes?|rahmens?|vorhabens?|slas?|betriebs?)|der\s+phase)|out\s+of\s+scope)\b/;
const LONG_FWD_NEG_MARKER_RX =
  /^(?:nicht|kein(?:e[nrsm]?)?|nie|niemals|ausgeschlossen|untersagt|verboten|not|no|never|excluded|forbidden|prohibited)$/;
const COORD_CLAUSE_PREDICATE_STOP_RX =
  /^(?:hat|haben|hatte|ist|sind|war|waren|wird|werden|wurde|bleibt|bleiben|startet|starten|lebt|leben|laeuft|laufen|dauert|dauern|betraegt|betragen|erfolgt|erfolgen|gilt|gelten)$/;
const COPULA_AUX_RX =
  /^(?:ist|sind|war|waren|bleibt|bleiben|blieb|wird|werden|wurde|wurden|is|are|was|were|will|be|remains?|stay|stays)$/;
const FINITE_CLAUSE_VERB_RX =
  /^(?:ist|sind|war|waren|wird|werden|wurde|wurden|hat|haben|hatte|hatten|kann|koennen|konnte|darf|duerfen|durfte|muss|muessen|musste|soll|sollen|sollte|bleibt|bleiben|blieb|verbleiben|verbleibt|verblieb|gilt|gelten|galten|lebt|leben|lebte|schlaeft|schlafen|frisst|fressen|jagt|jagen|tauchen|taucht|tauchte|zeigen|zeigt|zeigte|startet|starten|startete|laeuft|laufen|lief|dauert|dauern|dauerte|betraegt|betragen|erfolgt|erfolgen|erfolgte|unterliegt|unterliegen|enthaelt|enthalten|besitzt|besitzen|produziert|produzieren|verliert|verlieren|bildet|bilden|nutzt|nutzen|verarbeitet|verarbeiten|verarbeitete|verbringt|verbringen|verbrachte|schuetzt|schuetzen|unterstuetzt|unterstuetzen|erlaubt|erlauben|ermoeglicht|ermoeglichen|speichert|speichern|sendet|senden|prueft|pruefen|beeinflusst|beeinflussen|erfordert|erfordern|benoetigt|benoetigen|entspricht|entsprechen|deckt|decken|waehlt|waehlen|traegt|tragen|bietet|bieten|spielt|spielen|gibt|geben|steht|stehen|liegt|liegen|kommt|kommen|findet|finden|nimmt|nehmen|besteht|bestehen|umfasst|umfassen|verfuegt|verfuegen|kostet|heisst|heissen|steigt|steigen|sinkt|sinken|faellt|fallen|scheitert|scheitern|existiert|existieren|beginnt|beginnen|endet|enden|oeffnet|oeffnen|schliesst|schliessen|funktioniert|funktionieren|gelingt|gelingen|greift|greifen|wirkt|wirken|reicht|reichen|fehlt|fehlen|brennt|brennen|klingelt|klingeln|toent|toenen|laeutet|laeuten|schaltet|schalten|sperrt|sperren|entsperrt|entsperren|meldet|melden|warnt|warnen|is|are|was|were|has|have|had|can|will|does|do|did|live|run|start)$/;
const EN_UNAMBIGUOUS_VERB_RX =
  /^(?:applies|applied|exists|existed|occurs|occurred|happens|happened|fails|failed|begins|began|opens|opened|closes|closed|unlocks|unlocked|stays|stayed|remains|remained|appears|appeared|seems|seemed|becomes|became|continues|continued|exceeds|exceeded|requires|required|allows|allowed|prevents|prevented|enables|enabled|disables|disabled|activates|activated|deactivates|deactivated|includes|included|contains|contained|supports|supported|detects|detected|monitors|monitored|grows|grew|lasts|lasted|triggered|locked|started|stopped|ended|worked|rang|held|went|came|took|gave|made|kept|said|found|ran|lived)$/;
const CLAUSE_VERB_BASE_RX =
  /^(?:ring|rings|lock|locks|unlock|unlocks|open|opens|close|closes|start|starts|stop|stops|end|ends|work|works|run|runs|live|lives|hold|holds|fail|fails|exist|exists|apply|applies|occur|occurs|happen|happens|begin|begins|stay|stays|remain|remains|appear|appears|seem|seems|become|becomes|continue|continues|exceed|exceeds|require|requires|allow|allows|prevent|prevents|enable|enables|disable|disables|activate|activates|deactivate|deactivates|include|includes|contain|contains|support|supports|detect|detects|monitor|monitors|grow|grows|last|lasts|cost|costs|pass|passes|drop|drops|rise|rises|fall|falls|break|breaks|change|changes|blink|blinks|flash|flashes|spin|spins|leak|leaks|burn|burns|sound|sounds|shut|shuts|trigger|triggers|block|blocks|use|uses|show|shows|set|sets|check|checks|match|matches)$/;
const EN_NON_VERB_ED_RX =
  /^(?:speed|steed|bleed|breed|creed|deed|feed|greed|need|reed|seed|weed|infrared|red|bed|seabed|watershed|flowerbed|riverbed|shed|shred|sled|hundred|thousand|naked|wicked|sacred|beloved|hatred|kindred)$/;
const EN_PAST_OR_PARTICIPLE_RX =
  /^(?:installed|supported|verified|validated|used|seen|found|known|shown|given|taken|made|done|built|sent|kept|held|left|set|put|run|read|written|broken|chosen|driven|fallen|forgotten|frozen|hidden|spoken|stolen|worked|started|stopped|ended|applied|existed|occurred|happened|remained|stayed|appeared|seemed|became|continued|exceeded|required|allowed|prevented|enabled|disabled|activated|deactivated|included|contained|detected|monitored|triggered|locked|unlocked|opened|closed|tested|checked|passed|failed|blocked|logged|saved|stored|loaded|created|updated|deleted|removed|added|changed|fixed|observed|measured|reported|recorded)$/;
const DE_PARTICIPLE_HOMOGRAPH_RX =
  /^(?:enthalten|erhalten|behalten|verloren|geschlossen|geoeffnet|genehmigt|geprueft|geplant|gestartet|gespeichert|kopiert|migriert|aktiviert|deaktiviert|freigegeben|vorgesehen|ausgeschlossen|untersagt|verboten|entfallen|bestanden|verbunden|gefunden|genommen|gegeben|begonnen|gewonnen|moeglich|noetig|erforderlich|vorhanden)$/;
function isDeTrailingParticiple(w) {
  return (
    DE_PARTICIPLE_HOMOGRAPH_RX.test(w) ||
    /^(?:ge[a-z]+(?:en|t)|[a-z]+iert)$/.test(w) ||
    /^(?:un)?(?:be|er|ver|zer|ent|emp|miss)[a-z]+(?:annt|andt)$/.test(w)
  );
}
const DE_NON_VERB_ADV_RX =
  /^(?:heute|morgen|gestern|jetzt|immer|nie|niemals|sofort|bald|spaeter|frueher|taeglich|woechentlich|monatlich|jaehrlich|montags|dienstags|mittwochs|donnerstags|freitags|samstags|sonntags|derzeit|aktuell|momentan|kuerzlich|demnaechst|zusammen|gemeinsam|getrennt|einzeln|parallel|erneut|weiterhin|zusaetzlich|ebenfalls|gleichzeitig|nachtraeglich|automatisch|manuell|blind|ungeprueft|pauschal|vollstaendig|komplett|teilweise|ueberwiegend|grundsaetzlich|normalerweise|regulaer|standardmaessig|zunaechst|vorher|nachher|danach|dabei|hierbei|deshalb|darum|somit|allerdings|jedoch|zwar|ohnehin|jedenfalls|eigentlich|tatsaechlich|wirklich|moeglicherweise|vermutlich|offenbar|anscheinend|kaum|fast|nahezu|ungefaehr|etwa|circa|rund|genau|mindestens|hoechstens|maximal|minimal)$/;
const DE_ADV_ADJ_NONVERB_RX =
  /^(?:heute|morgen|gestern|derzeit|aktuell|sofort|direkt|jetzt|erst|fast|oft|meist|selbst|stets|bereits|schon|noch|bald|damals|vorher|nachher|danach|inzwischen|zunaechst|demnaechst|laengst|weit|gut|fest|hart|kalt|alt|rot|bunt|tot|echt|recht|laut|schlecht|leicht|dicht|sanft|glatt|nett|fett|komplett|exakt|korrekt|strikt|intakt|abstrakt|konkret|perfekt|defekt|akut|absolut|offen|aktiv|vorhanden|eigen|selten|oben|unten|innen|aussen|vorne|hinten|zusammen|einzeln|ebenso|anders|besonders|leute|seite|breite|weite|mitte|bitte|kette|flotte|kiste|liste)$/;
const LITOTES_OR_FOCUS_ADV_RX =
  /^(?:selten|nur|ausschliesslich|allein|bloss|lediglich|wenig|wenige|unerheblich|unbedeutend|unueblich|only|merely|just|solely|exclusively|rarely|seldom|uncommon)$/;
const MANNER_ADV_AFTER_NICHT_RX =
  /^(?:manuell|automatisch|direkt|sofort|vollstaendig|komplett|einzeln|nachtraeglich|extern|intern|blind|ungeprueft|pauschal|manually|automatically|directly|immediately|completely|individually)$/;

const BOUND_LIMIT_VERB_RX =
  /^(?:ueberschritten|ueberschreiten|ueberstiegen|uebersteigen|unterschritten|unterschreiten|exceed|exceeded|exceeds|undercut|undercuts)$/;
const POST_NOM_PP_RX =
  /^(?:der|des|dem|den|durch|fuer|von|mit|im|in|an|am|auf|bei|beim|zu|zum|zur|of|by|for|from|in|on|at)$/;

const CLAUSE_PREP_BOUNDARY_RX =
  /^(?:im|in|ins|am|an|ans|auf|aus|bei|beim|durch|fuer|gegen|mit|nach|seit|ueber|um|ums|unter|von|vom|vor|zu|zum|zur|zwischen|waehrend|at|by|for|from|in|into|on|over|through|to|under|with)$/;
const NP_PREP_BOUNDARY_RX =
  /^(?:im|in|ins|am|an|ans|auf|aus|bei|beim|durch|fuer|gegen|mit|nach|seit|ueber|um|ums|unter|hinter|neben|von|vom|vor|zu|zum|zur|zwischen|waehrend|ohne|gemaess|laut|wegen|trotz|mittels|samt|nebst|inklusive|exklusive|zuzueglich|abzueglich|entsprechend|anhand|hinsichtlich|bezueglich|entlang|gegenueber|per|via|ab|bis|pro|statt|anstatt|innerhalb|ausserhalb|oberhalb|unterhalb|after|before|at|by|for|from|in|into|on|over|through|to|under|with|without|during|despite|regarding|concerning|excluding|including|via|per|along|across|against|around|between|beyond|near|toward|towards)$/;

const DE_NP_DET_RESET_RX =
  /^(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines|ihr|ihre|ihren|ihrem|ihrer|ihres|sein|seine|seinen|seinem|seiner|seines|mein|meine|meinen|meinem|meiner|meines|dein|deine|deinen|deinem|deiner|deines|unser|unsere|unseren|unserem|unserer|unseres|euer|eure|euren|eurem|eurer|eures)$/;
const DE_QUANT_DET_RESET_RX =
  /^(?:alle|allem|allen|aller|alles|viele|vielen|vieler|einige|einigen|einiger|mehrere|mehreren|mehrerer|wenige|wenigen|weniger|beide|beiden|beider|solche|solchen|solcher|welche|welchen|welcher|welches|diese|diesem|diesen|dieser|dieses|jene|jenem|jenen|jener|jenes|unsere|unserem|unseren|unserer|unseres|eure|eurem|euren|eurer|eures|saemtliche|saemtlichen|saemtlicher|etliche|etlichen|etlicher|manche|manchen|mancher|zwei|drei|vier|fuenf|sechs|sieben|acht|neun|zehn|elf|zwoelf)$/;
const EN_NP_DET_RESET_RX =
  /^(?:the|a|an|this|that|these|those|its|their|our|your|his|her)$/;
const NP_DET_RESET_RX =
  /^(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines|ihr|ihre|ihren|ihrem|ihrer|ihres|sein|seine|seinen|seinem|seiner|seines|mein|meine|meinen|meinem|meiner|meines|dein|deine|deinen|deinem|deiner|deines|unser|unsere|unseren|unserem|unserer|unseres|euer|eure|euren|eurem|eurer|eures|the|a|an|this|that|these|those|its|their|our|your|his|her)$/;
const NP_INTERNAL_LOWER_RX =
  /^(?:der|die|das|den|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines|ihr|ihre|ihren|ihrem|ihrer|ihres|sein|seine|seinen|seinem|seiner|seines|mein|meine|meinen|meinem|meiner|meines|dein|deine|deinen|deinem|deiner|deines|unser|unsere|unseren|unserem|unserer|unseres|euer|eure|euren|eurem|eurer|eures|the|a|an|this|that|these|those|its|their|our|your|his|her|auch|noch|nur|schon|bereits|oft|meist|sehr|hier|dort|allein|vorab|direkt|heute|morgen|gestern|derzeit|aktuell|sofort|bisher|kuenftig|damals|bald|vorher|nachher|danach|inzwischen|zunaechst|demnaechst|laengst|bound_mod)$/;

const DE_STRICT_GEN_DET_RX = /^(?:des|eines|keines|ihres|seines|meines|deines|unseres|eures)$/;
const DE_PLURAL_NOUN_EN_RX =
  /(?:ionen|ungen|heiten|keiten|schaften|taeten|daten|fakten|kosten|zahlen|banken|kunden|fragen|regeln|normen|fristen|pflichten|sichten|schichten|gebuehren|rollen|grenzen|formen|listen|gruppen|phasen|stufen|ebenen|kriterien|stellen|quellen|zeiten|arten|seiten|funktionen|aufgaben|prozesse|schnittstellen|auswirkungen|bedingungen|anforderungen|aenderungen|freigaben|abnahmen|antraege|konten|analysen|krisen|thesen|methoden|perioden|diagnosen|prognosen|plattformen|tabellen|kontrollen|maschinen|firmen|iken|instanzen|substanzen|finanzen|bilanzen|distanzen|konsequenzen|referenzen|konferenzen|lizenzen|tendenzen|frequenzen|kompetenzen|baeren|themen|branchen|menschen)$/;
function isDePluralNounEn(w) {
  return (
    DE_PLURAL_NOUN_EN_RX.test(w) ||
    (/ien$/.test(w) && !/^(?:knien|schrien|spien)$/.test(w)) ||
    /(?:dat|par|kar|ab|er|ar)eien$/.test(w) ||
    /(?:er|or|ar|ant|ent|ist|kund|expert)innen$/.test(w) ||
    /(?:an|vor|unter|grund|auf|aus|ein|ab|bei|zu)lagen$/.test(w) ||
    /(?:ab|aus|mass|ein|teil)nahmen$/.test(w) ||
    /(?:frei|auf|vor|aus|ein|an)gaben$/.test(w) ||
    /(?:vor|ueber|unter|richt|nach)schriften$/.test(w) ||
    /(?:strukt|prozed|signat|agent|kult|klaus)uren$/.test(w) ||
    /(?:alternat|initiat|perspekt|direkt|objekt)iven$/.test(w)
  );
}
const DE_NOMINAL_SUFFIX_RX =
  /(?:ung|tion|sion|ment|heit|keit|schaft|taet|ept|ekt|ukt|tut|icht|punkt|start|dienst|test|wert|art|ort|zeit|welt|stadt|nacht|macht|recht|kraft|schrift|sicht|pflicht|schicht|fahrt|kunft|blatt|brett|schritt|schnitt|angebot|rabatt|export|import|kontakt|konflikt|markt|verlust|agent|patient|student|client|prozent|akzent|talent|patent|boot|staat|geburt|inhalt|gehalt|gestalt|anstalt)$/;
const DE_ADJ_EN_RX =
  /[a-z]{2,}(?:ichen|ischen|alen|iven|enden)$|[a-z]{3,}ellen$|^(?:neuen|alten|guten|hohen|klaren|offenen|eigenen|kleinen|grossen|freien|echten|reinen|festen|ersten|zweiten|dritten|letzten|naechsten|weiteren|anderen|einzelnen|wichtigen|richtigen|noetigen|bekannten|geplanten)$/;
const DE_ADJ_E_NOUN_COLLISION_RX =
  /^(?:koenige|kaefige|zweige|teige|steige|zeuge|fluege|zuege|kruege|berichte|gerichte|gesichte|gedichte|gewichte|lichte|schichte|pflichte|fruechte|naechte|maechte|kraefte|saefte|aeste|gaeste|staedte|aerzte|leute|beute|heute|meute|raete|geraete|pakete|kredite|formate|mandate|zitate|duplikate|resultate|zertifikate|projekte|konzepte|produkte|objekte|subjekte|aspekte|effekte|konflikte|kontakte|punkte|werte|dienste|texte|tests|worte|orte|parte|karte|sparte|harte|warte|sorte|pforte|breite|weite|seite|leite|miete|niete|kette|wette|flotte|grotte|latte|matte|platte|ratte|spalte|falte|kante|tante|rente|ente|kiste|liste|piste|friste|buende|gruende|funde|hunde|kunde|runde|stunde|wunde|suende|freunde|feinde|haende|waende|baende|laende|raende|staende|braende|straende|pferde|herde|erde|schafe|strafen|haeuser)$/;
const DE_ADJ_E_RX =
  /^(?:neue|alte|gute|hohe|kleine|grosse|strenge|klare|offene|freie|echte|reine|feste|erste|zweite|dritte|vierte|fuenfte|sechste|siebte|achte|neunte|zehnte|letzte|volle|ganze|lange|kurze|weite|nahe|fruehe|spaete|junge|starke|schwache|harte|leichte|schwere|schnelle|tiefe|breite|rohe|milde|wilde|blinde|weise|kluge|bunte|leise|laute|stille|fremde|geheime|teure|leere|schlaue|dicke|duenne|glatte|raue|scharfe|stumpfe|frische|reife|suesse|saure|bittere|rote|blaue|gruene|gelbe|braune|weisse|schwarze|graue|helle|dunkle|kalte|warme|kuehle|heisse|nasse|trockene|mobile|interne|externe|lokale|zentrale|soziale|globale|duale|reale|digitale|strikte|direkte|exakte|korrekte|komplette|perfekte|akute|konkrete|obsolete|weitere|andere|einzelne|eigene|bisherige|aktuelle|bestehende|geplante|kuenftige|zukuenftige|fruehere|spaetere|hoehere|niedrigere|groessere|kleinere|neuere|aeltere|bessere|schlechtere|sichere|unsichere|saubere|besondere|zusaetzliche|verschiedene|wichtige|richtige|noetige|gueltige|bekannte|unbekannte|erlaubte|verbotene|gepruefte|ungepruefte|offizielle|inoffizielle|technische|fachliche|rechtliche|finanzielle|operative|strategische|oeffentliche|private|uebliche|gaengige|laufende|kommende|folgende|genannte|entsprechende|erforderliche|notwendige|moegliche|unmoegliche|zulaessige|verfuegbare|vorhandene|automatische|manuelle)$/;
function isDeInflectedAdjE(w) {
  if (!w || w.length < 4 || DE_ADJ_E_NOUN_COLLISION_RX.test(w)) return false;
  if (DE_ADJ_E_RX.test(w)) return true;
  return (
    /[a-z]{2,}(?:ige|ische|liche|bare|same|hafte|volle|lose|ende|ierte|ale|elle|ive)$/.test(w) ||
    /[a-z]{3,}(?:ene|ere)$/.test(w)
  );
}
const DE_TEN_NOUN_RX =
  /(?:daten|fakten|kosten|zeiten|arten|seiten|listen|schriften|karten|punkten|berichten|projekten|produkten|konzepten|dokumenten|elementen|instrumenten|segmenten|momenten|experten|aspekten|objekten|effekten|konflikten|kontakten|routen|quoten|noten|konten|spalten|staaten|anten|enten|isten)$/;
function isPlausibleDeFiniteVerb(w, allowBareT = false, allowTePast = true) {
  return (
    w.length >= 4 &&
    !STOPWORDS.has(w) &&
    !DE_NON_VERB_ADV_RX.test(w) &&
    !DE_ADV_ADJ_NONVERB_RX.test(w) &&
    !isDeInflectedAdjE(w) &&
    !NP_PREP_BOUNDARY_RX.test(w) &&
    !DE_NP_DET_RESET_RX.test(w) &&
    !DE_NOMINAL_SUFFIX_RX.test(w) &&
    (FINITE_CLAUSE_VERB_RX.test(w) ||
      /(?:tet|iert)$/.test(w) ||
      (allowTePast && /te$/.test(w)) ||
      (/ten$/.test(w) && !DE_TEN_NOUN_RX.test(w)) ||
      (/en$/.test(w) && !DE_TEN_NOUN_RX.test(w) && !isDePluralNounEn(w) && !DE_ADJ_EN_RX.test(w)) ||
      (allowBareT &&
        /t$/.test(w) &&
        (FINITE_CLAUSE_VERB_RX.test(w) || !/(?:[^td]et|at|it|ut|aet)$/.test(w))))
  );
}

function isSentenceInitialDeAdjChain(wordsSlice, capSlice, startIdx) {
  const w0 = wordsSlice[startIdx];
  if (!w0 || FINITE_CLAUSE_VERB_RX.test(w0)) return false;
  const w0LooksAdj =
    isDeInflectedAdjE(w0) ||
    (/e$/.test(w0) && !/te$/.test(w0) && !DE_ADJ_E_NOUN_COLLISION_RX.test(w0) && !DE_NOMINAL_SUFFIX_RX.test(w0));
  if (!w0LooksAdj) return false;

  let sawLowerAdj = false;
  for (let k = startIdx + 1; k < wordsSlice.length; k++) {
    const wk = wordsSlice[k];
    if (capSlice[k]) {
      return sawLowerAdj;
    }
    if (OHNE_COORD_CONJ_RX.test(wk)) {
      if (!sawLowerAdj) return false;
      continue;
    }
    if (
      FINITE_CLAUSE_VERB_RX.test(wk) ||
      DE_NON_VERB_ADV_RX.test(wk) ||
      DE_ADV_ADJ_NONVERB_RX.test(wk) ||
      /^(?:hatte|konnte|sollte|wollte|durfte|musste|wurde|blieb)$/.test(wk)
    ) {
      return false;
    }
    const wkLooksAdj =
      isDeInflectedAdjE(wk) ||
      (/e$/.test(wk) && !/te$/.test(wk) && !DE_ADJ_E_NOUN_COLLISION_RX.test(wk) && !DE_NOMINAL_SUFFIX_RX.test(wk));
    if (!wkLooksAdj) {
      return false;
    }
    sawLowerAdj = true;
  }
  return false;
}

function hasCapNounFollowedByLowerVerb(wordsSlice, capSlice, options = {}) {
  if (!capSlice || capSlice.length !== wordsSlice.length) return false;
  const isSentenceStart = Boolean(options.isSentenceStart);
  if (isSentenceStart && !capSlice.slice(1).some(Boolean)) {
    return false;
  }
  const ignoreInitialCap = Boolean(options.ignoreInitialCap);
  let seenCapNoun = false;
  let inPreNominalSlot = false;
  for (let idx = 0; idx < wordsSlice.length; idx++) {
    const w = wordsSlice[idx];
    if (
      OHNE_COORD_CONJ_RX.test(w) ||
      NP_PREP_BOUNDARY_RX.test(w) ||
      NP_DET_RESET_RX.test(w) ||
      DE_QUANT_DET_RESET_RX.test(w)
    ) {
      seenCapNoun = false;
      inPreNominalSlot = !OHNE_COORD_CONJ_RX.test(w) || inPreNominalSlot;
      continue;
    }
    if (capSlice[idx]) {
      if (ignoreInitialCap && idx === 0) {
        continue;
      }
      if (isSentenceStart && idx === 0) {
        if (
          isSentenceInitialDeAdjChain(wordsSlice, capSlice, 0) ||
          (isDeInflectedAdjE(w) && idx + 1 < capSlice.length && capSlice[idx + 1])
        ) {
          inPreNominalSlot = true;
          continue;
        }
      }
      seenCapNoun = true;
      inPreNominalSlot = false;
      continue;
    }
    if (inPreNominalSlot && /^[a-z]/.test(w)) {
      if (
        isDeInflectedAdjE(w) ||
        DE_ADJ_EN_RX.test(w) ||
        /(?:igen|ischen|lichen|baren|samen|haften|vollen|losen|ierten|alen|ellen|iven|enden)$/.test(w) ||
        (/e$/.test(w) && !/te$/.test(w) && !FINITE_CLAUSE_VERB_RX.test(w)) ||
        (idx + 1 < capSlice.length &&
          capSlice[idx + 1] &&
          /(?:e|en|es|er|em)$/.test(w) &&
          !FINITE_CLAUSE_VERB_RX.test(w) &&
          !/^(?:hatte|konnte|sollte|wollte|durfte|musste|wurde|blieb)$/.test(w) &&
          (!/ten$/.test(w) || DE_ADJ_EN_RX.test(w)))
      ) {
        continue;
      }
      inPreNominalSlot = false;
    }
    if (
      seenCapNoun &&
      /^[a-z]/.test(w) &&
      !NP_INTERNAL_LOWER_RX.test(w) &&
      !DE_NON_VERB_ADV_RX.test(w) &&
      !DE_ADV_ADJ_NONVERB_RX.test(w) &&
      !/^v\d+(?:\.\d+)*$/.test(w)
    ) {
      let hasStackedGenErHead = false;
      if (
        /er$/.test(w) &&
        w.length >= 4 &&
        !FINITE_CLAUSE_VERB_RX.test(w) &&
        !/^(?:aber|oder|unter|ueber|hinter|wieder|immer|weiter|leider|lieber|eher|sehr)$/.test(w)
      ) {
        let k = idx + 1;
        while (
          k < capSlice.length &&
          !capSlice[k] &&
          ((/er$/.test(wordsSlice[k]) &&
            wordsSlice[k].length >= 4 &&
            !FINITE_CLAUSE_VERB_RX.test(wordsSlice[k]) &&
            !/^(?:aber|oder|unter|ueber|hinter|wieder|immer|weiter|leider|lieber|eher|sehr)$/.test(
              wordsSlice[k]
            ) &&
            !DE_NP_DET_RESET_RX.test(wordsSlice[k])) ||
            (OHNE_COORD_CONJ_RX.test(wordsSlice[k]) &&
              k + 1 < capSlice.length &&
              !capSlice[k + 1] &&
              /er$/.test(wordsSlice[k + 1] || "") &&
              (wordsSlice[k + 1] || "").length >= 4 &&
              !FINITE_CLAUSE_VERB_RX.test(wordsSlice[k + 1] || "") &&
              !/^(?:aber|oder|unter|ueber|hinter|wieder|immer|weiter|leider|lieber|eher|sehr)$/.test(
                wordsSlice[k + 1] || ""
              )))
        ) {
          k++;
        }
        if (k < capSlice.length && capSlice[k]) {
          hasStackedGenErHead = true;
        }
      }
      if (
        hasStackedGenErHead ||
        (idx + 1 < capSlice.length &&
          capSlice[idx + 1] &&
          !FINITE_CLAUSE_VERB_RX.test(w) &&
          (DE_ADJ_EN_RX.test(w) ||
            /(?:ischen|lichen|baren|samen|haften|vollen|losen|alen|ellen|iven)$/.test(w)) &&
          /(?:s|es)$/.test(wordsSlice[idx + 1] || ""))
      ) {
        continue;
      }
      return true;
    }
  }
  return false;
}

const DE_COPULA_RX =
  /^(?:ist|sind|war|waren|bleibt|bleiben|blieb|wird|werden|wurde|wurden)$/;
const STRICT_EN_COPULA_RX = /^(?:is|are|were|remains?|stays?)$/;
const EN_MODAL_RX = /^(?:can|could|may|might|must|shall|should|would)$/;
const EN_MAY_PREP_RX =
  /^(?:in|on|by|before|after|since|until|through|during|from|for|of|as|about|around|between|within|throughout)$/;
const EN_MODAL_POST_SKIP_RX =
  /^(?:not|never|n't|always|often|seldom|rarely|usually|normally|typically|generally|still|already|just|also|only|even|really|actually|simply|clearly|likely|probably|certainly|definitely|possibly|potentially)$/;
function isEnModalPredicateAt(tokens, idx, capSlice = null, allowIdx0 = false) {
  if (!Array.isArray(tokens) || idx < (allowIdx0 ? 0 : 1) || idx >= tokens.length) return false;
  const w = tokens[idx] || "";
  if (!EN_MODAL_RX.test(w)) return false;
  if (w === "may" && capSlice && capSlice[idx] && idx >= 1) return false;
  const prevW = idx > 0 ? tokens[idx - 1] || "" : "";
  if (
    prevW &&
    (NP_PREP_BOUNDARY_RX.test(prevW) ||
      EN_NP_DET_RESET_RX.test(prevW) ||
      (w === "may" && EN_MAY_PREP_RX.test(prevW)))
  ) {
    return false;
  }
  let k = idx + 1;
  let sawNegAfterModal = false;
  while (
    k < tokens.length &&
    (EN_MODAL_POST_SKIP_RX.test(tokens[k] || "") || isLyAdverbNotVerb(tokens[k] || ""))
  ) {
    if (tokens[k] === "not" || tokens[k] === "never" || tokens[k] === "n't") {
      sawNegAfterModal = true;
    }
    k++;
  }
  if (k >= tokens.length) return sawNegAfterModal;
  const afterW = tokens[k] || "";
  return (
    afterW === "be" ||
    afterW === "have" ||
    afterW === "do" ||
    FINITE_CLAUSE_VERB_RX.test(afterW) ||
    EN_UNAMBIGUOUS_VERB_RX.test(afterW) ||
    CLAUSE_VERB_BASE_RX.test(afterW) ||
    EN_STOPWORD_BASE_VERB_RX.test(afterW) ||
    (!STOPWORDS.has(afterW) &&
      !NP_PREP_BOUNDARY_RX.test(afterW) &&
      !EN_NP_DET_RESET_RX.test(afterW) &&
      !OHNE_COORD_CONJ_RX.test(afterW) &&
      !NEGATION_MARKERS.has(afterW) &&
      !/^\d+$/.test(afterW))
  );
}
function findHeadDetBeforeSubj(tokens, subjIdx) {
  if (!Array.isArray(tokens) || subjIdx < 1) return "";
  for (let d = subjIdx - 1; d >= 0; d--) {
    const tok = tokens[d] || "";
    if (!tok) return "";
    if (/^(?:the|a|an|this|that|each|every|my|your|his|her|its|our|their)$/.test(tok)) {
      if (d > 0 && NP_PREP_BOUNDARY_RX.test(tokens[d - 1] || "")) return "";
      return tok;
    }
    if (
      EN_NP_DET_RESET_RX.test(tok) ||
      NP_PREP_BOUNDARY_RX.test(tok) ||
      OHNE_COORD_CONJ_RX.test(tok) ||
      NEGATION_MARKERS.has(tok) ||
      COPULA_AUX_RX.test(tok) ||
      EN_MODAL_RX.test(tok) ||
      EN_DO_AUX_RX.test(tok) ||
      EN_AUX_MODAL_BEFORE_NEG_RX.test(tok) ||
      EN_CONTRACTION_NEG_VERB_RX.test(tok) ||
      FINITE_CLAUSE_VERB_RX.test(tok) ||
      EN_UNAMBIGUOUS_VERB_RX.test(tok) ||
      /^\d+$/.test(tok) ||
      /^(?:these|those|many|several|two|three|four|five|six|seven|eight|nine|ten|all|some|few|various|both|most)$/.test(
        tok
      ) ||
      (STOPWORDS.has(tok) && !/^(?:new|only|same|other|own|such|very|more|less)$/.test(tok)) ||
      (tok.endsWith("s") && !/(?:ss|us|is|as|os)$/.test(tok))
    ) {
      return "";
    }
  }
  return "";
}
function isEnDetSgSubjBareHomograph3sgAt(tokens, k) {
  if (!Array.isArray(tokens) || k < 2 || k >= tokens.length - 1) return false;
  const w = tokens[k] || "";
  if (w.length < 4 || !/[^s]s$/.test(w)) return false;
  if (STOPWORDS.has(w) && !CLAUSE_VERB_BASE_RX.test(w) && !EN_STOPWORD_3SG_VERB_RX.test(w)) {
    return false;
  }
  if (
    EN_NOMINAL_ATES_RX.test(w) ||
    EN_NOMINAL_ISES_RX.test(w) ||
    /(?:us|is|as|os|ss|ness|less|ous|ments|tions|sions|ances|ences|ities|ships|hoods|ings|ers|ors|ures|iles|ages|oses|yses|ems|ams|ums)$/.test(
      w
    ) ||
    EN_MORPH_NON_VERB_BASE_RX.test(w.slice(0, -1))
  ) {
    return false;
  }
  const prevW = tokens[k - 1] || "";
  if (
    !isEnSgSubjNotPluralS(prevW) ||
    EN_NP_DET_RESET_RX.test(prevW) ||
    NP_PREP_BOUNDARY_RX.test(prevW) ||
    OHNE_COORD_CONJ_RX.test(prevW) ||
    NEGATION_MARKERS.has(prevW) ||
    isEnNonSubjectAdj(prevW)
  ) {
    return false;
  }
  const nextW = tokens[k + 1] || "";
  if (
    nextW.length < 2 ||
    STOPWORDS.has(nextW) ||
    NP_PREP_BOUNDARY_RX.test(nextW) ||
    OHNE_COORD_CONJ_RX.test(nextW) ||
    NEGATION_MARKERS.has(nextW) ||
    COPULA_AUX_RX.test(nextW) ||
    EN_MODAL_RX.test(nextW) ||
    EN_DO_AUX_RX.test(nextW) ||
    isEnAuxModalBeforeNegAt(tokens, k + 1) ||
    EN_CONTRACTION_NEG_VERB_RX.test(nextW) ||
    FINITE_CLAUSE_VERB_RX.test(nextW) ||
    EN_UNAMBIGUOUS_VERB_RX.test(nextW) ||
    CLAUSE_VERB_BASE_RX.test(nextW) ||
    (nextW.length >= 5 && /ed$/.test(nextW) && !EN_NON_VERB_ED_RX.test(nextW)) ||
    isEnPostVerbAdvOrParticle(nextW) ||
    isLyAdverbNotVerb(nextW)
  ) {
    return false;
  }
  let d = k - 2;
  while (d >= 1 && isEnNonSubjectAdj(tokens[d] || "")) {
    d--;
  }
  const headDet = d >= 0 ? tokens[d] || "" : "";
  return (
    /^(?:the|a|an|this|that|each|every|my|your|his|her|its|our|their)$/.test(headDet) &&
    !(d > 0 && NP_PREP_BOUNDARY_RX.test(tokens[d - 1] || ""))
  );
}
const EN_DO_AUX_RX = /^(?:do|does|did)$/;
const EN_AUX_MODAL_BEFORE_NEG_RX =
  /^(?:can|could|may|might|must|shall|should|would|will|do|does|did|have|has|had|need|dare)$/;
function isEnAuxModalBeforeNegAt(tokens, idx, capSlice = null, nextGlobalTok = "") {
  if (!Array.isArray(tokens) || idx < 0 || idx >= tokens.length) return false;
  const w = tokens[idx] || "";
  if (!EN_AUX_MODAL_BEFORE_NEG_RX.test(w)) return false;
  const prevW = idx > 0 ? tokens[idx - 1] || "" : "";
  const nextW = idx + 1 < tokens.length ? tokens[idx + 1] || "" : nextGlobalTok;
  if (w === "may") {
    if (capSlice && capSlice[idx] && idx >= 1) return false;
    if (
      prevW &&
      (EN_MAY_PREP_RX.test(prevW) || NP_PREP_BOUNDARY_RX.test(prevW) || EN_NP_DET_RESET_RX.test(prevW))
    ) {
      return false;
    }
    if (idx === tokens.length - 1 && (nextGlobalTok === "not" || nextGlobalTok === "never")) {
      return true;
    }
    return isEnModalPredicateAt(tokens, idx, capSlice, idx === 0);
  }
  if (w === "need" || w === "dare") {
    if (/^(?:not|never|n't|to)$/.test(nextW)) return true;
    if (
      EN_MODAL_POST_SKIP_RX.test(nextW) &&
      idx + 2 < tokens.length &&
      /^(?:not|never|n't|to)$/.test(tokens[idx + 2] || "")
    ) {
      return true;
    }
    return false;
  }
  return true;
}
const EN_CONTRACTION_NEG_VERB_RX =
  /^(?:cannot|can't|cant|don't|doesn't|didn't|isn't|aren't|wasn't|weren't|won't|wouldn't|couldn't|shouldn't|hasn't|haven't|hadn't)$/;
const DE_NEG_VERB_RX = /^(?:fehlt|fehlen|fehlte|fehlten|verbietet|untersagt)$/;
const DE_CLAUSE_MARKER_RX =
  /^(?:nicht|ist|sind|war|waren|wird|werden|wurde|wurden|hat|haben|kann|koennen|darf|duerfen|muss|muessen|soll|sollen|im|vom|zum|zur|beim|fuer|ueber|unter|durch|bei|auf|aus|nach|mit|von)$/;
const DE_UNAMBIGUOUS_FUNC_RX =
  /^(?:der|das|dem|des|ein|eine|einen|einem|einer|eines|kein|keine|keinen|keinem|keiner|keines|ihr|ihre|ihren|ihrem|ihrer|ihres|sein|seine|seinen|seinem|seiner|seines|mein|meine|meinen|meinem|meiner|meines|dein|deine|deinen|deinem|deiner|deines|unser|unsere|unseren|unserem|unserer|unseres|euer|eure|euren|eurem|eurer|eures|nicht|ist|sind|waren|wird|werden|wurde|wurden|bleibt|bleiben|blieb|haben|kann|koennen|konnte|darf|duerfen|durfte|muss|muessen|musste|soll|sollen|sollte|im|am|vom|zum|zur|beim|fuer|ueber|unter|durch|bei|auf|aus|nach|mit|von|waehrend|wegen|trotz|gemaess|laut|gegen|zwischen|und|oder|sowie|bzw|es|wir|auch|noch|nur|schon|bereits|hier|dort|heute|morgen|gestern|derzeit|aktuell|jetzt|immer|nie|niemals|weder)$/;
const EN_NEGATOR_CLAUSE_RX =
  /^(?:not|no|never|cannot|can't|cant|don't|doesn't|didn't|isn't|aren't|wasn't|weren't|won't|wouldn't|couldn't|shouldn't|hasn't|haven't|hadn't|neither|nor|none|nothing|nobody|nowhere|unable|forbidden|prohibited|excluded|missing|without|lack|lacks|lacking|absent|absence)$/;
const EN_UNAMBIGUOUS_FUNC_RX =
  /^(?:the|this|that|these|those|its|their|our|your|his|they|we|you|she|he|there|is|are|were|be|been|being|have|has|had|do|does|did|could|may|might|must|shall|should|would|cannot|can't|cant|don't|doesn't|didn't|isn't|aren't|wasn't|weren't|won't|wouldn't|couldn't|shouldn't|hasn't|haven't|hadn't|not|no|never|neither|nor|none|for|from|of|with|into|upon|about|through|without|between|within|during|against|among|despite|regarding|because|although|though|whereas|unless|until|while)$/;
const EN_IRREGULAR_PLURAL_SUBJ_RX =
  /^(?:geese|mice|lice|deer|sheep|oxen|children|men|women|people|cattle|fish|moose|elk|bison|salmon|trout|swine)$/;
const EN_VERBAL_MENT_RX =
  /(?:[aeiou]gment|(?:^|re|un)cement|^lament|^(?:fer|tor|fo|orna)ment|mment|(?:ple|cre)ment|(?:doc|instr)ument|(?:exper|compl|sed|reg)iment)$/;
const EN_MORPH_NON_VERB_BASE_RX =
  /(?:(?:[aeiouy][a-z]*ing|tion|sion|(?<![aeiou]g|^fer|^tor|^fo|^orna|m|ple|cre|docu|instru|experi|compli|sedi|regi|^ce|^rece|^unce|^la)ment|ness|ity)$|[a-z]{3,}ship$|^(?:thing|wing|king)$|(?:ical|tial|cial|sial|nial|rial|tral|bal|cal|gal|mal|[aeiour]nal)$|[a-z]{3,}(?:ual|val)$)/;
const EN_STOPWORD_3SG_VERB_RX =
  /^(?:gets|keeps|knows|makes|needs|says|seems|shows|takes|uses)$/;
const EN_STOPWORD_BASE_VERB_RX =
  /^(?:get|keep|know|make|need|say|seem|show|take|use|want|put)$/;
const EN_CLOSED_MISC_NON_VERB_RX =
  /^(?:above|after|again|all|also|another|any|anyone|anything|approx|before|below|both|but|doing|done|each|either|else|etc|even|ever|every|few|further|got|having|hers|herself|him|himself|how|however|itself|just|known|less|like|many|more|most|much|new|now|once|one|only|other|others|ours|part|perhaps|quite|rather|really|same|several|some|someone|something|source|sources|such|than|theirs|themselves|thus|too|used|using|very|way|what|whatever|whether|why|yours)$/;
function isEnClosedNonVerbFuncWord(w) {
  if (!w) return false;
  return (
    NP_PREP_BOUNDARY_RX.test(w) ||
    EN_NP_DET_RESET_RX.test(w) ||
    OHNE_COORD_CONJ_RX.test(w) ||
    NEGATION_MARKERS.has(w) ||
    COPULA_AUX_RX.test(w) ||
    EN_MODAL_RX.test(w) ||
    EN_DO_AUX_RX.test(w) ||
    EN_CONTRACTION_NEG_VERB_RX.test(w) ||
    EN_SUBORD_BOUNDARY_RX.test(w) ||
    EN_REL_PRON_BOUNDARY_RX.test(w) ||
    EN_NON_VERB_ADV_IN_F1_RX.test(w) ||
    EN_SPATIAL_PARTICLE_ADV_RX.test(w) ||
    EN_UNAMBIGUOUS_FUNC_RX.test(w) ||
    EN_CLOSED_MISC_NON_VERB_RX.test(w) ||
    isLyAdverbNotVerb(w)
  );
}
function isEnWantOrNeedToInfinitiveAt(tokens, verbIdx, capSlice = null) {
  if (!Array.isArray(tokens) || verbIdx < 0 || verbIdx + 2 >= tokens.length) return false;
  if (!/^(?:need|want|plan)$/.test(tokens[verbIdx] || "") || tokens[verbIdx + 1] !== "to") return false;
  const infW = tokens[verbIdx + 2] || "";
  if (!infW || infW.length < 2 || (capSlice && capSlice[verbIdx + 2])) return false;
  if (/^(?:be|have|do)$/.test(infW)) return verbIdx + 3 < tokens.length;
  if (
    NP_PREP_BOUNDARY_RX.test(infW) ||
    EN_NP_DET_RESET_RX.test(infW) ||
    OHNE_COORD_CONJ_RX.test(infW) ||
    NEGATION_MARKERS.has(infW) ||
    COPULA_AUX_RX.test(infW) ||
    EN_MODAL_RX.test(infW) ||
    EN_DO_AUX_RX.test(infW) ||
    EN_CONTRACTION_NEG_VERB_RX.test(infW) ||
    /^\d+$/.test(infW)
  ) {
    return false;
  }
  return (
    !STOPWORDS.has(infW) ||
    CLAUSE_VERB_BASE_RX.test(infW) ||
    EN_STOPWORD_BASE_VERB_RX.test(infW) ||
    !isEnClosedNonVerbFuncWord(infW)
  );
}
const EN_PHRASAL_PARTICLE_RX = /^(?:over|up|out|down|in|off|on|away|back)$/;
function isEnClauseEndAdvOrTemporalTailAt(tokens, startIdx, endIdx = tokens.length, capSlice = null) {
  if (!Array.isArray(tokens) || startIdx < 0) return false;
  const limit = Math.min(tokens.length, endIdx);
  if (startIdx >= limit) return false;
  const w0 = tokens[startIdx] || "";
  if (
    NP_PREP_BOUNDARY_RX.test(w0) ||
    isEnPostVerbAdvOrParticle(w0) ||
    isLyAdverbNotVerb(w0)
  ) {
    return true;
  }
  const rem = limit - startIdx;
  const w1 = startIdx + 1 < limit ? tokens[startIdx + 1] || "" : "";
  const w2 = startIdx + 2 < limit ? tokens[startIdx + 2] || "" : "";
  const noLaterFiniteVerb = (fromIdx) =>
    !tokens.slice(fromIdx, limit).some(
      (tw, tIdx) =>
        COPULA_AUX_RX.test(tw) ||
        FINITE_CLAUSE_VERB_RX.test(tw) ||
        EN_UNAMBIGUOUS_VERB_RX.test(tw) ||
        isMorphologicalEn3sgVerb(tw) ||
        EN_CONTRACTION_NEG_VERB_RX.test(tw) ||
        isEnAuxModalBeforeNegAt(tokens, fromIdx + tIdx, capSlice)
    );
  const isNonVerbTimeWord = (tw, allowStopword = false) =>
    Boolean(
      tw &&
        tw.length >= 2 &&
        (allowStopword || !STOPWORDS.has(tw)) &&
        !NP_PREP_BOUNDARY_RX.test(tw) &&
        !OHNE_COORD_CONJ_RX.test(tw) &&
        !NEGATION_MARKERS.has(tw) &&
        !COPULA_AUX_RX.test(tw) &&
        !FINITE_CLAUSE_VERB_RX.test(tw) &&
        !EN_UNAMBIGUOUS_VERB_RX.test(tw) &&
        !isMorphologicalEn3sgVerb(tw) &&
        !EN_MODAL_RX.test(tw) &&
        !EN_DO_AUX_RX.test(tw) &&
        !EN_CONTRACTION_NEG_VERB_RX.test(tw)
    );
  if (/^(?:every|each|this|that)$/.test(w0)) {
    if (rem === 2 && isNonVerbTimeWord(w1, false)) return true;
    if (rem === 3 && isNonVerbTimeWord(w1, true) && isNonVerbTimeWord(w2, false)) return true;
    if (rem >= 2 && isNonVerbTimeWord(w1, true) && noLaterFiniteVerb(startIdx + 1)) {
      return true;
    }
  }
  if (
    w0 === "all" &&
    /^(?:day|days|night|nights|week|weeks|month|months|year|years|morning|afternoon|evening|weekend|weekends|winter|summer|spring|autumn|fall|time)$/.test(
      w1
    ) &&
    (rem === 2 || noLaterFiniteVerb(startIdx + 1))
  ) {
    return true;
  }
  if (
    w0 === "right" &&
    /^(?:now|away|here|there)$/.test(w1) &&
    (rem === 2 || noLaterFiniteVerb(startIdx + 1))
  ) {
    return true;
  }
  return false;
}
function isEnObjCompoundSlotAt(tokens, absIdx, postObjStart, endIdx, capSlice = null) {
  const preObj = tokens.slice(postObjStart, absIdx);
  const hasPlOrPrepBeforeObj = preObj.some(
    (pw) =>
      /[^s]s$/.test(pw) ||
      EN_IRREGULAR_PLURAL_SUBJ_RX.test(pw) ||
      NP_PREP_BOUNDARY_RX.test(pw) ||
      OHNE_COORD_CONJ_RX.test(pw)
  );
  if (hasPlOrPrepBeforeObj) return false;
  if (
    absIdx === endIdx - 1 ||
    isEnClauseEndAdvOrTemporalTailAt(tokens, absIdx + 1, endIdx, capSlice)
  ) {
    return true;
  }
  const nextAfterObj = tokens[absIdx + 1] || "";
  const isPluralObjHeadNext =
    nextAfterObj.length >= 3 &&
    /^[a-z].*[^s]s$/.test(nextAfterObj) &&
    !/(?:us|is|as|os|this)$/.test(nextAfterObj) &&
    !isMorphologicalEn3sgVerb(nextAfterObj) &&
    !EN_UNAMBIGUOUS_VERB_RX.test(nextAfterObj) &&
    !FINITE_CLAUSE_VERB_RX.test(nextAfterObj) &&
    !COPULA_AUX_RX.test(nextAfterObj) &&
    (absIdx + 1 === endIdx - 1 ||
      isEnClauseEndAdvOrTemporalTailAt(tokens, absIdx + 2, endIdx, capSlice));
  if (isPluralObjHeadNext) return true;
  const hasDetInPreObj =
    preObj.some((pw) => EN_NP_DET_RESET_RX.test(pw)) &&
    !preObj.some(
      (pw, pIdx) =>
        COPULA_AUX_RX.test(pw) ||
        FINITE_CLAUSE_VERB_RX.test(pw) ||
        EN_UNAMBIGUOUS_VERB_RX.test(pw) ||
        EN_MODAL_RX.test(pw) ||
        EN_DO_AUX_RX.test(pw) ||
        EN_CONTRACTION_NEG_VERB_RX.test(pw) ||
        isEnAuxModalBeforeNegAt(tokens, postObjStart + pIdx, capSlice)
    );
  if (!hasDetInPreObj) return false;
  const isSgObjHeadNext =
    nextAfterObj.length >= 2 &&
    isEnSgSubjNotPluralS(nextAfterObj) &&
    !STOPWORDS.has(nextAfterObj) &&
    !NP_PREP_BOUNDARY_RX.test(nextAfterObj) &&
    !OHNE_COORD_CONJ_RX.test(nextAfterObj) &&
    !NEGATION_MARKERS.has(nextAfterObj) &&
    !COPULA_AUX_RX.test(nextAfterObj) &&
    !FINITE_CLAUSE_VERB_RX.test(nextAfterObj) &&
    !EN_UNAMBIGUOUS_VERB_RX.test(nextAfterObj) &&
    !isMorphologicalEn3sgVerb(nextAfterObj) &&
    !EN_MODAL_RX.test(nextAfterObj) &&
    !EN_DO_AUX_RX.test(nextAfterObj) &&
    !EN_CONTRACTION_NEG_VERB_RX.test(nextAfterObj) &&
    !isEnAuxModalBeforeNegAt(tokens, absIdx + 1, capSlice) &&
    !(CLAUSE_VERB_BASE_RX.test(nextAfterObj) && !EN_NON_VERB_BASE_NOUN_RX.test(nextAfterObj)) &&
    (absIdx + 1 === endIdx - 1 ||
      isEnClauseEndAdvOrTemporalTailAt(tokens, absIdx + 2, endIdx, capSlice));
  return isSgObjHeadNext;
}
function isEnPhrasalAdvFollowAt(tokens, verbIdx, capSlice = null) {
  if (!Array.isArray(tokens) || verbIdx < 0 || verbIdx + 1 >= tokens.length) return false;
  const nextW = tokens[verbIdx + 1] || "";
  if (!EN_PHRASAL_PARTICLE_RX.test(nextW)) return false;
  const rest = tokens.slice(verbIdx + 2);
  const hasLaterFiniteVerb = rest.some(
    (aw, aIdx) =>
      COPULA_AUX_RX.test(aw) ||
      isEnAuxModalBeforeNegAt(tokens, verbIdx + 2 + aIdx, capSlice) ||
      EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
      FINITE_CLAUSE_VERB_RX.test(aw) ||
      EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
      isMorphologicalEn3sgVerb(aw) ||
      (CLAUSE_VERB_BASE_RX.test(aw) &&
        !aw.endsWith("s") &&
        !(
          (aIdx >= 1 &&
            (NP_PREP_BOUNDARY_RX.test(rest[aIdx - 1] || "") ||
              rest[aIdx - 1] === "to" ||
              /^(?:every|each|this|that|the|a|an)$/.test(rest[aIdx - 1] || ""))) ||
          (aIdx >= 2 &&
            aIdx === rest.length - 1 &&
            /^(?:every|each|this|that|the|a|an)$/.test(rest[aIdx - 2] || ""))
        ))
  );
  if (hasLaterFiniteVerb) return false;
  if (rest.length === 0) return true;
  let k = 0;
  while (
    k < rest.length &&
    (isEnPostVerbAdvOrParticle(rest[k]) || isLyAdverbNotVerb(rest[k]) || isMannerLyAdverb(rest[k]))
  ) {
    k++;
  }
  if (k === rest.length) return true;
  if (NP_PREP_BOUNDARY_RX.test(rest[k])) {
    return (
      k + 1 < rest.length &&
      (isEnValidDirectObjNpAt(tokens, verbIdx + 2 + k + 1, capSlice) ||
        isEnPostVerbAdvOrParticle(rest[k + 1]))
    );
  }
  return isEnClauseEndAdvOrTemporalTailAt(
    rest,
    k,
    rest.length,
    capSlice ? capSlice.slice(verbIdx + 2) : null
  );
}
function isEnValidDirectObjNpAt(tokens, objIdx, capSlice = null) {
  if (!Array.isArray(tokens) || objIdx < 0 || objIdx >= tokens.length) return false;
  const objW = tokens[objIdx] || "";
  if (EN_NP_DET_RESET_RX.test(objW)) return objIdx + 1 < tokens.length;
  if (/^\d+$/.test(objW)) return objIdx + 1 < tokens.length;
  if (
    objIdx + 1 < tokens.length &&
    (/^(?:new|only|same|other|own|many|several|few|more|less)$/.test(objW) ||
      EN_NON_MANNER_LY_RX.test(objW)) &&
    !STOPWORDS.has(tokens[objIdx + 1] || "") &&
    !NP_PREP_BOUNDARY_RX.test(tokens[objIdx + 1] || "") &&
    !OHNE_COORD_CONJ_RX.test(tokens[objIdx + 1] || "") &&
    !NEGATION_MARKERS.has(tokens[objIdx + 1] || "") &&
    !COPULA_AUX_RX.test(tokens[objIdx + 1] || "") &&
    !FINITE_CLAUSE_VERB_RX.test(tokens[objIdx + 1] || "") &&
    !EN_MODAL_RX.test(tokens[objIdx + 1] || "") &&
    !EN_DO_AUX_RX.test(tokens[objIdx + 1] || "") &&
    !EN_CONTRACTION_NEG_VERB_RX.test(tokens[objIdx + 1] || "") &&
    !isEnPostVerbAdvOrParticle(tokens[objIdx + 1] || "") &&
    !isLyAdverbNotVerb(tokens[objIdx + 1] || "")
  ) {
    return true;
  }
  return (
    objW.length >= 2 &&
    !STOPWORDS.has(objW) &&
    !NP_PREP_BOUNDARY_RX.test(objW) &&
    !OHNE_COORD_CONJ_RX.test(objW) &&
    !NEGATION_MARKERS.has(objW) &&
    !COPULA_AUX_RX.test(objW) &&
    !FINITE_CLAUSE_VERB_RX.test(objW) &&
    !EN_MODAL_RX.test(objW) &&
    !EN_DO_AUX_RX.test(objW) &&
    !isEnAuxModalBeforeNegAt(tokens, objIdx, capSlice) &&
    !EN_CONTRACTION_NEG_VERB_RX.test(objW) &&
    !isEnPostVerbAdvOrParticle(objW) &&
    !isLyAdverbNotVerb(objW)
  );
}
function isEnValidTransitiveObjFollowAt(tokens, verbIdx, capSlice = null) {
  if (!Array.isArray(tokens) || verbIdx < 0 || verbIdx + 1 >= tokens.length) return false;
  if (isEnWantOrNeedToInfinitiveAt(tokens, verbIdx, capSlice)) return true;
  if (isEnValidDirectObjNpAt(tokens, verbIdx + 1, capSlice)) return true;
  if (isEnPhrasalAdvFollowAt(tokens, verbIdx, capSlice)) return true;
  const nextW = tokens[verbIdx + 1] || "";
  return (
    EN_PHRASAL_PARTICLE_RX.test(nextW) &&
    verbIdx + 2 < tokens.length &&
    isEnValidDirectObjNpAt(tokens, verbIdx + 2, capSlice)
  );
}
const EN_STRICT_NON_VERB_NOUN_RX =
  /^(?:system|app|tool|api|ui|ux|sla|rto|rpo|iban|sepa|km|eur|usd|oil|meat|food|farm|data|zone|area|park|role|team|unit|fee|tax|budget|scope|phase|tier|bank|card|account|mode|key|table|deck|slide|pool|client|server|cloud|engine|service|module|gateway|portal|hub|core|bus|mesh|grid|rack|disk|node|path|page|pod)$/;
function isEnHomographTransitiveBaseVerbAt(
  tokens,
  verbIdx,
  subjW,
  capSlice = null,
  claimContext = null,
  priorVerbScanStart = 0
) {
  if (!Array.isArray(tokens) || verbIdx < 1 || verbIdx + 1 >= tokens.length) return false;
  const w = tokens[verbIdx] || "";
  if (w.length < 3 || w.endsWith("s") || (capSlice && capSlice[verbIdx])) return false;
  const nextW = tokens[verbIdx + 1] || "";
  const isPhrasalObj =
    EN_PHRASAL_PARTICLE_RX.test(nextW) &&
    (isEnPhrasalAdvFollowAt(tokens, verbIdx, capSlice) ||
      (verbIdx + 2 < tokens.length && isEnValidDirectObjNpAt(tokens, verbIdx + 2, capSlice)));
  const strictNounBypass = Boolean(
    claimContext?.claimWordSet?.has(w) &&
      claimUsesPluralBaseVerb(claimContext, w) &&
      !claimPairFollowedByPred(claimContext, w, nextW)
  );
  if (
    !EN_NON_VERB_BASE_NOUN_RX.test(w) ||
    EN_MORPH_NON_VERB_BASE_RX.test(w) ||
    (EN_STRICT_NON_VERB_NOUN_RX.test(w) && !isPhrasalObj && !strictNounBypass) ||
    isEnClosedNonVerbFuncWord(w) ||
    isEnNonSubjectAdj(w) ||
    isEnPrePluralNonVerbModifier(w) ||
    EN_ER_OR_NOUN_RX.test(w) ||
    isNonVerbErOrModifier(w)
  ) {
    return false;
  }
  const prevW = tokens[verbIdx - 1] || "";
  if (
    EN_NP_DET_RESET_RX.test(prevW) ||
    NP_PREP_BOUNDARY_RX.test(prevW) ||
    OHNE_COORD_CONJ_RX.test(prevW) ||
    NEGATION_MARKERS.has(prevW) ||
    isEnNonSubjectAdj(prevW) ||
    isEnPrePluralNonVerbModifier(prevW) ||
    isEnAuxModalBeforeNegAt(tokens, verbIdx - 1, capSlice) ||
    EN_CONTRACTION_NEG_VERB_RX.test(prevW)
  ) {
    return false;
  }
  const subjIsPlural =
    EN_IRREGULAR_PLURAL_SUBJ_RX.test(subjW) ||
    /^(?:they|we|you)$/.test(subjW) ||
    (/^[a-z].*[^s]s$/.test(subjW) && !/(?:us|is|as|os|this)$/.test(subjW));
  if (!subjIsPlural) return false;
  const postScanStart = isEnWantOrNeedToInfinitiveAt(tokens, verbIdx, capSlice)
    ? verbIdx + 3
    : isPhrasalObj
      ? verbIdx + 2
      : verbIdx + 1;
  const hasFiniteTok = (arr, offset, isPostScan = false) =>
    arr.some((aw, aIdx) => {
      if (
        COPULA_AUX_RX.test(aw) ||
        isEnAuxModalBeforeNegAt(tokens, offset + aIdx, capSlice) ||
        EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
        FINITE_CLAUSE_VERB_RX.test(aw) ||
        EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
        isMorphologicalEn3sgVerb(aw)
      ) {
        return true;
      }
      if (CLAUSE_VERB_BASE_RX.test(aw) && !aw.endsWith("s")) {
        if (!isPostScan) return true;
        const absIdx = offset + aIdx;
        if (absIdx > postScanStart && NP_PREP_BOUNDARY_RX.test(tokens[absIdx - 1] || "")) {
          return false;
        }
        return !isEnObjCompoundSlotAt(tokens, absIdx, postScanStart, tokens.length, capSlice);
      }
      return false;
    });
  if (hasFiniteTok(tokens.slice(priorVerbScanStart, verbIdx), priorVerbScanStart, false)) {
    return false;
  }
  if (hasFiniteTok(tokens.slice(postScanStart), postScanStart, true)) return false;
  const hasValidObj =
    isEnWantOrNeedToInfinitiveAt(tokens, verbIdx, capSlice) ||
    isPhrasalObj ||
    (EN_NP_DET_RESET_RX.test(nextW) && verbIdx + 2 < tokens.length) ||
    (/^\d+$/.test(nextW) && verbIdx + 2 < tokens.length) ||
    (/^[a-z].*[^s]s$/.test(nextW) &&
      !/(?:us|is|as|os|this)$/.test(nextW) &&
      isEnValidDirectObjNpAt(tokens, verbIdx + 1, capSlice) &&
      !isMorphologicalEn3sgVerb(nextW)) ||
    (isEnValidDirectObjNpAt(tokens, verbIdx + 1, capSlice) &&
      !NP_PREP_BOUNDARY_RX.test(nextW) &&
      !isEnPostVerbAdvOrParticle(nextW) &&
      (verbIdx + 2 < tokens.length ||
        (capSlice && capSlice[verbIdx + 1]) ||
        (!isEnNonSubjectAdj(nextW) &&
          !EN_NON_VERB_ADV_IN_F1_RX.test(nextW) &&
          !isPlausibleUnlistedEnPluralVerb(
            nextW,
            w,
            tokens[verbIdx + 2] || "",
            tokens,
            verbIdx + 1
          ))));
  if (!hasValidObj) return false;
  if (
    claimContext &&
    (claimConfirmsWordIsPluralNoun(claimContext, w) ||
      claimPairFollowedByPred(claimContext, w, nextW) ||
      (claimContext.claimWordSet?.has(w) && claimConfirmsWordNotFiniteVerb(claimContext, w)))
  ) {
    return false;
  }
  return true;
}
function isEnStopwordOrAmbigBaseVerbAt(tokens, idx, capSlice = null) {
  if (!Array.isArray(tokens) || idx < 0 || idx >= tokens.length) return false;
  const w = tokens[idx] || "";
  if (w.length < 3 || w.endsWith("s") || (capSlice && capSlice[idx])) return false;
  if (EN_STOPWORD_BASE_VERB_RX.test(w)) {
    return !isEnAuxModalBeforeNegAt(tokens, idx, capSlice);
  }
  if (!STOPWORDS.has(w)) return false;
  if (
    isEnClosedNonVerbFuncWord(w) ||
    isEnAuxModalBeforeNegAt(tokens, idx, capSlice) ||
    isEnNonSubjectAdj(w) ||
    isEnPrePluralNonVerbModifier(w) ||
    EN_NON_VERB_BASE_NOUN_RX.test(w) ||
    EN_ER_OR_NOUN_RX.test(w) ||
    isNonVerbErOrModifier(w) ||
    /(?:ment|tion|sion|ness|ity|ship|ing|ic|ive|ble|ous|ful|less|um|us|is|as|os|age|ure|ry|ty|cy|sy|gy|my|ny|py|hy|ent|ant|ile|ex|id|ar|ed)$/.test(
      w
    )
  ) {
    return false;
  }
  return !tokens.slice(idx + 1).some(
    (aw, aIdx) =>
      COPULA_AUX_RX.test(aw) ||
      isEnAuxModalBeforeNegAt(tokens, idx + 1 + aIdx, capSlice) ||
      EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
      FINITE_CLAUSE_VERB_RX.test(aw) ||
      EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
      (CLAUSE_VERB_BASE_RX.test(aw) && !aw.endsWith("s")) ||
      isMorphologicalEn3sgVerb(aw)
  );
}
const EN_NON_VERB_BASE_NOUN_RX =
  /(?:(?:[aeiouy][a-z]*ing|tion|sion|(?<![aeiou]g|^fer|^tor|^fo|^orna|m|ple|cre|docu|instru|experi|compli|sedi|regi|^ce|^rece|^unce|^la)ment|ness|ity|ship)$|^(?:thing|wing|king)$|(?:ical|tial|cial|sial|nial|rial|tral|bal|cal|gal|mal|[aeiour]nal)$|[a-z]{3,}(?:ual|val)$|^(?:system|app|tool|api|ui|ux|sla|rto|rpo|iban|sepa|km|eur|usd|oil|meat|food|farm|data|zone|area|park|list|plan|rule|type|mode|code|node|file|log|key|role|team|unit|rate|cost|fee|tax|cap|limit|budget|scope|phase|stage|tier|bank|card|account|user|client|server|cloud|engine|service|module|gateway|portal|report|table|chart|deck|slide|cache|hub|core|bus|mesh|grid|pool|rack|disk|link|port|host|path|pipe|view|form|page|step|pod)$)/;
const EN_ER_OR_NOUN_RX =
  /^(?:server|worker|router|broker|sensor|driver|scanner|printer|reader|writer|sender|receiver|builder|loader|parser|handler|manager|operator|detector|collector|processor|controller|validator|generator|adapter|container|provider|user|owner|member|partner|vendor|sector|factor|vector|author|editor|doctor|mirror|motor|rotor|anchor|error|layer|cluster|buffer|master|leader|speaker|teacher|player|viewer|listener|caller|runner|checker|tracker|blocker|locker|mapper|wrapper|helper|carrier|solver|teller|seller|buyer|maker|taker|giver|keeper|holder|starter|stopper|timer|counter|pointer|header|footer|border|corner|center|number|letter|chapter|paper|water|winter|summer|silver|copper|timber|fiber|rubber|powder|ladder|hammer|finger|mother|father|sister|brother|daughter|minister|officer|director|governor|investor|creditor|debtor|advisor|counselor|inspector|auditor|supervisor|contractor|competitor|translator|simulator|emulator|calculator|allocator|scheduler|dispatcher|compiler|linker|debugger|profiler|formatter|crawler|scraper|indexer|planner|learner|trainer|streamer|browser|explorer|installer|updater|exporter|importer|reporter|supporter|performer|informer|transformer|reviewer|encoder|decoder|deliverer|filterer|triggerer|monitorer)$/;
const EN_ADJ_BEFORE_PLURAL_RX =
  /^(?:local|regional|central|global|internal|external|initial|final|annual|manual|serial|dual|vital|fatal|total|digital|capital|dental|rental|orbital|cold|warm|dark|bright|high|low|fast|slow|hard|soft|old|new|red|blue|raw|hot|wet|dry|full|main|real|true|open|safe|pure|free|small|large|great|clean|clear|solid|exact|equal|ready|fixed|false|other|extra|super|inner|outer|major|minor|prior|quiet|loud|aware|alive|alone|empty|heavy|deep|tight|rough|tough|sharp|plain|prime|broad|brief|proud|brave|smart|cheap|fresh|sweet|thick|young|wrong|right|early|daily|green|white|black|brown|acute|rigid|stale|dense|harsh|novel|serious|strict|optical|legacy|modern|active|passive|mobile|secure|public|private|static|dynamic|virtual|physical)$/;
const EN_VERB_CAPABLE_ADJ_HOMOGRAPH_RX =
  /^(?:total|warm|slow|wet|dry|open|free|clean|clear|equal|empty|quiet|secure|prime)$/;
const EN_NOMINAL_ATES_RX =
  /^(?:plates|gates|rates|dates|states|crates|skates|updates|debates|climates|estates|mandates|templates|candidates|certificates|aggregates|estimates|duplicates|delegates|advocates|predicates|subordinates|coordinates|syndicates|magistrates|associates|affiliates|graduates|consulates|postulates|substrates|nitrates|sulfates|phosphates|carbonates|hydrates|silicates)$/;
const EN_NOMINAL_ISES_RX =
  /^(?:sizes|prizes|enterprises|promises|premises|compromises|exercises|franchises|noises|cruises|surprises|disguises|treatises|analyses|hypotheses|syntheses|parentheses|theses|crises|bases|cases|phases|phrases|chases|leases|releases|decreases|increases|diseases|ceases|pauses|clauses|causes)$/;
const EN_NON_MANNER_LY_RX =
  /^(?:only|early|daily|weekly|monthly|yearly|hourly|quarterly|likely|unlikely|friendly|unfriendly|deadly|costly|timely|ugly|silly|lonely|lively|lovely|elderly|orderly|bodily|earthly|worldly|holy|fully|nearly|hardly|barely|merely|solely|simply|really|actually|truly|especially|particularly|generally|usually|normally|typically|mainly|mostly|largely|partly|partially)$/;
const EN_NON_VERB_ADV_IN_F1_RX =
  /^(?:today|tonight|tomorrow|yesterday|outside|inside|now|then|soon|later|early|fast|well|already|still|always|never|often|seldom|almost|away|ahead|apart|below|above|nearby|abroad|alone|enough|together|forever|everywhere|anywhere|somewhere|nowhere)$/;
const EN_SPATIAL_PARTICLE_ADV_RX =
  /^(?:here|there|up|down|out|away|in|off|on|over|back|loud|loudly|quietly)$/;
function isEnPostVerbAdvOrParticle(tok) {
  return Boolean(
    tok &&
      (EN_NON_VERB_ADV_IN_F1_RX.test(tok) ||
        EN_SPATIAL_PARTICLE_ADV_RX.test(tok) ||
        isMannerLyAdverb(tok) ||
        (/ward(?:s)?$/.test(tok) && !/^(?:award|reward|steward|coward)s?$/.test(tok)))
  );
}
function isNonVerbErOrModifier(tok) {
  return (
    /ior$/.test(tok) ||
    /^(?:major|minor|inner|outer|upper|lower|other|former|latter|super)$/.test(tok)
  );
}
function isMorphologicalEn3sgVerb(w) {
  if (!w || w.length < 6) return false;
  if (/[iy]zes$/.test(w) && !/^(?:sizes|prizes)$/.test(w)) return true;
  if (/ifies$/.test(w)) return true;
  if (w.length >= 7 && /ates$/.test(w) && !EN_NOMINAL_ATES_RX.test(w)) return true;
  if (
    w.length >= 7 &&
    /ishes$/.test(w) &&
    !/^(?:radishes|blemishes|skirmishes|fetishes|garnishes)$/.test(w)
  ) {
    return true;
  }
  return false;
}
function isMannerLyAdverb(w) {
  return Boolean(w && w.length >= 4 && isLyAdverbNotVerb(w) && !EN_NON_MANNER_LY_RX.test(w));
}
function isEnSgSubjNotPluralS(w) {
  return Boolean(
    w &&
      (!/s$/.test(w) ||
        (w.length >= 3 && /(?:ss|us|is|as|os)$/.test(w) && !/^(?:his|its|this|yes)$/.test(w)))
  );
}
function isEnMorphologicalAdj(w) {
  return Boolean(
    w &&
      (/(?:ical|tial|cial|ental|bital|rmal|rial|ual|tive|sive|ible|ous|ful|less|ory)$/.test(w) ||
        /(?:(?:[kptw]|f|(?<!^bran)d|(?<!^skir)m|(?<!^embe)ll|(?<!^(?:che|pe|nou|flou|impove))r|(?<!^(?:la|ra))v|wn|nn|(?<!^repl)en)ish|ggish|ddish|bbish|oo[a-z]+ish|ee[a-z]+ish|(?:ty|vi|ou)lish)$/.test(
          w
        ) ||
        /^(?:wary|scary|unary|olive|naive)$/.test(w) ||
        /[a-z]{3,}ary$/.test(w) ||
        ((/[a-z]{3,}able$/.test(w) || /^(?:unable|viable|usable|stable|doable)$/.test(w)) &&
          !/^(?:en|dis)able$/.test(w)) ||
        (w.length >= 5 &&
          /[bcdfghjklmnpqrstvwxz]id$/.test(w) &&
          !/(?:oid|bid|skid|slid|solid|brid|amid|chid|quid|phid|ruid|grid)$/.test(w) &&
          (!/mid$/.test(w) || /^(?:hu|ti|tu)mid$/.test(w))) ||
        (w.length >= 5 && /(?:[sp]ol|un|ul|il|al|el|an)ar$/.test(w)) ||
        (w.length >= 5 && /(?:oy|or|ur)al$/.test(w)) ||
        (w.length >= 5 &&
          /(?:[aeiou]sy|[bcdfghjklmnpqrstvwxz]ky|[bcdfghjklmnpqrstvwxz]hy|[bcdfghjklmnpqrstvwxz]zy|[bcdfghjklmnpqrstvwxz]my|nny|iny|rny|sty|lty|rty|ghty|lthy)$/.test(
            w
          )) ||
        (w.length >= 5 && /ed$/.test(w) && !/(?:eed|ead)$/.test(w)) ||
        /^(?:broken|frozen|written|chosen|stolen|hidden|spoken|driven|fallen|forgotten)$/.test(w))
  );
}
function isEnNonSubjectAdj(w) {
  return Boolean(w && (EN_ADJ_BEFORE_PLURAL_RX.test(w) || isEnMorphologicalAdj(w)));
}
function isLyAdverbNotVerb(w) {
  return Boolean(
    w && w.endsWith("ly") && !/(?:pply|iply|^re(?:ply|ly)$|^comply$|^imply$|^ally$|^fly$)$/.test(w)
  );
}
function isEnPrePluralNonVerbModifier(w) {
  if (!w) return false;
  if (isEnMorphologicalAdj(w)) return true;
  if (
    w.length >= 5 &&
    /(?:[bcdfghjklmnpqrstvwxz]|qu|u)ent$/.test(w) &&
    !/(?:ment|vent|sent)$/.test(w) &&
    !/^(?:relent|repent|patent|frequent)$/.test(w)
  ) {
    return true;
  }
  if (w.length >= 5 && /ic$/.test(w) && !/^(?:mimic|panic|picnic|frolic|traffic)$/.test(w)) {
    return true;
  }
  if (
    w.length >= 5 &&
    /ile$/.test(w) &&
    !/(?:mpile|file|oncile|evile|xile|guile|smile)$/.test(w)
  ) {
    return true;
  }
  if (w.length >= 6 && /(?:plex|vex)$/.test(w)) {
    return true;
  }
  if (
    w.length >= 5 &&
    /[bcdfghjklmnpqrstvwxz]id$/.test(w) &&
    !/(?:bid|skid|slid|avoid|forbid)$/.test(w)
  ) {
    return true;
  }
  if (w.length >= 5 && /(?:ol|un|ul|il|al|el|an|in)ar$/.test(w)) {
    return true;
  }
  return false;
}
function isPlausibleUnlistedEnPluralVerb(tok, prevTok, nextTok, cl, idx) {
  if (!tok || tok.length < 3 || tok.endsWith("s") || idx < 1) return false;
  if (
    STOPWORDS.has(tok) ||
    NP_PREP_BOUNDARY_RX.test(tok) ||
    EN_NP_DET_RESET_RX.test(tok) ||
    OHNE_COORD_CONJ_RX.test(tok) ||
    NEGATION_MARKERS.has(tok) ||
    COPULA_AUX_RX.test(tok) ||
    EN_MODAL_RX.test(tok) ||
    EN_DO_AUX_RX.test(tok) ||
    EN_AUX_MODAL_BEFORE_NEG_RX.test(tok) ||
    EN_CONTRACTION_NEG_VERB_RX.test(tok)
  ) {
    return false;
  }
  if (
    isEnNonSubjectAdj(tok) ||
    isEnPrePluralNonVerbModifier(tok) ||
    EN_NON_VERB_BASE_NOUN_RX.test(tok) ||
    EN_ER_OR_NOUN_RX.test(tok) ||
    isNonVerbErOrModifier(tok) ||
    isEnPostVerbAdvOrParticle(tok) ||
    isLyAdverbNotVerb(tok)
  ) {
    return false;
  }
  if (
    !EN_VERBAL_MENT_RX.test(tok) &&
    /(?:ment|tion|sion|ness|ity|ship|ing|ic|ive|ble|ous|ful|less|um|us|is|as|os|age|ure|[a-z]{3,}ary|[a-z]{2,}ory|[a-z]{2,}ery|[a-z]{2,}ury|[bcdfghjklmnpqrstvwxz]try|ty|cy|sy|gy|my|ny|py|hy|ent|ant|ile|ex|id|ar)$/.test(
      tok
    ) &&
    !/(?:ply|rely|ate|ize|yze|ify|ish)$/.test(tok)
  ) {
    return false;
  }
  const prevIsPluralSubj =
    EN_IRREGULAR_PLURAL_SUBJ_RX.test(prevTok) ||
    /^(?:they|we|you)$/.test(prevTok) ||
    (/[^s]s$/.test(prevTok) && !/(?:us|is|as|os|this)$/.test(prevTok));
  if (!prevIsPluralSubj) return false;
  if (
    Array.isArray(cl) &&
    cl
      .slice(0, idx)
      .some(
        (bw, bIdx) =>
          COPULA_AUX_RX.test(bw) ||
          isEnAuxModalBeforeNegAt(cl, bIdx) ||
          EN_CONTRACTION_NEG_VERB_RX.test(bw) ||
          FINITE_CLAUSE_VERB_RX.test(bw) ||
          EN_UNAMBIGUOUS_VERB_RX.test(bw) ||
          (CLAUSE_VERB_BASE_RX.test(bw) && !bw.endsWith("s"))
      )
  ) {
    return false;
  }
  if (
    nextTok &&
    (COPULA_AUX_RX.test(nextTok) ||
      EN_MODAL_RX.test(nextTok) ||
      EN_DO_AUX_RX.test(nextTok) ||
      EN_CONTRACTION_NEG_VERB_RX.test(nextTok))
  ) {
    return false;
  }
  return (
    !nextTok ||
    NP_PREP_BOUNDARY_RX.test(nextTok) ||
    EN_NP_DET_RESET_RX.test(nextTok) ||
    STOPWORDS.has(nextTok) ||
    OHNE_COORD_CONJ_RX.test(nextTok) ||
    isEnPostVerbAdvOrParticle(nextTok) ||
    isLyAdverbNotVerb(nextTok) ||
    !nextTok.endsWith("s")
  );
}
const EN_SUBORD_BOUNDARY_RX =
  /^(?:where|when|while|whereas|because|if|unless|although|though|since|until)$/;
const EN_REL_PRON_BOUNDARY_RX = /^(?:that|which|who|whom|whose)$/;
function isRelOrSubordBoundaryAt(cl, k, anchorIdx, capSlice = null) {
  const tok = cl[k];
  if (!tok) return false;
  if (EN_SUBORD_BOUNDARY_RX.test(tok)) return k > anchorIdx;
  if (EN_REL_PRON_BOUNDARY_RX.test(tok) && k >= anchorIdx + 2) {
    const prevTok = cl[k - 1] || "";
    if (tok !== "that") return true;
    if (
      !NP_PREP_BOUNDARY_RX.test(prevTok) &&
      !OHNE_COORD_CONJ_RX.test(prevTok) &&
      !COPULA_AUX_RX.test(prevTok) &&
      cl.slice(k + 1).some(
        (aw, aIdx) =>
          COPULA_AUX_RX.test(aw) ||
          isEnAuxModalBeforeNegAt(cl, k + 1 + aIdx, capSlice) ||
          EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
          FINITE_CLAUSE_VERB_RX.test(aw) ||
          EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
          CLAUSE_VERB_BASE_RX.test(aw) ||
          isMorphologicalEn3sgVerb(aw)
      )
    ) {
      return true;
    }
  }
  return false;
}
function findEnRelClauseEnd(tokens, relIdx, claimContext = null, capSlice = null) {
  const relTok = tokens[relIdx];
  if (!relTok || !EN_REL_PRON_BOUNDARY_RX.test(relTok) || relIdx < 1 || relIdx >= tokens.length - 1) {
    return -1;
  }
  const prevTok = tokens[relIdx - 1] || "";
  if (
    !prevTok ||
    NP_PREP_BOUNDARY_RX.test(prevTok) ||
    OHNE_COORD_CONJ_RX.test(prevTok) ||
    EN_NP_DET_RESET_RX.test(prevTok) ||
    COPULA_AUX_RX.test(prevTok) ||
    EN_MODAL_RX.test(prevTok) ||
    isEnAuxModalBeforeNegAt(tokens, relIdx - 1, capSlice) ||
    EN_UNAMBIGUOUS_VERB_RX.test(prevTok) ||
    (FINITE_CLAUSE_VERB_RX.test(prevTok) && !CLAUSE_VERB_BASE_RX.test(prevTok)) ||
    (STOPWORDS.has(prevTok) && !CLAUSE_VERB_BASE_RX.test(prevTok))
  ) {
    return -1;
  }
  const tail = tokens.slice(relIdx + 1);
  const tailCap = capSlice ? capSlice.slice(relIdx + 1) : null;
  if (tail.length === 0) return -1;
  const prevIsPluralMorph =
    EN_IRREGULAR_PLURAL_SUBJ_RX.test(prevTok) ||
    (/[^s]s$/.test(prevTok) && !/(?:us|is|as|os|this)$/.test(prevTok));
  const t0 = tail[0] || "";
  const t1 = tail[1] || "";
  const t0LooksLikePlNoun =
    relTok === "that" &&
    /[^s]s$/.test(t0) &&
    !/(?:us|is|as|os|this)$/.test(t0) &&
    !isMorphologicalEn3sgVerb(t0) &&
    !EN_UNAMBIGUOUS_VERB_RX.test(t0) &&
    !FINITE_CLAUSE_VERB_RX.test(t0);
  const t0IsKnownVerb =
    COPULA_AUX_RX.test(t0) ||
    isEnAuxModalBeforeNegAt(tail, 0, tailCap) ||
    EN_CONTRACTION_NEG_VERB_RX.test(t0) ||
    FINITE_CLAUSE_VERB_RX.test(t0) ||
    EN_UNAMBIGUOUS_VERB_RX.test(t0) ||
    isMorphologicalEn3sgVerb(t0) ||
    isEnWantOrNeedToInfinitiveAt(tail, 0, tailCap) ||
    (CLAUSE_VERB_BASE_RX.test(t0) && !t0LooksLikePlNoun);
  const t0IsUnlistedEdVerb =
    t0.length >= 5 &&
    /ed$/.test(t0) &&
    !EN_NON_VERB_ED_RX.test(t0) &&
    !STOPWORDS.has(t0);
  const t0IsUnlistedPluralRelVerb =
    prevIsPluralMorph &&
    !t0.endsWith("s") &&
    isPlausibleUnlistedEnPluralVerb(t0, prevTok, t1, [prevTok, ...tail], 1);
  const t0IsSubjectGapVerb = t0IsKnownVerb || t0IsUnlistedEdVerb || t0IsUnlistedPluralRelVerb;

  const isTailRelVerb = (t, idx) =>
    COPULA_AUX_RX.test(t) ||
    isEnAuxModalBeforeNegAt(tail, idx, tailCap) ||
    /^(?:been|being)$/.test(t) ||
    EN_CONTRACTION_NEG_VERB_RX.test(t) ||
    FINITE_CLAUSE_VERB_RX.test(t) ||
    EN_UNAMBIGUOUS_VERB_RX.test(t) ||
    isMorphologicalEn3sgVerb(t) ||
    (CLAUSE_VERB_BASE_RX.test(t) && (idx === 0 || tail[idx - 1] !== "to")) ||
    (t.length >= 5 &&
      /ed$/.test(t) &&
      !EN_NON_VERB_ED_RX.test(t) &&
      !STOPWORDS.has(t) &&
      !EN_NP_DET_RESET_RX.test(tail[idx - 1] || "") &&
      !isLyAdverbNotVerb(tail[idx - 1] || "")) ||
    (idx >= 1 && isPlausibleUnlistedEnPluralVerb(t, tail[idx - 1] || "", tail[idx + 1] || "", tail, idx));

  const firstRelVerbIdx = t0IsSubjectGapVerb
    ? 0
    : tail.findIndex((t, idx) => isTailRelVerb(t, idx));
  if (firstRelVerbIdx < 0) return -1;

  const resumedIdx = tail.findIndex((t, idx) => {
    if (idx <= firstRelVerbIdx) return false;
    const prevT = tail[idx - 1] || "";
    if (prevT === "to") return false;
    if (OHNE_COORD_CONJ_RX.test(prevT)) return false;
    if (
      (isEnAuxModalBeforeNegAt(tail, idx - 1, tailCap) ||
        EN_CONTRACTION_NEG_VERB_RX.test(prevT) ||
        /^(?:not|never)$/.test(prevT)) &&
      /^(?:be|been|being|have)$/.test(t)
    ) {
      return false;
    }
    if (
      idx === firstRelVerbIdx + 1 &&
      CLAUSE_VERB_BASE_RX.test(t) &&
      t.endsWith("s") &&
      !isMorphologicalEn3sgVerb(t) &&
      (EN_UNAMBIGUOUS_VERB_RX.test(tail[firstRelVerbIdx] || "") ||
        FINITE_CLAUSE_VERB_RX.test(tail[firstRelVerbIdx] || "") ||
        CLAUSE_VERB_BASE_RX.test(tail[firstRelVerbIdx] || ""))
    ) {
      return false;
    }
    let detInRelBeforeIdx = -1;
    for (let k = firstRelVerbIdx + 1; k < idx; k++) {
      const pw = tail[k] || "";
      if (EN_NP_DET_RESET_RX.test(pw)) {
        detInRelBeforeIdx = k;
      } else if (
        /[^s]s$/.test(pw) ||
        EN_IRREGULAR_PLURAL_SUBJ_RX.test(pw) ||
        NP_PREP_BOUNDARY_RX.test(pw) ||
        OHNE_COORD_CONJ_RX.test(pw) ||
        COPULA_AUX_RX.test(pw) ||
        FINITE_CLAUSE_VERB_RX.test(pw) ||
        EN_UNAMBIGUOUS_VERB_RX.test(pw) ||
        EN_MODAL_RX.test(pw) ||
        EN_DO_AUX_RX.test(pw) ||
        EN_CONTRACTION_NEG_VERB_RX.test(pw)
      ) {
        detInRelBeforeIdx = -1;
      }
    }
    const isDetObjAdjunctInRel =
      !t.endsWith("s") &&
      (EN_NP_DET_RESET_RX.test(prevT) ||
        (detInRelBeforeIdx >= 0 &&
          tail
            .slice(detInRelBeforeIdx + 1, idx)
            .every(
              (pw) =>
                EN_ADJ_BEFORE_PLURAL_RX.test(pw) ||
                isEnNonSubjectAdj(pw) ||
                isEnPrePluralNonVerbModifier(pw) ||
                STOPWORDS.has(pw)
            )));
    if (
      COPULA_AUX_RX.test(t) ||
      isEnAuxModalBeforeNegAt(tail, idx, tailCap) ||
      EN_CONTRACTION_NEG_VERB_RX.test(t) ||
      FINITE_CLAUSE_VERB_RX.test(t) ||
      EN_UNAMBIGUOUS_VERB_RX.test(t) ||
      isMorphologicalEn3sgVerb(t) ||
      (CLAUSE_VERB_BASE_RX.test(t) &&
        (!t.endsWith("s") || !prevIsPluralMorph) &&
        !isDetObjAdjunctInRel)
    ) {
      return true;
    }
    if (
      prevIsPluralMorph &&
      !t.endsWith("s") &&
      isPlausibleUnlistedEnPluralVerb(
        t,
        prevTok,
        tail[idx + 1] || "",
        [prevTok, ...tail.slice(idx)],
        1
      )
    ) {
      return true;
    }
    const nextT = tail[idx + 1] || "";
    if (
      prevIsPluralMorph &&
      !t.endsWith("s") &&
      nextT.length >= 3 &&
      /[^s]s$/.test(nextT) &&
      !STOPWORDS.has(nextT) &&
      !NP_PREP_BOUNDARY_RX.test(nextT) &&
      !OHNE_COORD_CONJ_RX.test(nextT) &&
      !NEGATION_MARKERS.has(nextT) &&
      !isMorphologicalEn3sgVerb(nextT) &&
      !CLAUSE_VERB_BASE_RX.test(nextT) &&
      !EN_UNAMBIGUOUS_VERB_RX.test(nextT) &&
      !COPULA_AUX_RX.test(nextT) &&
      !FINITE_CLAUSE_VERB_RX.test(nextT) &&
      !EN_MODAL_RX.test(nextT) &&
      !isEnAuxModalBeforeNegAt(tail, idx + 1, tailCap) &&
      !EN_CONTRACTION_NEG_VERB_RX.test(nextT) &&
      !isEnPostVerbAdvOrParticle(nextT) &&
      !isLyAdverbNotVerb(nextT) &&
      isPlausibleUnlistedEnPluralVerb(
        t,
        prevTok,
        "",
        [prevTok, ...tail.slice(idx)],
        1
      ) &&
      !(
        claimContext &&
        (claimConfirmsWordIsPluralNoun(claimContext, t) ||
          claimPairFollowedByPred(claimContext, t, nextT) ||
          (claimContext.claimWordSet?.has(t) && claimConfirmsWordNotFiniteVerb(claimContext, t)))
      ) &&
      !tail.slice(idx + 1).some(
        (aw, aIdx) =>
          COPULA_AUX_RX.test(aw) ||
          isEnAuxModalBeforeNegAt(tail, idx + 1 + aIdx, tailCap) ||
          EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
          FINITE_CLAUSE_VERB_RX.test(aw) ||
          EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
          (CLAUSE_VERB_BASE_RX.test(aw) && !aw.endsWith("s")) ||
          isMorphologicalEn3sgVerb(aw)
      )
    ) {
      return true;
    }
    if (
      prevIsPluralMorph &&
      !t.endsWith("s") &&
      isEnStopwordOrAmbigBaseVerbAt(tail, idx, tailCap) &&
      !NP_PREP_BOUNDARY_RX.test(prevT) &&
      !EN_NP_DET_RESET_RX.test(prevT) &&
      !isEnAuxModalBeforeNegAt(tail, idx - 1, tailCap) &&
      !EN_CONTRACTION_NEG_VERB_RX.test(prevT) &&
      !/^(?:not|never)$/.test(prevT) &&
      isEnValidTransitiveObjFollowAt(tail, idx, tailCap) &&
      !(
        claimContext &&
        (claimConfirmsWordIsPluralNoun(claimContext, t) ||
          claimPairFollowedByPred(claimContext, t, nextT) ||
          (claimContext.claimWordSet?.has(t) && claimConfirmsWordNotFiniteVerb(claimContext, t)))
      ) &&
      (() => {
        const postObjStart = isEnWantOrNeedToInfinitiveAt(tail, idx, tailCap) ? idx + 3 : idx + 1;
        return !tail.slice(postObjStart).some(
          (aw, aIdx) =>
            COPULA_AUX_RX.test(aw) ||
            isEnAuxModalBeforeNegAt(tail, postObjStart + aIdx, tailCap) ||
            EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
            FINITE_CLAUSE_VERB_RX.test(aw) ||
            EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
            (CLAUSE_VERB_BASE_RX.test(aw) && !aw.endsWith("s")) ||
            isMorphologicalEn3sgVerb(aw)
        );
      })()
    ) {
      return true;
    }
    if (
      prevIsPluralMorph &&
      !t.endsWith("s") &&
      isEnHomographTransitiveBaseVerbAt(tail, idx, prevTok, tailCap, claimContext, firstRelVerbIdx + 1)
    ) {
      return true;
    }
    const isRelPhrasalObj =
      EN_PHRASAL_PARTICLE_RX.test(nextT) &&
      (isEnPhrasalAdvFollowAt(tail, idx, tailCap) ||
        (idx + 2 < tail.length && isEnValidDirectObjNpAt(tail, idx + 2, tailCap)));
    if (
      prevIsPluralMorph &&
      !t.endsWith("s") &&
      !(tailCap && tailCap[idx]) &&
      !STOPWORDS.has(t) &&
      (!isEnClosedNonVerbFuncWord(t) || (isRelPhrasalObj && EN_SPATIAL_PARTICLE_ADV_RX.test(t))) &&
      !NP_PREP_BOUNDARY_RX.test(prevT) &&
      !EN_NP_DET_RESET_RX.test(prevT) &&
      !OHNE_COORD_CONJ_RX.test(prevT) &&
      !EN_MODAL_RX.test(prevT) &&
      !isEnAuxModalBeforeNegAt(tail, idx - 1, tailCap) &&
      !EN_CONTRACTION_NEG_VERB_RX.test(prevT) &&
      !/^(?:not|never)$/.test(prevT) &&
      !NP_PREP_BOUNDARY_RX.test(t) &&
      !EN_NP_DET_RESET_RX.test(t) &&
      !OHNE_COORD_CONJ_RX.test(t) &&
      !NEGATION_MARKERS.has(t) &&
      !COPULA_AUX_RX.test(t) &&
      !EN_MODAL_RX.test(t) &&
      !EN_DO_AUX_RX.test(t) &&
      !EN_CONTRACTION_NEG_VERB_RX.test(t) &&
      !EN_SUBORD_BOUNDARY_RX.test(t) &&
      !EN_REL_PRON_BOUNDARY_RX.test(t) &&
      !EN_NON_VERB_BASE_NOUN_RX.test(t) &&
      !EN_ER_OR_NOUN_RX.test(t) &&
      !isNonVerbErOrModifier(t) &&
      !isLyAdverbNotVerb(t) &&
      !EN_NON_VERB_ADV_IN_F1_RX.test(t) &&
      !/(?:tion|sion|ness|ity|[a-z]{3,}ship|[aeiouy][a-z]*ing|ic|ous|ful|less|um|us|is|as|os)$/.test(
        t
      ) &&
      (!t.endsWith("ment") || EN_VERBAL_MENT_RX.test(t)) &&
      !(t.endsWith("ed") && !EN_STOPWORD_BASE_VERB_RX.test(t)) &&
      !(/(?:er|or)$/.test(t) && (EN_ER_OR_NOUN_RX.test(t) || /(?:ator|itor)$/.test(t) || isNonVerbErOrModifier(t))) &&
      isEnValidTransitiveObjFollowAt(tail, idx, tailCap) &&
      (!isEnPostVerbAdvOrParticle(t) || isRelPhrasalObj) &&
      !isEnModifierNotTransitiveVerb(t, nextT, claimContext, prevTok) &&
      !(
        claimContext &&
        (claimConfirmsWordIsPluralNoun(claimContext, t) ||
          claimPairFollowedByPred(claimContext, t, nextT) ||
          (claimContext.claimWordSet?.has(t) && claimConfirmsWordNotFiniteVerb(claimContext, t)))
      ) &&
      (() => {
        const postObjStart = isEnWantOrNeedToInfinitiveAt(tail, idx, tailCap)
          ? idx + 3
          : isRelPhrasalObj
            ? idx + 2
            : idx + 1;
        return !tail.slice(postObjStart).some(
          (aw, aIdx) => {
            if (
              COPULA_AUX_RX.test(aw) ||
              isEnAuxModalBeforeNegAt(tail, postObjStart + aIdx, tailCap) ||
              EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
              FINITE_CLAUSE_VERB_RX.test(aw) ||
              EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
              isMorphologicalEn3sgVerb(aw)
            ) {
              return true;
            }
            if (CLAUSE_VERB_BASE_RX.test(aw) && !aw.endsWith("s")) {
              const absIdx = postObjStart + aIdx;
              if (absIdx > postObjStart && NP_PREP_BOUNDARY_RX.test(tail[absIdx - 1] || "")) {
                return false;
              }
              return !isEnObjCompoundSlotAt(tail, absIdx, postObjStart, tail.length, tailCap);
            }
            return false;
          }
        );
      })()
    ) {
      return true;
    }
    if (
      prevIsPluralMorph &&
      !t.endsWith("s") &&
      EN_VERB_CAPABLE_ADJ_HOMOGRAPH_RX.test(t) &&
      !NP_PREP_BOUNDARY_RX.test(prevT) &&
      !EN_NP_DET_RESET_RX.test(prevT) &&
      (EN_NP_DET_RESET_RX.test(nextT) ||
        ((nextT.length >= 2 || /^\d+$/.test(nextT)) &&
          !STOPWORDS.has(nextT) &&
          !NP_PREP_BOUNDARY_RX.test(nextT) &&
          !OHNE_COORD_CONJ_RX.test(nextT) &&
          !NEGATION_MARKERS.has(nextT) &&
          !COPULA_AUX_RX.test(nextT) &&
          !FINITE_CLAUSE_VERB_RX.test(nextT) &&
          !EN_MODAL_RX.test(nextT) &&
          !isEnAuxModalBeforeNegAt(tail, idx + 1, tailCap) &&
          !EN_CONTRACTION_NEG_VERB_RX.test(nextT))) &&
      !(
        claimContext &&
        (claimConfirmsWordIsPluralNoun(claimContext, t) ||
          claimPairFollowedByPred(claimContext, t, nextT) ||
          (claimContext.claimWordSet?.has(t) && claimConfirmsWordNotFiniteVerb(claimContext, t)))
      ) &&
      !tail.slice(idx + 1).some(
        (aw, aIdx) =>
          COPULA_AUX_RX.test(aw) ||
          isEnAuxModalBeforeNegAt(tail, idx + 1 + aIdx, tailCap) ||
          EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
          FINITE_CLAUSE_VERB_RX.test(aw) ||
          EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
          (CLAUSE_VERB_BASE_RX.test(aw) && !aw.endsWith("s"))
      )
    ) {
      return true;
    }
    return false;
  });

  if (relTok === "that" && !t0IsSubjectGapVerb) {
    const canCollapseNonSubjectThat =
      resumedIdx >= 0 ||
      Boolean(claimContext && claimConfirmsWordIsPluralNoun(claimContext, prevTok)) ||
      (firstRelVerbIdx === 1 &&
        !CLAUSE_VERB_BASE_RX.test(prevTok) &&
        !EN_UNAMBIGUOUS_VERB_RX.test(prevTok) &&
        prevIsPluralMorph &&
        firstRelVerbIdx === tail.length - 1);
    if (!canCollapseNonSubjectThat) return -1;
  }

  return resumedIdx >= 0 ? relIdx + 1 + resumedIdx : tokens.length;
}
function collapseEnRelClauses(tokens, capSlice = null, claimContext = null) {
  if (!Array.isArray(tokens) || tokens.length < 3) {
    return {
      tokens: Array.isArray(tokens) ? tokens : [],
      cap: capSlice,
      keptIndices: Array.isArray(tokens) ? tokens.map((_, idx) => idx) : [],
    };
  }
  const outTokens = [];
  const outCap = capSlice ? [] : null;
  const keptIndices = [];
  let idx = 0;
  while (idx < tokens.length) {
    if (EN_REL_PRON_BOUNDARY_RX.test(tokens[idx])) {
      const endIdx = findEnRelClauseEnd(tokens, idx, claimContext, capSlice);
      if (endIdx > idx) {
        idx = endIdx;
        continue;
      }
    }
    outTokens.push(tokens[idx]);
    if (outCap) outCap.push(Boolean(capSlice[idx]));
    keptIndices.push(idx);
    idx++;
  }
  return { tokens: outTokens, cap: outCap, keptIndices };
}
function extractMainClauseAfter(afterTokens, afterCap = null) {
  if (!Array.isArray(afterTokens) || afterTokens.length === 0) {
    return afterCap ? { tokens: [], cap: [] } : [];
  }
  const relIdx = afterTokens.findIndex(
    (t) => EN_REL_PRON_BOUNDARY_RX.test(t) || EN_SUBORD_BOUNDARY_RX.test(t)
  );
  if (relIdx < 0) return afterCap ? { tokens: afterTokens, cap: afterCap } : afterTokens;
  const head = afterTokens.slice(0, relIdx);
  const headCap = afterCap ? afterCap.slice(0, relIdx) : null;
  const tail = afterTokens.slice(relIdx + 1);
  const tailCap = afterCap ? afterCap.slice(relIdx + 1) : null;
  const firstRelVerbIdx = tail.findIndex(
    (t, idx) =>
      COPULA_AUX_RX.test(t) ||
      isEnAuxModalBeforeNegAt(tail, idx, tailCap) ||
      /^(?:been|being)$/.test(t) ||
      EN_CONTRACTION_NEG_VERB_RX.test(t) ||
      FINITE_CLAUSE_VERB_RX.test(t) ||
      EN_UNAMBIGUOUS_VERB_RX.test(t) ||
      CLAUSE_VERB_BASE_RX.test(t) ||
      /ed$/.test(t)
  );
  if (firstRelVerbIdx >= 0) {
    const headLast = head[head.length - 1] || "";
    const headHasPluralSubj =
      EN_IRREGULAR_PLURAL_SUBJ_RX.test(headLast) ||
      (/[^s]s$/.test(headLast) && !/(?:us|is|as|os|this)$/.test(headLast));
    const resumedIdx = tail.findIndex((t, idx) => {
      if (idx <= firstRelVerbIdx) return false;
      if (
        COPULA_AUX_RX.test(t) ||
        isEnAuxModalBeforeNegAt(tail, idx, tailCap) ||
        EN_CONTRACTION_NEG_VERB_RX.test(t)
      ) {
        return true;
      }
      if (headHasPluralSubj && !t.endsWith("s")) {
        if (FINITE_CLAUSE_VERB_RX.test(t) || EN_UNAMBIGUOUS_VERB_RX.test(t) || CLAUSE_VERB_BASE_RX.test(t)) {
          return true;
        }
        if (
          isPlausibleUnlistedEnPluralVerb(
            t,
            headLast,
            tail[idx + 1] || "",
            [...head, ...tail.slice(idx)],
            head.length
          )
        ) {
          return true;
        }
      }
      return false;
    });
    if (resumedIdx >= 0) {
      const mergedToks = [...head, ...tail.slice(resumedIdx)];
      return afterCap ? { tokens: mergedToks, cap: [...headCap, ...tailCap.slice(resumedIdx)] } : mergedToks;
    }
  }
  return afterCap ? { tokens: head, cap: headCap } : head;
}
function claimPairFollowedByPred(claimContext, modW, headW) {
  const clauses = claimContext?.claimVerbCheckClauses;
  const clauseCaps = claimContext?.claimVerbCheckClauseCaps;
  if (!Array.isArray(clauses) || clauses.length === 0 || !modW || !headW) return false;
  return clauses.some((cl, clIdx) => {
    const clCap = clauseCaps?.[clIdx] || null;
    return cl.some((cw, idx) => {
      if (cw !== modW || cl[idx + 1] !== headW) return false;
      const extracted = extractMainClauseAfter(cl.slice(idx + 1), clCap ? clCap.slice(idx + 1) : null);
      const afterMain = clCap ? extracted.tokens : extracted;
      const afterMainCap = clCap ? extracted.cap : null;
      return afterMain.some((aw, aIdx) => {
        if (aIdx === 0 || afterMain[aIdx - 1] === "to") return false;
        const prevAw = afterMain[aIdx - 1] || "";
        const prevBeforeMod = idx > 0 ? cl[idx - 1] || "" : "";
        const modPrecededByPlural =
          EN_IRREGULAR_PLURAL_SUBJ_RX.test(prevBeforeMod) ||
          /^(?:they|we|you)$/.test(prevBeforeMod) ||
          (/^[a-z].*[^s]s$/.test(prevBeforeMod) && !/(?:us|is|as|os|this)$/.test(prevBeforeMod));
        const isBareObjHeadBaseSlot =
          !aw.endsWith("s") &&
          modPrecededByPlural &&
          !modW.endsWith("s") &&
          !headW.endsWith("s") &&
          (aIdx === 1 || EN_NP_DET_RESET_RX.test(headW)) &&
          isEnObjCompoundSlotAt(afterMain, aIdx, 0, afterMain.length, afterMainCap);
        const noModBoundaryBeforeAw = !afterMain.slice(0, aIdx).some(
          (pw) =>
            NP_PREP_BOUNDARY_RX.test(pw) ||
            OHNE_COORD_CONJ_RX.test(pw) ||
            EN_NP_DET_RESET_RX.test(pw) ||
            COPULA_AUX_RX.test(pw) ||
            FINITE_CLAUSE_VERB_RX.test(pw) ||
            EN_MODAL_RX.test(pw) ||
            EN_UNAMBIGUOUS_VERB_RX.test(pw) ||
            /[^s]s$/.test(pw) ||
            EN_IRREGULAR_PLURAL_SUBJ_RX.test(pw)
        );
        const isObjHeadSlotEnd =
          aIdx === afterMain.length - 1 ||
          isEnClauseEndAdvOrTemporalTailAt(afterMain, aIdx + 1, afterMain.length, afterMainCap);
        const isValidBaseVerbAw =
          CLAUSE_VERB_BASE_RX.test(aw) &&
          (!aw.endsWith("s")
            ? !isBareObjHeadBaseSlot
            : !EN_PHRASAL_PARTICLE_RX.test(prevAw) &&
              !NP_PREP_BOUNDARY_RX.test(prevAw) &&
              !EN_NP_DET_RESET_RX.test(prevAw) &&
              isEnSgSubjNotPluralS(prevAw) &&
              !(modPrecededByPlural && noModBoundaryBeforeAw && isObjHeadSlotEnd));
        if (
          COPULA_AUX_RX.test(aw) ||
          isEnAuxModalBeforeNegAt(afterMain, aIdx, afterMainCap) ||
          EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
          FINITE_CLAUSE_VERB_RX.test(aw) ||
          EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
          isValidBaseVerbAw
        ) {
          return true;
        }
        return isPlausibleUnlistedEnPluralVerb(
          aw,
          afterMain[aIdx - 1] || "",
          afterMain[aIdx + 1] || "",
          [...cl.slice(0, idx + 1), ...afterMain],
          idx + 1 + aIdx
        );
      });
    });
  });
}
function claimUsesPluralBaseVerb(claimContext, w) {
  const clauses = claimContext?.claimVerbCheckClauses;
  const clauseCaps = claimContext?.claimVerbCheckClauseCaps;
  if (!Array.isArray(clauses) || clauses.length === 0 || !w || w.endsWith("s")) return false;
  const MODAL_OR_DO_RX = /^(?:can|could|may|might|must|shall|should|would|will|do)$/;
  return clauses.some((rawCl, clIdx) => {
    const rawCap = clauseCaps?.[clIdx] || null;
    const collapsed = collapseEnRelClauses(rawCl, rawCap, null);
    const cl = collapsed.tokens;
    const clCap = collapsed.cap;
    return cl.some((cw, idx) => {
      if (cw !== w || idx < 1) return false;
      let subjIdx = idx - 1;
      while (
        subjIdx >= 1 &&
        (/^(?:often|always|seldom|sometimes|also|just|even|already|still|now|then)$/.test(
          cl[subjIdx] || ""
        ) ||
          isLyAdverbNotVerb(cl[subjIdx] || ""))
      ) {
        subjIdx--;
      }
      const prevCw = cl[subjIdx] || "";
      const prevIsPluralSubj =
        EN_IRREGULAR_PLURAL_SUBJ_RX.test(prevCw) ||
        /^(?:they|we|you)$/.test(prevCw) ||
        (/[^s]s$/.test(prevCw) && !/(?:us|is|as|os|this)$/.test(prevCw));
      const prevIsModalOrDo =
        MODAL_OR_DO_RX.test(prevCw) &&
        subjIdx >= 1 &&
        (prevCw !== "may" || isEnModalPredicateAt(cl, subjIdx, clCap));
      if (!prevIsPluralSubj && !prevIsModalOrDo) return false;
      if (
        cl
          .slice(0, subjIdx)
          .some(
            (bw, bIdx) =>
              COPULA_AUX_RX.test(bw) ||
              isEnAuxModalBeforeNegAt(cl, bIdx, clCap) ||
              EN_CONTRACTION_NEG_VERB_RX.test(bw) ||
              FINITE_CLAUSE_VERB_RX.test(bw) ||
              EN_UNAMBIGUOUS_VERB_RX.test(bw)
          )
      ) {
        return false;
      }
      const extracted = extractMainClauseAfter(cl.slice(idx + 1), clCap ? clCap.slice(idx + 1) : null);
      const afterMain = clCap ? extracted.tokens : extracted;
      const afterMainCap = clCap ? extracted.cap : null;
      if (afterMain.length === 0) return false;
      const hasLaterPred = afterMain.some(
        (aw, aIdx) =>
          COPULA_AUX_RX.test(aw) ||
          isEnAuxModalBeforeNegAt(afterMain, aIdx, afterMainCap) ||
          EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
          FINITE_CLAUSE_VERB_RX.test(aw) ||
          EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
          (CLAUSE_VERB_BASE_RX.test(aw) &&
            !(
              prevIsPluralSubj &&
              (aw.endsWith("s")
                ? !afterMain.slice(0, aIdx).some(
                    (pw) =>
                      NP_PREP_BOUNDARY_RX.test(pw) ||
                      OHNE_COORD_CONJ_RX.test(pw) ||
                      EN_NP_DET_RESET_RX.test(pw) ||
                      COPULA_AUX_RX.test(pw) ||
                      FINITE_CLAUSE_VERB_RX.test(pw) ||
                      EN_MODAL_RX.test(pw) ||
                      EN_UNAMBIGUOUS_VERB_RX.test(pw) ||
                      /[^s]s$/.test(pw) ||
                      EN_IRREGULAR_PLURAL_SUBJ_RX.test(pw)
                  ) &&
                  (aIdx === afterMain.length - 1 ||
                    isEnClauseEndAdvOrTemporalTailAt(afterMain, aIdx + 1, afterMain.length, afterMainCap))
                : aIdx >= 1 &&
                  afterMain[aIdx - 1] !== "to" &&
                  isEnObjCompoundSlotAt(afterMain, aIdx, 0, afterMain.length, afterMainCap))
            )) ||
          isPlausibleUnlistedEnPluralVerb(
            aw,
            aIdx > 0 ? afterMain[aIdx - 1] : "",
            afterMain[aIdx + 1] || "",
            [...cl.slice(0, idx + 1), ...afterMain],
            idx + 1 + aIdx
          )
      );
      return !hasLaterPred;
    });
  });
}
function isEnModifierNotTransitiveVerb(w, nextW, claimContext, prevW = "") {
  if (!w) return false;
  const claimHasSvoVerb = Boolean(
    claimContext?.claimWordSet?.has(w) &&
      !claimConfirmsWordIsPluralNoun(claimContext, w) &&
      claimUsesPluralBaseVerb(claimContext, w) &&
      !claimPairFollowedByPred(claimContext, w, nextW)
  );
  if (isEnPrePluralNonVerbModifier(w)) {
    if (claimHasSvoVerb) return false;
    return true;
  }
  if (EN_ADJ_BEFORE_PLURAL_RX.test(w)) {
    if (claimHasSvoVerb) return false;
    if (
      EN_VERB_CAPABLE_ADJ_HOMOGRAPH_RX.test(w) &&
      claimContext &&
      (!claimContext.claimWordSet?.has(w) ||
        claimUsesWordAsFiniteVerb(claimContext, `${w}s`) === true ||
        claimContext.claimWordSet?.has(`${w}ed`) ||
        claimContext.claimWordSet?.has(`${w}d`))
    ) {
      return false;
    }
    return true;
  }
  if (
    claimContext &&
    !CLAUSE_VERB_BASE_RX.test(w) &&
    !EN_UNAMBIGUOUS_VERB_RX.test(w) &&
    claimContext.claimWordSet?.has(w) &&
    (claimConfirmsWordIsPluralNoun(claimContext, w) ||
      claimPairFollowedByPred(claimContext, w, nextW))
  ) {
    return true;
  }
  return false;
}
function claimConfirmsWordNotFiniteVerb(claimContext, w) {
  const clauses = claimContext?.claimVerbCheckClauses;
  const clauseCaps = claimContext?.claimVerbCheckClauseCaps;
  if (!Array.isArray(clauses) || clauses.length === 0 || !w) return false;
  return clauses.some((rawCl, clIdx) => {
    const rawCap = clauseCaps?.[clIdx] || null;
    const collapsed = collapseEnRelClauses(rawCl, rawCap, null);
    const cl = collapsed.tokens;
    const clCap = collapsed.cap;
    const wIdx = cl.indexOf(w);
    if (wIdx < 0) return false;
    const prevCw = wIdx > 0 ? cl[wIdx - 1] : "";
    const prevIsPluralSubj =
      EN_IRREGULAR_PLURAL_SUBJ_RX.test(prevCw) ||
      /^(?:they|we|you)$/.test(prevCw) ||
      (/^[a-z].*[^s]s$/.test(prevCw) && !/(?:us|is|as|os|this)$/.test(prevCw));
    let afterEnd = cl.length;
    for (let k = wIdx + 1; k < cl.length; k++) {
      if (isRelOrSubordBoundaryAt(cl, k, wIdx, clCap)) {
        afterEnd = k;
        break;
      }
    }
    const postVerbStart = isEnWantOrNeedToInfinitiveAt(cl, wIdx, clCap) ? wIdx + 3 : wIdx + 1;
    return (
      EN_NP_DET_RESET_RX.test(prevCw) ||
      cl.slice(postVerbStart, afterEnd).some((aw, aIdx) => {
        const absIdx = postVerbStart + aIdx;
        const prevAw = absIdx > 0 ? cl[absIdx - 1] || "" : "";
        if (prevAw === "to") return false;
        const isObjBaseSlot =
          !aw.endsWith("s") &&
          prevIsPluralSubj &&
          isEnObjCompoundSlotAt(cl, absIdx, wIdx + 1, afterEnd, clCap);
        const noModBoundaryBeforeAw = !cl.slice(wIdx + 1, absIdx).some(
          (pw) =>
            NP_PREP_BOUNDARY_RX.test(pw) ||
            OHNE_COORD_CONJ_RX.test(pw) ||
            EN_NP_DET_RESET_RX.test(pw) ||
            COPULA_AUX_RX.test(pw) ||
            FINITE_CLAUSE_VERB_RX.test(pw) ||
            EN_MODAL_RX.test(pw) ||
            EN_UNAMBIGUOUS_VERB_RX.test(pw) ||
            /[^s]s$/.test(pw) ||
            EN_IRREGULAR_PLURAL_SUBJ_RX.test(pw)
        );
        const isObjHeadSlotEnd =
          absIdx === afterEnd - 1 ||
          isEnClauseEndAdvOrTemporalTailAt(cl, absIdx + 1, afterEnd, clCap);
        const isValidBaseVerbAw =
          CLAUSE_VERB_BASE_RX.test(aw) &&
          (!aw.endsWith("s")
            ? !isObjBaseSlot
            : !EN_PHRASAL_PARTICLE_RX.test(prevAw) &&
              !NP_PREP_BOUNDARY_RX.test(prevAw) &&
              !EN_NP_DET_RESET_RX.test(prevAw) &&
              isEnSgSubjNotPluralS(prevAw) &&
              !(prevIsPluralSubj && noModBoundaryBeforeAw && isObjHeadSlotEnd));
        return (
          COPULA_AUX_RX.test(aw) ||
          isEnAuxModalBeforeNegAt(cl, absIdx, clCap) ||
          EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
          FINITE_CLAUSE_VERB_RX.test(aw) ||
          EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
          isValidBaseVerbAw
        );
      })
    );
  });
}
function claimUsesWordAsFiniteVerb(claimContext, w) {
  const clauses = claimContext?.claimVerbCheckClauses;
  const clauseCaps = claimContext?.claimVerbCheckClauseCaps;
  if (!Array.isArray(clauses) || clauses.length === 0 || !w) return null;
  const baseW = w.endsWith("s") && w.length >= 4 ? w.slice(0, -1) : "";
  let sawVerb = false;
  let sawNom = false;
  const isPostVerbSlot = (tok) =>
    !tok ||
    NP_PREP_BOUNDARY_RX.test(tok) ||
    EN_NP_DET_RESET_RX.test(tok) ||
    tok === "to" ||
    isEnPostVerbAdvOrParticle(tok);
  const isPlausibleBareObj = (tok) =>
    Boolean(
      tok &&
        tok.length >= 2 &&
        !STOPWORDS.has(tok) &&
        !NP_PREP_BOUNDARY_RX.test(tok) &&
        !OHNE_COORD_CONJ_RX.test(tok) &&
        !NEGATION_MARKERS.has(tok) &&
        !COPULA_AUX_RX.test(tok) &&
        !EN_MODAL_RX.test(tok) &&
        !EN_DO_AUX_RX.test(tok) &&
        !EN_AUX_MODAL_BEFORE_NEG_RX.test(tok) &&
        !EN_CONTRACTION_NEG_VERB_RX.test(tok) &&
        !FINITE_CLAUSE_VERB_RX.test(tok) &&
        !EN_UNAMBIGUOUS_VERB_RX.test(tok) &&
        !isEnPostVerbAdvOrParticle(tok)
    );
  for (let clIdx = 0; clIdx < clauses.length; clIdx++) {
    const rawCl = clauses[clIdx];
    const rawCap = clauseCaps?.[clIdx] || null;
    const collapsed = collapseEnRelClauses(rawCl, rawCap, null);
    const cl = collapsed.tokens;
    const clCap = collapsed.cap;
    for (let cIdx = 0; cIdx < cl.length; cIdx++) {
      const cw = cl[cIdx];
      if (cw === w) {
        const prevCw = cIdx > 0 ? cl[cIdx - 1] : "";
        const nextCw = cIdx + 1 < cl.length ? cl[cIdx + 1] : "";
        const before = cl.slice(0, cIdx);
        let afterEnd = cl.length;
        for (let k = cIdx + 1; k < cl.length; k++) {
          if (isRelOrSubordBoundaryAt(cl, k, cIdx, clCap)) {
            afterEnd = k;
            break;
          }
        }
        const after = cl.slice(cIdx + 1, afterEnd);
        const hasPriorThereBe = before.some(
          (bw, bIdx) => bw === "there" && COPULA_AUX_RX.test(before[bIdx + 1] || "")
        );
        const hasPriorVerbOrAux =
          hasPriorThereBe ||
          before.some(
            (bw, bIdx) =>
              COPULA_AUX_RX.test(bw) ||
              isEnAuxModalBeforeNegAt(cl, bIdx, clCap) ||
              EN_CONTRACTION_NEG_VERB_RX.test(bw)
          );
        const hasLaterVerbOrAux = after.some(
          (aw, aIdx) =>
            COPULA_AUX_RX.test(aw) ||
            isEnAuxModalBeforeNegAt(cl, cIdx + 1 + aIdx, clCap) ||
            EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
            FINITE_CLAUSE_VERB_RX.test(aw) ||
            EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
            (CLAUSE_VERB_BASE_RX.test(aw) && !aw.endsWith("s"))
        );
        const prevDetBeforeSubj = cIdx >= 2 ? findHeadDetBeforeSubj(cl, cIdx - 1) : "";
        const tailEnd = after.findIndex((tok) => isPostVerbSlot(tok));
        const objToks = tailEnd >= 0 ? after.slice(0, tailEnd) : after;
        const tailRest = tailEnd >= 0 ? after.slice(tailEnd) : [];
        const tailRestOnlyPostSlot =
          tailRest.length === 0 ||
          tailRest.every(
            (tok) =>
              isPostVerbSlot(tok) ||
              (isPlausibleBareObj(tok) &&
                tailRest.some((rt) => NP_PREP_BOUNDARY_RX.test(rt) || EN_NP_DET_RESET_RX.test(rt)))
          );
        const isBareTransitiveObj =
          w.length >= 4 &&
          /[^s]s$/.test(w) &&
          !isEnNonSubjectAdj(w) &&
          (!EN_NON_VERB_BASE_NOUN_RX.test(baseW) ||
            CLAUSE_VERB_BASE_RX.test(w) ||
            (!EN_MORPH_NON_VERB_BASE_RX.test(baseW) &&
              !EN_STRICT_NON_VERB_NOUN_RX.test(baseW) &&
              (!isEnNonSubjectAdj(prevCw) ||
                (/^(?:the|my|your|his|her|its|our|their)$/.test(prevDetBeforeSubj) &&
                  !EN_ADJ_BEFORE_PLURAL_RX.test(prevCw) &&
                  !STOPWORDS.has(prevCw))))) &&
          !EN_NOMINAL_ATES_RX.test(w) &&
          !EN_NOMINAL_ISES_RX.test(w) &&
          isEnSgSubjNotPluralS(prevCw) &&
          objToks.length >= 1 &&
          objToks.length <= 3 &&
          objToks.every((ot) => isPlausibleBareObj(ot)) &&
          tailRestOnlyPostSlot &&
          (objToks.length === 1 ||
            (objToks.length === 2 &&
              (isMorphologicalEn3sgVerb(w) ||
                EN_UNAMBIGUOUS_VERB_RX.test(w) ||
                isEnNonSubjectAdj(objToks[0]) ||
                /s$/.test(objToks[1]) ||
                !isEnNonSubjectAdj(cl[0] || "") ||
                (cIdx >= 2 &&
                  isEnSgSubjNotPluralS(prevCw) &&
                  !isEnNonSubjectAdj(prevCw) &&
                  !CLAUSE_VERB_BASE_RX.test(objToks[0]) &&
                  !EN_UNAMBIGUOUS_VERB_RX.test(objToks[0])))) ||
            (objToks.length === 3 &&
              (isMorphologicalEn3sgVerb(w) ||
                EN_UNAMBIGUOUS_VERB_RX.test(w) ||
                (isEnNonSubjectAdj(objToks[0]) && !isEnNonSubjectAdj(objToks[1])) ||
                (isEnNonSubjectAdj(objToks[0]) &&
                  isEnNonSubjectAdj(objToks[1]) &&
                  !isEnNonSubjectAdj(objToks[2])) ||
                (/s$/.test(objToks[2]) && !isEnNonSubjectAdj(objToks[1])))));
        const claimIsMorph3sgOrUnambig =
          isMorphologicalEn3sgVerb(w) ||
          EN_UNAMBIGUOUS_VERB_RX.test(w) ||
          EN_STOPWORD_3SG_VERB_RX.test(w);
        const claimHasAdvFollow =
          isEnPostVerbAdvOrParticle(nextCw) || isLyAdverbNotVerb(nextCw);
        const prevSubjAfterSgDet =
          /^(?:a|an|this|that|each|every)$/.test(prevDetBeforeSubj) ||
          (/^(?:the|my|your|his|her|its|our|their)$/.test(prevDetBeforeSubj) &&
            isEnSgSubjNotPluralS(prevCw) &&
            !STOPWORDS.has(prevCw) &&
            (!EN_ADJ_BEFORE_PLURAL_RX.test(prevCw) ||
              (!EN_NON_VERB_BASE_NOUN_RX.test(baseW) &&
                !CLAUSE_VERB_BASE_RX.test(w) &&
                !EN_ER_OR_NOUN_RX.test(baseW) &&
                !hasLaterVerbOrAux &&
                (EN_NP_DET_RESET_RX.test(nextCw) || isBareTransitiveObj))) &&
            (!EN_NON_VERB_BASE_NOUN_RX.test(baseW) ||
              CLAUSE_VERB_BASE_RX.test(w) ||
              (!EN_ADJ_BEFORE_PLURAL_RX.test(prevCw) &&
                !EN_MORPH_NON_VERB_BASE_RX.test(baseW) &&
                !EN_STRICT_NON_VERB_NOUN_RX.test(baseW) &&
                !hasLaterVerbOrAux &&
                (EN_NP_DET_RESET_RX.test(nextCw) || isBareTransitiveObj))) &&
            !EN_NOMINAL_ATES_RX.test(w) &&
            !EN_NOMINAL_ISES_RX.test(w) &&
            !isEnNonSubjectAdj(baseW) &&
            (EN_NP_DET_RESET_RX.test(nextCw) ||
              isBareTransitiveObj ||
              (!hasLaterVerbOrAux &&
                !COPULA_AUX_RX.test(nextCw) &&
                !FINITE_CLAUSE_VERB_RX.test(nextCw) &&
                !EN_UNAMBIGUOUS_VERB_RX.test(nextCw) &&
                !(CLAUSE_VERB_BASE_RX.test(nextCw) && !nextCw.endsWith("s")) &&
                !EN_MODAL_RX.test(nextCw) &&
                !EN_DO_AUX_RX.test(nextCw) &&
                !isEnAuxModalBeforeNegAt(cl, cIdx + 1, clCap) &&
                !EN_CONTRACTION_NEG_VERB_RX.test(nextCw) &&
                !isPlausibleUnlistedEnPluralVerb(nextCw, w, cl[cIdx + 2] || "", cl, cIdx + 1) &&
                (((!isEnNonSubjectAdj(prevCw) ||
                  /[bcdfghjklmnpqrstvwxz]id$/.test(prevCw) ||
                  claimIsMorph3sgOrUnambig ||
                  (CLAUSE_VERB_BASE_RX.test(w) && !EN_NON_VERB_BASE_NOUN_RX.test(baseW))) &&
                  (nextCw === "" ||
                    NP_PREP_BOUNDARY_RX.test(nextCw) ||
                    claimHasAdvFollow)) ||
                  (!claimHasAdvFollow &&
                    nextCw !== "" &&
                    !NP_PREP_BOUNDARY_RX.test(nextCw) &&
                    !STOPWORDS.has(nextCw) &&
                    !OHNE_COORD_CONJ_RX.test(nextCw) &&
                    !NEGATION_MARKERS.has(nextCw))))));
        const prevBlocksVerb =
          cIdx === 0 ||
          EN_NP_DET_RESET_RX.test(prevCw) ||
          NP_PREP_BOUNDARY_RX.test(prevCw) ||
          NEGATION_MARKERS.has(prevCw) ||
          /^(?:many|several|two|three|four|five|six|seven|eight|nine|ten|all|some|few|various)$/.test(
            prevCw
          ) ||
          (isEnNonSubjectAdj(prevCw) && !prevSubjAfterSgDet);
        if (
          !hasPriorVerbOrAux &&
          !hasLaterVerbOrAux &&
          !prevBlocksVerb &&
          ((isPostVerbSlot(nextCw) &&
            (!baseW ||
              !EN_NON_VERB_BASE_NOUN_RX.test(baseW) ||
              CLAUSE_VERB_BASE_RX.test(w) ||
              (nextCw !== "" &&
                !EN_MORPH_NON_VERB_BASE_RX.test(baseW) &&
                !EN_STRICT_NON_VERB_NOUN_RX.test(baseW) &&
                isEnSgSubjNotPluralS(prevCw) &&
                (!isEnNonSubjectAdj(prevCw) || prevSubjAfterSgDet)))) ||
            isBareTransitiveObj)
        ) {
          sawVerb = true;
        } else {
          sawNom = true;
        }
      } else if (baseW && cw === baseW) {
        const prev1 = cIdx > 0 ? cl[cIdx - 1] : "";
        const nextCw = cIdx + 1 < cl.length ? cl[cIdx + 1] : "";
        const precededByAux =
          (cIdx >= 1 && isEnAuxModalBeforeNegAt(cl, cIdx - 1, clCap)) ||
          EN_CONTRACTION_NEG_VERB_RX.test(prev1) ||
          (/^(?:not|never)$/.test(prev1) &&
            cIdx >= 2 &&
            (isEnAuxModalBeforeNegAt(cl, cIdx - 2, clCap) ||
              EN_CONTRACTION_NEG_VERB_RX.test(cl[cIdx - 2] || "")));
        if (precededByAux && isPostVerbSlot(nextCw)) {
          sawVerb = true;
        } else {
          sawNom = true;
        }
      }
    }
  }
  if (!sawVerb && !sawNom) return null;
  return sawVerb && !sawNom;
}
function claimConfirmsWordIsPluralNoun(claimContext, w) {
  const clauses = claimContext?.claimVerbCheckClauses;
  const clauseCaps = claimContext?.claimVerbCheckClauseCaps;
  const seq = claimContext?.claimWordSeq;
  if (!w) return false;
  const isPluralIndicator = (tok, idx, arr, capArr = null, wIdx = -1) => {
    if (
      tok === w ||
      (idx > 0 && arr[idx - 1] === "to")
    ) {
      return false;
    }
    const isObjSlotBase =
      !tok.endsWith("s") &&
      CLAUSE_VERB_BASE_RX.test(tok) &&
      !w.endsWith("s") &&
      wIdx >= 1 &&
      (EN_IRREGULAR_PLURAL_SUBJ_RX.test(arr[wIdx - 1] || "") ||
        /^(?:they|we|you)$/.test(arr[wIdx - 1] || "") ||
        (/^[a-z].*[^s]s$/.test(arr[wIdx - 1] || "") &&
          !/(?:us|is|as|os|this)$/.test(arr[wIdx - 1] || ""))) &&
      isEnObjCompoundSlotAt(arr, idx, wIdx + 1, arr.length, capArr);
    return (
      /^(?:are|were|have|do|can|could|might|must|shall|should|would|will)$/.test(tok) ||
      (tok === "may" && isEnModalPredicateAt(arr, idx, capArr, idx === 0)) ||
      (EN_UNAMBIGUOUS_VERB_RX.test(tok) && !tok.endsWith("s")) ||
      (!tok.endsWith("s") && CLAUSE_VERB_BASE_RX.test(tok) && !isObjSlotBase) ||
      isPlausibleUnlistedEnPluralVerb(
        tok,
        idx > 0 ? arr[idx - 1] : "",
        arr[idx + 1] || "",
        arr,
        idx
      )
    );
  };
  if (Array.isArray(clauses) && clauses.length > 0) {
    const matchingPairs = clauses
      .map((cl, clIdx) => ({ cl, clCap: clauseCaps?.[clIdx] || null }))
      .filter(({ cl }) => cl.includes(w));
    if (matchingPairs.length > 0) {
      return matchingPairs.some(({ cl: rawCl, clCap: rawCap }) => {
        const collapsed = collapseEnRelClauses(rawCl, rawCap, null);
        const clEff = collapsed.tokens;
        const clEffCap = collapsed.cap;
        const wIdx = clEff.indexOf(w);
        if (wIdx < 0) return false;
        let relEnd = clEff.length;
        for (let k = wIdx + 1; k < clEff.length; k++) {
          if (
            isRelOrSubordBoundaryAt(clEff, k, wIdx, clEffCap) ||
            (k === wIdx + 1 &&
              clEff[k] === "that" &&
              clEff.slice(k + 1).some(
                (aw, aIdx) =>
                  COPULA_AUX_RX.test(aw) ||
                  isEnAuxModalBeforeNegAt(clEff, k + 1 + aIdx, clEffCap) ||
                  EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
                  FINITE_CLAUSE_VERB_RX.test(aw) ||
                  EN_UNAMBIGUOUS_VERB_RX.test(aw) ||
                  CLAUSE_VERB_BASE_RX.test(aw)
              ))
          ) {
            relEnd = k;
            break;
          }
        }
        const scoped = clEff.slice(0, relEnd);
        const scopedCap = clEffCap ? clEffCap.slice(0, relEnd) : null;
        if (scoped.some((cw) => /^(?:is|was|does|has)$/.test(cw))) return false;
        return scoped.some(
          (cw, cIdx) => cIdx > wIdx && isPluralIndicator(cw, cIdx, scoped, scopedCap, wIdx)
        );
      });
    }
  }
  if (!Array.isArray(seq) || seq.length === 0) return false;
  const seqEff = collapseEnRelClauses(seq, null, null).tokens;
  const seqWIdx = seqEff.indexOf(w);
  if (seqWIdx < 0) return false;
  if (seqEff.some((cw) => /^(?:is|was|does|has)$/.test(cw))) return false;
  return seqEff.some((cw, cIdx) => cIdx > seqWIdx && isPluralIndicator(cw, cIdx, seqEff, null, seqWIdx));
}

function classifyClauseLanguage(words, wordIsCap, u, j) {
  const hasGermanMarkers =
    /^(?:und|oder|sowie|bzw)$/.test(words[u] || "") ||
    /^(?:nicht|kein(?:e[nrsm]?)?|nie|niemals|weder|fehlt|fehlen|fehlte|fehlten|ohne|verboten|untersagt|ausgeschlossen)$/.test(
      words[j] || ""
    ) ||
    words.some(
      (w, k) =>
        DE_UNAMBIGUOUS_FUNC_RX.test(w) ||
        ((w === "die" || w === "den") &&
          k + 1 < words.length &&
          ((wordIsCap && wordIsCap[k + 1]) ||
            isDeInflectedAdjE(words[k + 1]) ||
            DE_ADJ_EN_RX.test(words[k + 1])))
    );
  const hasEnglishMarkers =
    /^(?:and|or)$/.test(words[u] || "") &&
    (EN_NEGATOR_CLAUSE_RX.test(words[j] || "") ||
      words.some((w) => EN_UNAMBIGUOUS_FUNC_RX.test(w)) ||
      words.some(
        (w, k) =>
          !(wordIsCap && wordIsCap[k]) &&
          ((w.length >= 5 && /ing$/.test(w)) ||
            (w.length >= 4 && /ly$/.test(w)) ||
            (w.length >= 6 && /(?:tion|sion)s?$/.test(w)))
      ));
  return {
    hasGermanMarkers,
    hasEnglishMarkers,
    isEnglishClause: !hasGermanMarkers && hasEnglishMarkers,
  };
}

function hasClauseFinitePredicate(rawSeg, rawSegCap, isSentenceStart = false, options = {}) {
  if (!rawSeg || rawSeg.length === 0) return false;
  const ignoreTrailingParticiple = Boolean(options.ignoreTrailingParticiple);
  const allowBareTForLowerDe = Boolean(options.allowBareTForLowerDe);
  const pairedOtherSeg = Array.isArray(options.pairedOtherSeg) ? options.pairedOtherSeg : null;
  const pairedHasPluralCopulaAfterSubj = Boolean(
    pairedOtherSeg &&
      pairedOtherSeg.some(
        (pw, pIdx) =>
          pIdx >= 1 &&
          /^(?:are|were)$/.test(pw) &&
          !pairedOtherSeg
            .slice(0, pIdx)
            .some((bw) => FINITE_CLAUSE_VERB_RX.test(bw) || EN_UNAMBIGUOUS_VERB_RX.test(bw))
      )
  );
  const startsWithSgEnDet = /^(?:a|an|this|that|each|every)$/.test(rawSeg[0] || "");
  const isGermanSeg =
    Boolean(ignoreTrailingParticiple) ||
    rawSeg.some(
      (sw) =>
        DE_NP_DET_RESET_RX.test(sw) ||
        DE_QUANT_DET_RESET_RX.test(sw) ||
        DE_PARTICIPLE_HOMOGRAPH_RX.test(sw) ||
        DE_ADJ_E_RX.test(sw) ||
        /^(?:nicht|kein(?:e[nrsm]?)?|weder|noch|und|oder|sowie|bzw|ist|sind|war|waren|wird|werden|wurde|wurden|hat|haben|es|im|am|vom|zum|zur|beim|mit|fuer|von|bei|auf|aus|nach|vor|ueber|unter|durch)$/.test(
          sw
        )
    );
  const isEnOnlySegment =
    !isGermanSeg &&
    (rawSeg.some((sw) => /^(?:no|not|the|a|an|this|that|these|those|there|is|are|was|were|and|or)$/.test(sw)) ||
      Boolean(
        pairedOtherSeg &&
          pairedOtherSeg.some((pw) => EN_UNAMBIGUOUS_FUNC_RX.test(pw))
      ));
  const collapsedEnSeg = !isGermanSeg
    ? collapseEnRelClauses(rawSeg, rawSegCap, options.claimContext || null)
    : { tokens: rawSeg, cap: rawSegCap };
  const seg = collapsedEnSeg.tokens;
  const segCap = collapsedEnSeg.cap;

  for (let idx = 0; idx < seg.length; idx++) {
    const w = seg[idx];
    const isLast = idx === seg.length - 1;
    if (ignoreTrailingParticiple && isLast && !(segCap && segCap[idx]) && isDeTrailingParticiple(w)) {
      continue;
    }
    if (
      !(isGermanSeg && segCap && segCap[idx]) &&
      (COPULA_AUX_RX.test(w) ||
        (FINITE_CLAUSE_VERB_RX.test(w) && !(CLAUSE_VERB_BASE_RX.test(w) && w.endsWith("s"))) ||
        (!isGermanSeg &&
          (isEnModalPredicateAt(seg, idx, segCap) ||
            ((w === "need" || w === "dare") && isEnAuxModalBeforeNegAt(seg, idx, segCap)))))
    ) {
      return true;
    }
    if (EN_UNAMBIGUOUS_VERB_RX.test(w)) {
      if (!w.endsWith("ed") || (idx >= 1 && !/ly$/.test(seg[idx - 1] || ""))) {
        return true;
      }
    }
    // English finite verb detection at idx >= 1 (whitelisted base/3sg verbs + general -ed / 3sg -s / base plural verbs)
    if (idx >= 1) {
      const prevW = seg[idx - 1] || "";
      const nextW = seg[idx + 1] || "";
      const followedByNonNounSlot =
        isLast ||
        NP_PREP_BOUNDARY_RX.test(nextW) ||
        EN_NP_DET_RESET_RX.test(nextW) ||
        STOPWORDS.has(nextW) ||
        OHNE_COORD_CONJ_RX.test(nextW) ||
        DE_NON_VERB_ADV_RX.test(nextW) ||
        isEnPostVerbAdvOrParticle(nextW) ||
        (!w.endsWith("s") && isLyAdverbNotVerb(nextW)) ||
        NEGATION_MARKERS.has(nextW);
      const prevIsPluralSubj =
        EN_IRREGULAR_PLURAL_SUBJ_RX.test(prevW) ||
        /^(?:they|we|you)$/.test(prevW) ||
        (/[^s]s$/.test(prevW) && !/(?:us|is|as|os|this)$/.test(prevW));

      const c1PredBeforeNeg = Boolean(options.c1HasPredBeforeNeg || options.c1HasCopulaBeforeNeg);
      const startsWithSgOnlyEnDet =
        startsWithSgEnDet || /^(?:its|his|her)$/.test(seg[0] || "");
      const endsBeforeAdvOrEnd =
        isLast || (idx + 1 === seg.length - 1 && isEnPostVerbAdvOrParticle(nextW));
      const c1PredBlocksDet =
        !startsWithSgOnlyEnDet &&
        (seg[0] !== "the" || endsBeforeAdvOrEnd || (NP_PREP_BOUNDARY_RX.test(nextW) && idx >= 2));
      let fSubjIdx = idx - 1;
      while (
        fSubjIdx >= 1 &&
        (/^(?:often|always|seldom|rarely|sometimes|also|just|even|already|still|now|then)$/.test(
          seg[fSubjIdx] || ""
        ) ||
          isLyAdverbNotVerb(seg[fSubjIdx] || ""))
      ) {
        fSubjIdx--;
      }
      const fSubjW = fSubjIdx >= 0 ? seg[fSubjIdx] || "" : prevW;
      const fPrevDetBeforeSubj = fSubjIdx >= 1 ? findHeadDetBeforeSubj(seg, fSubjIdx) : "";
      const headDetBeforePrev = fPrevDetBeforeSubj;
      const isSgSubjInNeitherOrSgDet =
        isEnSgSubjNotPluralS(fSubjW) &&
        !EN_IRREGULAR_PLURAL_SUBJ_RX.test(fSubjW) &&
        (/^(?:a|an|this|that|each|every)$/.test(headDetBeforePrev) ||
          (/^(?:the|my|your|his|her|its|our|their)$/.test(headDetBeforePrev) &&
            /[bcdfghjklmnpqrstvwxz]id$/.test(fSubjW) &&
            !EN_NON_VERB_BASE_NOUN_RX.test(w.slice(0, -1)) &&
            !isEnNonSubjectAdj(w.slice(0, -1))) ||
          (seg[0] === "neither" && (!isEnNonSubjectAdj(fSubjW) || Boolean(headDetBeforePrev))));
      const blockBaseVerbPluralNoun =
        !isSgSubjInNeitherOrSgDet &&
        ((c1PredBeforeNeg && options.c1EndsInNoDetNp !== false && c1PredBlocksDet) ||
          Boolean(
            options.isC1WithInitialNeg &&
              (pairedHasPluralCopulaAfterSubj ||
                (NP_PREP_BOUNDARY_RX.test(nextW) && !startsWithSgEnDet))
          ) ||
          (NP_PREP_BOUNDARY_RX.test(nextW) &&
            !startsWithSgEnDet &&
            (pairedHasPluralCopulaAfterSubj || !EN_NP_DET_RESET_RX.test(seg[0] || ""))) ||
          (endsBeforeAdvOrEnd &&
            pairedHasPluralCopulaAfterSubj &&
            !startsWithSgOnlyEnDet &&
            (seg[0] !== "the" || idx >= 3)));
      const claimVerbRole = claimUsesWordAsFiniteVerb(options.claimContext, w);
      if (CLAUSE_VERB_BASE_RX.test(w) && followedByNonNounSlot) {
        if (
          w.endsWith("s") &&
          ((!blockBaseVerbPluralNoun && !claimConfirmsWordIsPluralNoun(options.claimContext, w)) ||
            claimVerbRole === true)
        ) {
          return true;
        }
        if (!w.endsWith("s") && prevIsPluralSubj) {
          return true;
        }
      }
      if (!isGermanSeg && !(segCap && segCap[idx])) {
        const fStemW = w.slice(0, -1);
        const fHasAdvNext = isEnPostVerbAdvOrParticle(nextW) || isLyAdverbNotVerb(nextW);
        const fIsMorphOrUnambig3sg =
          isMorphologicalEn3sgVerb(w) ||
          EN_UNAMBIGUOUS_VERB_RX.test(w) ||
          EN_STOPWORD_3SG_VERB_RX.test(w);
        const fNextIsBareObjNp =
          nextW.length >= 2 &&
          !isLast &&
          !NP_PREP_BOUNDARY_RX.test(nextW) &&
          !STOPWORDS.has(nextW) &&
          !OHNE_COORD_CONJ_RX.test(nextW) &&
          !NEGATION_MARKERS.has(nextW) &&
          !fHasAdvNext &&
          !COPULA_AUX_RX.test(nextW) &&
          !FINITE_CLAUSE_VERB_RX.test(nextW) &&
          !EN_MODAL_RX.test(nextW) &&
          !EN_DO_AUX_RX.test(nextW) &&
          !isEnAuxModalBeforeNegAt(seg, idx + 1, segCap) &&
          !EN_CONTRACTION_NEG_VERB_RX.test(nextW) &&
          !EN_UNAMBIGUOUS_VERB_RX.test(nextW) &&
          !(CLAUSE_VERB_BASE_RX.test(nextW) && !nextW.endsWith("s")) &&
          !isPlausibleUnlistedEnPluralVerb(nextW, w, seg[idx + 2] || "", seg, idx + 1);
        const fPrevSubjAfterSgDet =
          /^(?:a|an|this|that|each|every)$/.test(fPrevDetBeforeSubj) ||
          (/^(?:the|my|your|his|her|its|our|their)$/.test(fPrevDetBeforeSubj) &&
            isEnSgSubjNotPluralS(fSubjW) &&
            !STOPWORDS.has(fSubjW) &&
            !claimConfirmsWordIsPluralNoun(options.claimContext, w) &&
            (!EN_ADJ_BEFORE_PLURAL_RX.test(fSubjW) ||
              (!EN_NON_VERB_BASE_NOUN_RX.test(fStemW) &&
                !CLAUSE_VERB_BASE_RX.test(w) &&
                !EN_ER_OR_NOUN_RX.test(fStemW) &&
                !EN_NOMINAL_ATES_RX.test(w) &&
                !EN_NOMINAL_ISES_RX.test(w) &&
                !isEnNonSubjectAdj(fStemW) &&
                claimVerbRole !== false &&
                (claimVerbRole === true || EN_NP_DET_RESET_RX.test(nextW) || fNextIsBareObjNp))) &&
            (!EN_NON_VERB_BASE_NOUN_RX.test(fStemW) ||
              (claimVerbRole === true && !EN_MORPH_NON_VERB_BASE_RX.test(fStemW)) ||
              (!EN_ADJ_BEFORE_PLURAL_RX.test(fSubjW) &&
                !EN_MORPH_NON_VERB_BASE_RX.test(fStemW) &&
                !EN_STRICT_NON_VERB_NOUN_RX.test(fStemW) &&
                claimVerbRole !== false &&
                (EN_NP_DET_RESET_RX.test(nextW) || fNextIsBareObjNp))) &&
            (claimVerbRole === true || !EN_ER_OR_NOUN_RX.test(fStemW)) &&
            !EN_NOMINAL_ATES_RX.test(w) &&
            !EN_NOMINAL_ISES_RX.test(w) &&
            !isEnNonSubjectAdj(fStemW) &&
            (EN_NP_DET_RESET_RX.test(nextW) ||
              fIsMorphOrUnambig3sg ||
              claimVerbRole === true ||
              (claimVerbRole !== false &&
                !COPULA_AUX_RX.test(nextW) &&
                !FINITE_CLAUSE_VERB_RX.test(nextW) &&
                !EN_MODAL_RX.test(nextW) &&
                !EN_DO_AUX_RX.test(nextW) &&
                !isEnAuxModalBeforeNegAt(seg, idx + 1, segCap) &&
                !EN_CONTRACTION_NEG_VERB_RX.test(nextW) &&
                !EN_UNAMBIGUOUS_VERB_RX.test(nextW) &&
                !(CLAUSE_VERB_BASE_RX.test(nextW) && !nextW.endsWith("s")) &&
                (fSubjIdx < idx - 1 ||
                  /[bcdfghjklmnpqrstvwxz]id$/.test(fSubjW) ||
                  !isPlausibleUnlistedEnPluralVerb(nextW, w, seg[idx + 2] || "", seg, idx + 1)) &&
                (((!isEnNonSubjectAdj(fSubjW) ||
                  /[bcdfghjklmnpqrstvwxz]id$/.test(fSubjW) ||
                  fIsMorphOrUnambig3sg ||
                  (CLAUSE_VERB_BASE_RX.test(w) && !EN_NON_VERB_BASE_NOUN_RX.test(fStemW))) &&
                  (isLast || NP_PREP_BOUNDARY_RX.test(nextW) || fHasAdvNext)) ||
                  (CLAUSE_VERB_BASE_RX.test(w) && NP_PREP_BOUNDARY_RX.test(nextW)) ||
                  fNextIsBareObjNp))));
        const prevAdjBlocked = isEnNonSubjectAdj(fSubjW) && !fPrevSubjAfterSgDet;
        // General regular -ed past-tense verb (not preceded by determiner or -ly adverb, and followed by non-noun slot)
        if (
          w.length >= 5 &&
          /ed$/.test(w) &&
          !EN_NON_VERB_ED_RX.test(w) &&
          !STOPWORDS.has(w) &&
          !EN_NP_DET_RESET_RX.test(prevW) &&
          !/ly$/.test(prevW) &&
          (isLast ||
            NP_PREP_BOUNDARY_RX.test(nextW) ||
            EN_NP_DET_RESET_RX.test(nextW) ||
            STOPWORDS.has(nextW) ||
            /ly$/.test(nextW) ||
            OHNE_COORD_CONJ_RX.test(nextW))
        ) {
          return true;
        }
        // General 3sg -s finite verb after lowercase non-plural noun and followed by non-noun slot (Rule C3 + Rule F2)
        const isAllowedErsVerb =
          /ers$/.test(w) &&
          ((!isLast &&
            (EN_NP_DET_RESET_RX.test(nextW) ||
              (/ly$/.test(nextW) && idx + 1 === seg.length - 1))) ||
            (startsWithSgEnDet && idx === 2));
        const isMorphVerb = isMorphologicalEn3sgVerb(w) || EN_UNAMBIGUOUS_VERB_RX.test(w);
        const hasMannerAdvNext = !isLast && isMannerLyAdverb(nextW);
        const hasObjDetNext =
          !isLast && EN_NP_DET_RESET_RX.test(nextW) && !CLAUSE_VERB_BASE_RX.test(w);
        const isAllowedIngsVerb =
          /^[^aeiouy]+ings$/.test(w) &&
          !/^(?:things|wings|kings)$/.test(w) &&
          !prevAdjBlocked &&
          (claimVerbRole === true || hasMannerAdvNext || hasObjDetNext || fPrevSubjAfterSgDet);
        const isAllowedAmsUmsVerb =
          /(?:ams|ums)$/.test(w) &&
          !/(?:grams|teams|[aeiou]ums|orums|lbums)$/.test(w) &&
          !prevAdjBlocked &&
          (claimVerbRole === true || fPrevSubjAfterSgDet);
        if (
          w.length >= 4 &&
          /[^s]s$/.test(w) &&
          !(
            CLAUSE_VERB_BASE_RX.test(w) &&
            w.endsWith("s") &&
            blockBaseVerbPluralNoun &&
            claimVerbRole !== true
          ) &&
          (!/(?:us|is|as|os|ss|ness|less|ous|ments|tions|sions|ances|ences|ities|ships|hoods|ings|ers|ors|ures|ales|iles|ages|oses|yses|ems|ams|ums)$/.test(
            w
          ) ||
            isAllowedErsVerb ||
            isAllowedIngsVerb ||
            isAllowedAmsUmsVerb) &&
          !EN_NOMINAL_ISES_RX.test(w) &&
          (!STOPWORDS.has(w) || CLAUSE_VERB_BASE_RX.test(w) || EN_STOPWORD_3SG_VERB_RX.test(w)) &&
          isEnSgSubjNotPluralS(fSubjW) &&
          !EN_NP_DET_RESET_RX.test(fSubjW) &&
          !NP_PREP_BOUNDARY_RX.test(fSubjW) &&
          !OHNE_COORD_CONJ_RX.test(fSubjW) &&
          !NEGATION_MARKERS.has(fSubjW) &&
          !/^(?:many|several|two|three|four|five|all|some|few|various|no|kein(?:e[nrsm]?)?)$/.test(
            fSubjW
          ) &&
          !(segCap && segCap[fSubjIdx] && (fSubjIdx > 1 || !isEnOnlySegment)) &&
          !COPULA_AUX_RX.test(nextW) &&
          !EN_MODAL_RX.test(nextW) &&
          !EN_DO_AUX_RX.test(nextW) &&
          (!NP_PREP_BOUNDARY_RX.test(nextW) ||
            startsWithSgEnDet ||
            (isMorphVerb && !claimConfirmsWordIsPluralNoun(options.claimContext, w)) ||
            (!prevAdjBlocked && claimVerbRole === true) ||
            (fPrevSubjAfterSgDet &&
              !EN_ADJ_BEFORE_PLURAL_RX.test(fSubjW) &&
              !STOPWORDS.has(fSubjW) &&
              !isEnNonSubjectAdj(w.slice(0, -1)) &&
              claimVerbRole !== false)) &&
          !OHNE_COORD_CONJ_RX.test(nextW) &&
          followedByNonNounSlot &&
          (options.isC2 && options.c1EndsInNoDetNp
            ? !NEGATION_MARKERS.has(seg[0] || "") &&
              (startsWithSgEnDet ||
                (isMorphVerb && !claimConfirmsWordIsPluralNoun(options.claimContext, w)) ||
                (!prevAdjBlocked &&
                  (hasMannerAdvNext || hasObjDetNext || claimVerbRole === true)))
            : startsWithSgEnDet ||
              (EN_NP_DET_RESET_RX.test(seg[0] || "") &&
                ((isMorphVerb && !claimConfirmsWordIsPluralNoun(options.claimContext, w)) ||
                  ((!pairedHasPluralCopulaAfterSubj || (fPrevSubjAfterSgDet && claimVerbRole === true)) &&
                    !prevAdjBlocked &&
                    (claimVerbRole === true ||
                      (fPrevSubjAfterSgDet &&
                        !claimConfirmsWordIsPluralNoun(options.claimContext, w) &&
                        (!EN_NON_VERB_BASE_NOUN_RX.test(w.slice(0, -1)) || fPrevSubjAfterSgDet) &&
                        !isEnNonSubjectAdj(w.slice(0, -1)) &&
                        claimVerbRole !== false &&
                        (startsWithSgEnDet ||
                          /[bcdfghjklmnpqrstvwxz]id$/.test(fSubjW) ||
                          !pairedHasPluralCopulaAfterSubj ||
                          (options.claimContext?.claimWordSet?.has(fSubjW) &&
                            !claimConfirmsWordIsPluralNoun(options.claimContext, fSubjW)))))))) ||
              (!isLast &&
                !prevAdjBlocked &&
                !claimConfirmsWordIsPluralNoun(options.claimContext, w) &&
                !(
                  EN_NP_DET_RESET_RX.test(seg[0] || "") &&
                  !fPrevSubjAfterSgDet &&
                  !isMorphVerb &&
                  claimVerbRole !== true
                )) ||
              (CLAUSE_VERB_BASE_RX.test(w) && !blockBaseVerbPluralNoun) ||
              (Boolean(options.isC2) &&
                !NEGATION_MARKERS.has(seg[0] || "") &&
                !(prevAdjBlocked && !isMorphVerb) &&
                !(
                  options.c1StartsWithCorrelNeg &&
                  (prevAdjBlocked || EN_NON_VERB_BASE_NOUN_RX.test(w.slice(0, -1)))
                )) ||
              (Boolean(options.isC1WithInitialNeg) && !pairedHasPluralCopulaAfterSubj))
        ) {
          return true;
        }
        // Rule F3b: Singular [SgSubj] [3sgVerb-s] [BareObjectNP]
        const f3bStem = w.slice(0, -1);
        const f3bIsAgentOrNounStem =
          /(?:er|or)s$/.test(w) &&
          (EN_ER_OR_NOUN_RX.test(f3bStem) ||
            /(?:ator|itor)$/.test(f3bStem) ||
            isNonVerbErOrModifier(f3bStem));
        const f3bStartsWithPlOnlyDet =
          /^(?:these|those|many|several|few|both|various|two|three|four|five)$/.test(
            seg[0] || ""
          );
        const f3bPrevIsSgCompatible =
          isEnSgSubjNotPluralS(fSubjW) &&
          !EN_IRREGULAR_PLURAL_SUBJ_RX.test(fSubjW) &&
          !EN_NP_DET_RESET_RX.test(fSubjW) &&
          !NP_PREP_BOUNDARY_RX.test(fSubjW) &&
          !OHNE_COORD_CONJ_RX.test(fSubjW) &&
          !NEGATION_MARKERS.has(fSubjW) &&
          !/^(?:many|several|two|three|four|five|six|seven|eight|nine|ten|all|some|few|various|both|most)$/.test(
            fSubjW
          ) &&
          !prevAdjBlocked &&
          !(segCap && segCap[fSubjIdx] && (fSubjIdx > 1 || !isEnOnlySegment));
        const f3bNextIsValidBareObject =
          (nextW.length >= 2 || (/^\d+$/.test(nextW) && idx + 2 < seg.length)) &&
          !STOPWORDS.has(nextW) &&
          !NP_PREP_BOUNDARY_RX.test(nextW) &&
          !OHNE_COORD_CONJ_RX.test(nextW) &&
          !NEGATION_MARKERS.has(nextW) &&
          !COPULA_AUX_RX.test(nextW) &&
          !FINITE_CLAUSE_VERB_RX.test(nextW) &&
          !EN_MODAL_RX.test(nextW) &&
          !isEnAuxModalBeforeNegAt(seg, idx + 1, segCap) &&
          !EN_CONTRACTION_NEG_VERB_RX.test(nextW) &&
          !EN_NON_VERB_ADV_IN_F1_RX.test(nextW) &&
          !EN_SPATIAL_PARTICLE_ADV_RX.test(nextW) &&
          !/^(?:up|down|out|in|back|after|side|home|on|north|south|east|west)wards?$/.test(
            nextW
          ) &&
          !(
            idx + 1 === seg.length - 1 &&
            !nextW.endsWith("s") &&
            (CLAUSE_VERB_BASE_RX.test(nextW) || EN_UNAMBIGUOUS_VERB_RX.test(nextW))
          ) &&
          (!/^\d+$/.test(nextW) || idx + 2 < seg.length);
        if (
          (!(options.isC2 && options.c1EndsInNoDetNp) ||
            startsWithSgEnDet ||
            isMorphVerb ||
            claimVerbRole === true ||
            (claimVerbRole !== false &&
              ((!EN_NP_DET_RESET_RX.test(seg[0] || "") && !isEnNonSubjectAdj(seg[0] || "")) ||
                (/^(?:the|my|your|his|her|its|our|their)$/.test(fPrevDetBeforeSubj) &&
                  isEnSgSubjNotPluralS(fSubjW))))) &&
          !isLast &&
          idx >= 1 &&
          !f3bStartsWithPlOnlyDet &&
          w.length >= 4 &&
          /[^s]s$/.test(w) &&
          (!STOPWORDS.has(w) || CLAUSE_VERB_BASE_RX.test(w) || EN_STOPWORD_3SG_VERB_RX.test(w)) &&
          (!/(?:us|is|as|os|ss|ness|less|ous|ments|tions|sions|ances|ences|ities|ships|hoods|ings|ems|ams|ums|ics)$/.test(
            w
          ) ||
            (/^[^aeiouy]+ings$/.test(w) && !/^(?:things|wings|kings)$/.test(w)) ||
            (/(?:ams|ums)$/.test(w) && !/(?:grams|teams|[aeiou]ums|orums|lbums)$/.test(w))) &&
          !EN_NOMINAL_ATES_RX.test(w) &&
          !EN_NOMINAL_ISES_RX.test(w) &&
          !isEnNonSubjectAdj(w) &&
          !isNonVerbErOrModifier(w) &&
          !f3bIsAgentOrNounStem &&
          (!EN_NON_VERB_BASE_NOUN_RX.test(f3bStem) ||
            (!EN_MORPH_NON_VERB_BASE_RX.test(f3bStem) &&
              claimVerbRole === true &&
              !claimConfirmsWordIsPluralNoun(options.claimContext, w) &&
              isEnSgSubjNotPluralS(fSubjW))) &&
          !(
            (!isMorphVerb || claimVerbRole === false) &&
            (claimConfirmsWordIsPluralNoun(options.claimContext, w) ||
              (idx >= 1 &&
                isEnSgSubjNotPluralS(fSubjW) &&
                claimVerbRole !== true &&
                ((!options.isC2 && pairedHasPluralCopulaAfterSubj && pairedOtherSeg?.[0] !== "there") ||
                  (/^(?:the|my|your|his|her|its|our|their)$/.test(fPrevDetBeforeSubj) &&
                    claimVerbRole === false)) &&
                [...(options.claimContext?.claimWordSet || [])].some(
                  (cw) => wordsMatch(w, cw) || (f3bStem.length >= 3 && cw === f3bStem)
                )))
          ) &&
          f3bPrevIsSgCompatible &&
          f3bNextIsValidBareObject
        ) {
          return true;
        }
        // General base plural verb after plural subject and followed by non-noun slot (Rule F1)
        const isAgentNounEnding = /(?:er|or)$/.test(w);
        const hasCopulaContext = Boolean(options.c1HasCopula || options.c1HasCopulaBeforeNeg);
        const isGappedCopulaTailInF1 =
          hasCopulaContext &&
          !options.c1EndsInNoDetNp &&
          isLast &&
          !seg.some((sw) => COPULA_AUX_RX.test(sw) || EN_MODAL_RX.test(sw) || EN_DO_AUX_RX.test(sw));
        const isEnParticipleMorph =
          /(?:oken|ozen|osen|iven|aken|itten|idden|ollen|allen|otten|known|shown|grown|blown|drawn|thrown|worn|torn|born|gone|done)$/.test(
            w
          );
        const isEnAdjMorph =
          (!(w.endsWith("ment") && EN_VERBAL_MENT_RX.test(w)) &&
            /(?:ent|ant|ary|ory|ile|ose|al|id)$/.test(w)) ||
          isEnMorphologicalAdj(w);
        const isPredicativeAdjInF1 =
          isEnParticipleMorph ||
          isGappedCopulaTailInF1 ||
          (hasCopulaContext && isEnAdjMorph);
        if (
          w.length >= 3 &&
          prevIsPluralSubj &&
          followedByNonNounSlot &&
          !STOPWORDS.has(w) &&
          !NP_PREP_BOUNDARY_RX.test(w) &&
          !OHNE_COORD_CONJ_RX.test(w) &&
          !NEGATION_MARKERS.has(w) &&
          !EN_NON_VERB_BASE_NOUN_RX.test(w) &&
          !EN_NON_VERB_ADV_IN_F1_RX.test(w) &&
          !EN_SPATIAL_PARTICLE_ADV_RX.test(w) &&
          !/^(?:up|down|out|in|back|after|side|home|on|north|south|east|west)wards?$/.test(w) &&
          !isPredicativeAdjInF1 &&
          !isLyAdverbNotVerb(w) &&
          !/^(?:is|are|was|were)$/.test(w) &&
          (!w.endsWith("ment") || EN_VERBAL_MENT_RX.test(w)) &&
          !/(?:tion|sion|ness|ity|ship|ing|s|ic|ive|ble|ous|ful|less)$/.test(w) &&
          !(w.endsWith("ed") && !EN_STOPWORD_BASE_VERB_RX.test(w)) &&
          (!isAgentNounEnding || !(isLast && pairedHasPluralCopulaAfterSubj)) &&
          !(
            !CLAUSE_VERB_BASE_RX.test(w) &&
            !FINITE_CLAUSE_VERB_RX.test(w) &&
            !EN_UNAMBIGUOUS_VERB_RX.test(w) &&
            (claimConfirmsWordNotFiniteVerb(options.claimContext, w) ||
              (isLast &&
                seg[0] === "the" &&
                pairedHasPluralCopulaAfterSubj &&
                options.claimContext?.claimWordSet &&
                !options.claimContext.claimWordSet.has(w)))
          )
        ) {
          return true;
        }
        // Rule F3: Transitive [Det/Adj] [PluralNoun] ([Adv/Neg]) [NonNominalBase] [ObjectNP] without copula/modal in seg
        let effSubjIdxForF3 = idx - 1;
        while (
          effSubjIdxForF3 >= 1 &&
          (/^(?:not|never|often|always|seldom|sometimes|also|just|even|already|still|now|then)$/.test(
            seg[effSubjIdxForF3] || ""
          ) ||
            isLyAdverbNotVerb(seg[effSubjIdxForF3] || ""))
        ) {
          effSubjIdxForF3--;
        }
        const effSubjForF3 = effSubjIdxForF3 >= 0 ? seg[effSubjIdxForF3] || "" : "";
        const effSubjIsPluralForF3 =
          EN_IRREGULAR_PLURAL_SUBJ_RX.test(effSubjForF3) ||
          /^(?:they|we|you)$/.test(effSubjForF3) ||
          (/[^s]s$/.test(effSubjForF3) &&
            !/(?:us|is|as|os|this)$/.test(effSubjForF3) &&
            !/^(?:always|perhaps|thus|across|less|its|his)$/.test(effSubjForF3));
        const isRejectedErOrForF3 =
          /(?:er|or)$/.test(w) &&
          !CLAUSE_VERB_BASE_RX.test(w) &&
          (EN_ER_OR_NOUN_RX.test(w) || /(?:ator|itor)$/.test(w) || isNonVerbErOrModifier(w));
        if (
          seg.length >= 3 &&
          idx >= 1 &&
          !isLast &&
          !NEGATION_MARKERS.has(seg[0] || "") &&
          !NP_PREP_BOUNDARY_RX.test(seg[0] || "") &&
          effSubjIsPluralForF3 &&
          w.length >= 3 &&
          (!STOPWORDS.has(w) ||
            CLAUSE_VERB_BASE_RX.test(w) ||
            EN_STOPWORD_BASE_VERB_RX.test(w) ||
            isEnStopwordOrAmbigBaseVerbAt(seg, idx, segCap)) &&
          !NP_PREP_BOUNDARY_RX.test(w) &&
          !OHNE_COORD_CONJ_RX.test(w) &&
          !NEGATION_MARKERS.has(w) &&
          !isLyAdverbNotVerb(w) &&
          !/^(?:is|are|was|were)$/.test(w) &&
          !/(?:tion|sion|ness|ity|[a-z]{3,}ship|[aeiouy][a-z]*ing|s|ic|ous|ful|less|um|us|is|as|os|age|ure)$/.test(
            w
          ) &&
          (!w.endsWith("ment") || EN_VERBAL_MENT_RX.test(w)) &&
          !(w.endsWith("ed") && !EN_STOPWORD_BASE_VERB_RX.test(w)) &&
          !isRejectedErOrForF3 &&
          (!EN_NON_VERB_BASE_NOUN_RX.test(w) ||
            isEnHomographTransitiveBaseVerbAt(seg, idx, effSubjForF3, segCap, options.claimContext, 0)) &&
          !isEnModifierNotTransitiveVerb(w, nextW, options.claimContext, effSubjForF3) &&
          isEnValidTransitiveObjFollowAt(seg, idx, segCap) &&
          !seg.some((sw, sIdx) => COPULA_AUX_RX.test(sw) || isEnModalPredicateAt(seg, sIdx, segCap))
        ) {
          return true;
        }
      }
    }
    // German morphological finite verb (lowercase only when cap info exists, not EN-only, and not immediately after DE det/prep)
    const pairedHasDePluralCopula = Boolean(
      pairedOtherSeg &&
        pairedOtherSeg.some((pw) => /^(?:sind|waren|werden|wurden|bleiben|blieben)$/.test(pw))
    );
    const suppressTrailingDeTForPluralCopula =
      ignoreTrailingParticiple &&
      isLast &&
      pairedHasDePluralCopula &&
      !/^(?:der|das|ein|eine|kein|keine|jeder|jede|jedes)$/.test(seg[0] || "") &&
      !FINITE_CLAUSE_VERB_RX.test(w) &&
      !/(?:tet|iert)$/.test(w);
    if (
      idx >= 1 &&
      !isEnOnlySegment &&
      (!segCap || !segCap[idx]) &&
      !DE_NP_DET_RESET_RX.test(seg[idx - 1] || "") &&
      !NP_PREP_BOUNDARY_RX.test(seg[idx - 1] || "") &&
      isPlausibleDeFiniteVerb(w, allowBareTForLowerDe && !suppressTrailingDeTForPluralCopula, true)
    ) {
      return true;
    }
  }
  if (
    ignoreTrailingParticiple &&
    seg.length >= 1 &&
    !(segCap && segCap[seg.length - 1]) &&
    isDeTrailingParticiple(seg[seg.length - 1])
  ) {
    return hasCapNounFollowedByLowerVerb(
      seg.slice(0, -1),
      segCap ? segCap.slice(0, -1) : null,
      { isSentenceStart }
    );
  }
  return hasCapNounFollowedByLowerVerb(seg, segCap, { isSentenceStart });
}

function isAcrossSeparateVerbClause(words, i, j, wordIsCap = null, claimContext = null) {
  let lastVerbBeforeI = -1;
  for (let k = i - 1; k >= 0; k--) {
    if (FINITE_CLAUSE_VERB_RX.test(words[k]) || COPULA_AUX_RX.test(words[k])) {
      lastVerbBeforeI = k;
      break;
    }
  }

  for (let u = i + 1; u < j; u++) {
    if (!OHNE_COORD_CONJ_RX.test(words[u])) continue;

    // 0. Conjunction strictly inside a pre-negator "ohne ... und ohne ..." prerequisite list belongs to one predicate clause
    if (/^(?:nicht|not|kein(?:e[nrsm]?)?|no)$/.test(words[j] || "")) {
      let ohneBeforeU = -1;
      for (let k = u - 1; k >= 0; k--) {
        if (NEGATION_MARKERS.has(words[k]) && words[k] !== "ohne" && words[k] !== "without") {
          break;
        }
        if (
          (words[k] === "ohne" || words[k] === "without") &&
          !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[k + 1] || "")
        ) {
          ohneBeforeU = k;
          break;
        }
      }
      if (ohneBeforeU > i) {
        const betweenOhneAndU = words.slice(ohneBeforeU + 1, u);
        const betweenOhneAndUCap = wordIsCap ? wordIsCap.slice(ohneBeforeU + 1, u) : null;
        const afterUForOhne = words.slice(u + 1, j);
        const afterUForOhneCap = wordIsCap ? wordIsCap.slice(u + 1, j) : null;
        const hasVerbBetweenOhneAndU =
          betweenOhneAndU.some((w) => FINITE_CLAUSE_VERB_RX.test(w) || COPULA_AUX_RX.test(w)) ||
          hasCapNounFollowedByLowerVerb(betweenOhneAndU, betweenOhneAndUCap);
        const hasVerbOrNegAfterU =
          afterUForOhne.some(
            (w) =>
              FINITE_CLAUSE_VERB_RX.test(w) ||
              COPULA_AUX_RX.test(w) ||
              (NEGATION_MARKERS.has(w) && w !== "ohne" && w !== "without")
          ) || hasCapNounFollowedByLowerVerb(afterUForOhne, afterUForOhneCap);
        if (!hasVerbBetweenOhneAndU && !hasVerbOrNegAfterU) {
          continue;
        }
      }
    }

    // 1. Conjunction immediately preceding a verb/copula joins two predicates ("... und werden nicht migriert")
    if (
      FINITE_CLAUSE_VERB_RX.test(words[u + 1] || "") ||
      COPULA_AUX_RX.test(words[u + 1] || "") ||
      isEnModalPredicateAt(words, u + 1, wordIsCap, true)
    ) {
      return true;
    }

    const afterU = words.slice(u + 1, j);
    const afterUCap = wordIsCap ? wordIsCap.slice(u + 1, j) : null;
    const hasCopulaAfter = afterU.some((w) => COPULA_AUX_RX.test(w));

    const { isEnglishClause } = classifyClauseLanguage(words, wordIsCap, u, j);
    const hasGermanCopulaAfter = afterU.some((w) => DE_COPULA_RX.test(w));
    const beforeU = words.slice(0, u);
    const beforeUCap = wordIsCap ? wordIsCap.slice(0, u) : null;
    const hasGermanFunctionMarkers =
      /^(?:und|oder|sowie|bzw)$/.test(words[u]) ||
      beforeU.some(
        (w) =>
          DE_NP_DET_RESET_RX.test(w) ||
          DE_QUANT_DET_RESET_RX.test(w) ||
          DE_CLAUSE_MARKER_RX.test(w)
      ) ||
      afterU.some(
        (w) =>
          DE_NP_DET_RESET_RX.test(w) ||
          DE_QUANT_DET_RESET_RX.test(w) ||
          DE_CLAUSE_MARKER_RX.test(w)
      );
    const hasEnglishCopulaAfter =
      !hasGermanCopulaAfter &&
      (afterU.some(
        (w, idx) =>
          STRICT_EN_COPULA_RX.test(w) ||
          ((w === "will" || (EN_MODAL_RX.test(w) && !hasGermanFunctionMarkers)) &&
            (afterU[idx + 1] === "be" ||
              (afterU[idx + 1] === "not" && afterU[idx + 2] === "be") ||
              (idx === afterU.length - 1 && words[j] === "not" && words[j + 1] === "be"))) ||
          (w === "cannot" && afterU[idx + 1] === "be" && !hasGermanFunctionMarkers) ||
          (w === "was" && !hasGermanFunctionMarkers)
      ) ||
        (!hasGermanFunctionMarkers && words[j] === "cannot" && words[j + 1] === "be"));
    const hasEnglishAuxVerbClauseAfter =
      !hasGermanCopulaAfter &&
      !hasGermanFunctionMarkers &&
      (EN_CONTRACTION_NEG_VERB_RX.test(words[j] || "") ||
        (isEnglishClause && words[j] === "never") ||
        afterU.some(
          (w, idx) =>
            isEnAuxModalBeforeNegAt(afterU, idx, afterUCap, words[j]) &&
            (afterU[idx + 1] === "not" ||
              afterU[idx + 1] === "never" ||
              (idx === afterU.length - 1 && (words[j] === "not" || words[j] === "never")) ||
              (idx + 1 < afterU.length &&
                !DE_NP_DET_RESET_RX.test(afterU[idx + 1]) &&
                !DE_CLAUSE_MARKER_RX.test(afterU[idx + 1])))
        ));

    const beforeUCollapsed = isEnglishClause
      ? collapseEnRelClauses(beforeU, beforeUCap, claimContext)
      : { tokens: beforeU, cap: beforeUCap, keptIndices: beforeU.map((_, idx) => idx) };
    const betweenIandU = [];
    const betweenIandUCap = wordIsCap ? [] : null;
    for (let k = 0; k < beforeUCollapsed.tokens.length; k++) {
      if (beforeUCollapsed.keptIndices[k] > i) {
        betweenIandU.push(beforeUCollapsed.tokens[k]);
        if (betweenIandUCap) betweenIandUCap.push(Boolean(beforeUCollapsed.cap?.[k]));
      }
    }
    // 2. Verb, copula, or (when no shared copula follows u) clause preposition strictly between i and u
    if (
      betweenIandU.some(
        (w, bIdx) =>
          (FINITE_CLAUSE_VERB_RX.test(w) && !(CLAUSE_VERB_BASE_RX.test(w) && w.endsWith("s"))) ||
          COPULA_AUX_RX.test(w) ||
          (!hasGermanFunctionMarkers &&
            isEnModalPredicateAt(
              betweenIandU,
              bIdx,
              betweenIandUCap,
              !NP_PREP_BOUNDARY_RX.test(words[i] || "") && !EN_NP_DET_RESET_RX.test(words[i] || "")
            )) ||
          (!hasCopulaAfter && CLAUSE_PREP_BOUNDARY_RX.test(w))
      ) ||
      (!isEnglishClause &&
        !hasEnglishCopulaAfter &&
        !hasEnglishAuxVerbClauseAfter &&
        hasCapNounFollowedByLowerVerb(betweenIandU, betweenIandUCap))
    ) {
      return true;
    }

    // 3. German V2 inverted clause: verb/copula already appeared before i ("In Phase 1 sind A und B nicht enthalten")
    if (lastVerbBeforeI >= 0) {
      const afterVerbBeforeU = words.slice(lastVerbBeforeI + 1, u);
      const afterVerbBeforeUCap = wordIsCap ? wordIsCap.slice(lastVerbBeforeI + 1, u) : null;
      const afterUClauseWithoutNever = words
        .slice(u + 1)
        .filter((_, idx) => u + 1 + idx !== j);
      const afterUClauseWithoutNeverCap = wordIsCap
        ? wordIsCap.slice(u + 1).filter((_, idx) => u + 1 + idx !== j)
        : null;
      const hasNeverClauseVerbAfterU =
        isEnglishClause &&
        words[j] === "never" &&
        hasClauseFinitePredicate(afterUClauseWithoutNever, afterUClauseWithoutNeverCap, false);
      const hasNewClauseVerbAfterU =
        afterU.some(
          (w, aIdx) =>
            COPULA_AUX_RX.test(w) ||
            FINITE_CLAUSE_VERB_RX.test(w) ||
            (isEnglishClause && isEnAuxModalBeforeNegAt(afterU, aIdx, afterUCap, words[j]))
        ) ||
        EN_CONTRACTION_NEG_VERB_RX.test(words[j] || "") ||
        DE_NEG_VERB_RX.test(words[j] || "") ||
        hasNeverClauseVerbAfterU ||
        (!isEnglishClause &&
          !hasEnglishCopulaAfter &&
          !hasEnglishAuxVerbClauseAfter &&
          hasCapNounFollowedByLowerVerb(afterU, afterUCap));
      const hasVerbInSpan =
        afterVerbBeforeU.some(
          (w, bIdx) =>
            FINITE_CLAUSE_VERB_RX.test(w) ||
            COPULA_AUX_RX.test(w) ||
            (!hasGermanFunctionMarkers &&
              isEnModalPredicateAt(afterVerbBeforeU, bIdx, afterVerbBeforeUCap)) ||
            (hasNewClauseVerbAfterU && CLAUSE_PREP_BOUNDARY_RX.test(w))
        ) ||
        (!isEnglishClause &&
          !hasEnglishCopulaAfter &&
          !hasEnglishAuxVerbClauseAfter &&
          hasCapNounFollowedByLowerVerb(afterVerbBeforeU, afterVerbBeforeUCap));
      const lastConjAfterVerb = afterVerbBeforeU.reduce(
        (acc, w, idx) => (OHNE_COORD_CONJ_RX.test(w) ? idx : acc),
        -1
      );
      const segAfterVerb =
        lastConjAfterVerb >= 0 ? afterVerbBeforeU.slice(lastConjAfterVerb + 1) : afterVerbBeforeU;
      const preUSubjCount = segAfterVerb.filter(
        (w) => !STOPWORDS.has(w) && !OHNE_COORD_CONJ_RX.test(w) && w.length >= 2
      ).length;
      if (!hasVerbInSpan && preUSubjCount <= 8 && !hasNewClauseVerbAfterU) {
        continue; // Shared V2 copula/verb over coordinated subject
      }
      return true;
    }

    // 4. Standard SVO (no verb/copula before i)
    if (
      beforeUCollapsed.tokens.some(
        (w, bIdx) =>
          (FINITE_CLAUSE_VERB_RX.test(w) && !(CLAUSE_VERB_BASE_RX.test(w) && w.endsWith("s"))) ||
          COPULA_AUX_RX.test(w) ||
          (!hasGermanFunctionMarkers &&
            isEnModalPredicateAt(beforeUCollapsed.tokens, bIdx, beforeUCollapsed.cap)) ||
          (!hasCopulaAfter && CLAUSE_PREP_BOUNDARY_RX.test(w))
      ) ||
      (!isEnglishClause &&
        !hasEnglishCopulaAfter &&
        !hasEnglishAuxVerbClauseAfter &&
        hasCapNounFollowedByLowerVerb(beforeUCollapsed.tokens, beforeUCollapsed.cap, {
          isSentenceStart: true,
        }))
    ) {
      return true;
    }

    const lastConjInBeforeU = beforeU.reduce(
      (acc, w, idx) => (OHNE_COORD_CONJ_RX.test(w) ? idx : acc),
      -1
    );
    const segBeforeU = lastConjInBeforeU >= 0 ? beforeU.slice(lastConjInBeforeU + 1) : beforeU;
    const nonStopSegBeforeU = segBeforeU.filter(
      (w) => !STOPWORDS.has(w) && !OHNE_COORD_CONJ_RX.test(w) && w.length >= 2
    );
    const nonStopBeforeU = beforeU.filter(
      (w) => !STOPWORDS.has(w) && !OHNE_COORD_CONJ_RX.test(w) && w.length >= 2
    );
    const hasSharedPredicateAfterU =
      hasCopulaAfter ||
      hasEnglishCopulaAfter ||
      hasEnglishAuxVerbClauseAfter ||
      (isEnglishClause &&
        (EN_CONTRACTION_NEG_VERB_RX.test(words[j] || "") ||
          afterU.some((w, aIdx) => isEnAuxModalBeforeNegAt(afterU, aIdx, afterUCap, words[j])) ||
          (words[j] === "never" &&
            j + 1 < words.length &&
            !NP_PREP_BOUNDARY_RX.test(words[j + 1]) &&
            !OHNE_COORD_CONJ_RX.test(words[j + 1]))));

    if (!hasSharedPredicateAfterU) {
      const isBareCoordinatedSubject =
        nonStopBeforeU.length <= 2 &&
        (afterU.slice(1).some((w) => FINITE_CLAUSE_VERB_RX.test(w)) ||
          (nonStopBeforeU.length <= 1 &&
            afterU.filter((w) => !STOPWORDS.has(w) && w.length >= 2).length <= 2 &&
            !afterU.some((w) => CLAUSE_PREP_BOUNDARY_RX.test(w))));
      if (!isBareCoordinatedSubject) {
        return true;
      }
    } else if (nonStopSegBeforeU.length >= 2) {
      const segBeforeUCap = wordIsCap
        ? lastConjInBeforeU >= 0
          ? wordIsCap.slice(lastConjInBeforeU + 1, u)
          : wordIsCap.slice(0, u)
        : null;
      const hasMidSegCap = Boolean(
        segBeforeUCap && segBeforeUCap.slice(lastConjInBeforeU >= 0 ? 0 : 1).some(Boolean)
      );
      if (isEnglishClause || hasEnglishCopulaAfter || hasEnglishAuxVerbClauseAfter || !hasMidSegCap) {
        const afterBeforeCop = [];
        for (let aIdx = 0; aIdx < afterU.length; aIdx++) {
          if (
            COPULA_AUX_RX.test(afterU[aIdx]) ||
            EN_DO_AUX_RX.test(afterU[aIdx]) ||
            isEnModalPredicateAt(afterU, aIdx, afterUCap) ||
            isEnAuxModalBeforeNegAt(afterU, aIdx, afterUCap, words[j])
          ) {
            break;
          }
          if (!STOPWORDS.has(afterU[aIdx]) && afterU[aIdx].length >= 2) {
            afterBeforeCop.push(afterU[aIdx]);
          }
        }
        const clause2AllWords = words.slice(u + 1);
        const clause2AllCap = wordIsCap ? wordIsCap.slice(u + 1) : null;
        const hasClause2Predicate =
          afterBeforeCop.length >= 1 ||
          (isEnglishClause &&
            (words[j] === "never" || EN_CONTRACTION_NEG_VERB_RX.test(words[j] || "")) &&
            clause2AllWords.length >= 2);
        if (hasClause2Predicate) {
          const lastSegW = segBeforeU[segBeforeU.length - 1] || "";
          const firstNonStopW = nonStopSegBeforeU[0] || "";
          if (!hasGermanCopulaAfter) {
            // English predicate/copula in Clause 2
            const enClause2VerbIdx = clause2AllWords.findIndex(
              (w, cIdx) =>
                STRICT_EN_COPULA_RX.test(w) ||
                w === "was" ||
                isEnAuxModalBeforeNegAt(clause2AllWords, cIdx, clause2AllCap) ||
                EN_CONTRACTION_NEG_VERB_RX.test(w) ||
                FINITE_CLAUSE_VERB_RX.test(w) ||
                CLAUSE_VERB_BASE_RX.test(w)
            );
            const enClause2AfterVerb =
              enClause2VerbIdx >= 0 ? clause2AllWords.slice(enClause2VerbIdx + 1) : [];
            const enClause2AfterVerbCap =
              enClause2VerbIdx >= 0 && clause2AllCap ? clause2AllCap.slice(enClause2VerbIdx + 1) : null;
            const enClause2PredContent = enClause2AfterVerb.filter(
              (pw, pIdx) =>
                !NEGATION_MARKERS.has(pw) &&
                !NP_PREP_BOUNDARY_RX.test(pw) &&
                !EN_NP_DET_RESET_RX.test(pw) &&
                !COPULA_AUX_RX.test(pw) &&
                !isEnAuxModalBeforeNegAt(enClause2AfterVerb, pIdx, enClause2AfterVerbCap) &&
                !STOPWORDS.has(pw) &&
                pw.length >= 2
            );
            const claimSharesClause2Pred = Boolean(
              claimContext &&
                enClause2PredContent.some((pw) =>
                  [...claimContext.claimWordSet].some((cw) => wordsMatch(cw, pw))
                )
            );
            const clause2SharesCandidateVerb = (candW) =>
              Boolean(
                enClause2PredContent.some((pw) => wordsMatch(pw, candW)) &&
                  ((claimContext && claimContext.claimWordSet?.has(candW)) ||
                    (enClause2VerbIdx >= 0 &&
                      COPULA_AUX_RX.test(clause2AllWords[enClause2VerbIdx] || "")))
              );
            const claimSeqArr = Array.isArray(claimContext?.claimWordSeq)
              ? claimContext.claimWordSeq
              : claimContext?.claimWordSet
                ? [...claimContext.claimWordSet]
                : [];
            const claimHasSingularCopula = claimSeqArr.some((cw) => /^(?:is|was|does|has)$/.test(cw));
            const confirmsPluralNounRole = (verbW) =>
              Boolean(
                claimContext &&
                  claimUsesWordAsFiniteVerb(claimContext, verbW) !== true &&
                  ((!claimHasSingularCopula && claimSharesClause2Pred) ||
                    claimConfirmsWordIsPluralNoun(claimContext, verbW))
              );

            // Rule C1: Singular copula/verb agreement across "and" when Clause 2 introduces its own subject before singular verb/copula
            if (
              isEnglishClause &&
              words[u] === "and" &&
              nonStopSegBeforeU.length >= 2 &&
              (!claimSharesClause2Pred || EN_NP_DET_RESET_RX.test(clause2AllWords[0] || ""))
            ) {
              const firstC2VerbIdx = clause2AllWords.findIndex((cw, cIdx) => {
                if (
                  COPULA_AUX_RX.test(cw) ||
                  isEnAuxModalBeforeNegAt(clause2AllWords, cIdx, clause2AllCap) ||
                  EN_CONTRACTION_NEG_VERB_RX.test(cw) ||
                  FINITE_CLAUSE_VERB_RX.test(cw) ||
                  EN_UNAMBIGUOUS_VERB_RX.test(cw)
                ) {
                  return true;
                }
                if (CLAUSE_VERB_BASE_RX.test(cw)) {
                  const nextCw = clause2AllWords[cIdx + 1] || "";
                  const prevCw = cIdx > 0 ? clause2AllWords[cIdx - 1] || "" : "";
                  const hasLaterFiniteAux = clause2AllWords
                    .slice(cIdx + 1)
                    .some(
                      (aw, aIdx) =>
                        COPULA_AUX_RX.test(aw) ||
                        isEnAuxModalBeforeNegAt(clause2AllWords, cIdx + 1 + aIdx, clause2AllCap) ||
                        EN_CONTRACTION_NEG_VERB_RX.test(aw)
                    );
                  if (
                    hasLaterFiniteAux &&
                    cw.endsWith("s") &&
                    (NP_PREP_BOUNDARY_RX.test(nextCw) || NP_PREP_BOUNDARY_RX.test(prevCw))
                  ) {
                    return false;
                  }
                  return true;
                }
                return false;
              });
              if (
                firstC2VerbIdx >= 1 &&
                clause2AllWords
                  .slice(0, firstC2VerbIdx)
                  .some((sw) => !STOPWORDS.has(sw) && sw.length >= 2)
              ) {
                const c2FirstVerb = clause2AllWords[firstC2VerbIdx];
                const c2VerbIsSingular =
                  /^(?:is|was|does|has)$/.test(c2FirstVerb) ||
                  ((CLAUSE_VERB_BASE_RX.test(c2FirstVerb) ||
                    EN_UNAMBIGUOUS_VERB_RX.test(c2FirstVerb)) &&
                    /[^s]s$/.test(c2FirstVerb));
                if (c2VerbIsSingular) {
                  return true;
                }
              }
            }

            const effCollapsed = collapseEnRelClauses(segBeforeU, segBeforeUCap, claimContext);
            const effSeg = effCollapsed.tokens;
            const effSegCap = effCollapsed.cap;
            const effNonStopSeg = effSeg.filter(
              (w, wIdx) =>
                (!STOPWORDS.has(w) ||
                  CLAUSE_VERB_BASE_RX.test(w) ||
                  EN_STOPWORD_3SG_VERB_RX.test(w) ||
                  EN_STOPWORD_BASE_VERB_RX.test(w) ||
                  (isEnglishClause && isEnStopwordOrAmbigBaseVerbAt(effSeg, wIdx, effSegCap))) &&
                !OHNE_COORD_CONJ_RX.test(w) &&
                w.length >= 2
            );
            const effLastSegW = effSeg[effSeg.length - 1] || "";
            const effFirstNonStopW = effNonStopSeg[0] || "";
            const hasGermanDet = effSeg.some((w) => DE_NP_DET_RESET_RX.test(w));
            const startsWithEnDet = EN_NP_DET_RESET_RX.test(effSeg[0] || "");
            const startsWithSgEnDet = /^(?:a|an|this|that|each|every)$/.test(effSeg[0] || "");
            const clause2HasPluralOrModalPred =
              afterU.some(
                (aw, aIdx) =>
                  /^(?:are|were|do|have)$/.test(aw) ||
                  isEnAuxModalBeforeNegAt(afterU, aIdx, afterUCap, words[j])
              ) ||
              EN_CONTRACTION_NEG_VERB_RX.test(words[j] || "") ||
              words[j] === "never";
            const EN_GERUND_NOMINAL_HEAD_RX =
              /^(?:system|systems|app|apps|tool|tools|api|apis|portal|portals|gateway|gateways|service|services|module|modules|engine|engines|process|processes|team|teams|fee|fees|cost|costs|phase|phases|plan|plans|task|tasks|job|jobs|platform|platforms)$/;
            const ingIdx = effSeg.findIndex(
              (w, idx) =>
                idx >= 1 &&
                /ing$/.test(w) &&
                w.length >= 5 &&
                !/^[a-z0-9]+-[a-z0-9-]+$/.test(w) &&
                !(effSegCap && effSegCap[idx]) &&
                !hasGermanDet
            );
            if (ingIdx >= 1) {
              const subjWords = effSeg.slice(0, ingIdx);
              const nonStopBeforeIng = subjWords.filter(
                (w) => !STOPWORDS.has(w) && !OHNE_COORD_CONJ_RX.test(w) && w.length >= 2
              );
              const subjHead = nonStopBeforeIng[nonStopBeforeIng.length - 1] || "";
              const startsWithParticipleDet =
                /^(?:a|an|these|those|many|several|two|three|four|five|some)$/.test(
                  subjWords[0] || ""
                );
              const isPluralEnSubj =
                (!EN_NP_DET_RESET_RX.test(subjWords[0] || "") || subjWords[0] === "the") &&
                ((/[^s]s$/.test(subjHead) && !/(?:us|is|as|os)$/.test(subjHead)) ||
                  EN_IRREGULAR_PLURAL_SUBJ_RX.test(subjHead));
              const afterIng = effSeg.slice(ingIdx + 1);
              const isNominalCompoundAfterIng =
                afterIng.length === 1 && EN_GERUND_NOMINAL_HEAD_RX.test(afterIng[0]);
              if (
                nonStopBeforeIng.length >= 1 &&
                (startsWithParticipleDet || isPluralEnSubj) &&
                !isNominalCompoundAfterIng
              ) {
                return true;
              }
            } else if (
              !startsWithEnDet &&
              !hasGermanDet &&
              !NP_PREP_BOUNDARY_RX.test(effSeg[0] || "") &&
              !NEGATION_MARKERS.has(effSeg[0] || "") &&
              effNonStopSeg.length === 2 &&
              !(effSegCap && effSegCap[effSeg.length - 1]) &&
              (/[^s]s$/.test(effFirstNonStopW) || EN_IRREGULAR_PLURAL_SUBJ_RX.test(effFirstNonStopW)) &&
              !/s$/.test(effLastSegW) &&
              !(claimSharesClause2Pred && claimContext?.claimWordSet?.has(effLastSegW)) &&
              (CLAUSE_VERB_BASE_RX.test(effLastSegW) ||
                FINITE_CLAUSE_VERB_RX.test(effLastSegW) ||
                EN_UNAMBIGUOUS_VERB_RX.test(effLastSegW) ||
                (!EN_NON_VERB_BASE_NOUN_RX.test(effLastSegW) &&
                  (!effLastSegW.endsWith("ment") || EN_VERBAL_MENT_RX.test(effLastSegW)) &&
                  !/(?:tion|sion|ness|ity|ship|ing|s|ed|ic|ive|ble|ous|ful|less|er|or|um|us|is|as|os|age|ure)$/.test(
                    effLastSegW
                  ) &&
                  !/^v\d+(?:\.\d+)*$/.test(effLastSegW)))
            ) {
              return true;
            } else if (!hasGermanDet && effNonStopSeg.length >= 2) {
              // Rule C2: Transitive [Det] ([Mod]) [PluralNoun-s] [NonNominalBase] [ObjectNP]
              const c2IsPluralToken = (tok) =>
                (/^[a-z].*[^s]s$/.test(tok) && !/(?:us|is|as|os|this)$/.test(tok)) ||
                EN_IRREGULAR_PLURAL_SUBJ_RX.test(tok);
              const c2SubjIdx =
                isEnglishClause &&
                effSeg.length >= 4 &&
                EN_NP_DET_RESET_RX.test(effSeg[0] || "")
                  ? c2IsPluralToken(effSeg[1] || "")
                    ? 1
                    : effSeg.length >= 5 &&
                        !startsWithSgEnDet &&
                        !STOPWORDS.has(effSeg[1] || "") &&
                        !NP_PREP_BOUNDARY_RX.test(effSeg[1] || "") &&
                        !OHNE_COORD_CONJ_RX.test(effSeg[1] || "") &&
                        !NEGATION_MARKERS.has(effSeg[1] || "") &&
                        !COPULA_AUX_RX.test(effSeg[1] || "") &&
                        !FINITE_CLAUSE_VERB_RX.test(effSeg[1] || "") &&
                        !/s$/.test(effSeg[1] || "") &&
                        c2IsPluralToken(effSeg[2] || "")
                      ? 2
                      : -1
                  : -1;
              let c2VerbIdx = c2SubjIdx >= 1 ? c2SubjIdx + 1 : -1;
              while (
                c2VerbIdx >= 0 &&
                c2VerbIdx < effSeg.length &&
                (/^(?:often|always|seldom|sometimes|also|just|even|already|still|now|then)$/.test(
                  effSeg[c2VerbIdx] || ""
                ) ||
                  isLyAdverbNotVerb(effSeg[c2VerbIdx] || ""))
              ) {
                c2VerbIdx++;
              }
              const c2ObjIdx = c2VerbIdx >= 0 ? c2VerbIdx + 1 : -1;
              const c2VerbW = c2VerbIdx >= 0 ? effSeg[c2VerbIdx] || "" : "";
              const c2ObjW = c2ObjIdx >= 0 && c2ObjIdx < effSeg.length ? effSeg[c2ObjIdx] || "" : "";
              const c2RejectedErOr =
                /(?:er|or)$/.test(c2VerbW) &&
                !CLAUSE_VERB_BASE_RX.test(c2VerbW) &&
                (EN_ER_OR_NOUN_RX.test(c2VerbW) ||
                  /(?:ator|itor)$/.test(c2VerbW) ||
                  isNonVerbErOrModifier(c2VerbW));
              if (
                c2SubjIdx >= 1 &&
                c2ObjIdx < effSeg.length &&
                !(effSegCap && effSegCap[c2VerbIdx]) &&
                !clause2SharesCandidateVerb(c2VerbW) &&
                !(
                  claimSharesClause2Pred &&
                  claimContext?.claimWordSet?.has(c2VerbW) &&
                  !CLAUSE_VERB_BASE_RX.test(c2VerbW) &&
                  !isEnHomographTransitiveBaseVerbAt(
                    effSeg,
                    c2VerbIdx,
                    effSeg[c2SubjIdx],
                    effSegCap,
                    claimContext,
                    0
                  )
                ) &&
                c2VerbW.length >= 3 &&
                (!STOPWORDS.has(c2VerbW) ||
                  CLAUSE_VERB_BASE_RX.test(c2VerbW) ||
                  EN_STOPWORD_BASE_VERB_RX.test(c2VerbW) ||
                  isEnStopwordOrAmbigBaseVerbAt(effSeg, c2VerbIdx, effSegCap)) &&
                !NP_PREP_BOUNDARY_RX.test(c2VerbW) &&
                !OHNE_COORD_CONJ_RX.test(c2VerbW) &&
                !NEGATION_MARKERS.has(c2VerbW) &&
                !isLyAdverbNotVerb(c2VerbW) &&
                !/^(?:is|are|was|were)$/.test(c2VerbW) &&
                !/(?:tion|sion|ness|ity|[a-z]{3,}ship|[aeiouy][a-z]*ing|s|ic|ous|ful|less)$/.test(
                  c2VerbW
                ) &&
                (!c2VerbW.endsWith("ment") || EN_VERBAL_MENT_RX.test(c2VerbW)) &&
                !(c2VerbW.endsWith("ed") && !EN_STOPWORD_BASE_VERB_RX.test(c2VerbW)) &&
                !c2RejectedErOr &&
                (!EN_NON_VERB_BASE_NOUN_RX.test(c2VerbW) ||
                  isEnHomographTransitiveBaseVerbAt(
                    effSeg,
                    c2VerbIdx,
                    effSeg[c2SubjIdx],
                    effSegCap,
                    claimContext,
                    0
                  )) &&
                !isEnModifierNotTransitiveVerb(
                  c2VerbW,
                  c2ObjW,
                  claimContext,
                  effSeg[c2SubjIdx]
                ) &&
                (isEnValidTransitiveObjFollowAt(effSeg, c2VerbIdx, effSegCap) ||
                  (!EN_NON_VERB_BASE_NOUN_RX.test(c2VerbW) &&
                    !NP_PREP_BOUNDARY_RX.test(c2ObjW) &&
                    /[^s]s$/.test(effSeg[effSeg.length - 1] || "")))
              ) {
                return true;
              }
              const nonStopIndices = [];
              for (let si = 0; si < effSeg.length; si++) {
                const sw = effSeg[si];
                if (
                  (!STOPWORDS.has(sw) ||
                    CLAUSE_VERB_BASE_RX.test(sw) ||
                    EN_STOPWORD_3SG_VERB_RX.test(sw) ||
                    EN_STOPWORD_BASE_VERB_RX.test(sw) ||
                    (isEnglishClause && isEnStopwordOrAmbigBaseVerbAt(effSeg, si, effSegCap))) &&
                  !OHNE_COORD_CONJ_RX.test(sw) &&
                  sw.length >= 2
                ) {
                  nonStopIndices.push(si);
                }
              }
              const hasMidEnVerb = nonStopIndices.some((segIdx, pos) => {
                if (pos === 0) return false;
                if (effSegCap && effSegCap[segIdx]) return false;
                const w = effSeg[segIdx];
                const prevW = segIdx > 0 ? effSeg[segIdx - 1] : "";
                const nextW = segIdx + 1 < effSeg.length ? effSeg[segIdx + 1] : "";
                const isLastTok = pos === nonStopIndices.length - 1;
                const followedByNonNounSlot =
                  isLastTok ||
                  NP_PREP_BOUNDARY_RX.test(nextW) ||
                  EN_NP_DET_RESET_RX.test(nextW) ||
                  STOPWORDS.has(nextW) ||
                  OHNE_COORD_CONJ_RX.test(nextW) ||
                  DE_NON_VERB_ADV_RX.test(nextW) ||
                  isEnPostVerbAdvOrParticle(nextW) ||
                  (!w.endsWith("s") && isLyAdverbNotVerb(nextW)) ||
                  NEGATION_MARKERS.has(nextW);
                const prevIsPlSubj =
                  EN_IRREGULAR_PLURAL_SUBJ_RX.test(prevW) ||
                  (/[^s]s$/.test(prevW) && !/(?:us|is|as|os|this)$/.test(prevW));

                if (
                  COPULA_AUX_RX.test(w) ||
                  (FINITE_CLAUSE_VERB_RX.test(w) &&
                    !(CLAUSE_VERB_BASE_RX.test(w) && w.endsWith("s")))
                ) {
                  return true;
                }
                if (EN_UNAMBIGUOUS_VERB_RX.test(w)) {
                  if (
                    !w.endsWith("ed") ||
                    (!EN_NP_DET_RESET_RX.test(prevW) && !/ly$/.test(prevW) && followedByNonNounSlot)
                  ) {
                    return true;
                  }
                }
                const prevLooksAdjForBaseNoun =
                  EN_ADJ_BEFORE_PLURAL_RX.test(prevW) ||
                  /(?:al|ic|ive|ble|ous|ful|less|ent|ant|ary|ory)$/.test(prevW);
                if (CLAUSE_VERB_BASE_RX.test(w) && followedByNonNounSlot) {
                  const startsWithPlEnDet = /^(?:these|those|their|our|your)$/.test(
                    effSeg[0] || ""
                  );
                  const startsWithSgOnlyEnDet =
                    startsWithSgEnDet || /^(?:its|his|her)$/.test(effSeg[0] || "");
                  const detAllowsBaseRxPluralNoun =
                    !startsWithSgOnlyEnDet &&
                    (!startsWithEnDet ||
                      startsWithPlEnDet ||
                      (effSeg[0] === "the" &&
                        (pos >= 2 || prevLooksAdjForBaseNoun || confirmsPluralNounRole(w))));
                  const isBaseRxPluralNoun =
                    clause2HasPluralOrModalPred &&
                    detAllowsBaseRxPluralNoun &&
                    pos >= 1 &&
                    (EN_REL_PRON_BOUNDARY_RX.test(nextW) ||
                      NP_PREP_BOUNDARY_RX.test(nextW) ||
                      (isLastTok &&
                        !startsWithSgEnDet &&
                        !/^(?:this|that|each|every|one|it|he|she)$/.test(prevW)));
                  if (
                    w.endsWith("s") &&
                    !/^(?:many|several|two|three|four|five|all|some|few|various)$/.test(prevW) &&
                    !isBaseRxPluralNoun
                  ) {
                    return true;
                  }
                  if (!w.endsWith("s") && prevIsPlSubj) {
                    return true;
                  }
                }
                if (
                  w.length >= 5 &&
                  /ed$/.test(w) &&
                  !EN_NON_VERB_ED_RX.test(w) &&
                  !STOPWORDS.has(w) &&
                  !EN_NP_DET_RESET_RX.test(prevW) &&
                  !/ly$/.test(prevW) &&
                  followedByNonNounSlot
                ) {
                  return true;
                }
                const c3ClaimVerbRole = claimUsesWordAsFiniteVerb(claimContext, w);
                let c3SubjIdx = segIdx - 1;
                while (
                  c3SubjIdx >= 1 &&
                  (/^(?:often|always|seldom|rarely|sometimes|also|just|even|already|still|now|then)$/.test(
                    effSeg[c3SubjIdx] || ""
                  ) ||
                    isLyAdverbNotVerb(effSeg[c3SubjIdx] || ""))
                ) {
                  c3SubjIdx--;
                }
                const c3SubjW = c3SubjIdx >= 0 ? effSeg[c3SubjIdx] || "" : prevW;
                const c3PrevDetBeforeSubj =
                  c3SubjIdx >= 1 ? findHeadDetBeforeSubj(effSeg, c3SubjIdx) : "";
                const c3StemW = w.slice(0, -1);
                const c3HasAdvNext =
                  isEnPostVerbAdvOrParticle(nextW) || isLyAdverbNotVerb(nextW);
                const c3IsMorphOrUnambig3sg =
                  isMorphologicalEn3sgVerb(w) ||
                  EN_UNAMBIGUOUS_VERB_RX.test(w) ||
                  EN_STOPWORD_3SG_VERB_RX.test(w);
                const c3NextIsBareObjNp =
                  nextW.length >= 2 &&
                  !isLastTok &&
                  !NP_PREP_BOUNDARY_RX.test(nextW) &&
                  !STOPWORDS.has(nextW) &&
                  !OHNE_COORD_CONJ_RX.test(nextW) &&
                  !NEGATION_MARKERS.has(nextW) &&
                  !c3HasAdvNext &&
                  !COPULA_AUX_RX.test(nextW) &&
                  !FINITE_CLAUSE_VERB_RX.test(nextW) &&
                  !EN_MODAL_RX.test(nextW) &&
                  !EN_DO_AUX_RX.test(nextW) &&
                  !isEnAuxModalBeforeNegAt(effSeg, segIdx + 1, effSegCap) &&
                  !EN_CONTRACTION_NEG_VERB_RX.test(nextW) &&
                  !EN_UNAMBIGUOUS_VERB_RX.test(nextW) &&
                  !(CLAUSE_VERB_BASE_RX.test(nextW) && !nextW.endsWith("s")) &&
                  !isPlausibleUnlistedEnPluralVerb(
                    nextW,
                    w,
                    effSeg[segIdx + 2] || "",
                    effSeg,
                    segIdx + 1
                  );
                const c3PrevSubjAfterSgDet =
                  /^(?:a|an|this|that|each|every)$/.test(c3PrevDetBeforeSubj) ||
                  (/^(?:the|my|your|his|her|its|our|their)$/.test(c3PrevDetBeforeSubj) &&
                    isEnSgSubjNotPluralS(c3SubjW) &&
                    !STOPWORDS.has(c3SubjW) &&
                    !confirmsPluralNounRole(w) &&
                    (!EN_ADJ_BEFORE_PLURAL_RX.test(c3SubjW) ||
                      (!EN_NON_VERB_BASE_NOUN_RX.test(c3StemW) &&
                        !CLAUSE_VERB_BASE_RX.test(w) &&
                        !EN_ER_OR_NOUN_RX.test(c3StemW) &&
                        !EN_NOMINAL_ATES_RX.test(w) &&
                        !EN_NOMINAL_ISES_RX.test(w) &&
                        !isEnNonSubjectAdj(c3StemW) &&
                        c3ClaimVerbRole !== false &&
                        (c3ClaimVerbRole === true ||
                          EN_NP_DET_RESET_RX.test(nextW) ||
                          c3NextIsBareObjNp))) &&
                    (!EN_NON_VERB_BASE_NOUN_RX.test(c3StemW) ||
                      (c3ClaimVerbRole === true && !EN_MORPH_NON_VERB_BASE_RX.test(c3StemW)) ||
                      (!EN_ADJ_BEFORE_PLURAL_RX.test(c3SubjW) &&
                        !EN_MORPH_NON_VERB_BASE_RX.test(c3StemW) &&
                        !EN_STRICT_NON_VERB_NOUN_RX.test(c3StemW) &&
                        c3ClaimVerbRole !== false &&
                        (EN_NP_DET_RESET_RX.test(nextW) || c3NextIsBareObjNp))) &&
                    (c3ClaimVerbRole === true || !EN_ER_OR_NOUN_RX.test(c3StemW)) &&
                    !EN_NOMINAL_ATES_RX.test(w) &&
                    !EN_NOMINAL_ISES_RX.test(w) &&
                    !isEnNonSubjectAdj(c3StemW) &&
                    (EN_NP_DET_RESET_RX.test(nextW) ||
                      c3IsMorphOrUnambig3sg ||
                      c3ClaimVerbRole === true ||
                      (c3ClaimVerbRole !== false &&
                        !COPULA_AUX_RX.test(nextW) &&
                        !FINITE_CLAUSE_VERB_RX.test(nextW) &&
                        !EN_MODAL_RX.test(nextW) &&
                        !EN_DO_AUX_RX.test(nextW) &&
                        !isEnAuxModalBeforeNegAt(effSeg, segIdx + 1, effSegCap) &&
                        !EN_CONTRACTION_NEG_VERB_RX.test(nextW) &&
                        !EN_UNAMBIGUOUS_VERB_RX.test(nextW) &&
                        !(CLAUSE_VERB_BASE_RX.test(nextW) && !nextW.endsWith("s")) &&
                        (c3SubjIdx < segIdx - 1 ||
                          /[bcdfghjklmnpqrstvwxz]id$/.test(c3SubjW) ||
                          !isPlausibleUnlistedEnPluralVerb(
                            nextW,
                            w,
                            effSeg[segIdx + 2] || "",
                            effSeg,
                            segIdx + 1
                          )) &&
                        (((!isEnNonSubjectAdj(c3SubjW) ||
                          /[bcdfghjklmnpqrstvwxz]id$/.test(c3SubjW) ||
                          c3IsMorphOrUnambig3sg ||
                          (CLAUSE_VERB_BASE_RX.test(w) && !EN_NON_VERB_BASE_NOUN_RX.test(c3StemW))) &&
                          (isLastTok || NP_PREP_BOUNDARY_RX.test(nextW) || c3HasAdvNext)) ||
                          (CLAUSE_VERB_BASE_RX.test(w) && NP_PREP_BOUNDARY_RX.test(nextW)) ||
                          c3NextIsBareObjNp))));
                const c3PrevAdjBlocked = isEnNonSubjectAdj(c3SubjW) && !c3PrevSubjAfterSgDet;
                // Rule C3: 3sg -s finite verb (block preposition noun-heads when Clause 2 has plural copula or no singular det)
                const c3IsClaimConfirmed3sgVerb =
                  c3ClaimVerbRole === true &&
                  !confirmsPluralNounRole(w) &&
                  !c3PrevAdjBlocked &&
                  (!EN_NON_VERB_BASE_NOUN_RX.test(w.slice(0, -1)) ||
                    CLAUSE_VERB_BASE_RX.test(w) ||
                    (!EN_MORPH_NON_VERB_BASE_RX.test(w.slice(0, -1)) && isEnSgSubjNotPluralS(c3SubjW)));
                const isAllowedMidErsVerb =
                  /ers$/.test(w) &&
                  !isLastTok &&
                  (EN_NP_DET_RESET_RX.test(nextW) ||
                    (/ly$/.test(nextW) && segIdx + 1 === effSeg.length - 1) ||
                    (startsWithSgEnDet && pos === 1));
                const c3IsAllowedIngsVerb =
                  /^[^aeiouy]+ings$/.test(w) &&
                  !/^(?:things|wings|kings)$/.test(w) &&
                  !c3PrevAdjBlocked &&
                  (c3ClaimVerbRole === true || c3PrevSubjAfterSgDet);
                const c3IsAllowedAmsUmsVerb =
                  /(?:ams|ums)$/.test(w) &&
                  !/(?:grams|teams|[aeiou]ums|orums|lbums)$/.test(w) &&
                  !c3PrevAdjBlocked &&
                  (c3ClaimVerbRole === true || c3PrevSubjAfterSgDet);
                if (
                  ((!isLastTok &&
                    !c3PrevAdjBlocked &&
                    !confirmsPluralNounRole(w) &&
                    !(
                      EN_NP_DET_RESET_RX.test(effSeg[0] || "") &&
                      !c3PrevSubjAfterSgDet &&
                      !isMorphologicalEn3sgVerb(w) &&
                      !EN_UNAMBIGUOUS_VERB_RX.test(w) &&
                      c3ClaimVerbRole !== true
                    )) ||
                    ((isMorphologicalEn3sgVerb(w) || EN_UNAMBIGUOUS_VERB_RX.test(w)) && !c3PrevAdjBlocked) ||
                    (c3IsClaimConfirmed3sgVerb &&
                      !(effSeg[0] === "the" && pos === 1 && CLAUSE_VERB_BASE_RX.test(w) && prevLooksAdjForBaseNoun)) ||
                    (c3PrevSubjAfterSgDet &&
                      !c3PrevAdjBlocked &&
                      !confirmsPluralNounRole(w) &&
                      (!EN_NON_VERB_BASE_NOUN_RX.test(w.slice(0, -1)) || c3PrevSubjAfterSgDet) &&
                      !isEnNonSubjectAdj(w.slice(0, -1)) &&
                      c3ClaimVerbRole !== false &&
                      (startsWithSgEnDet ||
                        /[bcdfghjklmnpqrstvwxz]id$/.test(c3SubjW) ||
                        !clause2HasPluralOrModalPred ||
                        (claimContext?.claimWordSet?.has(c3SubjW) &&
                          !claimConfirmsWordIsPluralNoun(claimContext, c3SubjW))))) &&
                  w.length >= 4 &&
                  /[^s]s$/.test(w) &&
                  (!/(?:us|is|as|os|ss|ness|less|ous|ments|tions|sions|ances|ences|ities|ships|hoods|ings|ers|ors|ures|ales|iles|ages|oses|yses|ems|ams|ums)$/.test(
                    w
                  ) ||
                    isAllowedMidErsVerb ||
                    c3IsAllowedIngsVerb ||
                    c3IsAllowedAmsUmsVerb) &&
                  !EN_NOMINAL_ISES_RX.test(w) &&
                  (!STOPWORDS.has(w) || CLAUSE_VERB_BASE_RX.test(w) || EN_STOPWORD_3SG_VERB_RX.test(w)) &&
                  isEnSgSubjNotPluralS(c3SubjW) &&
                  !EN_NP_DET_RESET_RX.test(c3SubjW) &&
                  !NP_PREP_BOUNDARY_RX.test(c3SubjW) &&
                  !OHNE_COORD_CONJ_RX.test(c3SubjW) &&
                  !NEGATION_MARKERS.has(c3SubjW) &&
                  !/^(?:many|several|two|three|four|five|all|some|few|various|no|kein(?:e[nrsm]?)?)$/.test(
                    c3SubjW
                  ) &&
                  !(effSegCap && effSegCap[c3SubjIdx] && (c3SubjIdx > 1 || !isEnglishClause)) &&
                  !COPULA_AUX_RX.test(nextW) &&
                  !EN_MODAL_RX.test(nextW) &&
                  !EN_DO_AUX_RX.test(nextW) &&
                  !(EN_REL_PRON_BOUNDARY_RX.test(nextW) &&
                    (confirmsPluralNounRole(w) ||
                      (effSeg[0] === "the" && CLAUSE_VERB_BASE_RX.test(w) && clause2HasPluralOrModalPred))) &&
                  (!NP_PREP_BOUNDARY_RX.test(nextW) ||
                    startsWithSgEnDet ||
                    !clause2HasPluralOrModalPred ||
                    (effSeg[0] === "the" &&
                      pos === 1 &&
                      !prevLooksAdjForBaseNoun &&
                      !confirmsPluralNounRole(w)) ||
                    (!c3PrevAdjBlocked &&
                      !confirmsPluralNounRole(w) &&
                      (isMorphologicalEn3sgVerb(w) ||
                        c3IsClaimConfirmed3sgVerb ||
                        (c3PrevSubjAfterSgDet &&
                          !EN_ADJ_BEFORE_PLURAL_RX.test(c3SubjW) &&
                          !STOPWORDS.has(c3SubjW) &&
                          !isEnNonSubjectAdj(w.slice(0, -1)) &&
                          c3ClaimVerbRole !== false &&
                          (EN_UNAMBIGUOUS_VERB_RX.test(w) || !EN_NON_VERB_BASE_NOUN_RX.test(w.slice(0, -1))))))) &&
                  followedByNonNounSlot
                ) {
                  return true;
                }
                // Rule C3b: Singular [SgSubj] [3sgVerb-s] [BareObjectNP]
                const wStem = w.slice(0, -1);
                const isAgentOrNounStem =
                  /(?:er|or)s$/.test(w) &&
                  (EN_ER_OR_NOUN_RX.test(wStem) ||
                    /(?:ator|itor)$/.test(wStem) ||
                    isNonVerbErOrModifier(wStem));
                const startsWithPlOnlyDet =
                  /^(?:these|those|many|several|few|both|various|two|three|four|five)$/.test(
                    effSeg[0] || ""
                  );
                const prevIsSgCompatible =
                  isEnSgSubjNotPluralS(c3SubjW) &&
                  !EN_IRREGULAR_PLURAL_SUBJ_RX.test(c3SubjW) &&
                  !EN_NP_DET_RESET_RX.test(c3SubjW) &&
                  !NP_PREP_BOUNDARY_RX.test(c3SubjW) &&
                  !OHNE_COORD_CONJ_RX.test(c3SubjW) &&
                  !NEGATION_MARKERS.has(c3SubjW) &&
                  !/^(?:many|several|two|three|four|five|six|seven|eight|nine|ten|all|some|few|various|both|most)$/.test(
                    c3SubjW
                  ) &&
                  !c3PrevAdjBlocked &&
                  (isEnglishClause || !(effSegCap && effSegCap[c3SubjIdx]));
                const nextIsValidBareObject =
                  (nextW.length >= 2 || (/^\d+$/.test(nextW) && segIdx + 2 < effSeg.length)) &&
                  !STOPWORDS.has(nextW) &&
                  !NP_PREP_BOUNDARY_RX.test(nextW) &&
                  !OHNE_COORD_CONJ_RX.test(nextW) &&
                  !NEGATION_MARKERS.has(nextW) &&
                  !COPULA_AUX_RX.test(nextW) &&
                  !FINITE_CLAUSE_VERB_RX.test(nextW) &&
                  !EN_MODAL_RX.test(nextW) &&
                  !isEnAuxModalBeforeNegAt(effSeg, segIdx + 1, effSegCap) &&
                  !EN_CONTRACTION_NEG_VERB_RX.test(nextW) &&
                  !EN_NON_VERB_ADV_IN_F1_RX.test(nextW) &&
                  !EN_SPATIAL_PARTICLE_ADV_RX.test(nextW) &&
                  !/^(?:up|down|out|in|back|after|side|home|on|north|south|east|west)wards?$/.test(
                    nextW
                  ) &&
                  !(
                    segIdx + 1 === effSeg.length - 1 &&
                    !nextW.endsWith("s") &&
                    (CLAUSE_VERB_BASE_RX.test(nextW) || EN_UNAMBIGUOUS_VERB_RX.test(nextW))
                  ) &&
                  (!/^\d+$/.test(nextW) || segIdx + 2 < effSeg.length);
                if (
                  isEnglishClause &&
                  !isLastTok &&
                  segIdx >= 1 &&
                  !startsWithPlOnlyDet &&
                  w.length >= 4 &&
                  /[^s]s$/.test(w) &&
                  (!STOPWORDS.has(w) || CLAUSE_VERB_BASE_RX.test(w) || EN_STOPWORD_3SG_VERB_RX.test(w)) &&
                  (!/(?:us|is|as|os|ss|ness|less|ous|ments|tions|sions|ances|ences|ities|ships|hoods|ings|ems|ams|ums|ics)$/.test(
                    w
                  ) ||
                    (/^[^aeiouy]+ings$/.test(w) && !/^(?:things|wings|kings)$/.test(w)) ||
                    (/(?:ams|ums)$/.test(w) && !/(?:grams|teams|[aeiou]ums|orums|lbums)$/.test(w))) &&
                  !EN_NOMINAL_ATES_RX.test(w) &&
                  !EN_NOMINAL_ISES_RX.test(w) &&
                  !isEnNonSubjectAdj(w) &&
                  !isNonVerbErOrModifier(w) &&
                  !isAgentOrNounStem &&
                  (!EN_NON_VERB_BASE_NOUN_RX.test(wStem) ||
                    (!EN_MORPH_NON_VERB_BASE_RX.test(wStem) &&
                      c3ClaimVerbRole === true &&
                      !confirmsPluralNounRole(w) &&
                      isEnSgSubjNotPluralS(c3SubjW))) &&
                  !(
                    !startsWithSgEnDet &&
                    !isMorphologicalEn3sgVerb(w) &&
                    (confirmsPluralNounRole(w)
                      ? !(
                          segIdx >= 1 &&
                          isEnSgSubjNotPluralS(c3SubjW) &&
                          (c3ClaimVerbRole === true ||
                            ![...(claimContext?.claimWordSet || [])].some(
                              (cw) => wordsMatch(w, cw) || (wStem.length >= 3 && cw === wStem)
                            ))
                        )
                      : segIdx >= 1 &&
                        isEnSgSubjNotPluralS(c3SubjW) &&
                        claimSharesClause2Pred &&
                        !clause2SharesCandidateVerb(w) &&
                        c3ClaimVerbRole !== true &&
                        [...(claimContext?.claimWordSet || [])].some(
                          (cw) => wordsMatch(w, cw) || (wStem.length >= 3 && cw === wStem)
                        ))
                  ) &&
                  prevIsSgCompatible &&
                  nextIsValidBareObject
                ) {
                  return true;
                }
                // Rule C4b: Transitive [Adj/Det] [PluralNoun-s] ([Adv]) [NonNominalVerb] [Object]
                let c4bSubjIdx = segIdx - 1;
                while (
                  c4bSubjIdx >= 1 &&
                  (/^(?:often|always|seldom|sometimes|also|just|even|already|still|now|then)$/.test(
                    effSeg[c4bSubjIdx] || ""
                  ) ||
                    isLyAdverbNotVerb(effSeg[c4bSubjIdx] || ""))
                ) {
                  c4bSubjIdx--;
                }
                const c4bSubjW = c4bSubjIdx >= 0 ? effSeg[c4bSubjIdx] || "" : "";
                const c4bPrevIsPlSubj =
                  EN_IRREGULAR_PLURAL_SUBJ_RX.test(c4bSubjW) ||
                  (/[^s]s$/.test(c4bSubjW) &&
                    !/(?:us|is|as|os|this)$/.test(c4bSubjW) &&
                    !/^(?:always|perhaps|thus|across|less|its|his)$/.test(c4bSubjW));
                const isRejectedErOrForC4b =
                  /(?:er|or)$/.test(w) &&
                  !CLAUSE_VERB_BASE_RX.test(w) &&
                  (EN_ER_OR_NOUN_RX.test(w) ||
                    /(?:ator|itor)$/.test(w) ||
                    isNonVerbErOrModifier(w));
                const c4bAllowsClause2Pred =
                  !clause2SharesCandidateVerb(w) ||
                  CLAUSE_VERB_BASE_RX.test(w) ||
                  (enClause2VerbIdx >= 0 &&
                    !COPULA_AUX_RX.test(clause2AllWords[enClause2VerbIdx] || ""));
                if (
                  isEnglishClause &&
                  c4bAllowsClause2Pred &&
                  !isLastTok &&
                  segIdx >= 1 &&
                  c4bPrevIsPlSubj &&
                  w.length >= 3 &&
                  (!STOPWORDS.has(w) ||
                    CLAUSE_VERB_BASE_RX.test(w) ||
                    EN_STOPWORD_BASE_VERB_RX.test(w) ||
                    isEnStopwordOrAmbigBaseVerbAt(effSeg, segIdx, effSegCap)) &&
                  !NP_PREP_BOUNDARY_RX.test(w) &&
                  !OHNE_COORD_CONJ_RX.test(w) &&
                  !NEGATION_MARKERS.has(w) &&
                  !isLyAdverbNotVerb(w) &&
                  !/^(?:is|are|was|were)$/.test(w) &&
                  !/(?:tion|sion|ness|ity|[a-z]{3,}ship|[aeiouy][a-z]*ing|s|ic|ous|ful|less|um|us|is|as|os|age|ure)$/.test(
                    w
                  ) &&
                  (!w.endsWith("ment") || EN_VERBAL_MENT_RX.test(w)) &&
                  !(w.endsWith("ed") && !EN_STOPWORD_BASE_VERB_RX.test(w)) &&
                  !isRejectedErOrForC4b &&
                  (!EN_NON_VERB_BASE_NOUN_RX.test(w) ||
                    isEnHomographTransitiveBaseVerbAt(effSeg, segIdx, c4bSubjW, effSegCap, claimContext, 0)) &&
                  !isEnModifierNotTransitiveVerb(w, nextW, claimContext, c4bSubjW) &&
                  isEnValidTransitiveObjFollowAt(effSeg, segIdx, effSegCap)
                ) {
                  return true;
                }
                // Rule C4: General base plural verb (with !clause2SharesCandidateVerb + noun guard for both mid-clause and clause-final)
                const isNominalOrSharedBaseWord =
                  EN_NON_VERB_BASE_NOUN_RX.test(w) ||
                  clause2SharesCandidateVerb(w) ||
                  (claimSharesClause2Pred && claimContext?.claimWordSet?.has(w)) ||
                  (!CLAUSE_VERB_BASE_RX.test(w) &&
                    !FINITE_CLAUSE_VERB_RX.test(w) &&
                    !EN_UNAMBIGUOUS_VERB_RX.test(w) &&
                    (claimConfirmsWordNotFiniteVerb(claimContext, w) ||
                      (isLastTok &&
                        !isEnPostVerbAdvOrParticle(nextW) &&
                        !isLyAdverbNotVerb(nextW) &&
                        effSeg[0] === "the" &&
                        clause2HasPluralOrModalPred &&
                        claimContext?.claimWordSet &&
                        !claimContext.claimWordSet.has(w)))) ||
                  /(?:um|us|is|as|os|age|ure|[a-z]{3,}ary|[a-z]{2,}ory|[a-z]{2,}ery|[a-z]{2,}ury|[bcdfghjklmnpqrstvwxz]try|ty|cy|sy|gy|my|ny|py|hy)$/.test(w);
                if (
                  (!isLastTok || w.length >= 4) &&
                  !isNominalOrSharedBaseWord &&
                  w.length >= 3 &&
                  prevIsPlSubj &&
                  followedByNonNounSlot &&
                  !STOPWORDS.has(w) &&
                  !NP_PREP_BOUNDARY_RX.test(w) &&
                  !OHNE_COORD_CONJ_RX.test(w) &&
                  !NEGATION_MARKERS.has(w) &&
                  !EN_NON_VERB_ADV_IN_F1_RX.test(w) &&
                  !EN_SPATIAL_PARTICLE_ADV_RX.test(w) &&
                  !isLyAdverbNotVerb(w) &&
                  !/^(?:is|are|was|were)$/.test(w) &&
                  (!w.endsWith("ment") || EN_VERBAL_MENT_RX.test(w)) &&
                  !/(?:tion|sion|ness|ity|ship|ing|s|ed|ic|ive|ble|ous|ful|less)$/.test(
                    w
                  ) &&
                  (!(/(?:er|or)$/.test(w)) || !NP_PREP_BOUNDARY_RX.test(nextW))
                ) {
                  return true;
                }
                return false;
              });
              if (hasMidEnVerb) return true;
            }
          } else if (!hasMidSegCap) {
            // German copula in Clause 2 (ist/sind/war/waren/wird/werden/wurde/wurden)
            const hasPresentDeCopulaAfter = afterU.some((w) =>
              /^(?:ist|sind|wird|werden|bleibt|bleiben)$/.test(w)
            );
            const hasPluralDeCopulaAfter = afterU.some((w) =>
              /^(?:sind|waren|werden|wurden|bleiben|blieben)$/.test(w)
            );
            const allowTePastHere = !hasPresentDeCopulaAfter && !hasPluralDeCopulaAfter;
            const startsWithDeDet = DE_NP_DET_RESET_RX.test(segBeforeU[0] || "");
            const minVerbIdxForMidDet = startsWithDeDet ? 2 : 1;
            const hasMidDetWithoutPrep = segBeforeU.some((w, idx) => {
              if (
                idx <= 0 ||
                !DE_NP_DET_RESET_RX.test(w) ||
                DE_STRICT_GEN_DET_RX.test(w) ||
                NP_PREP_BOUNDARY_RX.test(segBeforeU[idx - 1])
              ) {
                return false;
              }
              if (
                startsWithDeDet &&
                /^(?:der|einer)$/.test(w) &&
                idx >= 3 &&
                !FINITE_CLAUSE_VERB_RX.test(segBeforeU[idx - 1]) &&
                segBeforeU
                  .slice(1, idx - 1)
                  .every(
                    (adjW) =>
                      (isDeInflectedAdjE(adjW) || /(?:e|en|es|er)$/.test(adjW)) &&
                      !FINITE_CLAUSE_VERB_RX.test(adjW) &&
                      !NP_PREP_BOUNDARY_RX.test(adjW)
                  )
              ) {
                return false;
              }
              return segBeforeU
                .slice(minVerbIdxForMidDet, idx)
                .some((pw) => isPlausibleDeFiniteVerb(pw, true, true));
            });
            if (hasMidDetWithoutPrep) {
              return true;
            }
            if (!startsWithDeDet) {
              const clause2Words = words.slice(u + 1);
              const copIdxInClause2 = clause2Words.findIndex((w) => DE_COPULA_RX.test(w));
              const clause2CopulaWord = copIdxInClause2 >= 0 ? clause2Words[copIdxInClause2] : "";
              const clause2AfterCop =
                copIdxInClause2 >= 0 ? clause2Words.slice(copIdxInClause2 + 1) : [];
              const clause2PredContent = clause2AfterCop.filter(
                (pw) =>
                  !NEGATION_MARKERS.has(pw) &&
                  !NP_PREP_BOUNDARY_RX.test(pw) &&
                  !DE_NP_DET_RESET_RX.test(pw) &&
                  !DE_COPULA_RX.test(pw) &&
                  pw.length >= 2
              );
              const claimSharesClause2 = Boolean(
                claimContext &&
                  clause2CopulaWord &&
                  claimContext.claimWordSet.has(clause2CopulaWord) &&
                  clause2PredContent.some((pw) => claimContext.claimWordSet.has(pw))
              );
              const isClaimAssertedAdjNounPair = (w, idx) => {
                if (!claimContext || idx <= 0) return false;
                const prevW = segBeforeU[idx - 1] || "";
                const prevIsAdjECand =
                  isDeInflectedAdjE(prevW) ||
                  (/e$/.test(prevW) &&
                    !/te$/.test(prevW) &&
                    !DE_ADJ_E_NOUN_COLLISION_RX.test(prevW) &&
                    !DE_NOMINAL_SUFFIX_RX.test(prevW));
                return (
                  prevIsAdjECand &&
                  /en$/.test(w) &&
                  !FINITE_CLAUSE_VERB_RX.test(w) &&
                  claimContext.claimWordSet.has(w) &&
                  (claimContext.claimMidCapWordSet?.has(w) || claimSharesClause2)
                );
              };
              const hasFiniteVerbInSeg = segBeforeU.some(
                (w, idx) =>
                  idx >= 1 &&
                  !segBeforeU
                    .slice(0, idx)
                    .every(
                      (prevW) =>
                        isDeInflectedAdjE(prevW) ||
                        DE_QUANT_DET_RESET_RX.test(prevW) ||
                        DE_ADJ_EN_RX.test(prevW)
                    ) &&
                  !isClaimAssertedAdjNounPair(w, idx) &&
                  isPlausibleDeFiniteVerb(w, false, allowTePastHere)
              );
              if (hasFiniteVerbInSeg) {
                return true;
              }
            } else {
              const isDePpOrGenStart = (w, idx) =>
                CLAUSE_PREP_BOUNDARY_RX.test(w) ||
                NP_PREP_BOUNDARY_RX.test(w) ||
                (idx >= 2 && /^(?:des|der|eines|einer)$/.test(w));
              const firstPpOrGenIdx = segBeforeU.findIndex(
                (w, idx) => idx >= 1 && isDePpOrGenStart(w, idx)
              );
              const prePpEnd = firstPpOrGenIdx >= 0 ? firstPpOrGenIdx : segBeforeU.length;
              const prePpSeg = segBeforeU.slice(0, prePpEnd);
              const hasPrePpVerb = prePpSeg.some(
                (w, idx) =>
                  idx >= 2 &&
                  !prePpSeg
                    .slice(1, idx)
                    .every((prevW) => isDeInflectedAdjE(prevW) || DE_ADJ_EN_RX.test(prevW)) &&
                  isPlausibleDeFiniteVerb(w, true, allowTePastHere)
              );
              if (hasPrePpVerb) return true;
              if (firstPpOrGenIdx >= 0) {
                let p = firstPpOrGenIdx;
                while (p < segBeforeU.length && isDePpOrGenStart(segBeforeU[p], p)) {
                  p++;
                  if (p < segBeforeU.length && DE_NP_DET_RESET_RX.test(segBeforeU[p])) {
                    p++;
                  }
                  while (
                    p + 1 < segBeforeU.length &&
                    (isDeInflectedAdjE(segBeforeU[p]) ||
                      DE_ADJ_EN_RX.test(segBeforeU[p]) ||
                      isDeInflectedAdjE(segBeforeU[p].replace(/n$/, "")) ||
                      /(?:igen|ischen|lichen|baren|samen|haften|vollen|losen|ierten|alen|ellen|iven|enden|es|em)$/.test(
                        segBeforeU[p]
                      ) ||
                      (/e$/.test(segBeforeU[p]) && !/te$/.test(segBeforeU[p]))) &&
                    !FINITE_CLAUSE_VERB_RX.test(segBeforeU[p]) &&
                    !FINITE_CLAUSE_VERB_RX.test(segBeforeU[p + 1]) &&
                    !COPULA_AUX_RX.test(segBeforeU[p + 1]) &&
                    !/(?:t|te|iert)$/.test(segBeforeU[p + 1])
                  ) {
                    p++;
                  }
                  if (p < segBeforeU.length) {
                    p++;
                  }
                }
                const postPpSeg = segBeforeU.slice(p);
                if (postPpSeg.some((w) => isPlausibleDeFiniteVerb(w, true, allowTePastHere))) {
                  return true;
                }
              }
            }
          }
        }
      }
    }
  }
  return false;
}

function isCleanForwardSubjectSpan(words, i, j, wordIsCap = null, claimContext = null) {
  if (isAcrossSeparateVerbClause(words, i, j, wordIsCap, claimContext)) return false;
  const isEnSpan = !words.some((w) => DE_UNAMBIGUOUS_FUNC_RX.test(w));
  let prevBound = i;
  for (let u = i + 1; u < j; u++) {
    if (OHNE_COORD_CONJ_RX.test(words[u])) {
      if (u - prevBound > 8) return false;
      const beforeCoord = words.slice(prevBound + 1, u);
      const beforeCoordEff = isEnSpan
        ? collapseEnRelClauses(beforeCoord, null, claimContext).tokens
        : beforeCoord;
      const startIdx = prevBound + 1;
      prevBound = u;
      if (
        beforeCoordEff.some((w, offset) => {
          if (COORD_CLAUSE_PREDICATE_STOP_RX.test(w) || FINITE_CLAUSE_VERB_RX.test(w)) {
            return true;
          }
          if (/^\d+$/.test(w) && !isEnSpan) {
            const absIdx = startIdx + offset;
            let anchorIdx = absIdx - 1;
            while (anchorIdx > 0 && /^v?\d{1,4}$/.test(words[anchorIdx])) {
              anchorIdx--;
            }
            const anchorW = anchorIdx >= 0 ? words[anchorIdx] : "";
            const isVersionOrTierDigit =
              /^\d{1,4}$/.test(w) &&
              (anchorW.length >= 3 || /^v\d+$/.test(anchorW)) &&
              !STOPWORDS.has(anchorW) &&
              !CLAUSE_PREP_BOUNDARY_RX.test(anchorW) &&
              !FINITE_CLAUSE_VERB_RX.test(anchorW) &&
              !COPULA_AUX_RX.test(anchorW) &&
              (/^\d{1,2}$/.test(w) ||
                /^(?:phase|stufe|schritt|kapitel|abschnitt|teil|version|release|tier|modul|bereich|ebene|kategorie|nr|no|nummer|wave|welle|runde|iteration|slide|folie|ap|sla|kw|cw|paket|projekt|budget|plan|roadmap)$/i.test(
                  anchorW
                ) ||
                /^v\d+$/.test(anchorW) ||
                Boolean(wordIsCap && wordIsCap[anchorIdx]));
            return !isVersionOrTierDigit;
          }
          return false;
        })
      ) {
        return false;
      }
      const afterCoord = words.slice(u + 1, j);
      if (!afterCoord.some((w) => COPULA_AUX_RX.test(w))) {
        return false;
      }
    }
  }
  return true;
}

function tokenMatchesClaimTerm(sentTok, term, claimHyphenCompounds = null) {
  if (!sentTok || !term) return false;
  if (sentTok === `${term}frei`) return true;
  if (wordsMatch(sentTok, term)) return true;
  if (
    sentTok.includes("-") &&
    Array.isArray(claimHyphenCompounds) &&
    claimHyphenCompounds.length > 0
  ) {
    if (claimHyphenCompounds.some((cw) => wordsMatch(cw, sentTok))) {
      return sentTok.split("-").some((seg) => seg.length >= 3 && wordsMatch(seg, term));
    }
  }
  return false;
}

function claimSatisfiesPreOhne(
  words,
  wordIsCap,
  boundIdx,
  claimWordSet,
  claimHyphenCompounds,
  term = null,
  claimPrepOnlyTerms = null
) {
  if (!claimWordSet || claimWordSet.has("ohne") || claimWordSet.has("without")) return false;
  let effectiveBoundIdx = boundIdx;
  if (words[boundIdx] === "nor" || words[boundIdx] === "noch") {
    const targetPair = words[boundIdx] === "nor" ? "neither" : "weder";
    let pairedIdx = -1;
    for (let k = boundIdx - 1; k >= 0; k--) {
      if (words[k] === targetPair) {
        pairedIdx = k;
        break;
      }
      if (
        NEGATION_MARKERS.has(words[k]) &&
        words[k] !== "ohne" &&
        words[k] !== "without" &&
        words[k] !== "nor"
      ) {
        break;
      }
    }
    if (pairedIdx < 0) return false;
    effectiveBoundIdx = pairedIdx;
  }
  let preOhneIdx = -1;
  for (let k = effectiveBoundIdx - 1; k >= 0; k--) {
    if (NEGATION_MARKERS.has(words[k]) && words[k] !== "ohne" && words[k] !== "without") {
      break;
    }
    if (
      (words[k] === "ohne" || words[k] === "without") &&
      !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[k + 1] || "")
    ) {
      preOhneIdx = k;
      break;
    }
  }
  let spanStart = 0;
  let spanEnd = -1;
  if (preOhneIdx >= 0) {
    let firstVerbPos = -1;
    let seenLowerNonBound = 0;
    for (let p = preOhneIdx + 1; p < effectiveBoundIdx; p++) {
      const pw = words[p];
      if (
        FINITE_CLAUSE_VERB_RX.test(pw) ||
        COPULA_AUX_RX.test(pw) ||
        hasCapNounFollowedByLowerVerb(
          words.slice(preOhneIdx + 1, p + 1),
          wordIsCap ? wordIsCap.slice(preOhneIdx + 1, p + 1) : null
        )
      ) {
        firstVerbPos = p;
        break;
      }
      if (wordIsCap && wordIsCap[p]) {
        const prevW = words[p - 1] || "";
        const prevIsBound =
          p === preOhneIdx + 1 ||
          NP_PREP_BOUNDARY_RX.test(prevW) ||
          OHNE_COORD_CONJ_RX.test(prevW) ||
          NP_DET_RESET_RX.test(prevW);
        if (
          !prevIsBound &&
          seenLowerNonBound >= 2 &&
          (/(?:t|te|ten|tet|s|ed)$/.test(prevW) ||
            (p + 1 === effectiveBoundIdx && !/e$/.test(prevW)))
        ) {
          firstVerbPos = p - 1;
          break;
        }
        seenLowerNonBound = -999; // cap noun seen; subsequent lower verb handled by hasCapNounFollowedByLowerVerb
      } else if (
        !STOPWORDS.has(pw) &&
        !NP_PREP_BOUNDARY_RX.test(pw) &&
        !OHNE_COORD_CONJ_RX.test(pw) &&
        !NP_DET_RESET_RX.test(pw) &&
        !NP_INTERNAL_LOWER_RX.test(pw) &&
        pw.length >= 2
      ) {
        seenLowerNonBound++;
      }
    }
    spanEnd = firstVerbPos > preOhneIdx ? firstVerbPos : -1;
    let clauseStartBeforeOhne = 0;
    for (let k = preOhneIdx - 1; k >= 0; k--) {
      if (OHNE_COORD_CONJ_RX.test(words[k])) {
        const prevSeg = words.slice(0, k);
        const prevSegHasVerb =
          prevSeg.some((w) => FINITE_CLAUSE_VERB_RX.test(w) || COPULA_AUX_RX.test(w)) ||
          hasCapNounFollowedByLowerVerb(prevSeg, wordIsCap ? wordIsCap.slice(0, k) : null, {
            isSentenceStart: true,
          }) ||
          prevSeg.some((w, idx) => idx >= 1 && isPlausibleDeFiniteVerb(w, true, false));
        if (prevSegHasVerb) {
          clauseStartBeforeOhne = k + 1;
          break;
        }
      }
    }
    spanStart = clauseStartBeforeOhne;
    if (spanEnd > preOhneIdx) {
      const preOhneClause = words.slice(clauseStartBeforeOhne, preOhneIdx);
      const preOhneClauseCap = wordIsCap ? wordIsCap.slice(clauseStartBeforeOhne, preOhneIdx) : null;
      const hasVerbBeforeOhne =
        preOhneClause.some((w) => FINITE_CLAUSE_VERB_RX.test(w) || COPULA_AUX_RX.test(w)) ||
        hasCapNounFollowedByLowerVerb(preOhneClause, preOhneClauseCap, {
          isSentenceStart: clauseStartBeforeOhne === 0,
        }) ||
        preOhneClause.some((w, idx) => idx >= 1 && isPlausibleDeFiniteVerb(w, true, false));
      if (hasVerbBeforeOhne) return false;
    }
    if (spanEnd < 0) {
      let lastVerbBeforeOhne = -1;
      for (let p = preOhneIdx - 1; p >= 0; p--) {
        const pw = words[p];
        if (
          FINITE_CLAUSE_VERB_RX.test(pw) ||
          COPULA_AUX_RX.test(pw) ||
          hasCapNounFollowedByLowerVerb(
            words.slice(0, p + 1),
            wordIsCap ? wordIsCap.slice(0, p + 1) : null,
            { isSentenceStart: true }
          )
        ) {
          lastVerbBeforeOhne = p;
          break;
        }
      }
      spanStart = lastVerbBeforeOhne >= 0 ? lastVerbBeforeOhne + 1 : 0;
      spanEnd = effectiveBoundIdx;
    }
    if (spanEnd <= preOhneIdx) return false;
  } else if (/^(?:nicht|not|cannot)$/.test(words[boundIdx] || "")) {
    let fwdOhneIdx = -1;
    for (let k = boundIdx + 1; k < Math.min(words.length, boundIdx + 6); k++) {
      const kw = words[k];
      if (OHNE_COORD_CONJ_RX.test(kw)) break;
      if (NEGATION_MARKERS.has(kw) && kw !== "ohne" && kw !== "without") break;
      if (
        (kw === "ohne" || kw === "without") &&
        !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[k + 1] || "")
      ) {
        fwdOhneIdx = k;
        break;
      }
    }
    if (fwdOhneIdx < 0) return false;
    spanStart = fwdOhneIdx;
    spanEnd = words.length;
    for (let k = fwdOhneIdx + 1; k < words.length; k++) {
      const kw = words[k];
      if (
        (NEGATION_MARKERS.has(kw) && kw !== "ohne" && kw !== "without") ||
        FINITE_CLAUSE_VERB_RX.test(kw) ||
        COPULA_AUX_RX.test(kw) ||
        hasCapNounFollowedByLowerVerb(
          words.slice(fwdOhneIdx + 1, k + 1),
          wordIsCap ? wordIsCap.slice(fwdOhneIdx + 1, k + 1) : null
        )
      ) {
        spanEnd = k;
        break;
      }
      if (
        OHNE_COORD_CONJ_RX.test(kw) &&
        words[k + 1] !== "ohne" &&
        words[k + 1] !== "without"
      ) {
        let nextSegEnd = words.length;
        for (let m = k + 1; m < words.length; m++) {
          if (
            OHNE_COORD_CONJ_RX.test(words[m]) ||
            words[m] === "ohne" ||
            words[m] === "without"
          ) {
            nextSegEnd = m;
            break;
          }
        }
        const nextSeg = words.slice(k + 1, nextSegEnd);
        const nextSegCap = wordIsCap ? wordIsCap.slice(k + 1, nextSegEnd) : null;
        const nextSegStartsNewClause =
          nextSeg.some(
            (w, idx) =>
              (NEGATION_MARKERS.has(w) && w !== "ohne" && w !== "without") ||
              FINITE_CLAUSE_VERB_RX.test(w) ||
              COPULA_AUX_RX.test(w) ||
              (idx >= 1 &&
                !nextSeg.slice(0, idx).every((t) => DE_NP_DET_RESET_RX.test(t) || isDeInflectedAdjE(t)) &&
                isPlausibleDeFiniteVerb(w, true, false))
          ) || hasCapNounFollowedByLowerVerb(nextSeg, nextSegCap);
        if (nextSegStartsNewClause) {
          spanEnd = k;
          break;
        }
      }
    }
    if (spanEnd <= fwdOhneIdx) return false;
  } else {
    return false;
  }
  const postOhneGroups = [];
  for (let pIdx = spanStart; pIdx < spanEnd; pIdx++) {
    if (
      (words[pIdx] === "ohne" || words[pIdx] === "without") &&
      !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[pIdx + 1] || "")
    ) {
      let fullItems = [];
      let headItems = [];
      let inPostNomPP = false;
      const flushGrp = () => {
        const chosen = headItems.length > 0 ? headItems : fullItems;
        if (chosen.length > 0) {
          const capChosen = chosen.filter((it) => it.isCap || /\d/.test(it.word));
          const finalTokens =
            capChosen.length > 0
              ? capChosen.map((it) => it.word)
              : chosen.length >= 2
                ? [chosen[chosen.length - 1].word]
                : chosen.map((it) => it.word);
          if (finalTokens.length > 0) postOhneGroups.push(finalTokens);
        }
        fullItems = [];
        headItems = [];
        inPostNomPP = false;
      };
      for (let q = pIdx + 1; q < spanEnd; q++) {
        const qw = words[q];
        if (
          qw === "ohne" ||
          qw === "without" ||
          FINITE_CLAUSE_VERB_RX.test(qw) ||
          COPULA_AUX_RX.test(qw)
        ) {
          break;
        }
        if (OHNE_COORD_CONJ_RX.test(qw)) {
          flushGrp();
          continue;
        }
        if (fullItems.length > 0 && POST_NOM_PP_RX.test(qw)) {
          inPostNomPP = true;
          continue;
        }
        if (
          !STOPWORDS.has(qw) &&
          !NP_PREP_BOUNDARY_RX.test(qw) &&
          !NP_DET_RESET_RX.test(qw) &&
          qw.length >= 2
        ) {
          const item = { word: qw, isCap: Boolean(wordIsCap && wordIsCap[q]) };
          fullItems.push(item);
          if (!inPostNomPP) headItems.push(item);
        }
      }
      flushGrp();
    }
  }
  if (postOhneGroups.length === 0) return false;
  const claimTokensArr = [...claimWordSet, ...(claimHyphenCompounds || [])];
  const matchesPrereqTok = (pt) => {
    if (
      claimTokensArr.some(
        (cw) => wordsMatch(cw, pt) || tokenMatchesClaimTerm(cw, pt, claimHyphenCompounds)
      )
    ) {
      return true;
    }
    if (pt.includes("-")) {
      const segs = pt.split("-").filter((seg) => seg.length >= 3 && !STOPWORDS.has(seg));
      if (
        segs.length >= 2 &&
        segs.every((seg) => claimTokensArr.some((cw) => wordsMatch(cw, seg)))
      ) {
        return true;
      }
    }
    return false;
  };
  if (postOhneGroups.every((grp) => grp.some((pt) => matchesPrereqTok(pt)))) {
    return true;
  }
  if (
    term &&
    claimPrepOnlyTerms &&
    claimPrepOnlyTerms.has(term) &&
    postOhneGroups.some((grp) => grp.some((pt) => matchesPrereqTok(pt)))
  ) {
    return true;
  }
  return false;
}

function hasNegationInClause(
  normSentence,
  term,
  claimWordSet = null,
  claimHyphenCompounds = null,
  rawSentence = null,
  claimMidCapWordSet = null,
  claimPrepOnlyTerms = null,
  claimWordSeq = null,
  claimVerbCheckClauses = null,
  claimVerbCheckClauseCaps = null
) {
  const claimContext = claimWordSet
    ? {
        claimWordSet,
        claimMidCapWordSet,
        claimWordSeq,
        claimVerbCheckClauses,
        claimVerbCheckClauseCaps,
      }
    : null;
  const variants = rawSentence
    ? [
        neutralizeBoundNegations(flattenParenCommas(preserveCaseNormalize(rawSentence))),
        neutralizeBoundNegations(stripParens(preserveCaseNormalize(rawSentence))),
      ]
    : [
        neutralizeBoundNegations(flattenParenCommas(normSentence)),
        neutralizeBoundNegations(stripParens(normSentence)),
      ];
  for (const prepared of variants) {
    const protectedPrepared = prepared
      .replace(/(\d),(\d)/g, "$1\u0003$2")
      .replace(/(\d):(\d)/g, "$1\u0004$2");
    const clauses = splitClausesPreservingOhneLists(protectedPrepared, HARD_CLAUSE_SPLIT_RX, claimContext).map((c) =>
      c.replace(/\u0003/g, ",").replace(/\u0004/g, ":")
    );
    for (let clIdx = 0; clIdx < clauses.length; clIdx++) {
      const clause = clauses[clIdx];
      const rawWords = clause.match(/[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g) || [];
      const words = rawSentence ? rawWords.map((w) => w.toLowerCase()) : rawWords;
      const wordIsCap = rawSentence ? rawWords.map((w) => /^[A-Z]/.test(w)) : null;
      for (let i = 0; i < words.length; i++) {
        if (term && words[i] === `${term}frei`) {
          return true;
        }
        if (tokenMatchesClaimTerm(words[i], term, claimHyphenCompounds)) {
          const scopedAfterSlice = words.slice(i + 1, Math.min(words.length, i + 12)).join(" ");
          const scopedExclMatch = scopedAfterSlice.match(SCOPED_EXCLUSION_RX);
          if (scopedExclMatch) {
            const exclHeadWord = scopedExclMatch[0].startsWith("out") ? "out" : "ausserhalb";
            const exclRelIdx = words.slice(i + 1, Math.min(words.length, i + 12)).indexOf(exclHeadWord);
            const exclAbsIdx = exclRelIdx >= 0 ? i + 1 + exclRelIdx : i + 11;
            if (isCleanForwardSubjectSpan(words, i, exclAbsIdx, wordIsCap, claimContext)) {
              return true;
            }
          }
          const start = Math.max(0, i - 6);
          const end = words.length;
          const jIndices = [];
          for (let jPre = 0; jPre < start; jPre++) {
            if (
              words[jPre] === "weder" ||
              words[jPre] === "neither" ||
              words[jPre] === "nor" ||
              ((words[jPre] === "no" || /^kein(?:e[nrsm]?)?$/.test(words[jPre] || "")) &&
                !words
                  .slice(jPre + 1, i)
                  .some((bw) => COPULA_AUX_RX.test(bw) || FINITE_CLAUSE_VERB_RX.test(bw)))
            ) {
              jIndices.push(jPre);
            }
          }
          for (let jWin = start; jWin < end; jWin++) {
            jIndices.push(jWin);
          }
          for (const j of jIndices) {
            if (words[j] === "frei" && words[j + 1] === "von" && j < i && i - j <= 5) {
              return true;
            }
            if (!NEGATION_MARKERS.has(words[j])) continue;
            const nextAfterNeg = words[j + 1] || "";
            const boundVerbAfterNeg = BOUND_LIMIT_VERB_RX.test(nextAfterNeg)
              ? nextAfterNeg
              : /^(?:be|werden)$/.test(nextAfterNeg) && BOUND_LIMIT_VERB_RX.test(words[j + 2] || "")
                ? words[j + 2]
                : "";
            if (
              (words[j] === "nicht" || words[j] === "not") &&
              boundVerbAfterNeg &&
              (!term || !tokenMatchesClaimTerm(boundVerbAfterNeg, term, claimHyphenCompounds))
            ) {
              continue;
            }
            if (
              (words[j] === "nicht" || words[j] === "not") &&
              LITOTES_OR_FOCUS_ADV_RX.test(words[j + 1] || "")
            ) {
              continue;
            }
            if (
              i < j &&
              (words[j] === "nicht" || words[j] === "not") &&
              MANNER_ADV_AFTER_NICHT_RX.test(words[j + 1] || "")
            ) {
              continue;
            }
            const isSharedSubjPredNeg = (() => {
              if (j <= i || !/^(?:nicht|not)$/.test(words[j] || "")) return false;
              const predAfterNeg = words[j + 1] || "";
              if (!predAfterNeg || !claimWordSet) return false;
              if (![...claimWordSet].some((cw) => wordsMatch(cw, predAfterNeg))) return false;
              let lastConjBeforeJ = -1;
              for (let k = j - 1; k > i; k--) {
                if (OHNE_COORD_CONJ_RX.test(words[k])) {
                  lastConjBeforeJ = k;
                  break;
                }
              }
              if (lastConjBeforeJ < 0) return false;
              const betweenConjAndJ = words.slice(lastConjBeforeJ + 1, j);
              return (
                betweenConjAndJ.length === 0 ||
                betweenConjAndJ.every((bw) => COPULA_AUX_RX.test(bw))
              );
            })();
            if (
              j > i &&
              words[j] !== "ohne" &&
              words[j] !== "without" &&
              !isSharedSubjPredNeg &&
              isAcrossSeparateVerbClause(words, i, j, wordIsCap, claimContext)
            ) {
              continue;
            }
            if (j < i && words[j] !== "ohne" && words[j] !== "without") {
              let coordAcross = false;
              let uStart = j + 1;
              let correlPairIdx = -1;
              if (words[j] === "weder" || words[j] === "neither") {
                const pairWord = words[j] === "weder" ? "noch" : "nor";
                for (let k = j + 1; k < words.length; k++) {
                  if (words[k] === pairWord) {
                    correlPairIdx = k;
                    break;
                  }
                }
                if (correlPairIdx >= 0 && correlPairIdx < i) {
                  uStart = correlPairIdx + 1;
                }
              }
              const branchEnd =
                correlPairIdx > i ? correlPairIdx : words.length;
              const hasUpcomingCorrelPairClause =
                (words[j] === "neither" &&
                  clauses.slice(clIdx + 1).some((nc) => /^\s*nor\b/i.test(nc))) ||
                (words[j] === "weder" &&
                  clauses.slice(clIdx + 1).some((nc) => /^\s*noch\b/i.test(nc)));
              for (let u = uStart; u < i; u++) {
                if (!OHNE_COORD_CONJ_RX.test(words[u])) continue;
                const isWithinCorrelBranchBeforePair =
                  (words[j] === "neither" || words[j] === "weder") &&
                  (correlPairIdx > u || (correlPairIdx < 0 && hasUpcomingCorrelPairClause));
                const isWithinCorrelBranchAfterPair = (() => {
                  if (!((words[j] === "neither" || words[j] === "weder") && correlPairIdx >= 0 && u > correlPairIdx)) {
                    return false;
                  }
                  const isDeCorr = words[j] === "weder";
                  const b2BeforeU = words.slice(correlPairIdx + 1, u);
                  const b2BeforeUCap = wordIsCap ? wordIsCap.slice(correlPairIdx + 1, u) : null;
                  const b2HasPred =
                    b2BeforeU.some(
                      (bw, bk) =>
                        !(isDeCorr && b2BeforeUCap && b2BeforeUCap[bk]) &&
                        (COPULA_AUX_RX.test(bw) ||
                          EN_UNAMBIGUOUS_VERB_RX.test(bw) ||
                          (!isDeCorr &&
                            EN_MODAL_RX.test(bw) &&
                            b2BeforeU
                              .slice(bk + 1)
                              .some(
                                (aw) =>
                                  !STOPWORDS.has(aw) ||
                                  CLAUSE_VERB_BASE_RX.test(aw) ||
                                  EN_STOPWORD_BASE_VERB_RX.test(aw)
                              ) &&
                            (b2BeforeU.length - bk >= 4 ||
                              isEnModalPredicateAt(b2BeforeU, bk, b2BeforeUCap))) ||
                          (FINITE_CLAUSE_VERB_RX.test(bw) && !(CLAUSE_VERB_BASE_RX.test(bw) && bw.endsWith("s"))))
                    ) ||
                    (isDeCorr &&
                      b2BeforeU.length >= 2 &&
                      !(b2BeforeUCap && b2BeforeUCap[0]) &&
                      isPlausibleDeFiniteVerb(b2BeforeU[0] || "", true, true)) ||
                    hasClauseFinitePredicate(b2BeforeU, b2BeforeUCap, false, {
                      allowBareTForLowerDe: isDeCorr,
                      ignoreTrailingParticiple: isDeCorr,
                    });
                  const c2AfterU = words.slice(u + 1, branchEnd);
                  const c2AfterUCap = wordIsCap ? wordIsCap.slice(u + 1, branchEnd) : null;
                  if (c2AfterU.length < 2) return true;
                  const c2First = c2AfterU[0] || "";
                  const c2StartsWithVerb =
                    COPULA_AUX_RX.test(c2First) ||
                    FINITE_CLAUSE_VERB_RX.test(c2First) ||
                    EN_UNAMBIGUOUS_VERB_RX.test(c2First) ||
                    EN_DO_AUX_RX.test(c2First) ||
                    EN_MODAL_RX.test(c2First) ||
                    (isDeCorr && !(c2AfterUCap && c2AfterUCap[0]) && isPlausibleDeFiniteVerb(c2First, true, true));
                  if (c2StartsWithVerb) return true;
                  if (!isDeCorr) {
                    const hasRealEnFiniteVerb = c2AfterU.some((cw, ck) => {
                      if (
                        COPULA_AUX_RX.test(cw) ||
                        isEnAuxModalBeforeNegAt(c2AfterU, ck, c2AfterUCap) ||
                        EN_CONTRACTION_NEG_VERB_RX.test(cw) ||
                        EN_UNAMBIGUOUS_VERB_RX.test(cw) ||
                        isMorphologicalEn3sgVerb(cw)
                      ) {
                        return true;
                      }
                      if (FINITE_CLAUSE_VERB_RX.test(cw)) {
                        return !(
                          !cw.endsWith("s") &&
                          /^(?:live|run|start)$/.test(cw) &&
                          ck >= 1 &&
                          isEnSgSubjNotPluralS(c2AfterU[ck - 1] || "")
                        );
                      }
                      if (ck >= 1 && cw.length >= 4 && /[^s]s$/.test(cw)) {
                        const prevCw = c2AfterU[ck - 1] || "";
                        if (
                          isEnSgSubjNotPluralS(prevCw) &&
                          !EN_NP_DET_RESET_RX.test(prevCw) &&
                          !NP_PREP_BOUNDARY_RX.test(prevCw) &&
                          !isEnNonSubjectAdj(prevCw) &&
                          !EN_NOMINAL_ATES_RX.test(cw) &&
                          !EN_NOMINAL_ISES_RX.test(cw) &&
                          (!EN_NON_VERB_BASE_NOUN_RX.test(cw.slice(0, -1)) ||
                            CLAUSE_VERB_BASE_RX.test(cw) ||
                            isEnDetSgSubjBareHomograph3sgAt(c2AfterU, ck))
                        ) {
                          return true;
                        }
                      }
                      if (cw.length >= 5 && /ed$/.test(cw) && !EN_NON_VERB_ED_RX.test(cw) && !STOPWORDS.has(cw)) {
                        return true;
                      }
                      return false;
                    });
                    const c2HasBareBaseVerbAfterSg =
                      !hasRealEnFiniteVerb &&
                      c2AfterU.some((cw, ck) => {
                        if (ck < 1 || cw.endsWith("s") || cw.endsWith("ed")) return false;
                        const prevCw = c2AfterU[ck - 1] || "";
                        return (
                          (FINITE_CLAUSE_VERB_RX.test(cw) || CLAUSE_VERB_BASE_RX.test(cw)) &&
                          isEnSgSubjNotPluralS(prevCw) &&
                          !EN_IRREGULAR_PLURAL_SUBJ_RX.test(prevCw) &&
                          !/^(?:they|we|you|these|those|many|several|few|both|various|two|three|four|five)$/.test(
                            prevCw
                          )
                        );
                      });
                    if (c2HasBareBaseVerbAfterSg) return true;
                  }
                  const deC2Info = isDeCorr ? analyzeDeCorrelClause3(c2AfterU, c2AfterUCap, claimContext) : null;
                  const deC2StartsSgOnlyDet = Boolean(deC2Info && deC2Info.startsSgOnlyNP);
                  const deC2HasSgFiniteVerb = !deC2StartsSgOnlyDet || Boolean(deC2Info && deC2Info.hasSgFiniteVerb);
                  const enC2AreIdx = !isDeCorr
                    ? c2AfterU.findIndex((cw, ck) => ck >= 1 && /^(?:are|were)$/.test(cw))
                    : -1;
                  let enC2HasCoordSubjBeforeAre = false;
                  let enC2SgBeforeAre = false;
                  if (enC2AreIdx >= 1) {
                    const beforeAre = c2AfterU.slice(0, enC2AreIdx);
                    enC2HasCoordSubjBeforeAre = beforeAre.some(
                      (bw, bi) =>
                        OHNE_COORD_CONJ_RX.test(bw) &&
                        bi >= 1 &&
                        !NP_PREP_BOUNDARY_RX.test(beforeAre[bi + 1] || "")
                    );
                    const firstPrepInBeforeAre = beforeAre.findIndex((bw) =>
                      NP_PREP_BOUNDARY_RX.test(bw)
                    );
                    const subjSpanBeforeAre =
                      firstPrepInBeforeAre >= 1 ? beforeAre.slice(0, firstPrepInBeforeAre) : beforeAre;
                    const headSubj = subjSpanBeforeAre[subjSpanBeforeAre.length - 1] || "";
                    const headDet =
                      subjSpanBeforeAre.length >= 2
                        ? findHeadDetBeforeSubj(subjSpanBeforeAre, subjSpanBeforeAre.length - 1)
                        : "";
                    enC2SgBeforeAre =
                      !enC2HasCoordSubjBeforeAre &&
                      /^(?:the|a|an|this|that|each|every|my|your|his|her|its|our|their)$/.test(
                        headDet || subjSpanBeforeAre[0] || ""
                      ) &&
                      isEnSgSubjNotPluralS(headSubj) &&
                      !EN_IRREGULAR_PLURAL_SUBJ_RX.test(headSubj);
                  }
                  const c2HasIndependentFinitePred =
                    deC2HasSgFiniteVerb &&
                    !enC2SgBeforeAre &&
                    (hasClauseFinitePredicate(c2AfterU, c2AfterUCap, false, {
                      allowBareTForLowerDe: isDeCorr,
                      ignoreTrailingParticiple: isDeCorr,
                    }) ||
                      (!isDeCorr &&
                        c2AfterU.some((_, ck) => isEnDetSgSubjBareHomograph3sgAt(c2AfterU, ck)))) &&
                    !(
                      !isDeCorr &&
                      c2AfterU.some((cw, ck) => {
                        if (ck < 1 || cw.endsWith("s") || cw.endsWith("ed")) return false;
                        return (
                          /^(?:live|run|start)$/.test(cw) &&
                          isEnSgSubjNotPluralS(c2AfterU[ck - 1] || "") &&
                          !c2AfterU.some(
                            (aw, aIdx) =>
                              COPULA_AUX_RX.test(aw) ||
                              isEnAuxModalBeforeNegAt(c2AfterU, aIdx, c2AfterUCap) ||
                              EN_CONTRACTION_NEG_VERB_RX.test(aw) ||
                              EN_UNAMBIGUOUS_VERB_RX.test(aw)
                          )
                        );
                      })
                    );
                  if (!b2HasPred) {
                    if (
                      isDeCorr &&
                      (deC2Info?.hasCoordSubjWithPluralPred ||
                        (deC2StartsSgOnlyDet && deC2HasSgFiniteVerb && c2HasIndependentFinitePred))
                    ) {
                      return false;
                    }
                    if (!isDeCorr && enC2HasCoordSubjBeforeAre && c2HasIndependentFinitePred) {
                      return false;
                    }
                    return true;
                  }
                  return !c2HasIndependentFinitePred;
                })();
                if (isWithinCorrelBranchBeforePair || isWithinCorrelBranchAfterPair) {
                  continue;
                }

                let c1Start = 0;
                for (let k = j - 1; k >= 0; k--) {
                  if (!OHNE_COORD_CONJ_RX.test(words[k])) continue;
                  const preSeg = words.slice(0, k);
                  const preCap = wordIsCap ? wordIsCap.slice(0, k) : null;
                  if (
                    hasClauseFinitePredicate(preSeg, preCap, true, {
                      allowBareTForLowerDe: Boolean(wordIsCap),
                    })
                  ) {
                    c1Start = k + 1;
                    break;
                  }
                }

                const c1 = words.slice(c1Start, u);
                const c1Cap = wordIsCap ? wordIsCap.slice(c1Start, u) : null;
                const c1BeforeNeg = c1.slice(0, Math.max(0, j - c1Start));
                const c1BeforeNegCap = c1Cap ? c1Cap.slice(0, Math.max(0, j - c1Start)) : null;
                const c1HasPredBeforeNeg =
                  c1BeforeNeg.some(
                    (w) =>
                      COPULA_AUX_RX.test(w) ||
                      FINITE_CLAUSE_VERB_RX.test(w) ||
                      EN_UNAMBIGUOUS_VERB_RX.test(w) ||
                      /^(?:have|has|had)$/.test(w)
                  ) || hasClauseFinitePredicate(c1BeforeNeg, c1BeforeNegCap, c1Start === 0);
                const c1HasPred = hasClauseFinitePredicate(c1, c1Cap, c1Start === 0, {
                  allowBareTForLowerDe: Boolean(wordIsCap),
                  pairedOtherSeg: words.slice(u + 1, branchEnd),
                  pairedConj: words[u],
                  isC1WithInitialNeg:
                    j === c1Start ||
                    (c1[0] === "neither" && words[j] === "nor") ||
                    (c1[0] === "weder" && words[j] === "noch"),
                  claimContext,
                });
                const c1DeNochIdx = c1[0] === "weder" ? c1.indexOf("noch") : -1;
                const c1EnNorIdx = c1[0] === "neither" ? c1.indexOf("nor") : -1;
                const c2Preview = words.slice(u + 1, branchEnd);
                const c2PreviewCap = wordIsCap ? wordIsCap.slice(u + 1, branchEnd) : null;
                const deC2PreviewInfo =
                  !c1HasPred && c1[0] === "weder" && c1DeNochIdx > 0
                    ? analyzeDeCorrelClause3(c2Preview, c2PreviewCap, claimContext)
                    : null;
                const enC2PreviewAreIdx =
                  !c1HasPred && c1[0] === "neither" && c1EnNorIdx > 0
                    ? c2Preview.findIndex((cw, ck) => ck >= 1 && /^(?:are|were)$/.test(cw))
                    : -1;
                const enCoordSubjWithPluralPredC2 =
                  enC2PreviewAreIdx >= 1 &&
                  c2Preview
                    .slice(0, enC2PreviewAreIdx)
                    .some(
                      (bw, bi, arr) =>
                        OHNE_COORD_CONJ_RX.test(bw) &&
                        bi >= 1 &&
                        !NP_PREP_BOUNDARY_RX.test(arr[bi + 1] || "")
                    );
                const deEllipticalWithSgC2 = Boolean(
                  (deC2PreviewInfo &&
                    ((deC2PreviewInfo.startsSgOnlyNP && deC2PreviewInfo.hasSgFiniteVerb) ||
                      deC2PreviewInfo.hasCoordSubjWithPluralPred)) ||
                    enCoordSubjWithPluralPredC2
                );
                if (!c1HasPred && !deEllipticalWithSgC2) continue;

                const c1HasDeCopulaAux = c1.some((w) =>
                  /^(?:ist|sind|war|waren|wird|werden|wurde|wurden|bleibt|bleiben)$/.test(w)
                );
                let c2End = branchEnd;
                for (let u2 = i + 1; u2 < branchEnd; u2++) {
                  if (!OHNE_COORD_CONJ_RX.test(words[u2])) continue;
                  const midSpan = words.slice(u + 1, u2);
                  const midCap = wordIsCap ? wordIsCap.slice(u + 1, u2) : null;
                  const midHasPred = hasClauseFinitePredicate(midSpan, midCap, false, {
                    ignoreTrailingParticiple: c1HasDeCopulaAux,
                    allowBareTForLowerDe: Boolean(wordIsCap),
                  });
                  const lastMidW = midSpan[midSpan.length - 1] || "";
                  const lastMidIsCap = Boolean(midCap && midCap[midSpan.length - 1]);
                  const midStartsWithDetOrPrep =
                    midSpan.length >= 2 &&
                    (DE_NP_DET_RESET_RX.test(midSpan[0] || "") ||
                      DE_QUANT_DET_RESET_RX.test(midSpan[0] || "") ||
                      NP_PREP_BOUNDARY_RX.test(midSpan[0] || ""));
                  if (
                    !midHasPred &&
                    midSpan.length <= 2 &&
                    !lastMidIsCap &&
                    !midStartsWithDetOrPrep &&
                    isDeTrailingParticiple(lastMidW)
                  ) {
                    const afterU2 = words.slice(u2 + 1, branchEnd);
                    const afterU2Cap = wordIsCap ? wordIsCap.slice(u2 + 1, branchEnd) : null;
                    const afterU2HasPred = hasClauseFinitePredicate(afterU2, afterU2Cap, false, {
                      ignoreTrailingParticiple: c1HasDeCopulaAux,
                      allowBareTForLowerDe: Boolean(wordIsCap),
                    });
                    if (afterU2HasPred) {
                      c2End = u2;
                      break;
                    }
                  }
                }

                const c2 = words.slice(u + 1, c2End);
                const c2Cap = wordIsCap ? wordIsCap.slice(u + 1, c2End) : null;
                const c1HasCopula = c1.some((w) => COPULA_AUX_RX.test(w));
                const c1StartsWithCorrelNeg = /^(?:neither|weder)$/.test(c1[0] || "");
                const c1EndsInNoDetNp =
                  (words[j] === "no" || /^kein(?:e[nrsm]?)?$/.test(words[j] || "")) &&
                  j >= c1Start &&
                  !c1
                    .slice(j - c1Start + 1)
                    .some(
                      (w) =>
                        COPULA_AUX_RX.test(w) ||
                        FINITE_CLAUSE_VERB_RX.test(w) ||
                        EN_UNAMBIGUOUS_VERB_RX.test(w)
                    );
                const c2HasPred = hasClauseFinitePredicate(c2, c2Cap, false, {
                  ignoreTrailingParticiple: c1HasDeCopulaAux,
                  allowBareTForLowerDe: Boolean(wordIsCap),
                  pairedOtherSeg: c1,
                  pairedConj: words[u],
                  isC2: true,
                  c1HasCopulaBeforeNeg: c1HasPredBeforeNeg,
                  c1HasPredBeforeNeg,
                  c1HasCopula,
                  c1StartsWithCorrelNeg,
                  c1EndsInNoDetNp,
                  claimContext,
                });
                if (c2HasPred) {
                  coordAcross = true;
                  break;
                }
              }
              if (coordAcross) continue;
            }
            if (j >= i + 7) {
              if (!LONG_FWD_NEG_MARKER_RX.test(words[j])) continue;
              const spanBetween = words.slice(i + 1, j);
              let lastPostVerbOhne = -1;
              for (let k = spanBetween.length - 1; k >= 0; k--) {
                if (
                  (spanBetween[k] === "ohne" || spanBetween[k] === "without") &&
                  !PREREQ_EXEMPT_AFTER_OHNE_RX.test(spanBetween[k + 1] || "")
                ) {
                  lastPostVerbOhne = k;
                  break;
                }
              }
              const isPostVerbOhneGate = (() => {
                if (lastPostVerbOhne < 0 || !/^(?:nicht|not)$/.test(words[j])) return false;
                const afterLastOhne = spanBetween.slice(lastPostVerbOhne + 1);
                const afterLastOhneCap = wordIsCap
                  ? wordIsCap.slice(i + 1 + lastPostVerbOhne + 1, j)
                  : null;
                const hasVerbOrNegAfterOhne =
                  afterLastOhne.some(
                    (w) =>
                      FINITE_CLAUSE_VERB_RX.test(w) ||
                      COPULA_AUX_RX.test(w) ||
                      (NEGATION_MARKERS.has(w) && w !== "ohne" && w !== "without")
                  ) || hasCapNounFollowedByLowerVerb(afterLastOhne, afterLastOhneCap);
                if (hasVerbOrNegAfterOhne) return false;
                let firstPostVerbOhne = lastPostVerbOhne;
                for (let k = 0; k <= lastPostVerbOhne; k++) {
                  if (
                    (spanBetween[k] === "ohne" || spanBetween[k] === "without") &&
                    !PREREQ_EXEMPT_AFTER_OHNE_RX.test(spanBetween[k + 1] || "")
                  ) {
                    firstPostVerbOhne = k;
                    break;
                  }
                }
                const beforeFirstOhne = spanBetween.slice(0, firstPostVerbOhne);
                const negBeforeOhne = beforeFirstOhne.some(
                  (w) => NEGATION_MARKERS.has(w) && w !== "ohne" && w !== "without"
                );
                if (negBeforeOhne) return false;
                const verbCountBeforeOhne = beforeFirstOhne.filter(
                  (w) => FINITE_CLAUSE_VERB_RX.test(w) || COPULA_AUX_RX.test(w)
                ).length;
                return verbCountBeforeOhne <= 1;
              })();
              if (!isPostVerbOhneGate) {
                if (!isCleanForwardSubjectSpan(words, i, j, wordIsCap, claimContext)) continue;
                const spanEff = !words.some((w) => DE_UNAMBIGUOUS_FUNC_RX.test(w))
                  ? collapseEnRelClauses(spanBetween, null, claimContext).tokens
                  : spanBetween;
                const hasCopulaPred =
                  spanEff.some((w) => COPULA_AUX_RX.test(w)) ||
                  /^(?:ausgeschlossen|untersagt|verboten|excluded|forbidden|prohibited)$/.test(words[j]);
                const hasNonCopulaVerb = spanEff.some(
                  (w) => FINITE_CLAUSE_VERB_RX.test(w) && !COPULA_AUX_RX.test(w)
                );
                if (!hasCopulaPred || hasNonCopulaVerb) continue;
              }
            }
            // "weder" / "neither" / "nor" are forward-scoping correlative negators ("weder A noch B" / "neither A nor B")
            if ((words[j] === "weder" || words[j] === "neither" || words[j] === "nor") && j >= i) {
              continue;
            }
            // "ohne" / "without" only negates forward (must precede the term),
            // governs only its immediate NP (no genitive/prep boundary or nominalization head),
            // and in conditional triggers ("Überschreitet ... ohne ...") or "kein ... ohne <prereq>", it is not a categorical negation
            if (words[j] === "ohne" || words[j] === "without") {
              if (j >= i) continue;
              if (isConditionalOhneClause(words, j)) {
                continue;
              }
              const gapWords = words.slice(j + 1, i);
              if (gapWords.some((gw) => OHNE_NP_BOUNDARY_RX.test(gw) || NEGATION_MARKERS.has(gw))) {
                continue;
              }
              let blockedByNomHead = false;
              for (let gIdx = 0; gIdx < gapWords.length; gIdx++) {
                if (
                  OHNE_NOM_HEAD_RX.test(gapWords[gIdx]) &&
                  !gapWords.slice(gIdx + 1).some((wAfter) => OHNE_COORD_CONJ_RX.test(wAfter))
                ) {
                  blockedByNomHead = true;
                  break;
                }
              }
              if (blockedByNomHead) continue;
              const hasCoordConj = gapWords.some((gw) => OHNE_COORD_CONJ_RX.test(gw));
              if (gapWords.length > (hasCoordConj ? 4 : 2)) {
                continue;
              }
              if (!PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[j + 1] || "")) {
                let precededByKein = false;
                let verbsSkippedBeforeOhne = 0;
                for (let k = j - 1; k >= 0; k--) {
                  const kw = words[k];
                  if (OHNE_COORD_CONJ_RX.test(kw)) {
                    const prevOhneBeforeK = words
                      .slice(0, k)
                      .lastIndexOf(words[k + 1] === "without" ? "without" : "ohne");
                    const canChainOhneList =
                      (words[k + 1] === "ohne" || words[k + 1] === "without") &&
                      prevOhneBeforeK >= 0 &&
                      !words
                        .slice(prevOhneBeforeK + 1, k)
                        .some((bw) => FINITE_CLAUSE_VERB_RX.test(bw) || COPULA_AUX_RX.test(bw));
                    if (!canChainOhneList) {
                      break;
                    }
                    continue;
                  }
                  if (FINITE_CLAUSE_VERB_RX.test(kw) || COPULA_AUX_RX.test(kw)) {
                    const EN_INFINITIVE_CHAIN_PRED_RX =
                      /^(?:able|allowed|permitted|supposed|required|going|likely|to|be|been|being)$/;
                    if (
                      /^(?:be|been|being)$/.test(kw) &&
                      EN_INFINITIVE_CHAIN_PRED_RX.test(words[k + 1] || "")
                    ) {
                      continue;
                    }
                    if (
                      verbsSkippedBeforeOhne >= 2 &&
                      !EN_INFINITIVE_CHAIN_PRED_RX.test(words[k + 1] || "")
                    ) {
                      break;
                    }
                    verbsSkippedBeforeOhne++;
                    continue;
                  }
                  if (NEGATION_MARKERS.has(kw) && kw !== "ohne" && kw !== "without") {
                    if (/^(?:kein(?:e[nrsm]?)?|no|nicht|not|cannot|neither|nor|weder)$/.test(kw)) {
                      precededByKein = true;
                    }
                    break;
                  }
                }
                let followedByKein = false;
                if (!precededByKein) {
                  const SUBORD_BOUNDARY_RX =
                    /^(?:weil|da|obwohl|obgleich|wenn|falls|sobald|sofern|damit|sodass|dass|bevor|nachdem|wobei|weshalb|wieso|whereas|because|although|though|since|unless|until|when|whenever|if)$/;
                  let clauseStartBeforeOhne = 0;
                  for (let k = j - 1; k >= 0; k--) {
                    if (OHNE_COORD_CONJ_RX.test(words[k])) {
                      const prevSeg = words.slice(0, k);
                      const prevCap = wordIsCap ? wordIsCap.slice(0, k) : null;
                      if (
                        hasClauseFinitePredicate(prevSeg, prevCap, true, {
                          allowBareTForLowerDe: Boolean(wordIsCap),
                        })
                      ) {
                        clauseStartBeforeOhne = k + 1;
                        break;
                      }
                    }
                  }
                  const preOhneWords = words.slice(clauseStartBeforeOhne, j);
                  const preOhneCap = wordIsCap ? wordIsCap.slice(clauseStartBeforeOhne, j) : null;
                  const hasVerbBeforeOhne = hasClauseFinitePredicate(
                    preOhneWords,
                    preOhneCap,
                    clauseStartBeforeOhne === 0,
                    { allowBareTForLowerDe: Boolean(wordIsCap) }
                  );
                  let seenVerbAfterI = false;
                  let seenClauseCompleteAfterVerb = false;
                  let segStartAfterI = i + 1;
                  for (let k = i + 1; k < words.length; k++) {
                    const kw = words[k];
                    if (
                      /^(?:kein(?:e[nrsm]?)?|no|nicht|not|neither|nor|weder|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/.test(
                        kw
                      )
                    ) {
                      followedByKein = true;
                      break;
                    }
                    if (SUBORD_BOUNDARY_RX.test(kw)) {
                      break;
                    }
                    if (
                      OHNE_COORD_CONJ_RX.test(kw) &&
                      words[k + 1] !== "ohne" &&
                      words[k + 1] !== "without"
                    ) {
                      if (hasVerbBeforeOhne || seenClauseCompleteAfterVerb) {
                        break;
                      }
                      if (seenVerbAfterI) {
                        let postEnd = words.length;
                        for (let m = k + 1; m < words.length; m++) {
                          if (
                            /^(?:kein(?:e[nrsm]?)?|no|nicht|not|neither|nor|weder|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/.test(
                              words[m]
                            ) ||
                            SUBORD_BOUNDARY_RX.test(words[m])
                          ) {
                            postEnd = m;
                            break;
                          }
                        }
                        const postSeg = words.slice(k + 1, postEnd);
                        const postCap = wordIsCap ? wordIsCap.slice(k + 1, postEnd) : null;
                        if (
                          hasClauseFinitePredicate(postSeg, postCap, false, {
                            allowBareTForLowerDe: Boolean(wordIsCap),
                          })
                        ) {
                          break;
                        }
                      }
                      segStartAfterI = k + 1;
                      continue;
                    }
                    const isExplicitVerbHere =
                      FINITE_CLAUSE_VERB_RX.test(kw) ||
                      COPULA_AUX_RX.test(kw) ||
                      EN_UNAMBIGUOUS_VERB_RX.test(kw) ||
                      (!seenVerbAfterI &&
                        (!wordIsCap || !wordIsCap[k]) &&
                        isPlausibleDeFiniteVerb(kw, true, false) &&
                        k + 1 < words.length &&
                        (NP_DET_RESET_RX.test(words[k + 1]) || (wordIsCap && wordIsCap[k + 1])));
                    const isCapSubjVerbHere =
                      !seenVerbAfterI &&
                      hasCapNounFollowedByLowerVerb(
                        words.slice(segStartAfterI, k + 1),
                        wordIsCap ? wordIsCap.slice(segStartAfterI, k + 1) : null
                      );
                    if (isExplicitVerbHere || isCapSubjVerbHere) {
                      if (hasVerbBeforeOhne) {
                        break;
                      }
                      if (!seenVerbAfterI) {
                        seenVerbAfterI = true;
                        segStartAfterI = k + 1;
                      } else if (isExplicitVerbHere) {
                        seenClauseCompleteAfterVerb = true;
                        break;
                      }
                    }
                  }
                }
                if (precededByKein || followedByKein) continue;
              }
            }
            // Guard against positive-count attributive adjective negation (e.g. "fünf nicht einziehbaren Krallen")
            if (
              (words[j] === "nicht" || words[j] === "not") &&
              j > 0 &&
              j + 1 < i &&
              isPositiveCountWord(words[j - 1])
            ) {
              continue;
            }
            // Conditional prerequisite guard: "kein [Adj] <term> ohne <prereq>" / "not <verb> without <prereq>" means term -> prereq, NOT !term
            if (
              j < i &&
              /^(?:kein(?:e[nrsm]?)?|no|nicht|not|cannot|weder|neither|nor)$/.test(words[j])
            ) {
              let correlativePairBeforeI = -1;
              if (words[j] === "weder" || words[j] === "neither") {
                const pairWord = words[j] === "weder" ? "noch" : "nor";
                for (let k = j + 1; k < i; k++) {
                  if (words[k] === pairWord) {
                    correlativePairBeforeI = k;
                    break;
                  }
                }
              }
              let separatedByOhne = false;
              for (let m = j + 1; m < i; m++) {
                if (
                  (words[m] === "ohne" || words[m] === "without") &&
                  !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[m + 1] || "")
                ) {
                  if (
                    correlativePairBeforeI > m ||
                    (correlativePairBeforeI >= 0 &&
                      m > correlativePairBeforeI &&
                      words
                        .slice(m + 1, i)
                        .some((bw) => OHNE_COORD_CONJ_RX.test(bw) || FINITE_CLAUSE_VERB_RX.test(bw) || COPULA_AUX_RX.test(bw)))
                  ) {
                    continue;
                  }
                  separatedByOhne = true;
                  break;
                }
              }
              if (separatedByOhne) continue;

              let hasForwardPrereqOhne = false;
              for (let k = i + 1; k < Math.min(words.length, i + 6); k++) {
                if (
                  (words[k] === "ohne" || words[k] === "without") &&
                  !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[k + 1] || "")
                ) {
                  hasForwardPrereqOhne = true;
                  break;
                }
              }
              let hasPreKeinPrereqOhne = false;
              if (/^(?:kein(?:e[nrsm]?)?|no|weder|neither|nor)$/.test(words[j])) {
                let preScanStart = j - 1;
                if (words[j] === "nor") {
                  for (let k = j - 1; k >= 0; k--) {
                    if (words[k] === "neither") {
                      preScanStart = k - 1;
                      break;
                    }
                    if (
                      NEGATION_MARKERS.has(words[k]) &&
                      words[k] !== "ohne" &&
                      words[k] !== "without" &&
                      words[k] !== "nor"
                    ) {
                      preScanStart = -1;
                      break;
                    }
                  }
                }
                for (let k = preScanStart; k >= 0; k--) {
                  if (NEGATION_MARKERS.has(words[k]) && words[k] !== "ohne" && words[k] !== "without") {
                    break;
                  }
                  if (
                    (words[k] === "ohne" || words[k] === "without") &&
                    !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[k + 1] || "")
                  ) {
                    hasPreKeinPrereqOhne = true;
                    break;
                  }
                }
              }
              const hasPrereqOhne = hasForwardPrereqOhne || hasPreKeinPrereqOhne;
              const claimHasOhne = Boolean(
                claimWordSet && (claimWordSet.has("ohne") || claimWordSet.has("without"))
              );
              const claimAssertsRequirement = Boolean(
                claimWordSet &&
                  [...claimWordSet].some((cw) =>
                    /^(?:erforderlich|notwendig|zwingend|voraussetzung|voraussetzungen|pflicht|required|mandatory|necessary|prerequisite|prerequisites)$/.test(
                      cw
                    )
                  )
              );
              const termIsMannerAdj =
                EVALUATIVE_MANNER_ADJ_RX.test(term) ||
                (j + 1 < i && wordsMatch(words[j + 1], term));
              const claimMatchesMannerAdj = Boolean(
                j + 1 < i &&
                  EVALUATIVE_MANNER_ADJ_RX.test(words[j + 1]) &&
                  claimWordSet &&
                  [...claimWordSet].some((cw) => wordsMatch(cw, words[j + 1]))
              );
              if (
                /^(?:kein(?:e[nrsm]?)?|no)$/.test(words[j]) &&
                ((hasForwardPrereqOhne && !hasPreKeinPrereqOhne) ||
                  (hasPreKeinPrereqOhne && claimAssertsRequirement)) &&
                !termIsMannerAdj &&
                !claimMatchesMannerAdj &&
                !claimHasOhne
              ) {
                continue;
              }
              if (
                /^(?:kein(?:e[nrsm]?)?|no|nicht|not|cannot|weder|neither|nor)$/.test(words[j]) &&
                !termIsMannerAdj &&
                !claimMatchesMannerAdj &&
                claimSatisfiesPreOhne(words, wordIsCap, j, claimWordSet, claimHyphenCompounds)
              ) {
                continue;
              }
              // Modifier-scoped guard: "kein blinder Neustart" does not forbid a planned Neustart unless claim asserts the modifier or omits prereq
              if (
                j + 1 < i &&
                EVALUATIVE_MANNER_ADJ_RX.test(words[j + 1]) &&
                !termIsMannerAdj &&
                !claimMatchesMannerAdj &&
                !(hasPrereqOhne && claimHasOhne)
              ) {
                continue;
              }
            }
            // Guard j > i when words[i] is itself a prerequisite inside "ohne <prereq> ... kein <subject>",
            // or when "ohne <prereq> <verb> <subject> nicht" / "<subject> <verb> nicht/not ohne <prereq>" has its prerequisite explicitly satisfied in the claim
            if (
              j > i &&
              /^(?:kein(?:e[nrsm]?)?|no|nicht|not|cannot|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/.test(
                words[j]
              )
            ) {
              let preOhneIdx = -1;
              let preOhneBeforeI = -1;
              for (let k = j - 1; k >= 0; k--) {
                if (
                  k !== i &&
                  NEGATION_MARKERS.has(words[k]) &&
                  words[k] !== "ohne" &&
                  words[k] !== "without"
                ) {
                  break;
                }
                if (
                  (words[k] === "ohne" || words[k] === "without") &&
                  !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[k + 1] || "")
                ) {
                  if (preOhneIdx < 0) preOhneIdx = k;
                  if (k < i && preOhneBeforeI < 0) {
                    preOhneBeforeI = k;
                    break;
                  }
                }
              }
              if (preOhneIdx >= 0) {
                const betweenIAndNeg = words.slice(i + 1, j);
                const hasNegBetween = betweenIAndNeg.some(
                  (bw) => NEGATION_MARKERS.has(bw) && bw !== "ohne" && bw !== "without"
                );
                if (!hasNegBetween) {
                  let isSeparateClauseAfterOhne = false;
                  if (preOhneBeforeI >= 0) {
                    const betweenOhneAndI = words.slice(preOhneBeforeI + 1, i);
                    const capBetween = wordIsCap ? wordIsCap.slice(preOhneBeforeI + 1, i) : null;
                    const hasVerbBeforePreOhne =
                      words
                        .slice(0, preOhneBeforeI)
                        .some((w) => FINITE_CLAUSE_VERB_RX.test(w) || COPULA_AUX_RX.test(w)) ||
                      hasCapNounFollowedByLowerVerb(
                        words.slice(0, preOhneBeforeI),
                        wordIsCap ? wordIsCap.slice(0, preOhneBeforeI) : null,
                        { isSentenceStart: true }
                      ) ||
                      words
                        .slice(0, preOhneBeforeI)
                        .some((w, idx) => idx >= 1 && isPlausibleDeFiniteVerb(w, true, false));
                    const lastConjInBetween = betweenOhneAndI.reduce(
                      (acc, bw, idx) =>
                        OHNE_COORD_CONJ_RX.test(bw) &&
                        betweenOhneAndI[idx + 1] !== "ohne" &&
                        betweenOhneAndI[idx + 1] !== "without"
                          ? idx
                          : acc,
                      -1
                    );
                    const betweenIAndNegCap = wordIsCap ? wordIsCap.slice(i, j) : null;
                    const hasVerbInBetweenIAndNeg =
                      betweenIAndNeg.some(
                        (bw) =>
                          FINITE_CLAUSE_VERB_RX.test(bw) ||
                          COPULA_AUX_RX.test(bw) ||
                          isPlausibleDeFiniteVerb(bw, true, false)
                      ) ||
                      hasCapNounFollowedByLowerVerb(words.slice(i, j), betweenIAndNegCap, {
                        isSentenceStart: i === 0,
                      });
                    isSeparateClauseAfterOhne =
                      hasVerbBeforePreOhne &&
                      lastConjInBetween >= 0 &&
                      hasVerbInBetweenIAndNeg;
                    if (!isSeparateClauseAfterOhne) {
                      const prevBeforeI = i > 0 ? words[i - 1] : "";
                      const mixedCaseVerbBeforeCapI =
                        Boolean(wordIsCap && wordIsCap[i]) &&
                        betweenOhneAndI.length >= 2 &&
                        !NP_PREP_BOUNDARY_RX.test(prevBeforeI) &&
                        !OHNE_COORD_CONJ_RX.test(prevBeforeI) &&
                        !NP_DET_RESET_RX.test(prevBeforeI) &&
                        (/(?:t|te|ten|tet|s|ed)$/.test(prevBeforeI) ||
                          (i === j - 1 && !/e$/.test(prevBeforeI)));
                      const hasVerbBeforeI =
                        mixedCaseVerbBeforeCapI ||
                        betweenOhneAndI.some(
                          (bw) => FINITE_CLAUSE_VERB_RX.test(bw) || COPULA_AUX_RX.test(bw)
                        ) ||
                        hasCapNounFollowedByLowerVerb(betweenOhneAndI, capBetween);
                      if (!hasVerbBeforeI) continue;
                    }
                  }
                  if (
                    !isSeparateClauseAfterOhne &&
                    /^(?:kein(?:e[nrsm]?)?|no|nicht|not|cannot)$/.test(words[j]) &&
                    claimSatisfiesPreOhne(
                      words,
                      wordIsCap,
                      j,
                      claimWordSet,
                      claimHyphenCompounds,
                      term,
                      claimPrepOnlyTerms
                    )
                  ) {
                    continue;
                  }
                }
              } else if (
                /^(?:nicht|not|cannot)$/.test(words[j]) &&
                claimSatisfiesPreOhne(words, wordIsCap, j, claimWordSet, claimHyphenCompounds)
              ) {
                continue;
              }
            }
            return true;
          }
        }
      }
    }
  }
  return false;
}

function escapeRegExp(s) {
  return String(s || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function clauseHasNegationForFact(normSentence, cf) {
  const rawNum = normalize(String(cf.raw || "")).replace(/\s+/g, " ").trim();
  const firstNum = rawNum ? rawNum.split(" ")[0] : "";
  const numBoundaryRx = firstNum
    ? new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(firstNum)}(?:[^a-z0-9]|$)`)
    : null;
  const prepared = neutralizeBoundNegations(normSentence)
    .replace(/(\d),(\d)/g, "$1\u0003$2")
    .replace(/(\d):(\d)/g, "$1\u0004$2");
  const clauses = splitCoordinatedClauses(prepared).map((c) =>
    c.replace(/\u0003/g, ",").replace(/\u0004/g, ":")
  );
  for (const clause of clauses) {
    const words = clause.match(/[a-z0-9']+/g) || [];
    const hasStdNeg = words.some((w, idx) => {
      if (!NEGATION_MARKERS.has(w)) return false;
      if (w === "ohne" || w === "without") {
        return idx + 1 < words.length && /^\d/.test(words[idx + 1]);
      }
      return true;
    });
    const hasFreiVon = /\bfrei\s+von\b/.test(clause);
    if (!hasStdNeg && !hasFreiVon) continue;
    const hasNum = Boolean(numBoundaryRx && numBoundaryRx.test(clause));
    const clauseFacts = extractNumberFacts(clause);
    const hasMatchedFact = clauseFacts.some((sf) => factsMatch(cf, sf));
    if (hasNum || hasMatchedFact) return true;
    if (clauseFacts.length === 0) {
      const hasUnitTok = cf.unitTokens.some((u) => words.some((w) => wordsOrUnitMatch(w, u)));
      if (hasUnitTok) return true;
    }
  }
  return false;
}

function factIsNegatedInSentence(sentence, cf, claimWordSet = null, claimHyphenCompounds = null, claimContext = null) {
  const capSentence = preserveCaseNormalize(sentence);
  const rawNum = normalize(String(cf.raw || "")).replace(/\s+/g, " ").trim();
  const firstNum = rawNum ? rawNum.split(" ")[0] : "";
  const numBoundaryRx = firstNum
    ? new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(firstNum)}(?:[^a-z0-9]|$)`)
    : null;
  const decProtectedCase = neutralizeBoundNegations(capSentence)
    .replace(/(\d),(\d)/g, "$1\u0003$2")
    .replace(/(\d):(\d)/g, "$1\u0004$2");
  const rawClauses = splitClausesForFactNegation(decProtectedCase, claimContext).map((c) =>
    c.replace(/\u0003/g, ",").replace(/\u0004/g, ":")
  );
  const matchesCf = (sf) => {
    if (cf.dimension === "calendar-year" && sf.dimension === "date" && Number.isFinite(sf.canonicalValue)) {
      return Math.floor(sf.canonicalValue / 10000) === cf.canonicalValue;
    }
    return factsMatch(cf, sf);
  };
  let anyNegatedClause = false;
  for (const rawClause of rawClauses) {
    const clause = rawClause.toLowerCase();
    const clauseFacts = extractNumberFacts(clause);
    if (!clauseFacts.some(matchesCf) && !(numBoundaryRx && numBoundaryRx.test(clause))) {
      continue;
    }
    const rawWords = rawClause.match(/[a-zA-Z0-9']+(?:[:.,-][a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g) || [];
    const words = rawWords.map((w) => w.toLowerCase());
    const wordIsCap = rawWords.map((w) => /^[A-Z]/.test(w));
    const factTokIndices = [];
    for (let tIdx = 0; tIdx < words.length; tIdx++) {
      const tok = words[tIdx];
      if (
        (numBoundaryRx && numBoundaryRx.test(tok)) ||
        extractNumberFacts(tok).some(matchesCf) ||
        (tIdx + 1 < words.length &&
          (/\d/.test(tok) ||
            parseGermanCompoundNumberWord(tok) !== null ||
            Object.prototype.hasOwnProperty.call(NUMBER_WORD_MAP, tok)) &&
          extractNumberFacts(`${tok} ${words[tIdx + 1]}`).some(matchesCf))
      ) {
        factTokIndices.push(tIdx);
      }
    }
    if (factTokIndices.length === 0) return false;
    let clauseNegated = false;
    let clauseWasPreGateOhne = false;
    for (let nIdx = 0; nIdx < words.length && !clauseNegated; nIdx++) {
      const nw = words[nIdx];
      const isFreiVon = nw === "frei" && words[nIdx + 1] === "von";
      if (!NEGATION_MARKERS.has(nw) && !isFreiVon) continue;
      if (nw === "ohne" || nw === "without") {
        if (!factTokIndices.includes(nIdx + 1)) continue;
        const gateRx =
          /^(?:kein(?:e[nrsm]?)?|no|nicht|not|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/;
        const hasGateAfter = words.slice(nIdx + 1).some((bw) => gateRx.test(bw));
        const hasGateBefore = words.slice(Math.max(0, nIdx - 6), nIdx).some((bw) => gateRx.test(bw));
        if (hasGateAfter || hasGateBefore) continue;
      }
      const nextAfterNeg = words[nIdx + 1] || "";
      const hasBoundLimitPred =
        BOUND_LIMIT_VERB_RX.test(nextAfterNeg) ||
        (/^(?:be|werden)$/.test(nextAfterNeg) && BOUND_LIMIT_VERB_RX.test(words[nIdx + 2] || ""));
      if (
        (nw === "nicht" || nw === "not") &&
        (hasBoundLimitPred ||
          LITOTES_OR_FOCUS_ADV_RX.test(nextAfterNeg) ||
          BOUND_MODIFIER_WORDS.has(nextAfterNeg) ||
          /^(?:mehr|weniger|more|less|ueber|unter|over|under)$/.test(nextAfterNeg))
      ) {
        continue;
      }
      for (const fIdx of factTokIndices) {
        if (nIdx < fIdx) {
          const between = words.slice(nIdx + 1, fIdx);
          if (
            between.length <= 4 &&
            !between.some(
              (bw) => FINITE_CLAUSE_VERB_RX.test(bw) || COPULA_AUX_RX.test(bw) || NEGATION_MARKERS.has(bw)
            ) &&
            between.every(
              (bw) =>
                STOPWORDS.has(bw) ||
                CLAUSE_PREP_BOUNDARY_RX.test(bw) ||
                NP_DET_RESET_RX.test(bw) ||
                /^(?:ca|etwa|bereits|schon|erst|wohl|auch|noch|wirklich|ueberhaupt|rund|genau|punkt|um|at|about|around|already|really|actually)$/.test(
                  bw
                )
            )
          ) {
            clauseNegated = true;
            break;
          }
        } else if (nIdx > fIdx) {
          const isLocalLabelFact =
            !cf.dimension &&
            fIdx > 0 &&
            /^(?:phase|stufe|schritt|kapitel|abschnitt|teil|version|modul|wave|welle|runde|iteration|slide|folie)$/i.test(
              words[fIdx - 1]
            );
          if (cf.dimension === "calendar-year" || cf.isLabelId || isLocalLabelFact) continue;
          let fInsidePreGateOhne = false;
          if (
            /^(?:kein(?:e[nrsm]?)?|no|nicht|not|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/.test(
              nw
            )
          ) {
            let preOhneBeforeF = -1;
            for (let k = fIdx - 1; k >= 0; k--) {
              if (NEGATION_MARKERS.has(words[k]) && words[k] !== "ohne" && words[k] !== "without") {
                break;
              }
              if (
                (words[k] === "ohne" || words[k] === "without") &&
                !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[k + 1] || "")
              ) {
                preOhneBeforeF = k;
                break;
              }
            }
            if (preOhneBeforeF >= 0) {
              const betweenOhneAndF = words.slice(preOhneBeforeF + 1, fIdx);
              const capBetweenOhneAndF = wordIsCap.slice(preOhneBeforeF + 1, fIdx);
              const hasVerbBeforeF =
                betweenOhneAndF.some(
                  (bw, bIdx) =>
                    FINITE_CLAUSE_VERB_RX.test(bw) ||
                    COPULA_AUX_RX.test(bw) ||
                    (bIdx >= 1 &&
                      isPlausibleDeFiniteVerb(
                        bw,
                        bIdx + 1 < betweenOhneAndF.length &&
                          DE_NP_DET_RESET_RX.test(betweenOhneAndF[bIdx + 1]),
                        false
                      ))
                ) || hasCapNounFollowedByLowerVerb(betweenOhneAndF, capBetweenOhneAndF);
              const betweenFAndN = words.slice(fIdx + 1, nIdx);
              const hasNegBetweenFAndN = betweenFAndN.some(
                (bw) => NEGATION_MARKERS.has(bw) && bw !== "ohne" && bw !== "without"
              );
              if (!hasVerbBeforeF && !hasNegBetweenFAndN) {
                fInsidePreGateOhne = true;
                clauseWasPreGateOhne = true;
              }
            }
          }
          if (
            !fInsidePreGateOhne &&
            claimWordSet &&
            /^(?:nicht|not|cannot|kein(?:e[nrsm]?)?|no)$/.test(nw) &&
            claimSatisfiesPreOhne(words, wordIsCap, nIdx, claimWordSet, claimHyphenCompounds)
          ) {
            fInsidePreGateOhne = true;
            clauseWasPreGateOhne = true;
          }
          if (
            !fInsidePreGateOhne &&
            /^(?:nicht|not|nie|niemals|never|ausgeschlossen|untersagt|verboten|entfaellt|entfallen|excluded|forbidden|prohibited)$/.test(
              nw
            ) &&
            !words.slice(fIdx + 1, nIdx).some((bw) => /^(?:kein(?:e[nrsm]?)?|no)$/.test(bw)) &&
            (fIdx === 0 || !/^(?:mit|bei|nach|trotz|wegen|with|despite)$/.test(words[fIdx - 1]))
          ) {
            clauseNegated = true;
            break;
          }
        }
      }
    }
    if (!clauseNegated) {
      if (clauseWasPreGateOhne) continue;
      return false;
    }
    anyNegatedClause = true;
  }
  return anyNegatedClause;
}

function toCanonicalRange(fact) {
  if (fact.kind === "range") {
    return { min: fact.min, max: fact.max };
  }
  return { min: fact.canonicalValue, max: fact.canonicalValue };
}

function rangesOverlap(a, b, eps = 1e-6) {
  return a.min <= b.max + eps && b.min <= a.max + eps;
}

function factsMatch(cf, sf) {
  const cfHasRangeOrVal =
    cf.kind === "range" || Number.isFinite(cf.canonicalValue);
  const sfHasRangeOrVal =
    sf.kind === "range" || Number.isFinite(sf.canonicalValue);

  if (cf.dimension && sf.dimension) {
    if (cf.dimension === sf.dimension) {
      if (cfHasRangeOrVal && sfHasRangeOrVal) {
        return rangesOverlap(toCanonicalRange(cf), toCanonicalRange(sf));
      }
      return cf.num === sf.num;
    }
    // Cross-temporal equivalence: months (~28-31 days / ~4 weeks) vs duration (minutes), years vs months/duration
    if (cfHasRangeOrVal && sfHasRangeOrVal) {
      const DAY_MIN = 1440;
      if (
        (cf.dimension === "months" && sf.dimension === "duration") ||
        (cf.dimension === "duration" && sf.dimension === "months")
      ) {
        const mRange = toCanonicalRange(cf.dimension === "months" ? cf : sf);
        const dRange = toCanonicalRange(cf.dimension === "duration" ? cf : sf);
        const mInMin = { min: mRange.min * 28 * DAY_MIN, max: mRange.max * 31 * DAY_MIN };
        return rangesOverlap(mInMin, dRange);
      }
      if (
        (cf.dimension === "years" && sf.dimension === "months") ||
        (cf.dimension === "months" && sf.dimension === "years")
      ) {
        const yRange = toCanonicalRange(cf.dimension === "years" ? cf : sf);
        const mRange = toCanonicalRange(cf.dimension === "months" ? cf : sf);
        const yInMonths = { min: yRange.min * 12 - 0.5, max: yRange.max * 12 + 0.5 };
        return rangesOverlap(yInMonths, mRange);
      }
      if (
        (cf.dimension === "years" && sf.dimension === "duration") ||
        (cf.dimension === "duration" && sf.dimension === "years")
      ) {
        const yRange = toCanonicalRange(cf.dimension === "years" ? cf : sf);
        const dRange = toCanonicalRange(cf.dimension === "duration" ? cf : sf);
        const yInMin = { min: yRange.min * 365 * DAY_MIN, max: yRange.max * 366 * DAY_MIN };
        return rangesOverlap(yInMin, dRange);
      }
    }
    return false;
  }
  if (Boolean(cf.isLabelId) !== Boolean(sf.isLabelId)) return false;
  if (cf.isLabelId && sf.isLabelId) {
    if (
      cf.labelKey &&
      sf.labelKey &&
      cf.labelKey !== "id" &&
      sf.labelKey !== "id" &&
      cf.labelKey !== sf.labelKey
    ) {
      return false;
    }
    return cf.num === sf.num;
  }
  if (cf.dimension && !sf.dimension && sf.hasNonUnitLabel) return false;
  if (!cf.dimension && sf.dimension && cf.hasNonUnitLabel) return false;
  if (!cf.dimension && !sf.dimension && cf.hasNonUnitLabel) {
    const cfLabels = (cf.unitTokens || []).filter(
      (u) => !STOPWORDS.has(u) && !UNIT_TOKEN_DIMENSION.has(u)
    );
    if (
      cfLabels.length > 0 &&
      !(sf.unitTokens || []).some((su) => cfLabels.some((cu) => wordsMatch(su, cu)))
    ) {
      return false;
    }
  }
  if (
    cf.kind !== "range" &&
    sf.kind !== "range" &&
    cf.num === sf.num &&
    Boolean(cf.hasScale) === Boolean(sf.hasScale)
  ) {
    return true;
  }
  if (!cf.dimension && !sf.dimension && cfHasRangeOrVal && sfHasRangeOrVal) {
    return rangesOverlap(toCanonicalRange(cf), toCanonicalRange(sf));
  }
  return false;
}

function buildSurfaceTokenMap(text) {
  const map = new Map();
  const rawWords = String(text || "").normalize("NFC").match(/[\p{L}\p{N}]{3,}/gu) || [];
  for (const raw of rawWords) {
    const norm = normalize(raw);
    if (norm && !map.has(norm)) {
      map.set(norm, raw);
    }
  }
  return map;
}

const SUPERSEDED_STATUS_RX =
  /\b(?:ueberholt|verworfen|abgelehnt|ersetzt|abgeloest|aufgehoben|nichtig|obsolet|gegenstandslos|deprecated|superseded|rejected)\b/i;
const DRAFT_STATUS_RX =
  /\b(?:entwurf|vorentwurf|draft|vorlaeufig|unverbindlich|provisional|preliminary)\b/i;
const AUTHORITATIVE_STATUS_RX =
  /\b(?:final|verbindlich|freigegeben|akzeptiert|verabschiedet|gueltig|abgestimmt|aktiv|abnahmebereit|geprueft|authoritative|approved|binding)\b/i;
const SUPERSEDED_CLAUSE_RX =
  /\b(?:ueberholt|verworfen|abgelehnt|ersetzt|abgeloest|aufgehoben|nichtig|obsolet|gegenstandslos|ablehnung|verwerfung|zurueckweisung|deprecated|superseded|rejected|rejection)\b|\bveraltet\s+durch\b|\bgelten\s+ausdruecklich\s+nicht\b/i;
const AUTH_LINK_PRECEDED_RX =
  /\b(?:durch|by|laut|gemaess|fuer|for|basis\s+fuer|stattdessen)\s+(?:[a-z0-9äöüß_-]+\s+){0,4}\(?$|\bim\s+(?:gueltigen|finalen|verbindlichen|kick-?off)\s*\(?$|\bkick-?off\s*\(\s*$|\b(?:verbindlich\s+)?gelten\s+ausschliesslich\b[^.]*$/i;
const AUTH_CHUNK_BEFORE_LINK_RX =
  /\b(?:verbindlich\s+)?gelten\s+ausschliesslich\b|\b(?:ueberholt|ersetzt|abgeloest|aufgehoben|veraltet)\s+durch\b[^.;]*$/i;
const PASSIVE_SELF_SUPERSEDED_RX =
  /\b(?:ueberholt|ersetzt|abgeloest|aufgehoben|veraltet)\s+durch\b[^.;]*$/i;
const PAREN_REJECTION_RX =
  /\([^()]*\b(?:ablehnung|verwerfung|zurueckweisung|abgelehnt|verworfen|ueberholt|abgeloest|aufgehoben|nichtig|vorentwurf|entwurfsannahme|deprecated|superseded|rejected|rejection)\b[^()]*\)/gi;

function isArticleDraft(a) {
  if (!a) return false;
  const st = normalize(a.status || "");
  if (st && DRAFT_STATUS_RX.test(st)) return true;
  if (!st && DRAFT_STATUS_RX.test(normalize(a.title || ""))) return true;
  return false;
}

function computeSupersededSlugs(prepared) {
  const supersededSlugs = new Set();
  const statusSupersededSlugs = new Set();
  const draftSlugs = new Set();
  const authoritativeSlugs = new Set();
  const supersededBy = new Map();
  const bySlug = new Map();

  // Pass 1: status & date classification (completely independent of article array order)
  for (const a of prepared) {
    if (!a?.slug) continue;
    bySlug.set(a.slug, a);
    const normStatus = normalize(a.status || "");
    if (normStatus && SUPERSEDED_STATUS_RX.test(normStatus)) {
      statusSupersededSlugs.add(a.slug);
      supersededSlugs.add(a.slug);
    } else if (isArticleDraft(a)) {
      draftSlugs.add(a.slug);
    } else if (normStatus && AUTHORITATIVE_STATUS_RX.test(normStatus)) {
      authoritativeSlugs.add(a.slug);
    }
  }

  const addSuperseded = (targetSlug, authSlug) => {
    supersededSlugs.add(targetSlug);
    if (authSlug && authSlug !== targetSlug) {
      if (!supersededBy.has(targetSlug)) supersededBy.set(targetSlug, new Set());
      supersededBy.get(targetSlug).add(authSlug);
    }
  };
  const addSupersededByOnly = (targetSlug, authSlug) => {
    if (targetSlug && authSlug && authSlug !== targetSlug) {
      if (!supersededBy.has(targetSlug)) supersededBy.set(targetSlug, new Set());
      supersededBy.get(targetSlug).add(authSlug);
    }
  };

  // Pass 2: evaluate supersession clauses only from non-superseded, non-draft articles
  const wlRx = /\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]+)?\]\]/g;
  for (const b of prepared) {
    if (!b?.body) continue;
    if (statusSupersededSlugs.has(b.slug) || draftSlugs.has(b.slug)) {
      // A superseded/draft doc may still point to its authoritative replacement (e.g. "Überholt durch [[sla-betriebsmodell]]")
      const statusAndBody = [b.status, b.body].filter(Boolean).join("\n");
      const chunks = String(statusAndBody)
        .split(/\r?\n+|(?<=[.!?])\s+|;+/i)
        .map((s) => s.trim())
        .filter(Boolean);
      for (const chunk of chunks) {
        const normChunk = normalize(chunk);
        if (!SUPERSEDED_CLAUSE_RX.test(normChunk)) continue;
        wlRx.lastIndex = 0;
        let wm;
        while ((wm = wlRx.exec(chunk)) !== null) {
          const targetRaw = wm[1].trim().toLowerCase();
          if (!bySlug.has(targetRaw) || targetRaw === b.slug) continue;
          const beforeLink = normalize(chunk.slice(Math.max(0, wm.index - 45), wm.index));
          const beforeFull = normalize(chunk.slice(0, wm.index));
          if (AUTH_LINK_PRECEDED_RX.test(beforeLink) || AUTH_CHUNK_BEFORE_LINK_RX.test(beforeFull)) {
            if (!statusSupersededSlugs.has(targetRaw) && !draftSlugs.has(targetRaw)) {
              addSuperseded(b.slug, targetRaw);
            } else {
              addSupersededByOnly(b.slug, targetRaw);
            }
          }
        }
      }
      continue;
    }

    const chunks = String(b.body)
      .split(/\r?\n+|(?<=[.!?])\s+|;+|\b(?:und|and)\b(?=\s+(?:bildet|dient|gilt|regelt|setzt|beschreibt)\b)/i)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const chunk of chunks) {
      const normChunk = normalize(chunk);
      if (!SUPERSEDED_CLAUSE_RX.test(normChunk)) continue;
      wlRx.lastIndex = 0;
      let wm;
      while ((wm = wlRx.exec(chunk)) !== null) {
        const targetRaw = wm[1].trim().toLowerCase();
        if (!bySlug.has(targetRaw) || targetRaw === b.slug) continue;
        const beforeLink = normalize(chunk.slice(Math.max(0, wm.index - 45), wm.index));
        const beforeFull = normalize(chunk.slice(0, wm.index));
        if (AUTH_LINK_PRECEDED_RX.test(beforeLink) || AUTH_CHUNK_BEFORE_LINK_RX.test(beforeFull)) {
          if (
            PASSIVE_SELF_SUPERSEDED_RX.test(beforeFull) &&
            !authoritativeSlugs.has(b.slug) &&
            !statusSupersededSlugs.has(targetRaw) &&
            !draftSlugs.has(targetRaw)
          ) {
            addSuperseded(b.slug, targetRaw);
          }
          continue;
        }
        const targetArt = bySlug.get(targetRaw);
        if (authoritativeSlugs.has(targetRaw)) {
          if (!authoritativeSlugs.has(b.slug)) continue;
          if (b.docDateKey > 0 && targetArt?.docDateKey > 0 && b.docDateKey < targetArt.docDateKey) {
            continue;
          }
        }
        addSuperseded(targetRaw, b.slug);
      }
    }
  }

  // Pass 3: ensure supersededBy links authoritative non-superseded docs for any doc marked via status
  for (const slug of supersededSlugs) {
    if (!supersededBy.has(slug)) {
      for (const b of prepared) {
        if (!b?.body || supersededSlugs.has(b.slug) || draftSlugs.has(b.slug)) continue;
        if (b.wikilinks?.includes(slug)) {
          addSupersededByOnly(slug, b.slug);
        }
      }
    }
  }
  return { supersededSlugs, supersededBy };
}

const WEEKDAY_MAP = {
  montag: "montag", montags: "montag", monday: "montag", mondays: "montag",
  dienstag: "dienstag", dienstags: "dienstag", tuesday: "dienstag", tuesdays: "dienstag",
  mittwoch: "mittwoch", mittwochs: "mittwoch", wednesday: "mittwoch", wednesdays: "mittwoch",
  donnerstag: "donnerstag", donnerstags: "donnerstag", thursday: "donnerstag", thursdays: "donnerstag",
  freitag: "freitag", freitags: "freitag", friday: "freitag", fridays: "freitag",
  samstag: "samstag", samstags: "samstag", sonnabend: "samstag", sonnabends: "samstag", saturday: "samstag", saturdays: "samstag",
  sonntag: "sonntag", sonntags: "sonntag", sunday: "sonntag", sundays: "sonntag",
};
const WEEKDAY_DISPLAY = {
  montag: "Montag", dienstag: "Dienstag", mittwoch: "Mittwoch",
  donnerstag: "Donnerstag", freitag: "Freitag", samstag: "Samstag", sonntag: "Sonntag",
};

function extractWeekdays(normText) {
  const words = String(normText || "").match(/[a-z]+/g) || [];
  const found = [];
  for (const w of words) {
    const canon = Object.prototype.hasOwnProperty.call(WEEKDAY_MAP, w) ? WEEKDAY_MAP[w] : null;
    if (canon && !found.includes(canon)) found.push(canon);
  }
  return found;
}

const COLOR_STEMS = [
  ["weiss", "weiss"],
  ["schwarz", "schwarz"],
  ["rosa", "rosa"],
  ["pink", "rosa"],
  ["gruen", "gruen"],
  ["green", "gruen"],
  ["blau", "blau"],
  ["blue", "blau"],
  ["gelb", "gelb"],
  ["yellow", "gelb"],
  ["braun", "braun"],
  ["brown", "braun"],
  ["grau", "grau"],
  ["gray", "grau"],
  ["grey", "grau"],
  ["white", "weiss"],
  ["black", "schwarz"],
  ["transparent", "transparent"],
  ["farblos", "transparent"],
];

function classifyColorWord(w) {
  if (!w) return null;
  if (w === "rot" || w === "red" || /^rot(?:e|es|er|en|em)$/.test(w)) return "rot";
  for (const [stem, group] of COLOR_STEMS) {
    if (w === stem) return group;
    if (w.startsWith(stem) && /^(?:e|es|er|en|em)$/.test(w.slice(stem.length))) {
      return group;
    }
  }
  return null;
}

function extractNounColorBindings(rawText) {
  const bindings = [];
  const rawStr = String(rawText || "").normalize("NFC");
  const rawClauses = rawStr.split(/[,;:.!?\r\n]+/);
  for (const cl of rawClauses) {
    const rawWords = cl.match(/[\p{L}\p{N}-]+/gu) || [];
    const normWords = rawWords.map((rw) => normalize(rw).replace(/^-+|-+$/g, ""));
    for (let i = 0; i < normWords.length - 1; i++) {
      // For hyphenated compound adjective like "gelblich-weisse", take last segment for color check
      const lastSeg = normWords[i].includes("-") ? normWords[i].split("-").pop() : normWords[i];
      const color = classifyColorWord(lastSeg);
      if (!color) continue;
      const nextWord = normWords[i + 1].replace(/-/g, "");
      if (!nextWord || nextWord.length < 4 || STOPWORDS.has(nextWord) || classifyColorWord(nextWord)) {
        continue;
      }
      const prevNeg = i > 0 && /^(?:nicht|kein|keine|keinen|keiner|not|no)$/.test(normWords[i - 1]);
      bindings.push({
        noun: nextWord,
        color,
        negated: prevNeg,
        surface: `${rawWords[i]} ${rawWords[i + 1]}`,
      });
    }
    // Coordinated color adjectives before a shared noun (e.g. "braunes und weißes Fell")
    for (let i = 0; i < normWords.length - 2; i++) {
      const lastSeg = normWords[i].includes("-") ? normWords[i].split("-").pop() : normWords[i];
      const color = classifyColorWord(lastSeg);
      if (!color) continue;
      if (!/^(?:und|oder|bzw|sowie|bis|and|or)$/.test(normWords[i + 1])) continue;
      for (let k = i + 2; k < Math.min(normWords.length - 1, i + 6); k++) {
        const c2Seg = normWords[k].includes("-") ? normWords[k].split("-").pop() : normWords[k];
        if (!classifyColorWord(c2Seg)) continue;
        const targetNoun = normWords[k + 1].replace(/-/g, "");
        if (targetNoun && targetNoun.length >= 4 && !STOPWORDS.has(targetNoun) && !classifyColorWord(targetNoun)) {
          const prevNeg = i > 0 && /^(?:nicht|kein|keine|keinen|keiner|not|no)$/.test(normWords[i - 1]);
          bindings.push({
            noun: targetNoun,
            color,
            negated: prevNeg,
            surface: `${rawWords[i]} ${rawWords[k + 1]}`,
          });
          break;
        }
      }
    }
    // Predicative: "<subjectNoun> ... (ist|sind|war|waren|bleibt|bleiben|is|are) ... [nicht] <color>"
    const copulaIdx = normWords.findIndex((w) => /^(?:ist|sind|war|waren|bleibt|bleiben|is|are)$/.test(w));
    if (copulaIdx > 0) {
      const PREP_BEFORE_NOUN_RX =
        /^(?:unter|ueber|mit|bei|beim|in|im|am|an|auf|aus|von|vom|zu|zum|zur|vor|hinter|neben|zwischen|durch|fuer|under|with|in|on|at|from|of|by)$/;
      let subjIdx = -1;
      for (let k = 0; k < copulaIdx; k++) {
        const cand = normWords[k].replace(/-/g, "");
        if (cand.length < 4 || STOPWORDS.has(cand) || classifyColorWord(cand)) continue;
        // Skip nouns inside a prepositional phrase ("unter dem Fell")
        const prev1 = k > 0 ? normWords[k - 1] : "";
        const prev2 = k > 1 ? normWords[k - 2] : "";
        if (PREP_BEFORE_NOUN_RX.test(prev1) || PREP_BEFORE_NOUN_RX.test(prev2)) continue;
        subjIdx = k;
        break;
      }
      if (subjIdx >= 0) {
        for (let k = copulaIdx + 1; k < Math.min(normWords.length, copulaIdx + 6); k++) {
          const lastSeg = normWords[k].includes("-") ? normWords[k].split("-").pop() : normWords[k];
          const color = classifyColorWord(lastSeg);
          if (!color) continue;
          const isNeg = k > copulaIdx + 1 && /^(?:nicht|not|no|kein|keine)$/.test(normWords[k - 1]);
          bindings.push({
            noun: normWords[subjIdx].replace(/-/g, ""),
            color,
            negated: isNeg,
            surface: `${rawWords[subjIdx]} ${rawWords[copulaIdx]} ${rawWords[k]}`,
          });
        }
      }
    }
  }
  // Multi-subject predicative sentences (e.g. "Im Sommer sind Kopf, Rücken, Schwanz und Beine braun")
  const PREP_BEFORE_NOUN_SENT_RX =
    /^(?:unter|ueber|mit|bei|beim|in|im|am|an|auf|aus|von|vom|zu|zum|zur|vor|hinter|neben|zwischen|durch|fuer|under|with|in|on|at|from|of|by)$/;
  for (const sent of rawStr.split(/[.;!?\r\n]+/)) {
    const rawWords = sent.match(/[\p{L}\p{N}-]+/gu) || [];
    const normWords = rawWords.map((rw) => normalize(rw).replace(/^-+|-+$/g, ""));
    const copulaIdx = normWords.findIndex((w) => /^(?:ist|sind|war|waren|bleibt|bleiben|is|are)$/.test(w));
    if (copulaIdx < 0) continue;
    const preSubjs = [];
    for (let k = 0; k < copulaIdx; k++) {
      const cand = normWords[k].replace(/-/g, "");
      if (cand.length < 4 || STOPWORDS.has(cand) || classifyColorWord(cand)) continue;
      const prev1 = k > 0 ? normWords[k - 1] : "";
      const prev2 = k > 1 ? normWords[k - 2] : "";
      if (PREP_BEFORE_NOUN_SENT_RX.test(prev1) || PREP_BEFORE_NOUN_SENT_RX.test(prev2)) continue;
      preSubjs.push(k);
    }
    let firstColorAfter = -1;
    for (let k = copulaIdx + 1; k < normWords.length; k++) {
      const lastSeg = normWords[k].includes("-") ? normWords[k].split("-").pop() : normWords[k];
      if (classifyColorWord(lastSeg)) {
        firstColorAfter = k;
        break;
      }
    }
    if (firstColorAfter < 0) continue;
    const postSubjs = [];
    if (preSubjs.length === 0) {
      for (let k = copulaIdx + 1; k < firstColorAfter; k++) {
        const cand = normWords[k].replace(/-/g, "");
        if (cand.length < 4 || STOPWORDS.has(cand) || classifyColorWord(cand)) continue;
        const prev1 = k > copulaIdx + 1 ? normWords[k - 1] : "";
        const prev2 = k > copulaIdx + 2 ? normWords[k - 2] : "";
        if (PREP_BEFORE_NOUN_SENT_RX.test(prev1) || PREP_BEFORE_NOUN_SENT_RX.test(prev2)) continue;
        postSubjs.push(k);
      }
    }
    const subjs = preSubjs.length > 0 ? preSubjs : postSubjs;
    if (subjs.length <= 1 && preSubjs.length > 0 && firstColorAfter < copulaIdx + 6) continue;
    if (!subjs.length) continue;
    const lastSeg = normWords[firstColorAfter].includes("-")
      ? normWords[firstColorAfter].split("-").pop()
      : normWords[firstColorAfter];
    const color = classifyColorWord(lastSeg);
    if (!color) continue;
    const isNeg =
      firstColorAfter > copulaIdx + 1 &&
      /^(?:nicht|not|no|kein|keine)$/.test(normWords[firstColorAfter - 1]);
    for (const sIdx of subjs) {
      const noun = normWords[sIdx].replace(/-/g, "");
      const already = bindings.some((b) => b.noun === noun && b.color === color && b.negated === isNeg);
      if (!already) {
        bindings.push({
          noun,
          color,
          negated: isNeg,
          surface: `${rawWords[sIdx]} ${rawWords[copulaIdx]} ${rawWords[firstColorAfter]}`,
        });
      }
    }
  }
  return bindings;
}

function detectContradictions(
  claim,
  preparedEvidenceArticles,
  supersededSlugs = new Set(),
  supersededBy = new Map()
) {
  const reasons = [];
  if (!preparedEvidenceArticles.length) return reasons;

  const cleanClaim = stripMarkdownAndCitations(claim);
  const surfaceMap = buildSurfaceTokenMap(cleanClaim);
  const toSurface = (tok) => surfaceMap.get(tok) || tok;
  const claimNorm = normalize(cleanClaim);
  const claimWordSet = new Set(claimNorm.match(/[a-z0-9']+/g) || []);
  const claimRawCapTokens =
    preserveCaseNormalize(cleanClaim).match(/[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g) || [];
  const claimMidCapWordSet = new Set(
    claimRawCapTokens.slice(1).filter((w) => /^[A-Z]/.test(w)).map((w) => w.toLowerCase())
  );
  const claimHyphenCompounds = claimNorm.match(/[a-z0-9']+(?:-[a-z0-9']+)+/g) || [];
  const claimNumbers = extractNumberFacts(cleanClaim);
  const claimTokens = tokenize(cleanClaim);
  const claimSeq = claimNorm.match(/[a-z0-9]+/g) || [];
  const claimPreserveNorm = preserveCaseNormalize(cleanClaim);
  const claimPreserveForClauses = claimPreserveNorm.replace(
    /,\s*(?:(?:in|an|auf|bei|mit|von|zu|nach|fuer|ueber|unter|vor|hinter|neben|zwischen|durch|gegen|ohne|um|aus)\s+)?(?:die|der|das|den|dem|denen|dessen|deren|welche[rsnm]?)\b([^,;:.!?]*),/gi,
    (fullMatch, relBody) => {
      const relRaw = String(relBody || "").match(/[a-zA-Z0-9']+/g) || [];
      const hasDeVerb = relRaw.some((rw) => {
        if (/^[A-Z]/.test(rw)) return false;
        const lw = rw.toLowerCase();
        return (
          DE_SG_FINITE_VERBS_RX.test(lw) ||
          DE_PLURAL_COP_AUX_RX.test(lw) ||
          FINITE_CLAUSE_VERB_RX.test(lw) ||
          COPULA_AUX_RX.test(lw) ||
          isPlausibleDeFiniteVerb(lw, true, true)
        );
      });
      return hasDeVerb ? " " : fullMatch;
    }
  );
  const claimVerbCheckClauseRaw = claimPreserveForClauses
    .split(/[,;:.!?]+|\s+[—–]\s+|\b(?:and|or|but|while|whereas|because|though|although|yet|so)\b/i)
    .map((part) => part.match(/[a-zA-Z0-9']+/g) || [])
    .filter((arr) => arr.length > 0);
  const claimVerbCheckClauses = claimVerbCheckClauseRaw.map((arr) =>
    arr.map((w) => w.toLowerCase())
  );
  const claimVerbCheckClauseCaps = claimVerbCheckClauseRaw.map((arr) =>
    arr.map((w) => /^[A-Z]/.test(w))
  );
  const scopingClaimContext = claimWordSet
    ? {
        claimWordSet,
        claimMidCapWordSet,
        claimWordSeq: claimSeq,
        claimVerbCheckClauses,
        claimVerbCheckClauseCaps,
      }
    : null;

  const nonSuperseded = preparedEvidenceArticles.filter((a) => !supersededSlugs.has(a.slug));
  const nonDraftAuth = nonSuperseded.filter((a) => !isArticleDraft(a));
  const draftInNonSuperseded = nonSuperseded.filter((a) => isArticleDraft(a));
  const hasAuthoritativeStatus = nonDraftAuth.some((a) =>
    AUTHORITATIVE_STATUS_RX.test(normalize(a.status || ""))
  );
  const hasNewerNonDraft =
    draftInNonSuperseded.length > 0 &&
    nonDraftAuth.some(
      (a) =>
        a.docDateKey > 0 &&
        draftInNonSuperseded.some((d) => d.docDateKey > 0 && a.docDateKey > d.docDateKey)
    );
  const hasCitedReplacement =
    draftInNonSuperseded.length > 0 &&
    draftInNonSuperseded.some((d) =>
      [...(supersededBy?.get(d.slug) || [])].some((rep) =>
        nonDraftAuth.some((a) => a.slug === rep)
      )
    );
  const authArticles =
    nonDraftAuth.length > 0 &&
    (hasAuthoritativeStatus || hasNewerNonDraft || hasCitedReplacement)
      ? nonDraftAuth
      : nonSuperseded.length > 0
        ? nonSuperseded
        : preparedEvidenceArticles;
  const allRawSentEntries = [];
  for (const a of authArticles) {
    const sections = [];
    let curHeading = a.title || "";
    let curLines = [a.title || ""];
    for (const ln of String(a.body || "").split(/\r?\n/)) {
      const hm = ln.trim().match(/^#{1,6}\s+(.+)$/);
      if (hm) {
        if (curLines.length) sections.push({ heading: curHeading, text: curLines.join("\n") });
        curHeading = hm[1].trim();
        curLines = [curHeading];
      } else {
        curLines.push(ln);
      }
    }
    if (curLines.length) sections.push({ heading: curHeading, text: curLines.join("\n") });

    let prevS = "";
    const artEntries = [];
    for (const sec of sections) {
      const cleanSec = stripMarkdownAndCitations(sec.text);
      const secSents = splitSentences(cleanSec)
        .flatMap((s) => {
          const semiParts = s.split(/\s*;\s*/);
          if (semiParts.length <= 1) return semiParts;
          const mergedSemi = [];
          let openSemiCorrel = "";
          for (let pIdx = 0; pIdx < semiParts.length; pIdx++) {
            const part = semiParts[pIdx];
            const partLow = part.toLowerCase();
            if (openSemiCorrel === "nor:branch2" || openSemiCorrel === "noch:branch2") {
              const pairType = openSemiCorrel.startsWith("noch") ? "noch" : "nor";
              const branch2Tail = getLastCorrelBranch2Text(mergedSemi[mergedSemi.length - 1], pairType);
              if (shouldMergeIntoCorrelBranch2(branch2Tail, part, scopingClaimContext)) {
                mergedSemi[mergedSemi.length - 1] = `${mergedSemi[mergedSemi.length - 1]}; ${part}`;
                continue;
              }
              openSemiCorrel = "";
            }
            if (openSemiCorrel) {
              const closes =
                (openSemiCorrel === "nor" && /\bnor\b/.test(partLow)) ||
                (openSemiCorrel === "noch" && /\bnoch\b/.test(partLow));
              const upcoming = semiParts.slice(pIdx + 1).some((np) => {
                const nl = np.toLowerCase();
                return openSemiCorrel === "nor" ? /^\s*nor\b/.test(nl) : /^\s*noch\b/.test(nl);
              });
              if (closes || upcoming) {
                mergedSemi[mergedSemi.length - 1] = `${mergedSemi[mergedSemi.length - 1]}; ${part}`;
                if (closes) openSemiCorrel = `${openSemiCorrel}:branch2`;
                continue;
              }
              openSemiCorrel = "";
            }
            mergedSemi.push(part);
            const hasOpenNeither =
              /\bneither\b/.test(partLow) &&
              !/\bnor\b/.test(partLow) &&
              semiParts.slice(pIdx + 1).some((np) => /\bnor\b/i.test(np));
            const hasOpenWeder =
              /\bweder\b/.test(partLow) &&
              !/\bnoch\b/.test(partLow) &&
              semiParts.slice(pIdx + 1).some((np) => /\bnoch\b/i.test(np));
            if (hasOpenNeither) openSemiCorrel = "nor";
            else if (hasOpenWeder) openSemiCorrel = "noch";
            else if (/\bneither\b/.test(partLow) && /\bnor\b/.test(partLow)) openSemiCorrel = "nor:branch2";
            else if (/\bweder\b/.test(partLow) && /\bnoch\b/.test(partLow)) openSemiCorrel = "noch:branch2";
          }
          return mergedSemi;
        })
        .map((s) => {
          const trimmed = s.trim();
          if (!trimmed) return "";
          const normTrim = normalize(trimmed);
          if (!PAREN_REJECTION_RX.test(normTrim)) return trimmed;
          PAREN_REJECTION_RX.lastIndex = 0;
          const stripped = trimmed
            .replace(/\([^()]*\)/g, (paren) => {
              PAREN_REJECTION_RX.lastIndex = 0;
              return PAREN_REJECTION_RX.test(normalize(paren)) ? " " : paren;
            })
            .replace(/\s{2,}/g, " ")
            .trim();
          return stripped || trimmed;
        })
        .filter(Boolean);
      for (let sIdx = 0; sIdx < secSents.length; sIdx++) {
        const s = secSents[sIdx];
        artEntries.push({
          article: a,
          sentence: s,
          prevSentence: prevS,
          nextSentence: "",
          heading: sec.heading,
          isHeading: sIdx === 0 && s === stripMarkdownAndCitations(sec.heading),
        });
        prevS = s;
      }
    }
    for (let idx = 0; idx < artEntries.length; idx++) {
      if (idx + 1 < artEntries.length) {
        artEntries[idx].nextSentence = artEntries[idx + 1].sentence;
      }
      allRawSentEntries.push(artEntries[idx]);
    }
  }
  const nonSupEntries = allRawSentEntries.filter(
    (e) => !SUPERSEDED_CLAUSE_RX.test(normalize(e.sentence))
  );
  const activeSentEntries = nonSupEntries.some((e) => !e.isHeading)
    ? nonSupEntries
    : allRawSentEntries;
  const claimPhases = new Set();
  for (const pm of claimNorm.matchAll(/\bphase\s+(\d+)\b/g)) {
    claimPhases.add(pm[1]);
  }
  const isFactExcludedByPhaseScope = (sNorm, sf, phases) => {
    if (!phases.size || !sf || (sf.dimension !== "calendar-year" && sf.dimension !== "date")) {
      return false;
    }
    if (!Number.isFinite(sf.canonicalValue)) return false;
    const sfYear = sf.dimension === "date" ? Math.floor(sf.canonicalValue / 10000) : sf.canonicalValue;
    const subClauses = sNorm
      .split(/[,;]+|\b(?:waehrend|wobei|jedoch|aber|allerdings|und|sowie|while|whereas|and)\b/)
      .map((c) => c.trim())
      .filter(Boolean);
    if (subClauses.length > 1) {
      const yearRx = new RegExp(`\\b${sfYear}\\b`);
      const matchingSubs = subClauses.filter((sub) => yearRx.test(sub));
      if (matchingSubs.length > 0) {
        const subsWithPhases = matchingSubs
          .map((sub) => [...sub.matchAll(/\bphase\s+(\d+)\b/g)].map((pm) => pm[1]))
          .filter((arr) => arr.length > 0);
        if (subsWithPhases.length > 0 && subsWithPhases.every((arr) => arr.every((p) => !phases.has(p)))) {
          return true;
        }
      }
    }
    const sentPhases = [];
    for (const pm of sNorm.matchAll(/\bphase\s+(\d+)\b/g)) {
      sentPhases.push(pm[1]);
    }
    if (sentPhases.length > 0 && sentPhases.every((p) => !phases.has(p))) {
      return true;
    }
    const boundRx = new RegExp(
      `\\bphase\\s+(\\d+)\\s*(?:\\(\\s*${sfYear}\\s*\\)|(?:im\\s+jahr\\s+)?${sfYear})\\b`,
      "g"
    );
    const boundPhases = [];
    for (const bm of sNorm.matchAll(boundRx)) {
      boundPhases.push(bm[1]);
    }
    if (boundPhases.length > 0 && boundPhases.every((p) => !phases.has(p))) {
      return true;
    }
    return false;
  };
  const extractSentenceFactsForClaim = (s) => {
    const rawFacts = extractNumberFacts(s);
    if (!claimPhases.size) return rawFacts;
    const sNorm = normalize(s);
    return rawFacts.filter((sf) => !isFactExcludedByPhaseScope(sNorm, sf, claimPhases));
  };

  const evidenceSentences = activeSentEntries.map((e) => e.sentence);
  const evidenceAllFacts = evidenceSentences.flatMap(extractSentenceFactsForClaim);

  const nonUnitClaimTokens = claimTokens.filter((t) => !UNIT_TOKEN_DIMENSION.has(t));
  const hasEvidenceTitleHit = authArticles.some(
    (a) =>
      (claimNorm && a.normTitle === claimNorm) ||
      claimTokens.some((t) => matchesWordSet(a.titleWordSet, a.titleWords, t))
  );

  const claimBoundNorm = neutralizeBoundNegations(claimNorm);
  const claimHasFreiVon = /\bfrei\s+von\b/.test(claimBoundNorm);
  const claimHasScopedExclusion = SCOPED_EXCLUSION_RX.test(claimBoundNorm);
  const claimHasNeg =
    (claimBoundNorm.match(/[a-z0-9']+/g) || []).some((w) => NEGATION_MARKERS.has(w)) ||
    claimHasFreiVon ||
    claimHasScopedExclusion;

  // Map each claim number fact to its own coordinated clause tokens
  const coordinatedClauses = splitCoordinatedClauses(claimNorm).map((clStr) => {
    const clTokens = tokenize(clStr);
    const clFacts = extractNumberFacts(clStr);
    return {
      clStr,
      clTokens,
      clNonUnitTokens: clTokens.filter((t) => !UNIT_TOKEN_DIMENSION.has(t)),
      clFacts,
    };
  });

  const isSameOrYearDim = (cf, sf) =>
    sf.dimension === cf.dimension ||
    (cf.dimension === "calendar-year" && sf.dimension === "date");
  const factOrYearMatches = (cf, sf) => {
    if (cf.dimension === "calendar-year" && sf.dimension === "date" && Number.isFinite(sf.canonicalValue)) {
      return Math.floor(sf.canonicalValue / 10000) === cf.canonicalValue;
    }
    return factsMatch(cf, sf);
  };

  // 1. Numeric contradiction check (contextual per clause & sentence, not global document existence)
  for (const cf of claimNumbers) {
    if (cf.isTitleYear || cf.isLabelId) continue;
    if (claimHasNeg && clauseHasNegationForFact(claimBoundNorm, cf)) {
      continue;
    }
    const matchingClause = coordinatedClauses.find((cl) =>
      cl.clFacts.some((f) => f.num === cf.num && f.dimension === cf.dimension && f.raw === cf.raw)
    );
    const cfClauseTokens = matchingClause?.clTokens?.length ? matchingClause.clTokens : claimTokens;
    const cfClauseNonUnit = matchingClause?.clNonUnitTokens || [];
    const cfNonUnitTokens = cfClauseNonUnit.length > 0 ? cfClauseNonUnit : nonUnitClaimTokens;
    const cfClaimTokens = cfClauseNonUnit.length > 0 ? cfClauseTokens : claimTokens;

    const contextTokens = cf.unitTokens.length ? cf.unitTokens : cfClaimTokens;
    const relevantSents = evidenceSentences.filter((s) => {
      const ns = normalize(s);
      const sFacts = extractSentenceFactsForClaim(s);
      if (!sFacts.length) return false;
      const sWords = ns.match(/[a-z0-9]{3,}/g) || [];
      const tokenOverlap = contextTokens.some((tok) => sWords.some((w) => wordsOrUnitMatch(w, tok)));
      const dimOverlap =
        Boolean(cf.dimension) &&
        sFacts.some(
          (sf) =>
            !sf.isTitleYear &&
            (isSameOrYearDim(cf, sf) ||
              (TEMPORAL_DIMENSIONS.has(cf.dimension) && TEMPORAL_DIMENSIONS.has(sf.dimension)))
        ) &&
        cfClaimTokens.some((t) => sWords.some((w) => wordsOrUnitMatch(w, t)));
      return tokenOverlap || dimOverlap;
    });
    if (relevantSents.length > 0) {
      const foundFacts = relevantSents.flatMap((s) => extractSentenceFactsForClaim(s));
      // Require strong context match: either a shared unit/dimension in the same sentence, or >=2 claim tokens in that sentence
      const rawStrongMatchSents = relevantSents.filter((s) => {
        const sWords = normalize(s).match(/[a-z0-9]{3,}/g) || [];
        const sFacts = extractSentenceFactsForClaim(s);
        const unitMatch =
          cf.unitTokens.some((u) => sWords.some((w) => wordsOrUnitMatch(w, u))) ||
          (Boolean(cf.dimension) && sFacts.some((sf) => !sf.isTitleYear && isSameOrYearDim(cf, sf)));
        const claimHits = cfClaimTokens.filter((t) => sWords.some((w) => wordsOrUnitMatch(w, t))).length;
        return unitMatch || claimHits >= 2;
      });
      const topicStrongMatchSents =
        cfNonUnitTokens.length > 0
          ? rawStrongMatchSents.filter((s) => {
              const sWords = normalize(s).match(/[a-z0-9]{3,}/g) || [];
              return cfNonUnitTokens.some((t) => sWords.some((w) => wordsMatch(w, t)));
            })
          : [];
      if (
        cfNonUnitTokens.length > 0 &&
        topicStrongMatchSents.length === 0 &&
        !hasEvidenceTitleHit
      ) {
        continue;
      }
      const filterPlainLabel = (list) => {
        if (cf.dimension || !cf.hasNonUnitLabel) return list;
        const cfLabels = cf.unitTokens.filter((u) => !STOPWORDS.has(u) && !UNIT_TOKEN_DIMENSION.has(u));
        if (!cfLabels.length) return list;
        return list.filter((sf) =>
          (sf.unitTokens || []).some((su) => cfLabels.some((cu) => wordsMatch(su, cu)))
        );
      };
      const strongMatchSents =
        topicStrongMatchSents.length > 0 ? topicStrongMatchSents : rawStrongMatchSents;
      if (strongMatchSents.length > 0) {
        const strongFacts = strongMatchSents.flatMap((s) => extractSentenceFactsForClaim(s));
        const sameDimFacts = cf.dimension
          ? strongFacts.filter((sf) => !sf.isTitleYear && isSameOrYearDim(cf, sf))
          : [];
        const compatibleFacts = cf.dimension
          ? strongFacts.filter((sf) => !sf.isTitleYear && isSameOrYearDim(cf, sf))
          : (() => {
              const exactDimless = filterPlainLabel(
                strongFacts.filter(
                  (sf) => !sf.dimension && !sf.isLabelId && Boolean(sf.hasScale) === Boolean(cf.hasScale)
                )
              );
              if (exactDimless.length === 0 && cf.hasScale && !cf.hasNonUnitLabel) {
                return strongFacts.filter(
                  (sf) =>
                    sf.hasScale &&
                    !sf.isTitleYear &&
                    (sf.dimension === "eur" ||
                      sf.dimension === "usd" ||
                      (!sf.dimension && !sf.isLabelId && !sf.hasNonUnitLabel))
                );
              }
              return exactDimless;
            })();
        const crossTemporalFacts =
          cf.dimension && TEMPORAL_DIMENSIONS.has(cf.dimension)
            ? strongFacts.filter(
                (sf) =>
                  sf.dimension &&
                  TEMPORAL_DIMENSIONS.has(sf.dimension) &&
                  sf.dimension !== cf.dimension
              )
            : [];
        const comparePool =
          sameDimFacts.length > 0
            ? sameDimFacts
            : crossTemporalFacts.length > 0
              ? crossTemporalFacts
              : compatibleFacts;
        const matched = comparePool.some((sf) => factOrYearMatches(cf, sf));
        const hasExactEvidenceMatch =
          comparePool === crossTemporalFacts &&
          evidenceAllFacts.some((sf) => isSameOrYearDim(cf, sf) && factOrYearMatches(cf, sf));
        if (comparePool.length && !matched && !hasExactEvidenceMatch) {
          const display = [...new Set(comparePool.map((f) => f.raw))].slice(0, 3);
          reasons.push(
            `Zahlen-Widerspruch: Behauptung nennt „${cf.raw}“, Quelle nennt stattdessen ${display.join(", ")}.`
          );
        } else if (matched || hasExactEvidenceMatch) {
          const matchSents = (hasExactEvidenceMatch ? evidenceSentences : strongMatchSents).filter((s) =>
            extractSentenceFactsForClaim(s).some((sf) => factOrYearMatches(cf, sf))
          );
          if (
            matchSents.length > 0 &&
            matchSents.every((s) =>
              factIsNegatedInSentence(s, cf, claimWordSet, claimHyphenCompounds, scopingClaimContext)
            )
          ) {
            reasons.push(`Verneinungs-Widerspruch: Die Quelle verneint ausdrücklich „${cf.raw}“.`);
          }
        }
      } else {
        const compatibleFound = cf.dimension
          ? foundFacts.filter((sf) => !sf.isTitleYear && isSameOrYearDim(cf, sf))
          : (() => {
              const exactDimless = filterPlainLabel(
                foundFacts.filter(
                  (sf) => !sf.dimension && !sf.isLabelId && Boolean(sf.hasScale) === Boolean(cf.hasScale)
                )
              );
              if (exactDimless.length === 0 && cf.hasScale && !cf.hasNonUnitLabel) {
                return foundFacts.filter(
                  (sf) =>
                    sf.hasScale &&
                    !sf.isTitleYear &&
                    (sf.dimension === "eur" ||
                      sf.dimension === "usd" ||
                      (!sf.dimension && !sf.isLabelId && !sf.hasNonUnitLabel))
                );
              }
              return exactDimless;
            })();
        const anyMatch = evidenceAllFacts.some((sf) => factOrYearMatches(cf, sf));
        if (compatibleFound.length && !anyMatch) {
          const display = [...new Set(compatibleFound.map((f) => f.raw))].slice(0, 3);
          reasons.push(
            `Zahlen-Widerspruch: Behauptung nennt „${cf.raw}“, Quelle nennt stattdessen ${display.join(", ")}.`
          );
        } else if (anyMatch) {
          const matchSents = evidenceSentences.filter((s) =>
            extractSentenceFactsForClaim(s).some((sf) => factOrYearMatches(cf, sf))
          );
          if (
            matchSents.length > 0 &&
            matchSents.every((s) =>
              factIsNegatedInSentence(s, cf, claimWordSet, claimHyphenCompounds, scopingClaimContext)
            )
          ) {
            reasons.push(`Verneinungs-Widerspruch: Die Quelle verneint ausdrücklich „${cf.raw}“.`);
          }
        }
      }
    }
  }

  // 1b. Weekday conflict check (e.g. "montags" vs "Sonntags")
  if (!claimHasNeg) {
    const claimWeekdays = extractWeekdays(claimNorm);
    if (claimWeekdays.length > 0) {
      const nonWeekdayTopicTokens = nonUnitClaimTokens.filter(
        (t) => !Object.prototype.hasOwnProperty.call(WEEKDAY_MAP, t)
      );
      const weekdayTopicSents = evidenceSentences.filter((s) => {
        const ns = normalize(s);
        const evDays = extractWeekdays(ns);
        if (!evDays.length) return false;
        if (!nonWeekdayTopicTokens.length) return hasEvidenceTitleHit;
        const sWords = ns.match(/[a-z0-9]{3,}/g) || [];
        return nonWeekdayTopicTokens.some((t) => sWords.some((w) => wordsMatch(w, t)));
      });
      if (weekdayTopicSents.length > 0) {
        const evDays = [...new Set(weekdayTopicSents.flatMap((s) => extractWeekdays(normalize(s))))];
        if (evDays.length > 0 && !claimWeekdays.some((cw) => evDays.includes(cw))) {
          const claimDayLabel = claimWeekdays.map((d) => WEEKDAY_DISPLAY[d] || d).join(", ");
          const evDayLabel = evDays.map((d) => WEEKDAY_DISPLAY[d] || d).join(", ");
          reasons.push(
            `Wochentag-Widerspruch: Behauptung nennt „${claimDayLabel}“, Quelle nennt stattdessen ${evDayLabel}.`
          );
        }
      }
    }
  }

  // 1c. Noun-phrase color/attribute binding check (scoped by entity/subject when claim names a title subject)
  const claimColorBindings = extractNounColorBindings(cleanClaim);
  if (claimColorBindings.length > 0) {
    const claimSubjectArticles = authArticles.filter(
      (a) =>
        (claimNorm && a.normTitle && claimNorm.includes(a.normTitle)) ||
        a.titleWords.some(
          (tw) => tw.length >= 3 && !STOPWORDS.has(tw) && claimTokens.some((ct) => wordsMatch(tw, ct))
        )
    );
    let colorEntries = activeSentEntries;
    if (claimSubjectArticles.length > 0) {
      const subjectSlugs = new Set(claimSubjectArticles.map((a) => a.slug));
      const subjectTokens = [
        ...new Set(
          claimSubjectArticles.flatMap((a) =>
            a.titleWords.filter((tw) => tw.length >= 3 && !STOPWORDS.has(tw))
          )
        ),
      ];
      colorEntries = activeSentEntries.filter((entry) => {
        if (subjectSlugs.has(entry.article.slug)) return true;
        const ctxWords =
          normalize(`${entry.heading} ${entry.prevSentence} ${entry.sentence}`).match(/[a-z0-9]{3,}/g) ||
          [];
        return subjectTokens.some((st) => ctxWords.some((w) => wordsMatch(w, st)));
      });
    }
    const COAT_NOUN_RX =
      /^(?:fell|pelz|haare|fellkleid|sommerfell|winterfell|fellbedeckung|fur|coat|pelage)$/;
    const COAT_OR_SEASON_CTX_RX =
      /\b(?:fell|pelz|haare|behaart|fellbedeckung|sommerfell|winterfell|sommer|winter|herbst|fruehjahr|jahreszeiten|tarnung|fur|coat|pelage|summer|winter)\b/;
    const NON_COAT_BODY_NOUN_RX =
      /^(?:haut|augen|auge|schnauze|nase|pfoten|krallen|zaehne|ohren|schwanzspitze|skin|eyes|nose|claws|teeth)$/;
    const evColorBindings = colorEntries.flatMap((e) => extractNounColorBindings(e.sentence));
    for (const cb of claimColorBindings) {
      if (cb.negated) continue;
      const matchedEv = evColorBindings.filter(
        (eb) =>
          wordsMatch(eb.noun, cb.noun) ||
          (eb.noun.length >= cb.noun.length + 3 && eb.noun.endsWith(cb.noun)) ||
          (cb.noun.length >= eb.noun.length + 3 && cb.noun.endsWith(eb.noun))
      );
      if (!matchedEv.length) continue;
      let hasConsistentEv = matchedEv.some((eb) => !eb.negated && eb.color === cb.color);
      if (!hasConsistentEv && (COAT_NOUN_RX.test(cb.noun) || /(?:fell|pelz)$/.test(cb.noun))) {
        hasConsistentEv = colorEntries.some((entry) => {
          const sWords = normalize(entry.sentence).match(/[a-z0-9-]+/g) || [];
          const hasMatchingColorWord = sWords.some((w, idx) => {
            const lastSeg = w.includes("-") ? w.split("-").pop() : w;
            if (classifyColorWord(lastSeg) !== cb.color) return false;
            if (idx > 0 && /^(?:nicht|kein|keine|keinen|keiner|not|no)$/.test(sWords[idx - 1])) {
              return false;
            }
            if (idx + 1 < sWords.length && NON_COAT_BODY_NOUN_RX.test(sWords[idx + 1])) {
              return false;
            }
            return true;
          });
          if (!hasMatchingColorWord) return false;
          const boundToNonCoat = extractNounColorBindings(entry.sentence).some(
            (eb) => eb.color === cb.color && NON_COAT_BODY_NOUN_RX.test(eb.noun)
          );
          if (boundToNonCoat) return false;
          const ctxNorm = normalize(
            `${entry.heading || ""} ${entry.prevSentence || ""} ${entry.sentence || ""} ${entry.nextSentence || ""}`
          );
          return COAT_OR_SEASON_CTX_RX.test(ctxNorm);
        });
      }
      if (!hasConsistentEv) {
        reasons.push(
          `Attribut-Widerspruch: Behauptung nennt „${cb.surface}“, Quelle belegt stattdessen „${matchedEv[0].surface}“.`
        );
      }
    }
  }

  // 2. Bidirectional polarity / negation contradiction check
  const positiveDativeTermsBeforeFehlt = new Set();
  if (claimHasNeg) {
    for (const cClause of splitCoordinatedClauses(claimBoundNorm)) {
      const cWords = cClause.match(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g) || [];
      const fIdx = cWords.findIndex((cw) => /^(?:fehlt|fehlen|fehlte|fehlten)$/.test(cw));
      if (fIdx < 2) continue;
      if (
        !/^(?:der|dieser|jener|welcher|jeder|einer|meiner|deiner|seiner|unserer|eurer|dem|diesem|jenem|welchem|jedem|einem|meinem|deinem|seinem|unserem|eurem)$/.test(
          cWords[0] || ""
        )
      ) {
        continue;
      }
      if (cWords.slice(0, fIdx).some((cw) => NEGATION_MARKERS.has(cw))) continue;
      let nomDetIdx = fIdx + 1;
      while (
        nomDetIdx < cWords.length &&
        (DE_NON_VERB_ADV_RX.test(cWords[nomDetIdx] || "") ||
          DE_ADV_ADJ_NONVERB_RX.test(cWords[nomDetIdx] || "") ||
          /^(?:noch|auch|ja|wohl|offensichtlich|leider|manchmal|oft|selten|stets|bereits|schon)$/.test(
            cWords[nomDetIdx] || ""
          ))
      ) {
        nomDetIdx++;
      }
      if (
        nomDetIdx + 1 >= cWords.length ||
        !/^(?:ein|eine|der|die|das|dieses|jedes|jenes|welches|mein|meine|dein|deine|sein|seine|unser|unsere|euer|eure|euere|kein|keine)$/.test(
          cWords[nomDetIdx] || ""
        )
      ) {
        continue;
      }
      for (let k = 1; k < fIdx; k++) {
        if (NP_PREP_BOUNDARY_RX.test(cWords[k] || "")) break;
        for (const tok of claimTokens) {
          if (!UNIT_TOKEN_DIMENSION.has(tok) && tokenMatchesClaimTerm(cWords[k], tok, claimHyphenCompounds)) {
            positiveDativeTermsBeforeFehlt.add(tok);
          }
        }
      }
    }
  }
  if (!claimHasNeg || positiveDativeTermsBeforeFehlt.size > 0) {
    const NON_TOPIC_5_RX =
      /^(?:phase|stufe|dauer|monat|woche|jahre|datum|thema|punkt|stand|runde|welle|ebene|maerz|april|abend|nacht|meter|liter|gramm|euros|month|weeks|hours|years|stage|scope|level)$/;
    const NON_TOPIC_ADJ_5_RX =
      /^(?:aktiv|stark|offen|genau|knapp|klein|gross|valid|rasch|flach|dicht|heiss|sanft|weich|leise|ruhig|rapid|lokal|mobil|total|legal|ideal|fatal|vital|banal|loyal|royal|final|exakt|teuer|uebel|nackt|ernst|stolz|muede|traeg|kalte|guter|braun|weiss|gruen|etwas|dabei|damit|davor|davon|darum|daran|darin|wobei|wohin|woher|heute|jetzt|immer|often|still|quick|short|small|large|great|clean|clear|solid|exact|equal|ready|fixed|false|other|extra|super|inner|outer|major|minor|prior|local|quiet|aware|alive|alone|empty|heavy|light|tight|rough|tough|sharp|plain|prime|broad|brief|proud|brave|smart|cheap|fresh|sweet|thick|young|wrong|right|early|daily|fully|newly|truly|green|white|black|brown|acute|rigid|stale|dense|harsh|sound|novel)$/;
    const STRUCTURAL_LABEL_5_RX = /^(?:phase|stufe|ebene|thema|punkt|stage|level)$/;
    const claimRawWordsCap = cleanClaim.match(/[\p{L}\p{N}]+/gu) || [];
    const claimHasMidCap = claimRawWordsCap.slice(1).some((w) => /^\p{Lu}/u.test(w));
    const hasDeFuncWord =
      /\b(?:der|die|das|den|dem|des|ein|eine|einer|eines|einem|einen|ist|sind|hat|haben|wird|werden|mit|fuer|bei|von|vom|zum|zur|im|am|auf|aus|nach|vor|ueber|unter|durch|nicht|kein|keine|aber|oder|und)\b/.test(
        claimNorm
      );
    const hasEnFuncWord =
      /\b(?:the|this|that|these|those|is|are|were|have|has|had|would|could|should|cannot|can't|don't|doesn't|didn't|won't|wouldn't|couldn't|shouldn't|isn't|aren't|wasn't|weren't|neither|nor|without|though|although|whereas|because|from|with|into|upon|between|through|does|did|our|your|their|its)\b/.test(
        claimNorm
      );
    const EN_MORPH_EXCLUDE_RX =
      /^(?:are|were|have|one|some|more|there|where|here|when|then|even|often|never|ever|over|under|after|before|between|per|her|our|their|your|them|either|neither|whether|while|since|once|system|item|open|three|five|seven|nine|ten|eleven|twelve)$/;
    const hasStrongDeContext = hasDeFuncWord || /[äöüßÄÖÜ]/.test(cleanClaim);
    const hasDeMorphBeforeCap =
      (hasStrongDeContext || !hasEnFuncWord) &&
      claimRawWordsCap.some((rw, idx) => {
        if (idx + 1 >= claimRawWordsCap.length) return false;
        if (!/^[a-zäöüß]+(?:e|en|es|er|em)$/.test(rw)) return false;
        if (!/^\p{Lu}/u.test(claimRawWordsCap[idx + 1])) return false;
        const rwLow = rw.toLowerCase();
        if (
          EN_NP_DET_RESET_RX.test(rwLow) ||
          STOPWORDS.has(rwLow) ||
          NP_PREP_BOUNDARY_RX.test(rwLow) ||
          /(?:[iy]zes|ises|ates|ifies|uses|ables)$/.test(rwLow) ||
          EN_MORPH_EXCLUDE_RX.test(rwLow)
        ) {
          return false;
        }
        if (
          !hasStrongDeContext &&
          rwLow.endsWith("es") &&
          !DE_ADJ_E_RX.test(rwLow.slice(0, -1)) &&
          !/(?:iges|isches|liches|bares|sames|haftes|volles|loses|iertes|[a-z]*(?:ion|rm|im|it|ot|eg|ig|ur|tr|nt|rv|kt)ales|elles|ives|endes)$/.test(
            rwLow
          )
        ) {
          return false;
        }
        return true;
      });
    const isLikelyGermanClaim =
      claimHasMidCap && (hasDeFuncWord || /[äöüßÄÖÜ]/.test(cleanClaim) || hasDeMorphBeforeCap);
    const isGermanContext = Boolean(
      isLikelyGermanClaim || hasDeFuncWord || /[äöüßÄÖÜ]/.test(cleanClaim) || hasDeMorphBeforeCap
    );
    const SUBORD_SPAN_BREAK_RX =
      /^(?:though|although|while|whereas|because|aber|jedoch|allerdings|weil|da|obwohl|waehrend)$/;
    const hasClauseVerbAroundNounSlot = (cWords, tIdx, cCaps = null) => {
      if (!Array.isArray(cWords) || tIdx < 0 || tIdx >= cWords.length) return false;
      const isSimpleFiniteAux = (cw, cIdx) =>
        COPULA_AUX_RX.test(cw) ||
        FINITE_CLAUSE_VERB_RX.test(cw) ||
        EN_UNAMBIGUOUS_VERB_RX.test(cw) ||
        isEnAuxModalBeforeNegAt(cWords, cIdx, cCaps) ||
        EN_CONTRACTION_NEG_VERB_RX.test(cw);
      let spanStart = 0;
      for (let k = tIdx - 1; k >= 0; k--) {
        if (SUBORD_SPAN_BREAK_RX.test(cWords[k])) {
          spanStart = k + 1;
          break;
        }
      }
      let spanEnd = cWords.length;
      for (let k = tIdx + 1; k < cWords.length; k++) {
        if (SUBORD_SPAN_BREAK_RX.test(cWords[k])) {
          spanEnd = k;
          break;
        }
      }
      for (let k = spanStart; k < Math.max(spanStart, tIdx - 1); k++) {
        if (isSimpleFiniteAux(cWords[k], k)) return true;
      }
      for (let k = tIdx + 1; k < spanEnd; k++) {
        const cw = cWords[k];
        if (isSimpleFiniteAux(cw, k)) return true;
        if (EN_NP_DET_RESET_RX.test(cw) && k > tIdx + 1 && !NP_PREP_BOUNDARY_RX.test(cWords[k - 1] || "")) {
          break;
        }
      }
      return false;
    };
    const isLikelyVerbToken = (w, afterW, isDeCtx, clauseWords = null, tokIdx = -1, clauseCaps = null) => {
      if (!w) return false;
      if (FINITE_CLAUSE_VERB_RX.test(w) || COPULA_AUX_RX.test(w) || EN_UNAMBIGUOUS_VERB_RX.test(w)) {
        return true;
      }
      if (
        CLAUSE_VERB_BASE_RX.test(w) &&
        w.endsWith("s") &&
        (!afterW || NP_PREP_BOUNDARY_RX.test(afterW) || EN_NP_DET_RESET_RX.test(afterW) || STOPWORDS.has(afterW))
      ) {
        return true;
      }
      if (!isDeCtx && /(?:[iy]zes|ises|ates|ifies)$/.test(w)) {
        const prevW = clauseWords && tokIdx >= 1 ? clauseWords[tokIdx - 1] || "" : "";
        const isPluralNounBeforeVerb =
          Boolean(clauseWords && tokIdx >= 1) &&
          !EN_NON_VERB_BASE_NOUN_RX.test(prevW) &&
          !/^(?:a|an|this|that|each|every|it|he|she|one)$/.test(prevW) &&
          !NP_PREP_BOUNDARY_RX.test(prevW) &&
          !OHNE_COORD_CONJ_RX.test(prevW) &&
          !NEGATION_MARKERS.has(prevW) &&
          !COPULA_AUX_RX.test(prevW) &&
          !FINITE_CLAUSE_VERB_RX.test(prevW) &&
          !EN_UNAMBIGUOUS_VERB_RX.test(prevW) &&
          !isEnAuxModalBeforeNegAt(clauseWords, tokIdx - 1, clauseCaps) &&
          !/^\d+$/.test(prevW) &&
          (/^(?:these|those|many|several|two|three|four|five|all|some|few|various)$/.test(prevW) ||
            (!STOPWORDS.has(prevW) &&
              (tokIdx === 1 ||
                NON_TOPIC_ADJ_5_RX.test(prevW) ||
                DE_ADV_ADJ_NONVERB_RX.test(prevW) ||
                /^(?:old|new|big|hot|wet|dry|raw|red|blue|dark|cold|warm|cool|high|low|fast|slow|hard|soft|weak|pure|free|tiny|huge|deep|wide|long|thin|fine|rare|safe|main|core|base|dual|open|flat)$/.test(
                  prevW
                )))) &&
          Boolean(afterW) &&
          afterW.length >= 3 &&
          !STOPWORDS.has(afterW) &&
          !NP_PREP_BOUNDARY_RX.test(afterW) &&
          !EN_NP_DET_RESET_RX.test(afterW) &&
          !OHNE_COORD_CONJ_RX.test(afterW) &&
          !NEGATION_MARKERS.has(afterW) &&
          !EN_NON_VERB_BASE_NOUN_RX.test(afterW) &&
          (!afterW.endsWith("ment") || EN_VERBAL_MENT_RX.test(afterW)) &&
          !/(?:tion|sion|ness|ity|ship|ing|s|ed|al|ic|ive|ble|ous|ful|less|er|or|um|us|is|as|os|age|ure|cy|ry|ty|sy|gy|my|ny|py|hy)$/.test(
            afterW
          ) &&
          !/^\d+$/.test(afterW);
        if (
          EN_NOMINAL_ATES_RX.test(w) ||
          EN_NOMINAL_ISES_RX.test(w) ||
          isPluralNounBeforeVerb ||
          COPULA_AUX_RX.test(afterW) ||
          (clauseWords && tokIdx >= 0 && isEnAuxModalBeforeNegAt(clauseWords, tokIdx + 1, clauseCaps)) ||
          EN_CONTRACTION_NEG_VERB_RX.test(afterW) ||
          FINITE_CLAUSE_VERB_RX.test(afterW) ||
          CLAUSE_VERB_BASE_RX.test(afterW) ||
          EN_UNAMBIGUOUS_VERB_RX.test(afterW) ||
          /^(?:not|never)$/.test(afterW) ||
          hasClauseVerbAroundNounSlot(clauseWords, tokIdx, clauseCaps)
        ) {
          return false;
        }
        return true;
      }
      if (
        isDeCtx &&
        !DE_NON_VERB_ADV_RX.test(w) &&
        !DE_ADV_ADJ_NONVERB_RX.test(w) &&
        !isDeInflectedAdjE(w) &&
        isPlausibleDeFiniteVerb(w, true, true)
      ) {
        return true;
      }
      return false;
    };
    const claimPunctClauses = claimNorm
      .split(/[,;:]+|\s+[—–]\s+/)
      .map((part) => part.match(/[a-z0-9]+/g) || [])
      .filter((arr) => arr.length > 0);
    const claimIdxToClause = [];
    for (const subArr of claimPunctClauses) {
      for (let sPos = 0; sPos < subArr.length; sPos++) {
        claimIdxToClause.push({ words: subArr, pos: sPos });
      }
    }
    const claimPreserveSeq = preserveCaseNormalize(cleanClaim).match(/[a-zA-Z0-9]+/g) || [];
    const claimPrepOnlyTerms = new Set();
    for (const ct of claimTokens) {
      const idxs = [];
      for (let k = 0; k < claimSeq.length; k++) {
        if (claimSeq[k] === ct) idxs.push(k);
      }
      if (
        idxs.length > 0 &&
        idxs.every((idx) => {
          const prev1 = idx > 0 ? claimSeq[idx - 1] : "";
          const prev2 = idx > 1 ? claimSeq[idx - 2] : "";
          return (
            NP_PREP_BOUNDARY_RX.test(prev1) ||
            DE_STRICT_GEN_DET_RX.test(prev1) ||
            (DE_NP_DET_RESET_RX.test(prev1) && NP_PREP_BOUNDARY_RX.test(prev2))
          );
        })
      ) {
        claimPrepOnlyTerms.add(ct);
      }
    }
    const longTerms = claimTokens.filter((t) => t.length >= 6);
    const preNominalClaimModifiers = new Map();
    const headNounClaimModifiers = new Map();
    const addHeadNounModifier = (headNoun, mod) => {
      if (!headNoun || !mod) return;
      if (!headNounClaimModifiers.has(headNoun)) {
        headNounClaimModifiers.set(headNoun, new Set());
      }
      headNounClaimModifiers.get(headNoun).add(mod);
    };
    const nextIsContentNoun = (idx) => {
      if (idx + 1 >= claimSeq.length) return false;
      const nextW = claimSeq[idx + 1];
      const afterNextW = idx + 2 < claimSeq.length ? claimSeq[idx + 2] : "";
      const clauseSlot = claimIdxToClause[idx + 1];
      return (
        !STOPWORDS.has(nextW) &&
        !NP_PREP_BOUNDARY_RX.test(nextW) &&
        !OHNE_COORD_CONJ_RX.test(nextW) &&
        !NEGATION_MARKERS.has(nextW) &&
        !isLikelyVerbToken(
          nextW,
          afterNextW,
          isGermanContext,
          clauseSlot ? clauseSlot.words : claimSeq,
          clauseSlot ? clauseSlot.pos : idx + 1
        ) &&
        !/^\d+$/.test(nextW)
      );
    };
    const recordPreNominalEnModifier = (t) => {
      if (isLikelyGermanClaim || isGermanContext || /\d/.test(t)) return;
      const surf = surfaceMap.get(t) || "";
      if (!/^[a-zA-ZäöüßÄÖÜ]/.test(surf)) return;
      const idxs = [];
      for (let k = 0; k < claimSeq.length; k++) {
        if (claimSeq[k] === t) idxs.push(k);
      }
      if (
        idxs.length > 0 &&
        idxs.every((idx) => {
          const rawAtIdx = claimPreserveSeq[idx] || "";
          const rawNext = idx + 1 < claimPreserveSeq.length ? claimPreserveSeq[idx + 1] : "";
          const isSentInitEnCap =
            idx === 0 &&
            /^[A-Z]/.test(rawAtIdx) &&
            rawNext &&
            !/^[A-Z]/.test(rawNext);
          if (/^[A-Z]/.test(rawAtIdx) && !isSentInitEnCap) return false;
          const prevW = idx > 0 ? claimSeq[idx - 1] : "";
          const prevIsSlotTrigger =
            idx === 0 ||
            EN_NP_DET_RESET_RX.test(prevW) ||
            NP_PREP_BOUNDARY_RX.test(prevW) ||
            FINITE_CLAUSE_VERB_RX.test(prevW) ||
            COPULA_AUX_RX.test(prevW) ||
            STOPWORDS.has(prevW);
          return prevIsSlotTrigger && nextIsContentNoun(idx);
        })
      ) {
        const headNouns = new Set(idxs.map((idx) => claimSeq[idx + 1]).filter(Boolean));
        if (headNouns.size > 0) {
          preNominalClaimModifiers.set(t, headNouns);
          for (const hn of headNouns) {
            addHeadNounModifier(hn, t);
          }
        }
      }
    };
    const recordPreNominalDeModifier = (t) => {
      if (!(isGermanContext || isLikelyGermanClaim) || /\d/.test(t)) return;
      if (!/(?:e|en|er|es|em)$/.test(t) && !isDeInflectedAdjE(t)) return;
      const surf = surfaceMap.get(t) || "";
      if (!/^[a-zA-ZäöüßÄÖÜ]/.test(surf)) return;
      const idxs = [];
      for (let k = 0; k < claimSeq.length; k++) {
        if (claimSeq[k] === t) idxs.push(k);
      }
      if (
        idxs.length > 0 &&
        idxs.every((idx) => {
          const rawAtIdx = claimPreserveSeq[idx] || "";
          const rawNext = idx + 1 < claimPreserveSeq.length ? claimPreserveSeq[idx + 1] : "";
          if (!rawNext || !/^[A-ZÄÖÜ]/.test(rawNext)) return false;
          const isLowerMod = /^[a-zäöüß]/.test(rawAtIdx);
          const isColonOrClauseStart =
            idx === 0 ||
            new RegExp(`:\\s*${escapeRegExp(rawAtIdx)}\\b`).test(preserveCaseNormalize(cleanClaim));
          if (!isLowerMod && !isColonOrClauseStart) return false;
          return nextIsContentNoun(idx);
        })
      ) {
        const headNouns = new Set(idxs.map((idx) => claimSeq[idx + 1]).filter(Boolean));
        if (headNouns.size > 0) {
          preNominalClaimModifiers.set(t, headNouns);
          for (const hn of headNouns) {
            addHeadNounModifier(hn, t);
          }
        }
      }
    };
    for (const lt of longTerms) {
      recordPreNominalEnModifier(lt);
      recordPreNominalDeModifier(lt);
    }
    const fiveCharTerms = claimTokens.filter((t) => {
      if (t.length !== 5 || NON_TOPIC_5_RX.test(t) || UNIT_TOKEN_DIMENSION.has(t)) return false;
      if (NON_TOPIC_ADJ_5_RX.test(t)) return false;
      if ((isGermanContext && /(?:es|em)$/.test(t)) || isDeInflectedAdjE(t)) return false;
      const surf = surfaceMap.get(t) || "";
      if (isLikelyGermanClaim && /^[a-zäöüß]/.test(surf)) return false;
      if (
        (/^[a-zäöüß]/.test(surf) ||
          (!isLikelyGermanClaim && !isGermanContext && /^[A-ZÄÖÜ]/.test(surf))) &&
        !/\d/.test(t)
      ) {
        const idxs = [];
        for (let k = 0; k < claimSeq.length; k++) {
          if (claimSeq[k] === t) idxs.push(k);
        }
        if (
          /^[a-zäöüß]/.test(surf) &&
          isGermanContext &&
          !claimHasMidCap &&
          /(?:es|er|em|en|e)$/.test(t) &&
          idxs.length > 0 &&
          idxs.every((idx) => nextIsContentNoun(idx))
        ) {
          return false;
        }
        recordPreNominalEnModifier(t);
      }
      return true;
    });
    let specificTerms = [...longTerms, ...fiveCharTerms];
    if (specificTerms.length === 0) {
      specificTerms = (claimNorm.match(/[a-z0-9]{6,}/g) || []).filter(
        (t) =>
          !/^\d+$/.test(t) &&
          !FINITE_CLAUSE_VERB_RX.test(t) &&
          !COPULA_AUX_RX.test(t) &&
          !/^(?:koennen|muessen|sollen|duerfen|wurden|bleiben|bereich|aktuell|aktuelle|aktuellen|aktueller|mehrere|welche|welcher|welches|welchen|solche|solchen|weiter|allein|bereits|jedoch|waehrend|allerdings|sondern|deshalb|darauf|hierdurch|dadurch|dagegen|danach|zudem|zwar|zwischen|ausserhalb)$/.test(
            t
          )
      );
    }
    const labelFallbackOnly = specificTerms.length === 0;
    if (labelFallbackOnly) {
      const rawLabelWords = claimNorm.match(/[a-z0-9]+/g) || [];
      specificTerms = [...new Set(rawLabelWords.filter((t) => STRUCTURAL_LABEL_5_RX.test(t)))];
    }
    if (!isLikelyGermanClaim && !isGermanContext && specificTerms.length > 0) {
      const specificSet = new Set(specificTerms);
      for (let k = 1; k < claimSeq.length; k++) {
        const head = claimSeq[k];
        if (!specificSet.has(head)) continue;
        const modW = claimSeq[k - 1];
        const isFiveCharAdjMod =
          modW.length === 5 &&
          NON_TOPIC_ADJ_5_RX.test(modW) &&
          !/^(?:often|still|fully|newly|truly|etwas|dabei|damit|davor|davon|darum|daran|darin|wobei|wohin|woher|heute|jetzt|immer)$/.test(
            modW
          );
        if (modW.length < 3 || (modW.length > 4 && !isFiveCharAdjMod)) continue;
        const rawMod = claimPreserveSeq[k - 1] || "";
        const rawHead = claimPreserveSeq[k] || "";
        const isSentInitEnCap =
          k - 1 === 0 && /^[A-Z]/.test(rawMod) && rawHead && !/^[A-Z]/.test(rawHead);
        if (/^[A-Z]/.test(rawMod) && !isSentInitEnCap) continue;
        const modSlot = claimIdxToClause[k - 1];
        if (
          !STOPWORDS.has(modW) &&
          !NP_PREP_BOUNDARY_RX.test(modW) &&
          !EN_NP_DET_RESET_RX.test(modW) &&
          !OHNE_COORD_CONJ_RX.test(modW) &&
          !NEGATION_MARKERS.has(modW) &&
          !COPULA_AUX_RX.test(modW) &&
          !FINITE_CLAUSE_VERB_RX.test(modW) &&
          !EN_UNAMBIGUOUS_VERB_RX.test(modW) &&
          !isLikelyVerbToken(
            modW,
            head,
            isGermanContext,
            modSlot ? modSlot.words : claimSeq,
            modSlot ? modSlot.pos : k - 1
          ) &&
          !/^\d+$/.test(modW)
        ) {
          addHeadNounModifier(head, modW);
        }
      }
    }
    if (claimHyphenCompounds.length > 0 && specificTerms.length > 0) {
      const specificSet = new Set(specificTerms);
      for (const comp of claimHyphenCompounds) {
        const parts = comp.split("-").filter(Boolean);
        if (parts.length === 2) {
          const [prefix, head] = parts;
          if (prefix.length >= 2 && !/^\d+$/.test(prefix) && specificSet.has(head)) {
            addHeadNounModifier(head, prefix);
          }
        }
      }
    }
    for (const [hn, mods] of [...headNounClaimModifiers.entries()]) {
      let hasBareOcc = false;
      for (let k = 0; k < claimSeq.length; k++) {
        if (claimSeq[k] !== hn) continue;
        const prevMod = k > 0 ? claimSeq[k - 1] : "";
        if (!mods.has(prevMod)) {
          hasBareOcc = true;
          break;
        }
      }
      if (hasBareOcc) {
        headNounClaimModifiers.delete(hn);
      }
    }
    const subClauseSplitRx = new RegExp(
      `${HARD_CLAUSE_SPLIT_RX.source}|\\b(?:though|although|while|whereas|weil|da|obwohl|waehrend)\\b`,
      "i"
    );
    const splitSubClausesForScoping = (protectedS) => {
      const initial = splitClausesPreservingOhneLists(
        protectedS,
        subClauseSplitRx,
        scopingClaimContext
      ).map((c) => c.replace(/\u0003/g, ",").replace(/\u0004/g, ":"));
      const outClauses = [];
      for (let clIdx = 0; clIdx < initial.length; clIdx++) {
        const cl = initial[clIdx];
        if (!/\b(?:and|und)\b/i.test(cl)) {
          outClauses.push(cl);
          continue;
        }
        const clLow = cl.toLowerCase();
        const clIsEn =
          /\band\b/.test(clLow) &&
          !/\b(?:und|oder|der|die|das|den|dem|des|ein|eine|ist|sind|nicht|kein|keine)\b/.test(
            clLow
          );
        const hasUpcomingNor = initial.slice(clIdx + 1).some((nc) => /^\s*nor\b/i.test(nc));
        const hasUpcomingNoch = initial.slice(clIdx + 1).some((nc) => /^\s*noch\b/i.test(nc));
        const rawAndTokens = cl.split(/(\b(?:and|und)\b)/i);
        const groupedParts = [];
        let pendingCorrel = "";
        let openCorrelPair = "";
        let splitCorrelPair = null;
        const isIndependentClauseAfterClosedCorrel = (correlHead, restStr) => {
          const restRaw = restStr.match(/[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g) || [];
          const restW = restRaw.map((w) => w.toLowerCase());
          const restC = restRaw.map((w) => /^[A-Z]/.test(w));
          if (restW.length < 2) return false;
          if (/\bweder\b/i.test(correlHead)) {
            const deInfo = analyzeDeCorrelClause3(restW, restC, scopingClaimContext);
            const correlB2Text = getLastCorrelBranch2Text(correlHead, "noch");
            const correlB2Raw =
              correlB2Text
                .replace(/^\s*noch\b\s*/i, "")
                .match(/[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g) || [];
            const correlB2W = correlB2Raw.map((w) => w.toLowerCase());
            const correlB2C = correlB2Raw.map((w) => /^[A-Z]/.test(w));
            const correlB2HasPred =
              correlB2W.some(
                (bw, bk) =>
                  !(correlB2C && correlB2C[bk]) &&
                  (COPULA_AUX_RX.test(bw) ||
                    EN_UNAMBIGUOUS_VERB_RX.test(bw) ||
                    (FINITE_CLAUSE_VERB_RX.test(bw) &&
                      !(CLAUSE_VERB_BASE_RX.test(bw) && bw.endsWith("s"))))
              ) ||
              (correlB2W.length >= 2 &&
                !(correlB2C && correlB2C[0]) &&
                isPlausibleDeFiniteVerb(correlB2W[0] || "", true, true)) ||
              hasClauseFinitePredicate(correlB2W, correlB2C, false, {
                allowBareTForLowerDe: true,
                ignoreTrailingParticiple: true,
              });
            return Boolean(
              deInfo.hasCoordSubjWithPluralPred ||
                (deInfo.startsSgOnlyNP && deInfo.hasSgFiniteVerb) ||
                (correlB2HasPred && !deInfo.startsSgOnlyNP && deInfo.plVerbIdx >= 1)
            );
          }
          if (/\bneither\b/i.test(correlHead)) {
            const areIdx = restW.findIndex((rw, rk) => rk >= 1 && /^(?:are|were)$/.test(rw));
            if (areIdx >= 1) {
              const beforeAre = restW.slice(0, areIdx);
              const hasCoord = beforeAre.some(
                (bw, bi) =>
                  OHNE_COORD_CONJ_RX.test(bw) &&
                  bi >= 1 &&
                  !NP_PREP_BOUNDARY_RX.test(beforeAre[bi + 1] || "")
              );
              if (hasCoord) return true;
            }
          }
          return false;
        };
        for (let tIdx = 0; tIdx < rawAndTokens.length; tIdx += 2) {
          const segText = (rawAndTokens[tIdx] || "").trim();
          const conjSep = rawAndTokens[tIdx + 1] || "";
          const combined = pendingCorrel ? `${pendingCorrel} ${segText}`.trim() : segText;
          if (!openCorrelPair) {
            const hasNeither = /\bneither\b/i.test(combined) && !/\bnor\b/i.test(combined);
            const hasWeder = /\bweder\b/i.test(combined) && !/\bnoch\b/i.test(combined);
            if (
              hasNeither &&
              conjSep &&
              (/\bnor\b/i.test(rawAndTokens.slice(tIdx + 2).join("")) || hasUpcomingNor)
            ) {
              openCorrelPair = "nor";
              pendingCorrel = `${combined} ${conjSep}`.trim();
              continue;
            }
            if (
              hasWeder &&
              conjSep &&
              (/\bnoch\b/i.test(rawAndTokens.slice(tIdx + 2).join("")) || hasUpcomingNoch)
            ) {
              openCorrelPair = "noch";
              pendingCorrel = `${combined} ${conjSep}`.trim();
              continue;
            }
            if (
              conjSep &&
              ((/\bneither\b/i.test(combined) && /\bnor\b/i.test(combined)) ||
                (/\bweder\b/i.test(combined) && /\bnoch\b/i.test(combined)))
            ) {
              const restAfterConj = rawAndTokens.slice(tIdx + 2).join(" ").trim();
              if (isIndependentClauseAfterClosedCorrel(combined, restAfterConj)) {
                splitCorrelPair = [combined, restAfterConj];
                break;
              }
            }
            if (combined) groupedParts.push(combined);
            pendingCorrel = "";
          } else {
            const closesPair =
              (openCorrelPair === "nor" && /\bnor\b/i.test(segText)) ||
              (openCorrelPair === "noch" && /\bnoch\b/i.test(segText));
            if (closesPair) {
              openCorrelPair = "branch2";
            }
            if (
              openCorrelPair === "branch2" &&
              conjSep &&
              ((/\bneither\b/i.test(combined) && /\bnor\b/i.test(combined)) ||
                (/\bweder\b/i.test(combined) && /\bnoch\b/i.test(combined)))
            ) {
              const restAfterConj = rawAndTokens.slice(tIdx + 2).join(" ").trim();
              if (isIndependentClauseAfterClosedCorrel(combined, restAfterConj)) {
                splitCorrelPair = [combined, restAfterConj];
                break;
              }
            }
            if (!conjSep) {
              if (combined) groupedParts.push(combined);
              pendingCorrel = "";
              openCorrelPair = "";
            } else {
              pendingCorrel = `${combined} ${conjSep}`.trim();
            }
          }
        }
        if (splitCorrelPair) {
          outClauses.push(...splitCorrelPair);
          continue;
        }
        const andParts = groupedParts.filter(Boolean);
        if (andParts.length >= 2) {
          const allPartsHavePred = andParts.every((part, pIdx) => {
            const pRaw = part.match(/[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g) || [];
            const pWords = pRaw.map((w) => w.toLowerCase());
            const pCap = pRaw.map((w) => /^[A-Z]/.test(w));
            const otherWords = andParts
              .filter((_, oIdx) => oIdx !== pIdx)
              .flatMap((op) => (op.toLowerCase().match(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g) || []));
            let prevEndsInNoDetNp = false;
            let prevHasPredBeforeNeg = false;
            let prevHasCopula = false;
            let prevStartsWithCorrelNeg = false;
            if (pIdx > 0) {
              const prevRaw =
                andParts[pIdx - 1].match(/[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g) || [];
              const prevWords = prevRaw.map((w) => w.toLowerCase());
              const prevCap = prevRaw.map((w) => /^[A-Z]/.test(w));
              prevHasCopula = prevWords.some((w) => COPULA_AUX_RX.test(w));
              prevStartsWithCorrelNeg = /^(?:neither|weder)$/.test(prevWords[0] || "");
              const prevNoIdx = prevWords.findIndex(
                (w) => w === "no" || /^kein(?:e[nrsm]?)?$/.test(w)
              );
              if (prevNoIdx >= 0) {
                prevEndsInNoDetNp = !prevWords
                  .slice(prevNoIdx + 1)
                  .some(
                    (w) =>
                      COPULA_AUX_RX.test(w) ||
                      FINITE_CLAUSE_VERB_RX.test(w) ||
                      EN_UNAMBIGUOUS_VERB_RX.test(w)
                  );
                const prevBeforeNeg = prevWords.slice(0, prevNoIdx);
                const prevBeforeNegCap = prevCap.slice(0, prevNoIdx);
                prevHasPredBeforeNeg =
                  prevBeforeNeg.some(
                    (w) =>
                      COPULA_AUX_RX.test(w) ||
                      FINITE_CLAUSE_VERB_RX.test(w) ||
                      EN_UNAMBIGUOUS_VERB_RX.test(w) ||
                      /^(?:have|has|had)$/.test(w)
                  ) || hasClauseFinitePredicate(prevBeforeNeg, prevBeforeNegCap, pIdx - 1 === 0);
              }
            }
            const pEffWords = clIsEn
              ? collapseEnRelClauses(pWords, pCap, scopingClaimContext).tokens
              : pWords;
            return (
              pEffWords.some(
                (w) =>
                  COPULA_AUX_RX.test(w) ||
                  (FINITE_CLAUSE_VERB_RX.test(w) &&
                    !(CLAUSE_VERB_BASE_RX.test(w) && w.endsWith("s"))) ||
                  EN_UNAMBIGUOUS_VERB_RX.test(w) ||
                  EN_CONTRACTION_NEG_VERB_RX.test(w) ||
                  DE_NEG_VERB_RX.test(w) ||
                  /^(?:lack|lacks|lacked)$/.test(w)
              ) ||
              hasClauseFinitePredicate(pWords, pCap, pIdx === 0, {
                allowBareTForLowerDe: !clIsEn,
                pairedOtherSeg: otherWords,
                isC2: pIdx > 0,
                c1HasCopulaBeforeNeg: prevHasPredBeforeNeg,
                c1HasPredBeforeNeg: prevHasPredBeforeNeg,
                c1HasCopula: prevHasCopula,
                c1StartsWithCorrelNeg: prevStartsWithCorrelNeg,
                c1EndsInNoDetNp: prevEndsInNoDetNp,
                isC1WithInitialNeg: pIdx === 0 && NEGATION_MARKERS.has(pWords[0] || ""),
                claimContext: scopingClaimContext,
              })
            );
          });
          if (allPartsHavePred) {
            outClauses.push(...andParts);
            continue;
          }
        }
        outClauses.push(cl);
      }
      return outClauses;
    };
    for (const term of specificTerms) {
      if (claimHasNeg && !positiveDativeTermsBeforeFehlt.has(term)) continue;
      const isTermPreventivelyNegated = new RegExp(
        `\\b(?:schuetzt|schuetzen|bewahrt|bewahren)\\s+vor\\s+(?:(?:dem|den|der|einem|einer|jedem|jeder)\\s+)?${escapeRegExp(term)}\\b|\\b(?:verhindert|verhindern|vermeidet|vermeiden|prevents?|avoids?)\\s+(?:(?:den|die|das|einen|eine|ein|any|all|the)\\s+)?${escapeRegExp(term)}\\b`,
        "i"
      ).test(claimBoundNorm);
      if (isTermPreventivelyNegated) continue;
      if (labelFallbackOnly) {
        const claimWords = claimNorm.match(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g) || [];
        const claimTermOutsidePP = claimWords.some((w, idx) => {
          if (w.length < 3 || !tokenMatchesClaimTerm(w, term, claimHyphenCompounds)) return false;
          const prev1 = idx > 0 ? claimWords[idx - 1] : "";
          const prev2 = idx > 1 ? claimWords[idx - 2] : "";
          return !(
            NP_PREP_BOUNDARY_RX.test(prev1) ||
            (DE_NP_DET_RESET_RX.test(prev1) && NP_PREP_BOUNDARY_RX.test(prev2))
          );
        });
        if (!claimTermOutsidePP) continue;
        const claimLabelNums = new Set(
          [...claimNorm.matchAll(new RegExp(`\\b${escapeRegExp(term)}\\s+(\\d+)\\b`, "g"))].map((m) => m[1])
        );
        const matchingClauses = [];
        const labelHardSplitRx = new RegExp(
          `${CLAUSE_SPLIT_RX.source}|\\b(?:wobei|while|whereas)\\b`,
          "i"
        );
        for (const s of evidenceSentences) {
          const sClauses = splitClausesForFactNegation(
            preserveCaseNormalize(s)
              .replace(/(\d),(\d)/g, "$1\u0003$2")
              .replace(/(\d):(\d)/g, "$1\u0004$2"),
            scopingClaimContext
          )
            .flatMap((c) => splitClausesPreservingOhneLists(c, labelHardSplitRx, scopingClaimContext))
            .map((c) => c.replace(/\u0003/g, ",").replace(/\u0004/g, ":"));
          for (const cl of sClauses) {
            const clNorm = cl.toLowerCase();
            const words = clNorm.match(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g) || [];
            const hasNonPpTerm = words.some((w, idx) => {
              if (w.length < 3 || !tokenMatchesClaimTerm(w, term, claimHyphenCompounds)) return false;
              const prev1 = idx > 0 ? words[idx - 1] : "";
              const prev2 = idx > 1 ? words[idx - 2] : "";
              if (
                NP_PREP_BOUNDARY_RX.test(prev1) ||
                (DE_NP_DET_RESET_RX.test(prev1) && NP_PREP_BOUNDARY_RX.test(prev2))
              ) {
                return false;
              }
              if (claimLabelNums.size > 0 && idx + 1 < words.length && /^\d+$/.test(words[idx + 1])) {
                if (!claimLabelNums.has(words[idx + 1])) return false;
              }
              return true;
            });
            if (hasNonPpTerm) {
              matchingClauses.push(cl);
            }
          }
        }
        if (
          matchingClauses.length > 0 &&
          matchingClauses.every((cl) =>
            hasNegationInClause(
              cl.toLowerCase(),
              term,
              claimWordSet,
              claimHyphenCompounds,
              cl,
              claimMidCapWordSet,
              null,
              claimSeq,
              claimVerbCheckClauses,
              claimVerbCheckClauseCaps
            )
          )
        ) {
          reasons.push(
            `Verneinungs-Widerspruch: Die Quelle verneint ausdrücklich „${toSurface(term)}“ (z. B. durch „kein“ / „Fehlen von“ / „nicht“).`
          );
          break;
        }
        continue;
      }
      const termSents = evidenceSentences.filter((s) => {
        const words = normalize(s).match(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g) || [];
        return words.some((w) => w.length >= 3 && tokenMatchesClaimTerm(w, term, claimHyphenCompounds));
      });
      if (preNominalClaimModifiers.has(term)) {
        const scopedTargets = [];
        for (const s of termSents) {
          const protectedS = preserveCaseNormalize(s)
            .replace(/(\d),(\d)/g, "$1\u0003$2")
            .replace(/(\d):(\d)/g, "$1\u0004$2");
          const rawClauses = splitSubClausesForScoping(protectedS);
          const relevantClauses = [];
          for (const cl of rawClauses) {
            const clRawWords = cl.match(/[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g) || [];
            const clWords = clRawWords.map((w) => w.toLowerCase());
            if (!clWords.some((w) => w.length >= 3 && tokenMatchesClaimTerm(w, term, claimHyphenCompounds))) {
              continue;
            }
            const clCap = clRawWords.map((w) => /^[A-Z]/.test(w));
            const clHasDeMarkers =
              clWords.some(
                (w) =>
                  DE_NP_DET_RESET_RX.test(w) ||
                  DE_QUANT_DET_RESET_RX.test(w) ||
                  DE_UNAMBIGUOUS_FUNC_RX.test(w)
              ) || /[äöüßÄÖÜ]/.test(cl);
            const clHasEnMarkers = clWords.some((w) => EN_UNAMBIGUOUS_FUNC_RX.test(w));
            const clIsGerman =
              clHasDeMarkers || (!clHasEnMarkers && clCap.slice(1).some(Boolean));
            let clauseRelevant = false;
            for (let mIdx = 0; mIdx < clWords.length; mIdx++) {
              if (!tokenMatchesClaimTerm(clWords[mIdx], term, claimHyphenCompounds)) continue;
              const npTail = [];
              for (let p = mIdx + 1; p < clWords.length; p++) {
                const pw = clWords[p];
                if (pw === "new") continue;
                if (
                  STOPWORDS.has(pw) ||
                  NP_PREP_BOUNDARY_RX.test(pw) ||
                  OHNE_COORD_CONJ_RX.test(pw) ||
                  NEGATION_MARKERS.has(pw) ||
                  COPULA_AUX_RX.test(pw) ||
                  FINITE_CLAUSE_VERB_RX.test(pw) ||
                  EN_UNAMBIGUOUS_VERB_RX.test(pw) ||
                  isLikelyVerbToken(pw, clWords[p + 1] || "", clIsGerman, clWords, p, clCap) ||
                  EN_PAST_OR_PARTICIPLE_RX.test(pw) ||
                  (pw.length >= 6 &&
                    /ed$/.test(pw) &&
                    !/^(?:seabed|watershed|hatred|kindred|hundred)$/.test(pw)) ||
                  (clIsGerman &&
                    clCap.slice(1).some(Boolean) &&
                    !clCap[p] &&
                    !isDeInflectedAdjE(pw) &&
                    !DE_ADJ_EN_RX.test(pw)) ||
                  /^\d+$/.test(pw)
                ) {
                  break;
                }
                npTail.push(pw);
              }
              const nextAfterM = mIdx + 1 < clWords.length ? clWords[mIdx + 1] : "";
              const brokeOnPredicateForHead = Boolean(
                nextAfterM &&
                  (COPULA_AUX_RX.test(nextAfterM) ||
                    FINITE_CLAUSE_VERB_RX.test(nextAfterM) ||
                    EN_UNAMBIGUOUS_VERB_RX.test(nextAfterM) ||
                    isEnAuxModalBeforeNegAt(clWords, mIdx + 1, clCap) ||
                    EN_CONTRACTION_NEG_VERB_RX.test(nextAfterM) ||
                    DE_NEG_VERB_RX.test(nextAfterM) ||
                    /^(?:lack|lacks|lacked|cannot|can't|cant|don't|doesn't|didn't|won't|wouldn't|couldn't|shouldn't|isn't|aren't|wasn't|weren't|hasn't|haven't|hadn't)$/.test(
                      nextAfterM
                    ) ||
                    isLikelyVerbToken(nextAfterM, clWords[mIdx + 2] || "", clIsGerman, clWords, mIdx + 1, clCap))
              );
              if (
                (npTail.length === 0 && !brokeOnPredicateForHead) ||
                npTail.some((nt) =>
                  claimTokens.some(
                    (ct) =>
                      wordsMatch(nt, ct) ||
                      (ct.length >= 4 && (nt.endsWith(ct) || ct.endsWith(nt)))
                  )
                )
              ) {
                clauseRelevant = true;
                break;
              }
            }
            if (clauseRelevant) {
              relevantClauses.push(cl);
            }
          }
          if (relevantClauses.length > 0) {
            if (rawClauses.length === 1) {
              scopedTargets.push({ norm: normalize(s), raw: s });
            } else {
              for (const rc of relevantClauses) {
                scopedTargets.push({ norm: rc.toLowerCase(), raw: rc });
              }
            }
          }
        }
        if (
          scopedTargets.length > 0 &&
          scopedTargets.every((t) =>
            hasNegationInClause(
              t.norm,
              term,
              claimWordSet,
              claimHyphenCompounds,
              t.raw,
              claimMidCapWordSet,
              claimPrepOnlyTerms,
              claimSeq,
              claimVerbCheckClauses,
              claimVerbCheckClauseCaps
            )
          )
        ) {
          reasons.push(
            `Verneinungs-Widerspruch: Die Quelle verneint ausdrücklich „${toSurface(term)}“ (z. B. durch „kein“ / „Fehlen von“ / „nicht“).`
          );
          break;
        }
        continue;
      }
      const scopedSentenceTargets = (() => {
        if (!headNounClaimModifiers.has(term)) {
          const targets = [];
          for (const s of termSents) {
            const protectedS = preserveCaseNormalize(s)
              .replace(/(\d),(\d)/g, "$1\u0003$2")
              .replace(/(\d):(\d)/g, "$1\u0004$2");
            const rawClauses = splitSubClausesForScoping(protectedS);
            const termClauses = rawClauses.filter((cl) => {
              const clWords = (cl.toLowerCase().match(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g) || []);
              return clWords.some((w) => w.length >= 3 && tokenMatchesClaimTerm(w, term, claimHyphenCompounds));
            });
            if (rawClauses.length >= 2 && termClauses.length >= 2) {
              let bestScore = -1;
              const scored = termClauses.map((cl) => {
                const clWords = cl.toLowerCase().match(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g) || [];
                const overlap = claimTokens.filter((ct) =>
                  clWords.some((cw) => wordsMatch(cw, ct))
                ).length;
                if (overlap > bestScore) bestScore = overlap;
                return { cl, overlap };
              });
              const topClauses = scored.filter((item) => item.overlap === bestScore).map((item) => item.cl);
              if (topClauses.length > 0 && topClauses.length < termClauses.length) {
                for (const tc of topClauses) {
                  targets.push({ norm: tc.toLowerCase(), raw: tc });
                }
                continue;
              }
            }
            targets.push({ norm: normalize(s), raw: s });
          }
          return targets;
        }
        const expectedMods = headNounClaimModifiers.get(term);
        const targets = [];
        for (const s of termSents) {
          const protectedS = preserveCaseNormalize(s)
            .replace(/(\d),(\d)/g, "$1\u0003$2")
            .replace(/(\d):(\d)/g, "$1\u0004$2");
          const rawClauses = splitSubClausesForScoping(protectedS);
          const relevantClauses = [];
          for (const cl of rawClauses) {
            const clRawWords = cl.match(/[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g) || [];
            const clWords = clRawWords.map((w) => w.toLowerCase());
            if (!clWords.some((w) => w.length >= 3 && tokenMatchesClaimTerm(w, term, claimHyphenCompounds))) {
              continue;
            }
            const clCap = clRawWords.map((w) => /^[A-Z]/.test(w));
            const clHasDeMarkers =
              clWords.some(
                (w) =>
                  DE_NP_DET_RESET_RX.test(w) ||
                  DE_QUANT_DET_RESET_RX.test(w) ||
                  DE_UNAMBIGUOUS_FUNC_RX.test(w)
              ) || /[äöüßÄÖÜ]/.test(cl);
            const clHasEnMarkers = clWords.some((w) => EN_UNAMBIGUOUS_FUNC_RX.test(w));
            const clIsGerman =
              clHasDeMarkers || (!clHasEnMarkers && clCap.slice(1).some(Boolean));
            const hasExpectedMod = [...expectedMods].some((em) =>
              clWords.some((cw) => wordsMatch(cw, em))
            );
            let clauseRelevant = hasExpectedMod;
            if (!clauseRelevant) {
              for (let hIdx = 0; hIdx < clWords.length; hIdx++) {
                if (!tokenMatchesClaimTerm(clWords[hIdx], term, claimHyphenCompounds)) continue;
                const prevW = hIdx > 0 ? clWords[hIdx - 1] : "";
                const isContrastingMod =
                  prevW.length >= 3 &&
                  !STOPWORDS.has(prevW) &&
                  !NP_DET_RESET_RX.test(prevW) &&
                  !DE_QUANT_DET_RESET_RX.test(prevW) &&
                  !NP_PREP_BOUNDARY_RX.test(prevW) &&
                  !OHNE_COORD_CONJ_RX.test(prevW) &&
                  !NEGATION_MARKERS.has(prevW) &&
                  !COPULA_AUX_RX.test(prevW) &&
                  !FINITE_CLAUSE_VERB_RX.test(prevW) &&
                  !EN_UNAMBIGUOUS_VERB_RX.test(prevW) &&
                  !isLikelyVerbToken(prevW, clWords[hIdx] || "", clIsGerman, clWords, hIdx - 1) &&
                  !EN_PAST_OR_PARTICIPLE_RX.test(prevW) &&
                  !/ly$/.test(prevW) &&
                  !/^\d+$/.test(prevW);
                if (!isContrastingMod) {
                  clauseRelevant = true;
                  break;
                }
              }
            }
            if (clauseRelevant) {
              relevantClauses.push(cl);
            }
          }
          if (relevantClauses.length > 0) {
            if (rawClauses.length === 1) {
              targets.push({ norm: normalize(s), raw: s });
            } else {
              for (const rc of relevantClauses) {
                targets.push({ norm: rc.toLowerCase(), raw: rc });
              }
            }
          }
        }
        return targets;
      })();
      if (
        scopedSentenceTargets.length > 0 &&
        scopedSentenceTargets.every(
          (t) =>
            (!claimHasNeg ||
              (t.norm.match(/[a-z0-9']+/g) || []).some(
                (w) => NEGATION_MARKERS.has(w) && !/^(?:fehlt|fehlen|fehlte|fehlten)$/.test(w)
              )) &&
            hasNegationInClause(
              t.norm,
              term,
              claimWordSet,
              claimHyphenCompounds,
              t.raw,
              claimMidCapWordSet,
              claimPrepOnlyTerms,
              claimSeq,
              claimVerbCheckClauses,
              claimVerbCheckClauseCaps
            )
        )
      ) {
        reasons.push(
          `Verneinungs-Widerspruch: Die Quelle verneint ausdrücklich „${toSurface(term)}“ (z. B. durch „kein“ / „Fehlen von“ / „nicht“).`
        );
        break;
      }
    }
  }
  if (claimHasNeg && reasons.length === 0) {
    // 2a. Negated numeric claim against positive source fact
    let negatedFactContra = false;
    for (const cf of claimNumbers) {
      if (
        cf.isLabelId ||
        (!cf.dimension &&
          !cf.hasScale &&
          new RegExp(
            `\\b(?:phase|stufe|schritt|kapitel|abschnitt|punkt|teil|version|tier|modul|bereich|ebene|kategorie|nr|no|nummer|priority|prio|wave|welle|runde|iteration|slide|folie)\\s+${escapeRegExp(cf.raw)}\\b`,
            "i"
          ).test(claimNorm))
      ) {
        continue;
      }
      if (!clauseHasNegationForFact(claimBoundNorm, cf)) continue;
      const matchedNumSents = evidenceSentences.filter((s) => {
        const sFacts = extractNumberFacts(s);
        if (!sFacts.some((sf) => factsMatch(cf, sf))) return false;
        const sWords = normalize(s).match(/[a-z0-9]{3,}/g) || [];
        const unitMatch =
          cf.unitTokens.some((u) => sWords.some((w) => wordsMatch(w, u))) ||
          (Boolean(cf.dimension) && sFacts.some((sf) => sf.dimension === cf.dimension));
        const claimHits = claimTokens.filter((t) => sWords.some((w) => wordsMatch(w, t))).length;
        return unitMatch || claimHits >= 1;
      });
      if (
        matchedNumSents.length > 0 &&
        !matchedNumSents.some((s) => clauseHasNegationForFact(normalize(s), cf))
      ) {
        reasons.push(
          `Verneinungs-Widerspruch: Die Behauptung verneint „${cf.raw}“, obwohl die Quelle dies positiv belegt.`
        );
        negatedFactContra = true;
        break;
      }
    }

    // 2b. Negated concept/predicate claim against positive source evidence (evaluated independently per negated clause)
    if (!negatedFactContra && reasons.length === 0) {
      const SUBJECT_BEFORE_NEGATION_TRIGGERS = new Set([
        "fehlt", "fehlen", "fehlte", "fehlten",
        "missing", "absent",
      ]);
      const CONTRAST_PREFIX_RX =
        /^(?:im\s+(?:gegensatz|unterschied|vergleich)\s+zu|anders\s+als|unlike|contrary\s+to|in\s+contrast\s+to|compared\s+(?:to|with)|as\s+opposed\s+to)\b/;
      const PREP_PREFIX_RX =
        /^(?:bei|beim|in|im|am|an|auf|aus|unter|vom|von|fuer|gegen|mit|durch|ueber|vor|zwischen|nach|seit|trotz|waehrend|wegen|on|at|from|for|with|among|by|during|despite)\b/;
      const PREP_WORD_RX =
        /^(?:bei|beim|in|im|am|an|auf|aus|unter|vom|von|zu|zum|zur|fuer|gegen|mit|durch|ueber|vor|zwischen|nach|seit|trotz|waehrend|wegen|on|at|from|for|with|among|by|during|despite|of|to)$/;
      const POSTPONED_SUBJ_DET_RX =
        /^(?:ein|eine|einen|der|die|das|kein|keine|a|an|the|no)$/;
      const NOMINAL_DET_BEFORE_RX = /^(?:das|ein|the|an|a)$/;
      const NOMINAL_PREP_AFTER_RX = /^(?:von|of)$/;

      const splitNegationClauses = (normStr) => {
        const hardBoundaryRx =
          /[;:]+|\s+[—–]\s+|\b(?:aber|jedoch|allerdings|sondern|waehrend|wobei|while|whereas)\b/;
        const hardSegs = String(normStr || "").split(hardBoundaryRx);
        const out = [];
        for (const hardSeg of hardSegs) {
          const strongParts = splitClausesPreservingOhneLists(hardSeg, hardBoundaryRx, scopingClaimContext);
          const hardPreClauses = [];
          for (const part of strongParts) {
            const trimmed = part.trim();
            if (!trimmed) continue;
            const tokMatches = [...trimmed.matchAll(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g)];
            const protectConjIndices = new Set();
            for (let t = 0; t < tokMatches.length; t++) {
              const w = tokMatches[t][0];
              if (
                (w === "ohne" || w === "without") &&
                !PREREQ_EXEMPT_AFTER_OHNE_RX.test(tokMatches[t + 1]?.[0] || "")
              ) {
                let negPos = -1;
                for (let k = t + 1; k < tokMatches.length; k++) {
                  if (
                    /^(?:kein(?:e[nrsm]?)?|no|nicht|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/.test(
                      tokMatches[k][0]
                    )
                  ) {
                    negPos = k;
                    break;
                  }
                }
                if (negPos > t) {
                  for (let k = t + 1; k < negPos; k++) {
                    if (
                      FINITE_CLAUSE_VERB_RX.test(tokMatches[k][0]) ||
                      COPULA_AUX_RX.test(tokMatches[k][0])
                    ) {
                      break;
                    }
                    if (/^(?:und|and|oder|or|sowie)$/.test(tokMatches[k][0])) {
                      protectConjIndices.add(tokMatches[k].index);
                    }
                  }
                } else {
                  // Also protect coordinated "ohne A und [ohne] B" when kein/no/nicht precedes "ohne" in the same clause
                  let negBeforePos = -1;
                  let hasConjBetweenNegAndOhne = false;
                  for (let k = t - 1; k >= 0; k--) {
                    const kw = tokMatches[k][0];
                    if (/^(?:und|and|oder|or|sowie)$/.test(kw)) {
                      hasConjBetweenNegAndOhne = true;
                    }
                    if (
                      /^(?:kein(?:e[nrsm]?)?|no|nicht|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/.test(
                        kw
                      )
                    ) {
                      negBeforePos = k;
                      break;
                    }
                  }
                  if (negBeforePos >= 0 && !hasConjBetweenNegAndOhne) {
                    for (let k = t + 1; k < tokMatches.length; k++) {
                      const kw = tokMatches[k][0];
                      if (FINITE_CLAUSE_VERB_RX.test(kw) || COPULA_AUX_RX.test(kw)) {
                        break;
                      }
                      if (/^(?:und|and|oder|or|sowie)$/.test(kw) && k + 1 < tokMatches.length) {
                        const nextTok = tokMatches[k + 1][0];
                        const tailToks = tokMatches.slice(k + 1).map((m) => m[0]);
                        const tailHasVerb = tailToks.some(
                          (tw) => FINITE_CLAUSE_VERB_RX.test(tw) || COPULA_AUX_RX.test(tw)
                        );
                        const tailHasNeg = tailToks.some(
                          (tw) => NEGATION_MARKERS.has(tw) && tw !== "ohne" && tw !== "without"
                        );
                        if (
                          ((nextTok === "ohne" || nextTok === "without") &&
                            !PREREQ_EXEMPT_AFTER_OHNE_RX.test(tokMatches[k + 2]?.[0] || "") &&
                            !tailHasVerb &&
                            !tailHasNeg) ||
                          (!tailHasVerb && !tailHasNeg && tailToks.length <= 6)
                        ) {
                          protectConjIndices.add(tokMatches[k].index);
                        }
                      }
                    }
                  }
                }
              }
            }
            const subs = [];
            if (protectConjIndices.size === 0) {
              for (const sub of trimmed.split(/\b(?:und|and|oder|or|sowie)\b/)) {
                if (sub.trim()) subs.push(sub.trim());
              }
            } else {
              let rebuilt = "";
              let cursor = 0;
              for (const cm of trimmed.matchAll(/\b(?:und|and|oder|or|sowie)\b/g)) {
                if (protectConjIndices.has(cm.index)) continue;
                rebuilt += trimmed.slice(cursor, cm.index) + "\u0002";
                cursor = cm.index + cm[0].length;
              }
              rebuilt += trimmed.slice(cursor);
              for (const sub of rebuilt.split("\u0002")) {
                if (sub.trim()) subs.push(sub.trim());
              }
            }
            for (const sub of subs) {
              out.push({ clause: sub, hardPreClauses: [...hardPreClauses] });
              hardPreClauses.push(sub);
            }
          }
        }
        return out;
      };
      const CROSS_REF_HEAD_RX = /^(?:wie|laut|gemaess|nach|entsprechend)$/;
      const CROSS_REF_END_RX = /^(?:festgehalten|beschrieben|genannt|vereinbart|definiert|vorgesehen)$/;

      for (const { clause, hardPreClauses } of splitNegationClauses(claimBoundNorm)) {
        const words = clause.match(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g) || [];
        const hasClauseKeinOrVerbot = words.some((w) =>
          /^(?:kein(?:e[nrsm]?)?|no|nicht|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/.test(w)
        );
        const clauseOhneIdx = words.findIndex(
          (w, idx) =>
            (w === "ohne" || w === "without") &&
            !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[idx + 1] || "")
        );
        const hasClauseOhnePrereq = clauseOhneIdx >= 0;
        const hasConditionalOhnePrereq = hasClauseKeinOrVerbot && hasClauseOhnePrereq;
        const claimPrereqTokens = [];
        if (hasConditionalOhnePrereq) {
          for (let pIdx = clauseOhneIdx + 1; pIdx < words.length; pIdx++) {
            const pw = words[pIdx];
            if (
              FINITE_CLAUSE_VERB_RX.test(pw) ||
              COPULA_AUX_RX.test(pw) ||
              /^(?:kein(?:e[nrsm]?)?|no|nicht|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/.test(pw)
            ) {
              break;
            }
            for (const seg of pw.includes("-") ? pw.split("-") : [pw]) {
              if (seg.length >= 3 && !STOPWORDS.has(seg) && !claimPrereqTokens.includes(seg)) {
                claimPrereqTokens.push(seg);
              }
            }
          }
        }
        const afterNegTokens = [];
        const beforeNegTokens = [];
        const beforeOhneTokens = [];
        const subjectBeforeNegTokens = [];
        const postponedSubjectTokens = [];
        let prioritizeSubjectBeforeNeg = false;
        for (let i = 0; i < words.length; i++) {
          const isFreiVon = words[i] === "frei" && words[i + 1] === "von";
          const isScopedExcl =
            (words[i] === "ausserhalb" ||
              (words[i] === "out" && words[i + 1] === "of" && words[i + 2] === "scope")) &&
            SCOPED_EXCLUSION_RX.test(words.slice(i).join(" "));
          if (!NEGATION_MARKERS.has(words[i]) && !isFreiVon && !isScopedExcl) continue;
          if (isScopedExcl) {
            const fallbackBefore = [];
            let inCrossRef = false;
            for (let j = 0; j < i; j++) {
              const wj = words[j];
              if (CROSS_REF_HEAD_RX.test(wj)) {
                inCrossRef = true;
                continue;
              }
              if (inCrossRef) {
                if (CROSS_REF_END_RX.test(wj) || COPULA_AUX_RX.test(wj) || FINITE_CLAUSE_VERB_RX.test(wj)) {
                  inCrossRef = false;
                }
                for (const tok of claimTokens) {
                  if (
                    !UNIT_TOKEN_DIMENSION.has(tok) &&
                    tokenMatchesClaimTerm(wj, tok, claimHyphenCompounds) &&
                    !fallbackBefore.includes(tok)
                  ) {
                    fallbackBefore.push(tok);
                  }
                }
                continue;
              }
              const isPrepObj = j > 0 && PREP_WORD_RX.test(words[j - 1]);
              for (const tok of claimTokens) {
                if (
                  !UNIT_TOKEN_DIMENSION.has(tok) &&
                  tokenMatchesClaimTerm(wj, tok, claimHyphenCompounds)
                ) {
                  if (!isPrepObj && !subjectBeforeNegTokens.includes(tok)) {
                    subjectBeforeNegTokens.push(tok);
                  } else if (!fallbackBefore.includes(tok)) {
                    fallbackBefore.push(tok);
                  }
                }
              }
            }
            if (subjectBeforeNegTokens.length === 0 && fallbackBefore.length > 0) {
              subjectBeforeNegTokens.push(...fallbackBefore);
            }
            if (subjectBeforeNegTokens.length > 0) {
              prioritizeSubjectBeforeNeg = true;
            }
            continue;
          }
          const isOhneMarker = words[i] === "ohne" || words[i] === "without";
          if (
            isOhneMarker &&
            hasClauseKeinOrVerbot &&
            !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[i + 1] || "")
          ) {
            continue;
          }
          const afterStart = isFreiVon ? i + 2 : i + 1;
          if (isOhneMarker) {
            if (isConditionalOhneClause(words, i)) {
              continue;
            }
            for (let j = 0; j < i; j++) {
              for (const tok of claimTokens) {
                if (
                  !UNIT_TOKEN_DIMENSION.has(tok) &&
                  tokenMatchesClaimTerm(words[j], tok, claimHyphenCompounds) &&
                  !beforeOhneTokens.includes(tok)
                ) {
                  beforeOhneTokens.push(tok);
                }
              }
            }
            let npEnd = Math.min(words.length, afterStart + 6);
            let npHasCoord = false;
            for (let k = afterStart; k < npEnd; k++) {
              if (OHNE_NP_BOUNDARY_RX.test(words[k])) {
                npEnd = k;
                break;
              }
              if (OHNE_COORD_CONJ_RX.test(words[k])) {
                npHasCoord = true;
              }
            }
            const maxOhneEnd = Math.min(npEnd, afterStart + (npHasCoord ? 4 : 2));
            for (let j = afterStart; j < maxOhneEnd; j++) {
              if (OHNE_NOM_HEAD_RX.test(words[j])) {
                const remainingInNp = words.slice(j + 1, npEnd);
                if (!remainingInNp.some((wAfter) => OHNE_COORD_CONJ_RX.test(wAfter))) {
                  break;
                }
              }
              for (const tok of claimTokens) {
                if (
                  !UNIT_TOKEN_DIMENSION.has(tok) &&
                  tokenMatchesClaimTerm(words[j], tok, claimHyphenCompounds) &&
                  !afterNegTokens.includes(tok)
                ) {
                  afterNegTokens.push(tok);
                }
              }
            }
            continue;
          }
          let afterLimit = Math.min(words.length, afterStart + 6);
          if (/^(?:kein(?:e[nrsm]?)?|no|nicht)$/.test(words[i])) {
            for (let m = afterStart; m < words.length; m++) {
              if (
                (words[m] === "ohne" || words[m] === "without") &&
                !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[m + 1] || "")
              ) {
                afterLimit = Math.min(afterLimit, m);
                break;
              }
            }
          }
          for (let j = afterStart; j < afterLimit; j++) {
            if (
              /^(?:kein(?:e[nrsm]?)?|no)$/.test(words[i]) &&
              afterNegTokens.length > 0 &&
              /^(?:in|im|am|bei|beim|waehrend)$/.test(words[j])
            ) {
              break;
            }
            for (const tok of claimTokens) {
              if (
                !/^\d+$/.test(tok) &&
                !UNIT_TOKEN_DIMENSION.has(tok) &&
                tokenMatchesClaimTerm(words[j], tok, claimHyphenCompounds) &&
                !afterNegTokens.includes(tok)
              ) {
                afterNegTokens.push(tok);
              }
            }
          }
          if (!isFreiVon) {
            for (let j = Math.max(0, i - 5); j < i; j++) {
              for (const tok of claimTokens) {
                if (
                  !/^\d+$/.test(tok) &&
                  !UNIT_TOKEN_DIMENSION.has(tok) &&
                  tokenMatchesClaimTerm(words[j], tok, claimHyphenCompounds) &&
                  !beforeNegTokens.includes(tok)
                ) {
                  beforeNegTokens.push(tok);
                }
              }
            }
          }
          if (SUBJECT_BEFORE_NEGATION_TRIGGERS.has(words[i])) {
            const prefixStr = words.slice(0, i).join(" ");
            const prevWord = words[i - 1] || "";
            const nextWord = words[i + 1] || "";
            const afterWords = words.slice(i + 1);
            const isNominalized =
              NOMINAL_DET_BEFORE_RX.test(prevWord) && NOMINAL_PREP_AFTER_RX.test(nextWord);
            const isContrastOrPrepPrefix =
              CONTRAST_PREFIX_RX.test(prefixStr) || PREP_PREFIX_RX.test(prefixStr);

            let detIdx = -1;
            for (let k = 0; k < afterWords.length; k++) {
              if (
                POSTPONED_SUBJ_DET_RX.test(afterWords[k]) &&
                (k === 0 || !PREP_WORD_RX.test(afterWords[k - 1]))
              ) {
                detIdx = k;
                break;
              }
            }
            if (detIdx >= 0) {
              for (let k = detIdx + 1; k < afterWords.length; k++) {
                if (PREP_WORD_RX.test(afterWords[k])) break;
                for (const tok of claimTokens) {
                  if (wordsMatch(afterWords[k], tok) && !postponedSubjectTokens.includes(tok)) {
                    postponedSubjectTokens.push(tok);
                  }
                }
              }
            }

            if (!isNominalized && !isContrastOrPrepPrefix) {
              for (let j = Math.max(0, i - 5); j < i; j++) {
                for (const tok of claimTokens) {
                  if (wordsMatch(words[j], tok) && !subjectBeforeNegTokens.includes(tok)) {
                    subjectBeforeNegTokens.push(tok);
                  }
                }
              }
              const beforeHasNomDet = POSTPONED_SUBJ_DET_RX.test(words[0] || "");
              if (
                subjectBeforeNegTokens.length > 0 &&
                (beforeHasNomDet || (!POSTPONED_SUBJ_DET_RX.test(nextWord) && postponedSubjectTokens.length === 0))
              ) {
                prioritizeSubjectBeforeNeg = true;
              }
            }
          }
        }

        const clauseFocus =
          prioritizeSubjectBeforeNeg
            ? [...new Set([...subjectBeforeNegTokens, ...afterNegTokens])]
            : postponedSubjectTokens.length > 0
              ? [...new Set([...postponedSubjectTokens, ...afterNegTokens])]
              : afterNegTokens.length > 0
                ? afterNegTokens
                : beforeNegTokens;

        let clauseContradiction = false;
        if (clauseFocus.length) {
          for (const term of clauseFocus) {
            const termSents = evidenceSentences.filter((s) => {
              const sWords = normalize(s).match(/[a-z0-9]{3,}/g) || [];
              return sWords.some((w) => wordsMatch(w, term) || w === `${term}frei`);
            });
            if (!termSents.length) continue;

            const multiTokenSents = termSents.filter((s) => {
              const sWords = normalize(s).match(/[a-z0-9]{3,}/g) || [];
              return claimTokens.some(
                (other) => other !== term && sWords.some((w) => wordsMatch(w, other))
              );
            });
            const targetSents = multiTokenSents.length > 0 ? multiTokenSents : termSents;
            const negSents = targetSents.filter((s) =>
              hasNegationInClause(
                normalize(s),
                term,
                claimWordSet,
                claimHyphenCompounds,
                s,
                claimMidCapWordSet,
                null,
                claimSeq,
                claimVerbCheckClauses,
                claimVerbCheckClauseCaps
              )
            );
            if (negSents.length > 0) {
              const isEntityTitleToken = preparedEvidenceArticles.some((a) =>
                matchesWordSet(a.titleWordSet, a.titleWords, term)
              );
              const hasUnalignedAfterNeg =
                isEntityTitleToken &&
                afterNegTokens.some(
                  (other) =>
                    other !== term &&
                    !negSents.some((s) => {
                      const sWords = normalize(s).match(/[a-z0-9]{3,}/g) || [];
                      return sWords.some((w) => wordsMatch(w, other));
                    })
                );
              if (hasUnalignedAfterNeg) {
                continue;
              }
              // Source already negates this focus term — this negated clause aligns with source; proceed to next clause
              break;
            }
            if (hasConditionalOhnePrereq) {
              const corpusAffirmsWithoutPrereq =
                claimPrereqTokens.length > 0 &&
                targetSents.some((s) => {
                  const ns = normalize(s);
                  if (
                    hasNegationInClause(
                      ns,
                      term,
                      claimWordSet,
                      claimHyphenCompounds,
                      s,
                      claimMidCapWordSet,
                      null,
                      claimSeq,
                      claimVerbCheckClauses,
                      claimVerbCheckClauseCaps
                    )
                  ) {
                    return false;
                  }
                  const sWords = ns.match(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g) || [];
                  const sOhneIdx = sWords.findIndex(
                    (w, idx) =>
                      (w === "ohne" || w === "without") &&
                      !PREREQ_EXEMPT_AFTER_OHNE_RX.test(sWords[idx + 1] || "")
                  );
                  if (sOhneIdx < 0) return false;
                  const sPrereqSlice = sWords.slice(sOhneIdx + 1, sOhneIdx + 6);
                  return sPrereqSlice.some((sw) =>
                    claimPrereqTokens.some(
                      (pt) => tokenMatchesClaimTerm(sw, pt, claimHyphenCompounds) || wordsMatch(sw, pt)
                    )
                  );
                });
              if (!corpusAffirmsWithoutPrereq) {
                continue;
              }
            }
            reasons.push(
              `Verneinungs-Widerspruch: Die Behauptung verneint „${toSurface(term)}“, obwohl die Quelle dies positiv belegt.`
            );
            clauseContradiction = true;
            break;
          }
        }
        // Also catch "<term> ohne <prereq>" asserting an action whose prerequisite is required by "kein [Adj] <term> ohne <prereq>"
        const prereqSubjectTokens = beforeOhneTokens.length > 0 ? beforeOhneTokens : beforeNegTokens;
        if (!clauseContradiction && !hasClauseKeinOrVerbot && prereqSubjectTokens.length > 0) {
          const ohneIdx = words.findIndex((w) => w === "ohne" || w === "without");
          if (
            ohneIdx > 0 &&
            !PREREQ_EXEMPT_AFTER_OHNE_RX.test(words[ohneIdx + 1] || "") &&
            !isConditionalOhneClause(words, ohneIdx)
          ) {
            const safeHardPreWords = hardPreClauses
              .filter((pc) => {
                const pcWords = pc.match(/[a-z0-9']+/g) || [];
                return !pcWords.some((w) => NEGATION_MARKERS.has(w)) && !/\bfrei\s+von\b/.test(pc);
              })
              .flatMap((pc) => pc.match(/[a-z0-9']+(?:-[a-z0-9']+)*|[a-z0-9']+/g) || []);
            const preOhneWords = [...safeHardPreWords, ...words.slice(0, ohneIdx)];
            const postOhneWords = words.slice(ohneIdx + 1);
            for (const term of prereqSubjectTokens) {
              const forbiddenOhneSents = evidenceSentences.filter((s) => {
                const ns = normalize(s);
                if (
                  !hasNegationInClause(
                    ns,
                    term,
                    claimWordSet,
                    claimHyphenCompounds,
                    s,
                    claimMidCapWordSet,
                    null,
                    claimSeq,
                    claimVerbCheckClauses,
                    claimVerbCheckClauseCaps
                  )
                ) {
                  return false;
                }
                const rawS = preserveCaseNormalize(s);
                const rawClauses = splitClausesPreservingOhneLists(rawS, HARD_CLAUSE_SPLIT_RX, scopingClaimContext);
                for (const rawClause of rawClauses) {
                  const cRawWords =
                    rawClause.match(/[a-zA-Z0-9']+(?:-[a-zA-Z0-9']+)*|[a-zA-Z0-9']+/g) || [];
                  const cWords = cRawWords.map((w) => w.toLowerCase());
                  const cWordIsCap = cRawWords.map((w) => /^[A-Z]/.test(w));
                  if (!cWords.some((w) => tokenMatchesClaimTerm(w, term, claimHyphenCompounds))) {
                    continue;
                  }
                  if (
                    !hasNegationInClause(
                      rawClause.toLowerCase(),
                      term,
                      claimWordSet,
                      claimHyphenCompounds,
                      rawClause,
                      claimMidCapWordSet,
                      null,
                      claimSeq,
                      claimVerbCheckClauses,
                      claimVerbCheckClauseCaps
                    )
                  ) {
                    continue;
                  }
                  const prereqGroups = [];
                  for (let sOhneIdx = 0; sOhneIdx < cWords.length; sOhneIdx++) {
                    if (cWords[sOhneIdx] !== "ohne" && cWords[sOhneIdx] !== "without") continue;
                    if (PREREQ_EXEMPT_AFTER_OHNE_RX.test(cWords[sOhneIdx + 1] || "")) continue;
                    if (isConditionalOhneClause(cWords, sOhneIdx)) continue;
                    const negIdx = cWords.findIndex(
                      (w, idx) =>
                        idx > sOhneIdx &&
                        /^(?:kein(?:e[nrsm]?)?|no|nicht|nie|niemals|verboten|untersagt|ausgeschlossen|forbidden|prohibited)$/.test(
                          w
                        )
                    );
                    const isPreKein = negIdx > sOhneIdx;
                    const grpItems = [];
                    let seenCapNoun = false;
                    let seenContentInGrp = false;
                    let brokeAtDet = "";
                    for (let k = sOhneIdx + 1; k < cWords.length; k++) {
                      const pw = cWords[k];
                      if (
                        FINITE_CLAUSE_VERB_RX.test(pw) ||
                        COPULA_AUX_RX.test(pw) ||
                        /^(?:kein(?:e[nrsm]?)?|no|nicht|nie|niemals|verboten|untersagt|ausgeschlossen|forbidden|prohibited|ohne|without)$/.test(
                          pw
                        )
                      ) {
                        break;
                      }
                      if (
                        seenContentInGrp &&
                        k > sOhneIdx + 1 &&
                        NP_DET_RESET_RX.test(pw) &&
                        !NP_PREP_BOUNDARY_RX.test(cWords[k - 1]) &&
                        !OHNE_COORD_CONJ_RX.test(cWords[k - 1]) &&
                        !NP_DET_RESET_RX.test(cWords[k - 1])
                      ) {
                        brokeAtDet = pw;
                        break;
                      }
                      if (
                        OHNE_COORD_CONJ_RX.test(pw) ||
                        NP_PREP_BOUNDARY_RX.test(pw) ||
                        NP_DET_RESET_RX.test(pw)
                      ) {
                        seenCapNoun = false;
                        grpItems.push({ word: pw, isCap: false });
                        continue;
                      }
                      if (cWordIsCap[k]) {
                        const prevW = cWords[k - 1] || "";
                        const prevIsBoundary =
                          k === sOhneIdx + 1 ||
                          NP_PREP_BOUNDARY_RX.test(prevW) ||
                          OHNE_COORD_CONJ_RX.test(prevW) ||
                          NP_DET_RESET_RX.test(prevW);
                        const hasCapInLoop = grpItems.some((it) => it.isCap);
                        const nonBoundCount = grpItems.filter(
                          (it) =>
                            !NP_PREP_BOUNDARY_RX.test(it.word) &&
                            !OHNE_COORD_CONJ_RX.test(it.word) &&
                            !NP_DET_RESET_RX.test(it.word) &&
                            !STOPWORDS.has(it.word) &&
                            !NP_INTERNAL_LOWER_RX.test(it.word)
                        ).length;
                        if (
                          isPreKein &&
                          seenContentInGrp &&
                          !hasCapInLoop &&
                          !prevIsBoundary &&
                          nonBoundCount >= 2 &&
                          (/(?:t|te|ten|tet|s|ed)$/.test(prevW) || k + 1 === negIdx)
                        ) {
                          if (
                            grpItems.length >= 2 &&
                            !/(?:ung|heit|keit|schaft|tion|sion|taet|ment|ness|ity|ance|ence)$/.test(
                              prevW
                            )
                          ) {
                            grpItems.pop();
                          }
                          break;
                        }
                        seenCapNoun = true;
                        seenContentInGrp = true;
                        grpItems.push({ word: pw, isCap: true });
                        continue;
                      }
                      if (seenCapNoun && /^[a-z]/.test(pw) && !NP_INTERNAL_LOWER_RX.test(pw)) {
                        break;
                      }
                      if (!STOPWORDS.has(pw) && !NP_INTERNAL_LOWER_RX.test(pw) && pw.length >= 2) {
                        seenContentInGrp = true;
                      }
                      grpItems.push({ word: pw, isCap: false });
                    }
                    const hasCapInThisGrp = grpItems.some((it) => it.isCap);
                    if (!hasCapInThisGrp && isPreKein && grpItems.length >= 2) {
                      const lastTok = grpItems[grpItems.length - 1].word;
                      const prevTok = grpItems[grpItems.length - 2].word;
                      const isPrevBoundary =
                        NP_PREP_BOUNDARY_RX.test(prevTok) ||
                        OHNE_COORD_CONJ_RX.test(prevTok) ||
                        NP_DET_RESET_RX.test(prevTok);
                      const isClearNoun =
                        /(?:ung|heit|keit|schaft|tion|sion|taet|ment|ness|ity|ance|ence)$/.test(
                          lastTok
                        );
                      const isClearNounStrict =
                        isClearNoun ||
                        /(?:al|ship|hood|age|ure|ism|ist|ics)$/.test(lastTok);
                      let poppedPair = false;
                      if (
                        !brokeAtDet &&
                        grpItems.length >= 3 &&
                        sOhneIdx + grpItems.length === negIdx - 1 &&
                        !isPrevBoundary &&
                        !isClearNounStrict
                      ) {
                        const earlierContent = grpItems.slice(0, -2).filter(
                          (it) =>
                            !STOPWORDS.has(it.word) &&
                            !OHNE_COORD_CONJ_RX.test(it.word) &&
                            !NP_PREP_BOUNDARY_RX.test(it.word) &&
                            !NP_INTERNAL_LOWER_RX.test(it.word)
                        );
                        if (earlierContent.length >= 1) {
                          let pairInPreOhne = false;
                          for (let p = 0; p < preOhneWords.length - 1; p++) {
                            if (
                              wordsMatch(preOhneWords[p], prevTok) &&
                              wordsMatch(preOhneWords[p + 1], lastTok)
                            ) {
                              pairInPreOhne = true;
                              break;
                            }
                          }
                          const prevIsBarePlural =
                            /[a-z]{3,}s$/.test(prevTok) &&
                            !/^(?:this|thus|plus|status|basis|analysis)$/i.test(prevTok) &&
                            !/(?:ss|us|is)$/.test(prevTok);
                          if (pairInPreOhne || prevIsBarePlural) {
                            grpItems.pop();
                            grpItems.pop();
                            poppedPair = true;
                          }
                        }
                      }
                      if (!poppedPair) {
                        if (
                          brokeAtDet &&
                          DE_NP_DET_RESET_RX.test(brokeAtDet) &&
                          !isPrevBoundary &&
                          !isClearNoun
                        ) {
                          grpItems.pop();
                        } else if (
                          !brokeAtDet &&
                          sOhneIdx + grpItems.length === negIdx - 1 &&
                          !isPrevBoundary &&
                          !isClearNoun &&
                          (/(?:t|te|ten|tet|s|ed)$/.test(lastTok) ||
                            (/en$/.test(lastTok) && !/(?:es|er|em|en|e)$/.test(prevTok))) &&
                          !/(?:es|er|em)$/.test(prevTok)
                        ) {
                          grpItems.pop();
                        }
                      }
                    }
                    let subFull = [];
                    let subHead = [];
                    let inPostNom = false;
                    const flushPrereqSub = () => {
                      const chosen = subHead.length > 0 ? subHead : subFull;
                      if (chosen.length > 0) {
                        const capChosen = chosen.filter((it) => it.isCap || /\d/.test(it.word));
                        const finalWords =
                          capChosen.length > 0
                            ? capChosen.map((it) => it.word)
                            : chosen.length >= 2
                              ? [chosen[chosen.length - 1].word]
                              : chosen.map((it) => it.word);
                        if (finalWords.length > 0) prereqGroups.push(finalWords);
                      }
                      subFull = [];
                      subHead = [];
                      inPostNom = false;
                    };
                    for (const it of grpItems) {
                      if (OHNE_COORD_CONJ_RX.test(it.word)) {
                        flushPrereqSub();
                        continue;
                      }
                      if (subFull.length > 0 && POST_NOM_PP_RX.test(it.word)) {
                        inPostNom = true;
                        continue;
                      }
                      if (
                        !STOPWORDS.has(it.word) &&
                        !NP_PREP_BOUNDARY_RX.test(it.word) &&
                        !NP_INTERNAL_LOWER_RX.test(it.word)
                      ) {
                        subFull.push(it);
                        if (!inPostNom) subHead.push(it);
                      }
                    }
                    flushPrereqSub();
                  }
                  if (prereqGroups.length === 0) continue;
                  const explicitOmission = prereqGroups.some((grp) =>
                    grp.some((pw) =>
                      postOhneWords.some(
                        (cw) =>
                          tokenMatchesClaimTerm(cw, pw, claimHyphenCompounds) || wordsMatch(cw, pw)
                      )
                    )
                  );
                  if (explicitOmission) return true;
                  const allGroupsSatisfied = prereqGroups.every((grp) =>
                    grp.some((pw) =>
                      preOhneWords.some(
                        (cw) =>
                          tokenMatchesClaimTerm(cw, pw, claimHyphenCompounds) || wordsMatch(cw, pw)
                      )
                    )
                  );
                  if (!allGroupsSatisfied) return true;
                }
                return false;
              });
              if (forbiddenOhneSents.length > 0) {
                reasons.push(
                  `Verneinungs-Widerspruch: Die Quelle untersagt „${toSurface(term)}“ ohne die erforderliche Vorbedingung.`
                );
                clauseContradiction = true;
                break;
              }
            }
          }
        }
        if (clauseContradiction) break;
      }
    }
  }

  return reasons;
}

function verifySingleClaim(articles, prepared, cleanClaim, originalClaim) {
  const surfaceMap = buildSurfaceTokenMap(cleanClaim);
  const toSurface = (tok) => surfaceMap.get(tok) || tok;
  const tokens = tokenize(cleanClaim);
  const claimFacts = extractNumberFacts(cleanClaim);
  const scored = scoreCorpus(articles, cleanClaim);

  if (!tokens.length || !scored.length) {
    return {
      claim: originalClaim,
      status: "nicht_belegt",
      confidence_label:
        "Keine Treffer in der Wissensbasis gefunden (mögliche Fangfrage oder fehlende Quelle).",
      matched_token_ratio: 0,
      mismatch_reasons: [],
      evidence: [],
    };
  }

  const top = scored[0];
  const topPrepared = prepared.find((a) => a.slug === top.slug);
  const topMatchCount = top.matched_tokens.length;
  const extraExactMatches = scored
    .slice(3, 8)
    .filter(
      (m) =>
        m.matched_tokens.length >= tokens.length ||
        m.matched_tokens.length > topMatchCount
    );
  const verificationWindow = [...scored.slice(0, 3), ...extraExactMatches];
  const topScoredPrepared = verificationWindow
    .map((m) => prepared.find((a) => a.slug === m.slug))
    .filter(Boolean);

  const covered = new Set();
  for (const m of verificationWindow) {
    for (const t of m.matched_tokens) covered.add(t);
  }
  const ratio = covered.size / tokens.length;
  const specificTokens = tokens.filter((t) => t.length >= 6);
  const missingSpecific = specificTokens.filter((t) => !covered.has(t));
  const missingSpecificRatio = specificTokens.length
    ? missingSpecific.length / specificTokens.length
    : 0;
  const missingInCorpus = tokens.filter((tok) => {
    const literalHit = prepared.some(
      (art) =>
        matchesWordSet(art.titleWordSet, art.titleWords, tok) ||
        matchesWordSet(art.bodyWordSet, art.bodyWords, tok) ||
        matchesWordSet(art.tagWordSet, art.tagWords, tok) ||
        articleMatchesCompoundOrSuffix(art, tok, false)
    );
    if (literalHit) return false;
    if (topScoredPrepared.some((art) => compactMeasureMatchesArticle(art, tok))) return false;
    const unitDim = UNIT_TOKEN_DIMENSION.get(tok);
    if (unitDim) {
      if (topScoredPrepared.some((art) => art.unitDims?.has(unitDim))) return false;
      if (
        TEMPORAL_DIMENSIONS.has(unitDim) &&
        claimFacts.some((cf) =>
          topScoredPrepared.some((art) => art.articleFacts?.some((sf) => factsMatch(cf, sf)))
        )
      ) {
        return false;
      }
    }
    if (BOUND_MODIFIER_WORDS.has(tok) && claimFacts.length > 0) {
      if (
        claimFacts.some((cf) =>
          topScoredPrepared.some((art) => art.articleFacts?.some((sf) => factsMatch(cf, sf)))
        )
      ) {
        return false;
      }
    }
    const resolvedNum = parseGermanCompoundNumberWord(tok);
    if (resolvedNum !== null) {
      const numVal = Number(resolvedNum);
      if (
        topScoredPrepared.some(
          (art) =>
            art.articleFacts?.some(
              (f) => String(f.num) === resolvedNum || f.canonicalValue === numVal
            ) || art.bodyWordSet?.has(resolvedNum)
        )
      ) {
        return false;
      }
    }
    return true;
  });
  const topRatio = top.matched_tokens.length / tokens.length;
  const topFactMatched =
    claimFacts.length > 0 &&
    Boolean(topPrepared) &&
    claimFacts.some((cf) => topPrepared.articleFacts.some((sf) => factsMatch(cf, sf)));

  const freiVonTargets = [];
  const fvRx = /\bfrei\s+von\s+([a-z0-9]{3,})\b/g;
  let fvm;
  const normCleanClaim = normalize(cleanClaim);
  while ((fvm = fvRx.exec(normCleanClaim)) !== null) {
    freiVonTargets.push(fvm[1]);
  }

  const articleCoversClause = (art, subTokens, subFacts) => {
    if (!art || !subTokens.length) return false;
    const matched = [];
    const missing = [];
    for (const tok of subTokens) {
      const hit =
        matchesWordSet(art.titleWordSet, art.titleWords, tok) ||
        matchesWordSet(art.tagWordSet, art.tagWords, tok) ||
        matchesWordSet(art.proseWordSet || art.bodyWordSet, art.proseWords || art.bodyWords, tok) ||
        articleMatchesCompoundOrSuffix(art, tok, true) ||
        compactMeasureMatchesArticle(art, tok) ||
        (tok === "frei" &&
          freiVonTargets.some((fv) =>
            (art.proseWordSet || art.bodyWordSet).has(`${fv}frei`)
          )) ||
        (() => {
          const unitDim = UNIT_TOKEN_DIMENSION.get(tok);
          if (unitDim && art.unitDims?.has(unitDim)) return true;
          if (
            unitDim &&
            TEMPORAL_DIMENSIONS.has(unitDim) &&
            subFacts.some((cf) => art.articleFacts?.some((sf) => factsMatch(cf, sf)))
          ) {
            return true;
          }
          if (
            BOUND_MODIFIER_WORDS.has(tok) &&
            subFacts.some((cf) => art.articleFacts?.some((sf) => factsMatch(cf, sf)))
          ) {
            return true;
          }
          const resolvedNum = parseGermanCompoundNumberWord(tok);
          if (resolvedNum !== null) {
            const numVal = Number(resolvedNum);
            return (
              art.articleFacts?.some(
                (f) => String(f.num) === resolvedNum || f.canonicalValue === numVal
              ) || art.bodyWordSet?.has(resolvedNum)
            );
          }
          return false;
        })();
      if (hit) matched.push(tok);
      else missing.push(tok);
    }
    const nonUnitMissing = missing.filter((t) => !UNIT_TOKEN_DIMENSION.has(t));
    const specificMissing = nonUnitMissing.filter((t) => t.length >= 5);
    const tokensOk =
      subTokens.length <= 4
        ? nonUnitMissing.length === 0
        : specificMissing.length === 0 && matched.length / subTokens.length >= 0.8;
    if (!tokensOk) return false;
    if (subFacts.length > 0) {
      const hasAnyFactMatch = subFacts.some((cf) =>
        art.articleFacts?.some(
          (sf) =>
            factsMatch(cf, sf) ||
            (cf.dimension === "calendar-year" &&
              sf.dimension === "date" &&
              Number.isFinite(sf.canonicalValue) &&
              Math.floor(sf.canonicalValue / 10000) === cf.canonicalValue)
        )
      );
      if (!hasAnyFactMatch) return false;
      const unmatchedLabeledFact = subFacts.some(
        (cf) => (cf.hasNonUnitLabel || cf.isLabelId) && !art.articleFacts?.some((sf) => factsMatch(cf, sf))
      );
      if (unmatchedLabeledFact) return false;
      const unmatchedNonTitleYear = subFacts.some(
        (cf) =>
          cf.dimension === "calendar-year" &&
          !cf.isTitleYear &&
          !art.articleFacts?.some(
            (sf) =>
              factsMatch(cf, sf) ||
              (sf.dimension === "date" &&
                Number.isFinite(sf.canonicalValue) &&
                Math.floor(sf.canonicalValue / 10000) === cf.canonicalValue)
          )
      );
      if (unmatchedNonTitleYear) return false;
    }
    return true;
  };

  let hasSingleArticleCoOccurrence = topScoredPrepared.some((art) =>
    articleCoversClause(art, tokens, claimFacts)
  );
  if (!hasSingleArticleCoOccurrence) {
    const rawClauses = cleanClaim
      .split(/[,;]+|\b(?:und|sowie|während|waehrend|wobei|and|while|whereas)\b/i)
      .map((c) => c.trim())
      .filter(Boolean);
    const substantiveClauses = rawClauses
      .map((c) => ({ tokens: tokenize(c), facts: extractNumberFacts(c) }))
      .filter((c) => c.tokens.length >= 2);
    if (substantiveClauses.length >= 2) {
      const clausePool = scored
        .slice(0, 12)
        .map((m) => prepared.find((a) => a.slug === m.slug))
        .filter(Boolean);
      const clauseArts = substantiveClauses.map(
        (cl) =>
          topScoredPrepared.find((art) => articleCoversClause(art, cl.tokens, cl.facts)) ||
          clausePool.find((art) => articleCoversClause(art, cl.tokens, cl.facts))
      );
      if (clauseArts.every(Boolean)) {
        const uniqueArts = [...new Set(clauseArts)];
        const linkedTogether =
          uniqueArts.length <= 1 ||
          uniqueArts.every((a, idx) =>
            uniqueArts.some(
              (b, j) =>
                idx !== j &&
                (a.wikilinks.includes(b.slug) ||
                  b.wikilinks.includes(a.slug) ||
                  (scored.find((s) => s.slug === a.slug)?.hasTitleHit &&
                    scored.find((s) => s.slug === b.slug)?.hasTitleHit))
            )
          );
        if (linkedTogether) {
          hasSingleArticleCoOccurrence = true;
        }
      }
    }
  }

  const specificRatioOk =
    missingSpecificRatio <= 0.45 ||
    (specificTokens.length <= 1 &&
      ratio >= 0.75 &&
      (topFactMatched ||
        missingInCorpus.every((t) => STOPWORDS.has(t) || UNIT_TOKEN_DIMENSION.has(t))));

  let status = "nicht_belegt";
  let confidence_label =
    "Keine ausreichenden Belege in der Wissensbasis gefunden – mögliche Fangfrage!";

  if (
    missingInCorpus.length === 0 &&
    hasSingleArticleCoOccurrence &&
    ratio >= 0.55 &&
    (top.score >= 14 ||
      (topFactMatched && ratio >= 0.8) ||
      (topRatio >= 1 && tokens.length >= 2)) &&
    (top.hasTitleHit || topRatio >= 0.35) &&
    (topRatio >= 0.55 || ratio >= 0.8) &&
    specificRatioOk
  ) {
    status = "belegt";
    confidence_label =
      "Starke Abdeckung in den lokalen Artikeln – Belege verfügbar.";
  } else if (
    ratio >= 0.4 &&
    (top.hasTitleHit || top.matched_tokens.length >= 2) &&
    specificRatioOk
  ) {
    status = "teilweise";
    confidence_label =
      missingInCorpus.length > 0
        ? `Begriffe nicht in der Wissensbasis gefunden (${missingInCorpus.map(toSurface).join(", ")}) — mögliche Fangfrage!`
        : !hasSingleArticleCoOccurrence
          ? "Begriffe verteilen sich auf verschiedene Artikel ohne gemeinsamen Kontext — Detailabgleich empfohlen."
          : "Teilweise Themenbezug gefunden — Detailabgleich empfohlen.";
  }

  const rawEvidenceBase =
    status === "nicht_belegt"
      ? top.hasTitleHit
        ? scored.slice(0, 2)
        : []
      : scored.slice(0, 3);
  const rawEvidence =
    status === "belegt" && extraExactMatches.length > 0
      ? [...rawEvidenceBase, ...extraExactMatches.filter((m) => !rawEvidenceBase.some((b) => b.slug === m.slug))]
      : rawEvidenceBase;

  const evidence = rawEvidence
    .filter(
      (m, i) =>
        i === 0 ||
        m.hasTitleHit ||
        m.matched_tokens.length >= tokens.length ||
        (top && m.score >= top.score * 0.45)
    )
    .map(({ hasTitleHit: _ignored, ...rest }) => rest);

  let mismatch_reasons = [];
  const nonUnitMatchedCount = top.matched_tokens.filter(
    (t) => !UNIT_TOKEN_DIMENSION.has(t)
  ).length;
  const hasTopDateDimensionMatch =
    Boolean(topPrepared?.unitDims?.has("date")) &&
    claimFacts.some((cf) => cf.dimension === "date");
  const hasTopTagAndFactDimMatch =
    nonUnitMatchedCount >= 1 &&
    Boolean(topPrepared) &&
    top.matched_tokens.some(
      (t) => !UNIT_TOKEN_DIMENSION.has(t) && topPrepared.tagWordSet?.has(t)
    ) &&
    claimFacts.some((cf) => cf.dimension && topPrepared.unitDims?.has(cf.dimension));
  const claimHasMidCap = (cleanClaim.match(/[\p{L}\p{N}]+/gu) || [])
    .slice(1)
    .some((w) => /^\p{Lu}/u.test(w) && !UNIT_TOKEN_DIMENSION.has(normalize(w)));
  const missingCapitalizedCount = tokens.filter(
    (t) => !covered.has(t) && /^[A-ZÄÖÜ]/.test(toSurface(t))
  ).length;
  const activeClaimDims = new Set(
    claimFacts
      .filter((cf) => cf.dimension && cf.dimension !== "calendar-year" && !cf.isTitleYear && topPrepared?.unitDims?.has(cf.dimension))
      .map((cf) => cf.dimension)
  );
  const isDomainNounForDimMatch = (t) => {
    if (UNIT_TOKEN_DIMENSION.has(t)) return false;
    const surf = toSurface(t);
    const isCap = /^[A-ZÄÖÜ]/.test(surf);
    if (t.length < 4 || (t.length === 4 && !isCap)) return false;
    if (!claimHasMidCap) return true;
    return isCap || topPrepared?.titleWordSet?.has(t) || topPrepared?.tagWordSet?.has(t);
  };
  const nounCooccursWithDimInTop = (t) => {
    if (!topPrepared || activeClaimDims.size === 0) return false;
    const sents = splitSentences(stripMarkdownAndCitations(topPrepared.body || ""));
    return sents.some((s) => {
      const sWords = normalize(s).match(/[a-z0-9]{3,}/g) || [];
      if (!sWords.some((w) => wordsMatch(w, t))) return false;
      const sFacts = extractNumberFacts(s);
      return sFacts.some((sf) => !sf.isTitleYear && sf.dimension && activeClaimDims.has(sf.dimension));
    });
  };
  const hasTopUnitDimWithNounMatch =
    nonUnitMatchedCount >= 1 &&
    Boolean(topPrepared) &&
    activeClaimDims.size > 0 &&
    ((ratio >= 0.5 &&
      (claimHasMidCap ? missingSpecificRatio <= 0.5 : missingSpecificRatio < 0.5) &&
      (!claimHasMidCap || missingCapitalizedCount === 0) &&
      top.matched_tokens.some((t) => isDomainNounForDimMatch(t))) ||
      (((claimHasMidCap && ratio >= 0.2 && tokens.length <= 6) ||
        (!claimHasMidCap && ratio >= 0.33 && tokens.length <= 4 && missingSpecificRatio < 0.5)) &&
        missingCapitalizedCount === 0 &&
        top.matched_tokens.some((t) => isDomainNounForDimMatch(t) && nounCooccursWithDimInTop(t))));
  const isWeakNonEntityMatch =
    !top.hasTitleHit &&
    !hasTopDateDimensionMatch &&
    !hasTopTagAndFactDimMatch &&
    !hasTopUnitDimWithNounMatch &&
    missingSpecificRatio > 0.45 &&
    nonUnitMatchedCount < 2;
  const canCheckContradictions =
    scored.length > 0 &&
    !isWeakNonEntityMatch &&
    (status === "belegt" ||
      status === "teilweise" ||
      top.hasTitleHit ||
      hasTopUnitDimWithNounMatch ||
      (top.matched_tokens.length >= 2 && ratio >= 0.4) ||
      (claimFacts.length >= 1 && top.matched_tokens.length >= 1 && ratio >= 0.5));

  if (canCheckContradictions) {
    const { supersededSlugs, supersededBy } = computeSupersededSlugs(prepared);
    const candidateSlugSet = new Set([
      ...evidence.map((ev) => ev.slug),
      ...verificationWindow.map((s) => s.slug),
    ]);
    for (const slug of [...candidateSlugSet]) {
      const authReplacements = supersededBy.get(slug);
      if (authReplacements) {
        for (const authSlug of authReplacements) {
          if (!supersededSlugs.has(authSlug)) {
            candidateSlugSet.add(authSlug);
          }
        }
      }
    }
    const evPrepared = [...candidateSlugSet]
      .map((slug) => prepared.find((a) => a.slug === slug))
      .filter(Boolean);
    mismatch_reasons = detectContradictions(cleanClaim, evPrepared, supersededSlugs, supersededBy);
    if (mismatch_reasons.length > 0) {
      status = "widerspruch";
      confidence_label = `Widerspruch zur Quelle erkannt: ${mismatch_reasons[0]}`;
      if (evidence.length === 0) {
        const fallbackEv = scored
          .slice(0, 2)
          .map(({ hasTitleHit: _ignored, ...rest }) => rest);
        return {
          claim: originalClaim,
          status,
          confidence_label,
          matched_token_ratio: Number(ratio.toFixed(2)),
          mismatch_reasons,
          evidence: fallbackEv,
        };
      }
    }
  }

  return {
    claim: originalClaim,
    status,
    confidence_label,
    matched_token_ratio: Number(ratio.toFixed(2)),
    mismatch_reasons,
    evidence,
  };
}

const ANAPHORIC_START_RX =
  /^(?:er|sie|es|dieser|diese|dieses|dabei|dort|hier|he|she|it|they)\b/i;

export function verifyClaim(articles, claim, searchIndexOrOptions = null) {
  const rawList = Array.isArray(articles) ? articles : [];
  const searchIndex =
    searchIndexOrOptions && typeof searchIndexOrOptions === "object"
      ? searchIndexOrOptions.searchIndex && typeof searchIndexOrOptions.searchIndex === "object"
        ? searchIndexOrOptions.searchIndex
        : searchIndexOrOptions
      : null;
  const mergedArticles = searchIndex
    ? rawList.map((a) => {
        if (typeof a === "string") return a;
        if (typeof a?.body === "string" && a.body.trim()) return a;
        const slug = String(a?.slug || "");
        const idxBody = slug && typeof searchIndex[slug] === "string" ? searchIndex[slug] : "";
        if (!idxBody) return a;
        return { ...a, body: idxBody };
      })
    : rawList;
  const prepared = mergedArticles.map(prepareArticle);
  const cleanClaim = stripMarkdownAndCitations(claim);
  const sentences = cleanClaim
    .split(/\r?\n+/)
    .flatMap((l) => splitSentences(l))
    .map((s) => s.trim())
    .filter(Boolean);

  if (sentences.length < 2) {
    return verifySingleClaim(mergedArticles, prepared, cleanClaim, claim);
  }

  const STATUS_PRIORITY = {
    widerspruch: 3,
    nicht_belegt: 2,
    teilweise: 1,
    belegt: 0,
  };
  let prevTopTitle = "";
  const lineResults = sentences.map((sent, idx) => {
    let querySent = sent;
    if (idx > 0 && prevTopTitle && ANAPHORIC_START_RX.test(sent)) {
      const sentTokens = tokenize(sent);
      const hasOwnTitleHit = prepared.some((a) =>
        sentTokens.some((t) => matchesWordSet(a.titleWordSet, a.titleWords, t))
      );
      if (!hasOwnTitleHit) {
        querySent = `${prevTopTitle}: ${sent}`;
      }
    }
    const res = verifySingleClaim(mergedArticles, prepared, querySent, sent);
    if (res.evidence && res.evidence.length > 0 && res.evidence[0].title) {
      prevTopTitle = res.evidence[0].title;
    }
    return res;
  });
  let worstResult = lineResults[0];
  for (const r of lineResults) {
    if ((STATUS_PRIORITY[r.status] ?? 0) > (STATUS_PRIORITY[worstResult.status] ?? 0)) {
      worstResult = r;
    }
  }

  const mismatch_reasons = [
    ...new Set(lineResults.flatMap((r) => r.mismatch_reasons || [])),
  ];
  const evMap = new Map();
  for (const r of lineResults) {
    for (const ev of r.evidence || []) {
      const existing = evMap.get(ev.slug);
      if (!existing) {
        evMap.set(ev.slug, {
          ...ev,
          matched_tokens: [...(ev.matched_tokens || [])],
        });
      } else {
        existing.score = Math.max(existing.score || 0, ev.score || 0);
        existing.matched_tokens = [
          ...new Set([
            ...(existing.matched_tokens || []),
            ...(ev.matched_tokens || []),
          ]),
        ];
      }
    }
  }
  const evidence = [...evMap.values()].sort((a, b) => (b.score || 0) - (a.score || 0));
  const avgRatio =
    lineResults.reduce((sum, r) => sum + (Number(r.matched_token_ratio) || 0), 0) /
    lineResults.length;

  return {
    claim,
    status: worstResult.status,
    confidence_label:
      worstResult.status === "widerspruch" && mismatch_reasons.length > 0
        ? `Widerspruch zur Quelle erkannt: ${mismatch_reasons[0]}`
        : worstResult.confidence_label,
    matched_token_ratio: Number(avgRatio.toFixed(2)),
    mismatch_reasons,
    evidence,
  };
}

function normalizeLinkTarget(rawTarget, slugSet, titleToSlug) {
  const cleaned = String(rawTarget || "").split("|")[0].split("#")[0].trim();
  if (!cleaned) return "";
  const lower = cleaned.toLowerCase();
  if (slugSet.has(lower)) return lower;
  const normKey = normalize(cleaned).replace(/\s+/g, " ").trim();
  if (titleToSlug.has(normKey)) return titleToSlug.get(normKey);
  const slugged = slugifyTitle(cleaned);
  if (slugSet.has(slugged)) return slugged;
  return lower;
}

const SPECIALIZED_CLOCK_ROLES = new Set([
  "precheck",
  "midcheck",
  "standby",
  "decision",
  "rollback",
  "maintenance",
]);

const SHORT_LINT_DOMAIN_TOKENS = new Set([
  "rto",
  "rpo",
  "sla",
  "mttr",
  "kpi",
  "api",
  "sepa",
  "batch",
  "cutover",
]);

function clockRoleOf(fact, clauseTokens) {
  const toks = [...new Set([...(clauseTokens || []), ...(fact?.unitTokens || [])])];
  if (toks.some((t) => t.startsWith("vorpruefung"))) return "precheck";
  if (toks.some((t) => t.startsWith("zwischenkontrolle"))) return "midcheck";
  if (toks.some((t) => t.startsWith("rufbereitschaft"))) return "standby";
  if (toks.some((t) => t.startsWith("entscheid"))) return "decision";
  if (toks.some((t) => t === "rollback" || t === "rueckschwenk")) return "rollback";
  if (toks.some((t) => t.startsWith("wartung"))) return "maintenance";
  if (toks.some((t) => t === "abschluss" || t === "clearing")) return "batch_end";
  if (toks.some((t) => t === "batch" || t === "start" || t === "startet" || t === "anlaufen")) {
    return "batch_start";
  }
  return "";
}

function durationRoleOf(fact, clauseTokens) {
  const toks = [...new Set([...(clauseTokens || []), ...(fact?.unitTokens || [])])];
  if (toks.some((t) => t === "rto" || t.startsWith("wiederanlauf"))) return "rto";
  if (
    toks.some(
      (t) =>
        t === "rpo" ||
        t.startsWith("sicherungspunkt") ||
        t.startsWith("snapshot") ||
        t.startsWith("datenverlust")
    )
  ) {
    return "rpo";
  }
  if (
    toks.some(
      (t) => t.startsWith("eskalation") || t.startsWith("stoerung") || t.startsWith("meldung")
    )
  ) {
    return "eskalation";
  }
  if (toks.some((t) => t.startsWith("dual") || t.startsWith("parallel"))) return "dualwrite";
  if (toks.some((t) => t.startsWith("testdat") || t.startsWith("generierung"))) return "testdaten";
  return "";
}

function eurRoleOf(fact, clauseTokens) {
  const toks = [...new Set([...(clauseTokens || []), ...(fact?.unitTokens || [])])];
  if (
    toks.some((t) => t === "gesamtbudget" || t === "maximalbudget" || t === "jahresprognose") ||
    fact?.canonicalValue >= 1e6
  ) {
    return "total_budget";
  }
  if (toks.some((t) => t === "reserve" || t === "verbleibende")) return "reserve";
  if (toks.some((t) => t === "mehraufwand" || t === "einsparung" || t === "abweichung")) {
    return "variance";
  }
  return "";
}

export function lintVault(articles, searchIndex = {}, extraMeta = {}) {
  const rawList = Array.isArray(articles) ? articles : [];
  const mergedInput = rawList.map((a) => {
    if (typeof a === "string") return prepareArticle(a);
    const slug = String(a?.slug || "");
    const idxBody = slug && typeof searchIndex?.[slug] === "string" ? searchIndex[slug] : "";
    const body = typeof a?.body === "string" && a.body.trim() ? a.body : idxBody || a?.summary || "";
    return prepareArticle({
      ...a,
      key_points: body ? [] : a?.key_points,
      summary: body ? "" : a?.summary,
      body,
    });
  });

  const slugSet = new Set(mergedInput.map((a) => a.slug.toLowerCase()));
  const titleToSlug = new Map();
  for (const a of mergedInput) {
    const tKey = normalize(a.title).replace(/\s+/g, " ").trim();
    if (tKey) titleToSlug.set(tKey, a.slug.toLowerCase());
  }

  const incomingCounts = new Map();
  for (const a of mergedInput) {
    incomingCounts.set(a.slug.toLowerCase(), 0);
  }

  const brokenLinks = [];
  const brokenSeen = new Set();

  for (const a of mergedInput) {
    const srcSlug = a.slug;
    const srcLow = srcSlug.toLowerCase();
    const rawLinks = extractWikilinks(a.body);
    const allTargets = rawLinks.length > 0 ? rawLinks : a.wikilinks || [];
    for (const rawTarget of allTargets) {
      const cleanRaw = String(rawTarget || "").split("|")[0].split("#")[0].trim();
      if (!cleanRaw) continue;
      const resolved = normalizeLinkTarget(cleanRaw, slugSet, titleToSlug);
      if (!resolved || !slugSet.has(resolved)) {
        const key = `${srcSlug}=>${cleanRaw}`;
        if (!brokenSeen.has(key)) {
          brokenSeen.add(key);
          brokenLinks.push({ sourceSlug: srcSlug, targetSlug: cleanRaw });
        }
      } else if (resolved !== srcLow) {
        incomingCounts.set(resolved, (incomingCounts.get(resolved) || 0) + 1);
      }
    }
  }

  const extraTargets = [];
  if (typeof extraMeta?.indexMarkdown === "string" && extraMeta.indexMarkdown.trim()) {
    extraTargets.push(...extractWikilinks(extraMeta.indexMarkdown));
  }
  if (extraMeta?.linkedSlugs) {
    for (const s of extraMeta.linkedSlugs) {
      if (s) extraTargets.push(String(s));
    }
  }
  for (const rawTarget of extraTargets) {
    const cleanRaw = String(rawTarget || "").split("|")[0].split("#")[0].trim();
    if (!cleanRaw) continue;
    const resolved = normalizeLinkTarget(cleanRaw, slugSet, titleToSlug);
    if (resolved && slugSet.has(resolved)) {
      incomingCounts.set(resolved, (incomingCounts.get(resolved) || 0) + 1);
    }
  }

  const orphans = mergedInput
    .filter((a) => (incomingCounts.get(a.slug.toLowerCase()) || 0) === 0)
    .map((a) => ({ slug: a.slug, title: a.title }));

  // Cross-document numeric & weekday conflict detection across same-topic sentences
  const DATE_DMY_RX = /\b\d{1,2}\.\d{1,2}\.\d{2,4}\b/g;
  const VERSION_OR_KW_RX = /\b(?:v|kw|art\.?|abs\.?|nr\.?|phase|tag|stufe|kap\.?)\s*\d+(?:\.\d+)*\b/gi;
  const GEO_COORD_RX =
    /\b(?:noerdlich(?:e[rn]?|es)?|suedlich(?:e[rn]?|es)?|oestlich(?:e[rn]?|es)?|westlich(?:e[rn]?|es)?)\s+(?:breite|laenge|breitengrad|laengengrad)\b|\b(?:breitengrad|laengengrad)\b/i;
  const LINT_IGNORE_TOPIC_TOKENS = new Set([
    "januar", "februar", "maerz", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "dezember",
    "maximal", "minimal", "mindestens", "spaetestens", "erfolgreich", "erfolgreiche", "erfolgreichen",
    "produktiver", "produktiven", "produktive", "verbindlich", "verbindlicher", "verbindliche", "live",
    "tiere", "meist", "hohen", "hoehen", "breite", "noerdliche", "noerdlicher", "suedlicher",
    "automatische", "automatischen", "verpflichtend", "verpflichtende", "regulaer", "regulaeren",
  ]);
  const IST_QUALIFIER_RX = /\b(?:gemessen|istwert|ist-wert|ist-stand|benchmark|lasttest|p95|p99|ergebnis)\b/i;
  const SOLL_QUALIFIER_RX = /\b(?:ziel|zielwert|grenzwert|schwellwert|limit|sla|anforderung|maximal|vorgabe)\b/i;
  const sentenceEntries = [];
  for (const a of mergedInput) {
    const bodyWithoutSlugLinks = String(a.body || "")
      .replace(/\[\[[^\]|]+\|([^\]]+)\]\]/g, "$1")
      .replace(/\[\[[^\]]+\]\]/g, " ");
    const cleanBody = stripMarkdownAndCitations(bodyWithoutSlugLinks);
    const sents = splitSentences(cleanBody)
      .flatMap((s) => s.split(/\s*;\s*/))
      .map((s) => s.trim())
      .filter(Boolean);
    for (const sent of sents) {
      const sentNorm = neutralizeBoundNegations(normalize(sent));
      const hasNeg = (sentNorm.match(/[a-z0-9']+/g) || []).some((w) => NEGATION_MARKERS.has(w));
      if (hasNeg) continue;
      if (SUPERSEDED_CLAUSE_RX.test(sentNorm) || /\b(?:ablehnung|verwerfung)\b/i.test(sentNorm)) continue;
      if (/^\|\s*\*{0,2}[A-Z]{1,4}-\d+\b/.test(sent)) continue;
      if (GEO_COORD_RX.test(sentNorm)) continue;

      const flattenedParenSent = sent
        .replace(/([a-zäöüß]{4,})\s*\((\d{1,2}:\d{2}\b[^()]*)\)/gi, "$1 $2")
        .replace(/\b(rto|rpo)\s*\(([^()]+)\)/gi, "$1 $2");
      const clauses = flattenedParenSent
        .split(/(?:(?<!\d),(?!\d)|[;()]+|\b(?:und|sowie|oder|aber|jedoch|während)\b)/i)
        .filter(Boolean);
      const clauseFacts = [];
      const clauseMetas = [];
      for (const cl of clauses) {
        const clNorm = normalize(cl);
        if (GEO_COORD_RX.test(clNorm)) continue;
        const clTokens = tokenize(cl).filter(
          (t) => !UNIT_TOKEN_DIMENSION.has(t) && !LINT_IGNORE_TOPIC_TOKENS.has(t)
        );
        const clWeekdays = extractWeekdays(clNorm);
        const clCleaned = cl.replace(DATE_DMY_RX, " ").replace(VERSION_OR_KW_RX, " ");
        const clFacts = extractNumberFacts(clCleaned).filter((f) => {
          if (f.dimension === "date" || f.dimension === "calendar-year" || f.isTitleYear || f.isLabelId) return false;
          if (f.dimension) return true;
          if (f.hasNonUnitLabel) return true;
          return false;
        });
        for (const f of clFacts) {
          clauseFacts.push({ fact: f, clauseTokens: clTokens });
        }
        if (clWeekdays.length > 0 || clFacts.length > 0) {
          clauseMetas.push({ clauseTokens: clTokens, weekdays: clWeekdays });
        }
      }
      const sentWeekdays = extractWeekdays(sentNorm);
      if (!clauseFacts.length && !sentWeekdays.length) continue;
      const nonUnitTokens = tokenize(sent).filter(
        (t) => !UNIT_TOKEN_DIMENSION.has(t) && !LINT_IGNORE_TOPIC_TOKENS.has(t)
      );
      if (!nonUnitTokens.length) continue;
      sentenceEntries.push({
        slug: a.slug,
        category: a.category,
        titleWords: a.titleWords,
        sentence: sent,
        facts: clauseFacts.map((cf) => cf.fact),
        clauseFacts,
        clauseMetas,
        weekdays: sentWeekdays,
        nonUnitTokens,
        tokenSet: new Set(nonUnitTokens),
        isIst: IST_QUALIFIER_RX.test(sentNorm),
        isSoll: SOLL_QUALIFIER_RX.test(sentNorm),
      });
    }
  }

  const conflicts = [];
  const conflictSeen = new Set();

  for (let i = 0; i < sentenceEntries.length; i++) {
    const e1 = sentenceEntries[i];
    for (let j = i + 1; j < sentenceEntries.length; j++) {
      const e2 = sentenceEntries[j];
      if (e1.slug === e2.slug) continue;

      // Isolate non-document entity/biome articles unless both discuss the same named entity
      const e1IsBio = e1.category === "tierart" || e1.category === "lebensraum";
      const e2IsBio = e2.category === "tierart" || e2.category === "lebensraum";
      const e1IsDoc = e1.category === "dokument" || e1.category === "runbook" || e1.category === "entscheidung";
      const e2IsDoc = e2.category === "dokument" || e2.category === "runbook" || e2.category === "entscheidung";
      if ((e1IsBio || e2IsBio) && !e1IsDoc && !e2IsDoc) {
        if (
          (e1.category === "tierart" && e2.category === "lebensraum") ||
          (e1.category === "lebensraum" && e2.category === "tierart")
        ) {
          // A species article's habitat range/elevation does not contradict its biome article's global bounds
          continue;
        }
        const e1NamesE2 = e2.titleWords.some((tw) => tw.length >= 4 && e1.tokenSet.has(tw));
        const e2NamesE1 = e1.titleWords.some((tw) => tw.length >= 4 && e2.tokenSet.has(tw));
        if (!e1NamesE2 && !e2NamesE1) continue;
      }

      // Do not compare a measured actual/benchmark value with a target/threshold/SLA value
      if ((e1.isIst && e2.isSoll) || (e1.isSoll && e2.isIst)) continue;

      // Do not compare RTO-only sentence with RPO-only sentence
      const e1OnlyRto = e1.tokenSet.has("rto") && !e1.tokenSet.has("rpo");
      const e2OnlyRpo = e2.tokenSet.has("rpo") && !e2.tokenSet.has("rto");
      const e1OnlyRpo = e1.tokenSet.has("rpo") && !e1.tokenSet.has("rto");
      const e2OnlyRto = e2.tokenSet.has("rto") && !e2.tokenSet.has("rpo");
      if ((e1OnlyRto && e2OnlyRpo) || (e1OnlyRpo && e2OnlyRto)) continue;

      const shared = e1.nonUnitTokens.filter((t1) =>
        e2.nonUnitTokens.some((t2) => wordsMatch(t1, t2))
      );
      if (!shared.length) continue;

      const minTopicLen = Math.min(e1.nonUnitTokens.length, e2.nonUnitTokens.length);
      const topicRatio = shared.length / minTopicLen;
      const hasStrongTopic =
        shared.length >= 2 || topicRatio >= 0.5 || shared.some((t) => t.length >= 10);
      if (!hasStrongTopic) continue;

      // Weekday conflict check between same-topic clauses
      if (e1.weekdays.length > 0 && e2.weekdays.length > 0) {
        for (const cm1 of e1.clauseMetas) {
          if (!cm1.weekdays.length) continue;
          for (const cm2 of e2.clauseMetas) {
            if (!cm2.weekdays.length) continue;
            if (cm1.weekdays.some((w) => cm2.weekdays.includes(w))) continue;
            const cShared = cm1.clauseTokens.filter(
              (t1) =>
                !Object.prototype.hasOwnProperty.call(WEEKDAY_MAP, t1) &&
                cm2.clauseTokens.some((t2) => wordsMatch(t1, t2))
            );
            if (!cShared.length) continue;
            if (cShared.length < 2 && !cShared.some((t) => t.length >= 10)) continue;
            const slugsOrdered = [e1.slug, e2.slug].sort();
            const w1Sorted = [...cm1.weekdays].sort().join(",");
            const w2Sorted = [...cm2.weekdays].sort().join(",");
            const wKey = `${slugsOrdered[0]}|${slugsOrdered[1]}|weekday|${[w1Sorted, w2Sorted].sort().join("|")}`;
            if (!conflictSeen.has(wKey)) {
              conflictSeen.add(wKey);
              const d1 = cm1.weekdays.map((d) => WEEKDAY_DISPLAY[d] || d);
              const d2 = cm2.weekdays.map((d) => WEEKDAY_DISPLAY[d] || d);
              conflicts.push({
                topicTokens: cShared,
                claims: [
                  { slug: e1.slug, sentence: e1.sentence, numbers: d1 },
                  { slug: e2.slug, sentence: e2.sentence, numbers: d2 },
                ],
                reason: `Abweichender Wochentag zu „${cShared.join(", ")}“: ${e1.slug} nennt „${d1.join(", ")}“, ${e2.slug} nennt „${d2.join(", ")}“.`,
              });
            }
          }
        }
      }

      for (const { fact: f1, clauseTokens: cl1 } of e1.clauseFacts) {
        if (!f1.dimension && !f1.hasNonUnitLabel) continue;
        const f1MatchedInE2 = e2.facts.some((f2) => factsMatch(f1, f2));
        if (f1MatchedInE2) continue;

        for (const { fact: f2, clauseTokens: cl2 } of e2.clauseFacts) {
          let clockRole1 = "";
          let clockRole2 = "";
          if (
            Number.isFinite(f1.canonicalValue) &&
            Number.isFinite(f2.canonicalValue) &&
            (f1.canonicalValue < 0) !== (f2.canonicalValue < 0)
          ) {
            continue;
          }
          if (f2.dimension !== f1.dimension) {
            const isMonthsVsWeeksDays =
              ((f1.dimension === "months" && f2.dimension === "duration") ||
                (f2.dimension === "months" && f1.dimension === "duration")) &&
              (f1.dimension === "months" ? f2.canonicalValue >= 1440 : f1.canonicalValue >= 1440);
            if (!isMonthsVsWeeksDays) continue;
          } else if (f1.dimension === "duration") {
            const f1IsDaysPlus = (f1.kind === "range" ? f1.max : f1.canonicalValue) >= 1440;
            const f2IsDaysPlus = (f2.kind === "range" ? f2.max : f2.canonicalValue) >= 1440;
            if (f1IsDaysPlus !== f2IsDaysPlus) continue;
            const dr1 = durationRoleOf(f1, cl1);
            const dr2 = durationRoleOf(f2, cl2);
            if (dr1 && dr2 && dr1 !== dr2) continue;
            if ((dr1 && !dr2) || (dr2 && !dr1)) continue;
          } else if (f1.dimension === "eur") {
            const er1 = eurRoleOf(f1, cl1);
            const er2 = eurRoleOf(f2, cl2);
            if (er1 !== er2 && (er1 === "total_budget" || er2 === "total_budget")) continue;
            if (er1 && er2 && er1 !== er2) continue;
          } else if (f1.dimension === "clock") {
            clockRole1 = clockRoleOf(f1, cl1);
            clockRole2 = clockRoleOf(f2, cl2);
            if (clockRole1 && clockRole2 && clockRole1 !== clockRole2) continue;
            if (
              (clockRole1 && SPECIALIZED_CLOCK_ROLES.has(clockRole1) && clockRole1 !== clockRole2) ||
              (clockRole2 && SPECIALIZED_CLOCK_ROLES.has(clockRole2) && clockRole2 !== clockRole1)
            ) {
              continue;
            }
          }
          if (
            f1.dimension &&
            f1.dimension === f2.dimension &&
            f1.kind !== "range" &&
            f2.kind !== "range" &&
            Number.isFinite(f1.canonicalValue) &&
            Number.isFinite(f2.canonicalValue) &&
            f1.canonicalValue === f2.canonicalValue
          ) {
            continue;
          }
          if (!f1.dimension) {
            const u1 = f1.unitTokens || [];
            const u2 = f2.unitTokens || [];
            const sharedUnit = u1.some((x) => u2.some((y) => wordsOrUnitMatch(x, y)));
            if (!sharedUnit) continue;
          }
          if (e1.facts.some((fa) => factsMatch(f2, fa))) continue;

          const clauseShared = cl1.filter((t1) => cl2.some((t2) => wordsMatch(t1, t2)));
          if (!clauseShared.length) continue;
          const effShared = clauseShared;
          if (
            effShared.length < 2 &&
            !effShared.some((t) => t.length >= 10 || SHORT_LINT_DOMAIN_TOKENS.has(t)) &&
            !(cl1.length <= 2 && cl2.length <= 2)
          ) {
            continue;
          }

          const slugsOrdered = [e1.slug, e2.slug].sort();
          const clockScope =
            f1.dimension === "clock"
              ? clockRole1 || clockRole2 || [f1.raw, f2.raw].sort().join("|")
              : "";
          const key =
            f1.dimension === "clock"
              ? `${slugsOrdered[0]}|${slugsOrdered[1]}|clock|${clockScope}`
              : `${slugsOrdered[0]}|${slugsOrdered[1]}|${f1.dimension || "num"}|${f1.raw}|${f2.raw}`;
          if (conflictSeen.has(key)) continue;
          conflictSeen.add(key);

          conflicts.push({
            topicTokens: effShared,
            claims: [
              { slug: e1.slug, sentence: e1.sentence, numbers: [f1.raw] },
              { slug: e2.slug, sentence: e2.sentence, numbers: [f2.raw] },
            ],
            reason: `Abweichende Zahlenwerte zu „${effShared.join(", ")}“: ${e1.slug} nennt „${f1.raw}“, ${e2.slug} nennt „${f2.raw}“.`,
          });
        }
      }
    }
  }

  return {
    totalArticles: mergedInput.length,
    orphanCount: orphans.length,
    orphans,
    brokenLinkCount: brokenLinks.length,
    brokenLinks,
    conflictCount: conflicts.length,
    conflicts,
  };
}

// ============================================================================
// 3-Mode Retrieval Engine (Keyword / Vector Cosine / Multi-Hop Wikilink Graph)
// ============================================================================

const SEMANTIC_CONCEPTS = [
  // --- Enterprise / Banking / Kernbank 2026 ---
  {
    id: "availability_disaster",
    label: "Ausfallsicherheit & Wiederanlauf",
    exact: [
      "rto", "rpo", "sla", "failover", "ausfall", "ausfallzeit", "ausfallzeiten",
      "stillstand", "stillstehen", "stillsteht", "totalausfall", "notfall",
      "wiederanlauf", "wiederanlaufzeit", "wiederanlaufziele", "hochverfuegbarkeit",
      "ausfallsicherheit", "katastrophenfall", "desaster", "desasterrecovery",
      "disaster", "recovery", "betriebsunterbrechung", "rechenzentrumsausfall",
      "notbetrieb", "standby", "splitbrain", "verfuegbarkeit", "zielverfuegbarkeit",
      "rechenzentrum", "rechenzentrums", "primaerrechenzentrum", "primaerrechenzentrums",
      "uptime",
    ],
    morphs: ["ausfall", "stillstand", "stillsteh", "wiederanlauf", "failover", "hochverfuegbar", "ausfallsicher", "rechenzentrum"],
  },
  {
    id: "budget_finance",
    label: "Budget & Kostenplanung",
    exact: [
      "budget", "kosten", "geld", "finanzen", "ausgaben", "reserve", "mehrkosten",
      "mehraufwand", "einsparung", "eur", "euro", "arbeitspaket", "controlling",
      "prognose", "jahresprognose", "budgetueberschreitung", "gesamtbudget",
      "maximalbudget", "richtpreis", "investition", "finanzierung", "preis",
    ],
    morphs: ["budget", "mehrkosten", "mehraufwand", "einsparung", "finanzier", "controlling"],
  },
  {
    id: "compliance_regulation",
    label: "Aufsicht, Recht & Datenschutz",
    exact: [
      "gesetz", "gesetze", "vorschrift", "vorschriften", "aufsicht", "bafin",
      "dora", "marisk", "dsgvo", "datenschutz", "pruefung", "audit", "compliance",
      "loeschung", "loeschfrist", "richtlinie", "personenbezogen", "personenbezogene",
      "meldewesen", "revisionssicher", "revisionssicherheit", "aufbewahrung",
      "regulierung", "verordnung", "pflicht",
    ],
    morphs: ["datenschutz", "revisionssicher", "meldewesen", "personenbezogen", "regulierung", "compliance"],
  },
  {
    id: "migration_cutover",
    label: "Umstellung & Go-Live",
    exact: [
      "umstellung", "wechsel", "einfuehrung", "golive", "cutover", "dualwrite",
      "migration", "migrationsplan", "parallelbetrieb", "altbestand", "uebernahme",
      "produktivstart", "produktivsetzung", "altdaten", "drehbuch", "wochenende",
    ],
    morphs: ["umstellung", "migration", "cutover", "dualwrite", "parallelbetrieb", "produktivstart", "altbestand"],
  },
  {
    id: "payment_batch",
    label: "Zahlungsverkehr & Nachtlauf",
    exact: [
      "zahlung", "zahlungen", "ueberweisung", "ueberweisungen", "sepa", "buchung",
      "buchungen", "batch", "nachtlauf", "tagesabschluss", "outbox", "transaktion",
      "transaktionen", "valutierung", "ruecklaeufer", "zahlungsverkehr",
      "zahlungslauf", "lastschrift", "clearing", "hauptbuch", "kontokorrent",
    ],
    morphs: ["zahlung", "ueberweis", "nachtlauf", "tagesabschluss", "lastschrift", "kontokorrent", "hauptbuch"],
  },
  {
    id: "security_crypto",
    label: "IT-Sicherheit & Verschlüsselung",
    exact: [
      "sicherheit", "verschluesselung", "verschluesselt", "schluessel", "zertifikat",
      "zertifikate", "mtls", "tls", "aes", "hsm", "angriff", "pentest", "zugriff",
      "iam", "berechtigung", "berechtigungen", "passwort", "sicherheitsluecke",
      "kryptografie", "kryptografisch", "kryptografische", "signatur",
      "rollenkonzept", "authentifizierung",
    ],
    morphs: ["verschluessel", "kryptograf", "zertifikat", "berechtigung", "sicherheitslueck", "authentifizier"],
  },
  {
    id: "incident_escalation",
    label: "Störung & Eskalation",
    exact: [
      "stoerung", "stoerungen", "eskalation", "eskalieren", "incident", "postmortem",
      "alarm", "meldung", "vorfall", "bereitschaft", "rufbereitschaft",
      "servicedesk", "ticket", "diagnose", "ursache", "fehlerfall", "stau", "replay",
    ],
    morphs: ["eskalation", "stoerung", "postmortem", "rufbereitschaft", "servicedesk"],
  },
  {
    id: "architecture_ledger",
    label: "Systemarchitektur & Datenmodell",
    exact: [
      "architektur", "komponente", "komponenten", "schnittstelle", "schnittstellen",
      "gateway", "api", "eventsourcing", "ledger", "datenmodell", "datenbank",
      "partitionierung", "entkopplung", "systemlandschaft", "topologie", "broker", "schema",
    ],
    morphs: ["architektur", "schnittstell", "eventsourcing", "datenmodell", "datenbank", "partitionier", "systemlandschaft"],
  },
  {
    id: "testing_quality",
    label: "Tests, Abnahme & Qualität",
    exact: [
      "test", "tests", "testdaten", "abnahme", "abnahmekriterien", "kriterien",
      "qualitaet", "smoketest", "lasttest", "regression", "synthetisch", "generator",
      "fehlerquote", "checkliste", "nachweis",
    ],
    morphs: ["abnahme", "testdaten", "smoketest", "lasttest", "qualitaet"],
  },
  {
    id: "monitoring_observability",
    label: "Monitoring & Observability",
    exact: [
      "monitoring", "observability", "telemetry", "metrik", "metriken", "schwelle",
      "schwellwert", "schwellwerte", "protokollierung", "tracing", "alert",
      "alerting", "ueberwachung", "latenz", "durchsatz", "auslastung",
    ],
    morphs: ["monitoring", "observability", "telemetry", "schwellwert", "protokollier", "ueberwach"],
  },
  {
    id: "capacity_performance",
    label: "Kapazität & Lastplanung",
    exact: [
      "kapazitaet", "kapazitaetsplanung", "skalierung", "performance", "spitzenlast",
      "ressource", "ressourcen", "speicher", "volumen", "mengengeruest", "engpass",
      "puffer", "warteschlange", "wartezeit",
    ],
    morphs: ["kapazitaet", "skalier", "spitzenlast", "mengengeruest", "warteschlang"],
  },
  {
    id: "vendor_procurement",
    label: "Lieferant & Ausschreibung",
    exact: [
      "lieferant", "lieferanten", "vendor", "corevendor", "ausschreibung", "rfp",
      "angebot", "vertrag", "bewertung", "auswahl", "dienstleister", "zuschlag",
    ],
    morphs: ["lieferant", "corevendor", "ausschreibung", "dienstleister"],
  },
  {
    id: "governance_roles",
    label: "Governance, Gremien & RACI",
    exact: [
      "gremium", "lenkungsausschuss", "raci", "rolle", "rollen", "verantwortlich",
      "beschluss", "kickoff", "freigabe", "projektleitung", "entscheidung",
      "protokoll", "stakeholder", "abstimmung",
    ],
    morphs: ["lenkungsausschuss", "projektleitung", "verantwortlich", "entscheidung"],
  },
  {
    id: "risk_management",
    label: "Risikomanagement & Maßnahmen",
    exact: [
      "risiko", "risiken", "risikoregister", "risikorahmen", "massnahme", "massnahmen",
      "mitigation", "eintrittswahrscheinlichkeit", "schadenshoehe", "ikt", "bedrohung",
      "gegenmassnahme",
    ],
    morphs: ["risiko", "massnahm", "mitigation", "bedrohung"],
  },
  {
    id: "rollback_recovery",
    label: "Rollback & Rückfallkonzept",
    exact: [
      "rollback", "rueckschwenk", "abbruch", "abbruchkriterium", "rueckfall",
      "fallback", "wiederherstellung", "snapshot", "snapshots", "rueckgaengig",
    ],
    morphs: ["rollback", "rueckschwenk", "wiederherstellung", "abbruchkriter"],
  },
  {
    id: "training_enablement",
    label: "Schulung & Fachbereich",
    exact: [
      "schulung", "schulungsplan", "training", "fachbereich", "mitarbeiter",
      "anleitung", "handbuch", "onboarding", "uebergabe", "wissenstransfer",
    ],
    morphs: ["schulung", "fachbereich", "wissenstransfer", "onboarding"],
  },
  {
    id: "reporting_export",
    label: "Reporting & Datenexport",
    exact: [
      "reporting", "bericht", "berichte", "export", "auswertung", "meldeweg",
      "kennzahl", "kennzahlen", "kpi", "bilanz", "stichtag", "aggregat",
    ],
    morphs: ["reporting", "datenexport", "auswertung", "kennzahl"],
  },
  {
    id: "change_release",
    label: "Change-Management & Roadmap",
    exact: [
      "changerequest", "aenderung", "sprint", "review", "phase", "meilenstein",
      "roadmap", "ausblick", "release", "planung", "zeitplan",
    ],
    morphs: ["changerequest", "meilenstein", "roadmap", "zeitplan"],
  },
  {
    id: "audit_traceability",
    label: "Revisionssicherheit & Nachvollziehbarkeit",
    exact: [
      "audittrail", "trail", "nachvollziehbar", "nachvollziehbarkeit",
      "unveraenderlich", "historie", "belegpflicht", "lueckenlos", "nachweisbar",
      "pruefpfad",
    ],
    morphs: ["audittrail", "nachvollzieh", "unveraenderlich", "belegpflicht", "pruefpfad"],
  },
  {
    id: "certificate_lifecycle",
    label: "Zertifikats- & Schlüsselwechsel",
    exact: [
      "zertifikatswechsel", "rotation", "ablaufdatum", "erneuerung",
      "publickey", "pinning", "truststore", "schluesselwechsel",
    ],
    morphs: ["zertifikatswechsel", "schluesselwechsel", "ablaufdatum", "truststore"],
  },
  {
    id: "sla_operations",
    label: "Service-Level & Regelbetrieb",
    exact: [
      "sla", "servicelevel", "wartungsfenster", "regelbetrieb", "betriebsmodell",
      "betriebszeit", "zielverfuegbarkeit", "betriebsvereinbarung", "betrieb",
    ],
    morphs: ["servicelevel", "wartungsfenster", "betriebsmodell", "betriebsvereinbar"],
  },
  {
    id: "terminology_glossary",
    label: "Begriffe & Glossar",
    exact: [
      "glossar", "definition", "abkuerzung", "fachbegriff", "fachbegriffe",
      "bedeutung", "erklaerung",
    ],
    morphs: ["glossar", "fachbegriff", "definition"],
  },

  // --- Biology / Ecology / Tierwelt ---
  {
    id: "cold_adaptation",
    label: "Kälteschutz & Arktis",
    exact: [
      "kaelte", "kalt", "kaelteschutz", "erfrieren", "eiswasser", "frost",
      "waermeisolation", "kaelteisolation", "fell", "talg", "squalen", "waermeverlust", "polar", "arktis",
      "eisbaer", "unterkuehlung", "speckschicht", "blubber", "daemmung",
      "winterfest", "meereis",
    ],
    morphs: ["kaelte", "erfrier", "eiswasser", "waermeverlust", "unterkuehl", "speckschicht"],
  },
  {
    id: "reef_warming",
    label: "Erwärmung & Korallenbleiche",
    exact: [
      "erwaermung", "hitze", "waermestress", "klimawandel", "temperatur",
      "wassertemperatur", "wassertemperaturen", "absterben", "bleiche",
      "ausbleichen", "korallenbleiche", "steinkorallen",
      "zooxanthellen", "meerwasser", "meereserwaermung", "versauerung",
    ],
    morphs: ["erwaerm", "waermestress", "korallenbleich", "zooxanthell", "ausbleich"],
  },
  {
    id: "symbiosis_defense",
    label: "Symbiose & Schutzpartnerschaft",
    exact: [
      "zusammenleben", "partnerschaft", "schutzpartnerschaft", "symbiose",
      "symbiosepartner", "symbioseanemonen", "ektosymbiose", "endosymbiose",
      "nesselzellen", "anemonenfische", "seeanemonen", "clownfisch",
      "clownfische", "mutualismus", "wirtsanemone", "wirtsanemonen",
      "schleimhaut", "fischschleimhaut", "sialinsaeuren", "vernesselung",
      "koexistenz",
    ],
    morphs: ["symbios", "nesselzell", "anemonen", "schleimhaut", "sialinsaeur", "vernessel"],
  },
  {
    id: "foodweb_predation",
    label: "Nahrungsnetz & Räuber-Beute",
    exact: [
      "fressfeind", "fressfeinde", "beute", "nahrung", "nahrungskette",
      "nahrungsnetz", "raeuber", "jagd", "beutetier", "raubtier", "raubfische",
      "raubfischen", "trophie", "spitzenpraedator", "fleischfresser", "pflanzenfresser",
    ],
    morphs: ["fressfeind", "nahrungskett", "nahrungsnetz", "beutetier", "raubtier", "spitzenpraedator"],
  },
  {
    id: "keystone_biodiversity",
    label: "Schlüsselart & Artenvielfalt",
    exact: [
      "schluesselart", "artenvielfalt", "biodiversitaet", "oekosystem",
      "oekosysteme", "gleichgewicht", "zusammenbruch", "kaskade", "oekologisch",
      "nische", "vielfalt",
    ],
    morphs: ["schluesselart", "artenvielfalt", "biodivers", "oekosystem", "zusammenbruch"],
  },
  {
    id: "extinction_conservation",
    label: "Artensterben & Gefährdung",
    exact: [
      "artensterben", "aussterben", "gefaehrdet", "gefaehrdung", "roteliste",
      "bedroht", "population", "rueckgang", "artenschutz", "lebensraumverlust",
    ],
    morphs: ["artensterb", "aussterb", "gefaehrd", "artenschutz", "lebensraumverlust"],
  },
  {
    id: "camouflage_mimicry",
    label: "Tarnung, Warnfärbung & Mimikry",
    exact: [
      "tarnung", "mimikry", "warnfarbe", "warnfaerbung", "warnung", "versteck",
      "farbmuster", "unsichtbar", "nachahmung", "schrecktracht", "aposematismus",
    ],
    morphs: ["tarnung", "mimikry", "warnfaerb", "schrecktracht", "aposemat"],
  },
  {
    id: "migration_navigation",
    label: "Wanderung & Vogelzug",
    exact: [
      "wanderung", "vogelzug", "zugvogel", "zugvoegel", "zugroute", "orientierung",
      "magnetfeld", "herbstzug", "fruehjahrszug", "streckenflug", "langstrecke",
    ],
    morphs: ["wanderung", "vogelzug", "zugroute", "magnetfeld", "streckenflug"],
  },
  {
    id: "hibernation_torpor",
    label: "Winterschlaf & Energiestoffwechsel",
    exact: [
      "winterschlaf", "winterruhe", "stoffwechsel", "herzschlag",
      "koerpertemperatur", "fettreserve", "energiesparen", "torpor", "ueberwintern",
    ],
    morphs: ["winterschlaf", "winterruhe", "stoffwechsel", "koerpertemperatur", "fettreserv", "ueberwinter"],
  },
  {
    id: "alpine_adaptation",
    label: "Hochgebirge & Alpen",
    exact: [
      "alpen", "gebirge", "hochgebirge", "fels", "felsen", "steilhaenge",
      "hoehenlage", "schneegrenze", "klettern", "hufe", "sauerstoff", "gipfel",
    ],
    morphs: ["hochgebirg", "steilhaeng", "schneegrenz", "hoehenlag"],
  },
  {
    id: "savanna_herd",
    label: "Savanne, Herde & Grasland",
    exact: [
      "savanne", "herde", "herden", "steppe", "grasland", "trockenzeit",
      "regenzeit", "rudel", "wachsamkeit", "flucht", "ausdauer",
    ],
    morphs: ["savanne", "grasland", "trockenzeit", "regenzeit", "wachsamkeit"],
  },
  {
    id: "rainforest_canopy",
    label: "Tropischer Regenwald & Kronendach",
    exact: [
      "regenwald", "tropisch", "kronendach", "urwald", "luftfeuchtigkeit",
      "epiphyten", "greifschwanz", "baumbewohner", "unterholz",
    ],
    morphs: ["regenwald", "kronendach", "luftfeucht", "greifschwanz", "baumbewohn"],
  },
  {
    id: "marine_deep_ocean",
    label: "Meer, Tauchen & Unterwasser",
    exact: [
      "meer", "ozean", "tauchen", "kiemen", "flosse", "flossen", "salzwasser",
      "stroemung", "echolot", "schall", "unterwasser", "kueste", "indopazifik",
    ],
    morphs: ["salzwasser", "unterwasser", "indopazifik", "echolot"],
  },
  {
    id: "social_colony",
    label: "Sozialverhalten, Schwarm & Kolonie",
    exact: [
      "kolonie", "schwarm", "sozial", "arbeitsteilung", "kooperation", "waechter",
      "kommunikation", "rangordnung", "familie", "jungtier", "jungtiere",
    ],
    morphs: ["arbeitsteilung", "kooperation", "rangordnung", "sozialverhalt"],
  },
  {
    id: "venom_toxins",
    label: "Gift, Abwehr & Chemie",
    exact: [
      "gift", "giftig", "toxin", "nessel", "stachel", "sekret", "abwehr",
      "laehmung", "alkaloid", "hautgift", "giftdrusen",
    ],
    morphs: ["alkaloid", "hautgift", "nesselgift", "abwehrstoff"],
  },
  {
    id: "reproduction_brood",
    label: "Fortpflanzung & Brutpflege",
    exact: [
      "brutpflege", "nachwuchs", "laich", "geburt", "aufzucht", "paarung",
      "tragezeit", "nest", "fortpflanzung",
    ],
    morphs: ["brutpflege", "fortpflanz", "tragezeit", "nachwuchs"],
  },
  {
    id: "sensory_hunting",
    label: "Sinnesleistung & Jagdtechnik",
    exact: [
      "geruchssinn", "sehkraft", "gehoer", "sprint", "geschwindigkeit",
      "hinterhalt", "lauerjagd", "krallen",
    ],
    morphs: ["geruchssinn", "lauerjagd", "sinnesleist", "geschwindigkeit"],
  },
  {
    id: "diet_foraging",
    label: "Ernährung & Nahrungssuche",
    exact: [
      "ernaehrung", "zooplankton", "algen", "blaetter", "insekten", "aasfresser",
      "verdauung", "pilzzucht", "nektar",
    ],
    morphs: ["ernaehrung", "zooplankton", "aasfresser", "verdauung", "pilzzucht"],
  },
  {
    id: "climate_shift",
    label: "Klimawandel & Lebensraumwandel",
    exact: [
      "treibhausgas", "schmelzen", "gletscher", "duerre", "verschiebung",
      "anpassungsdruck", "erhitzung", "polarschmelze",
    ],
    morphs: ["treibhaus", "anpassungsdruck", "polarschmelz", "klimaerwaerm"],
  },
  {
    id: "island_invasive",
    label: "Invasive Arten & Konkurrenz",
    exact: [
      "invasiv", "invasive", "neozoon", "konkurrenz", "verdraengung",
      "eingeschleppt", "massenvermehrung",
    ],
    morphs: ["verdraeng", "eingeschleppt", "massenvermehr", "neozoon"],
  },
  {
    id: "flight_gliding",
    label: "Flug, Gleiten & Aerodynamik",
    exact: [
      "flug", "fliegen", "spannweite", "thermik", "segelflug", "gleitflug",
      "gefieder", "federn", "schwinge",
    ],
    morphs: ["spannweite", "segelflug", "gleitflug", "gefieder"],
  },
  {
    id: "anatomy_morphology",
    label: "Körperbau & Anpassungsmerkmale",
    exact: [
      "koerperbau", "schnabel", "zaehne", "panzer", "schuppen", "tentakel",
      "knochen", "wirbel", "koerperlaenge",
    ],
    morphs: ["koerperbau", "koerperlaeng", "tentakel", "anpassungsmerkmal"],
  },
];

const CONCEPT_BY_ID = new Map(SEMANTIC_CONCEPTS.map((c) => [c.id, c]));

// Precomputed concept lookup structures + process-wide word->concepts memoization
const CONCEPT_EXACT_INDEX = new Map();
const CONCEPT_STEM_INDEX = new Map();
const CONCEPT_BUCKET_BY_CHAR = new Map();
const CONCEPT_MORPH_MAP = new Map(); // morph -> conceptId[]

for (const concept of SEMANTIC_CONCEPTS) {
  for (const term of concept.exact) {
    let exactList = CONCEPT_EXACT_INDEX.get(term);
    if (!exactList) {
      exactList = [];
      CONCEPT_EXACT_INDEX.set(term, exactList);
    }
    if (!exactList.includes(concept.id)) exactList.push(concept.id);

    if (term.length >= 6) {
      const st = stemDe(term);
      let stemList = CONCEPT_STEM_INDEX.get(st);
      if (!stemList) {
        stemList = [];
        CONCEPT_STEM_INDEX.set(st, stemList);
      }
      if (!stemList.includes(concept.id)) stemList.push(concept.id);
    }

    const bucketKey = deUmlautExpanded(term).slice(0, 3);
    let bucket = CONCEPT_BUCKET_BY_CHAR.get(bucketKey);
    if (!bucket) {
      bucket = [];
      CONCEPT_BUCKET_BY_CHAR.set(bucketKey, bucket);
    }
    bucket.push({ id: concept.id, term });
  }
  if (concept.morphs) {
    for (const m of concept.morphs) {
      if (m.length < 6) continue;
      let list = CONCEPT_MORPH_MAP.get(m);
      if (!list) {
        list = [];
        CONCEPT_MORPH_MAP.set(m, list);
      }
      if (!list.includes(concept.id)) list.push(concept.id);
    }
  }
}

const ALL_MORPH_ENTRIES = [...CONCEPT_MORPH_MAP.entries()];
const MORPH_COMBINED_RX = ALL_MORPH_ENTRIES.length
  ? new RegExp(
      ALL_MORPH_ENTRIES.map(([m]) => m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .sort((a, b) => b.length - a.length)
        .join("|")
    )
  : null;

const WORD_CONCEPT_CACHE = new Map();

function classifyWordConcepts(word) {
  if (!word || word.length < 2 || STOPWORDS.has(word)) return [];
  const cached = WORD_CONCEPT_CACHE.get(word);
  if (cached !== undefined) return cached;

  const matchedIds = new Set(CONCEPT_EXACT_INDEX.get(word) || []);
  if (word.length >= 6) {
    const stemHits = CONCEPT_STEM_INDEX.get(stemDe(word));
    if (stemHits) {
      for (const id of stemHits) matchedIds.add(id);
    }
  }
  if (word.length >= 4) {
    const bucketKey = deUmlautExpanded(word).slice(0, 3);
    const bucket = CONCEPT_BUCKET_BY_CHAR.get(bucketKey);
    if (bucket) {
      for (let i = 0; i < bucket.length; i++) {
        const entry = bucket[i];
        if (matchedIds.has(entry.id)) continue;
        if (wordsMatch(word, entry.term)) {
          matchedIds.add(entry.id);
        }
      }
    }
  }
  if (word.length >= 6 && MORPH_COMBINED_RX && MORPH_COMBINED_RX.test(word)) {
    for (let i = 0; i < ALL_MORPH_ENTRIES.length; i++) {
      const [m, cIds] = ALL_MORPH_ENTRIES[i];
      if (word.includes(m)) {
        for (let k = 0; k < cIds.length; k++) matchedIds.add(cIds[k]);
      }
    }
  }

  const result = matchedIds.size > 0 ? [...matchedIds] : [];
  WORD_CONCEPT_CACHE.set(word, result);
  return result;
}

const RETRIEVAL_INDEX_CACHE = new WeakMap();

function prepareRetrievalArticle(rawInput) {
  if (rawInput && typeof rawInput === "object") {
    const existing = articleIndexCache.get(rawInput);
    if (existing) return existing;
  }

  let artObj;
  if (typeof rawInput === "string") {
    const { meta, body } = parseFrontmatter(rawInput);
    const title = meta.title || extractHeadingTitle(body) || "Artikel";
    const slug = meta.slug || slugifyTitle(title);
    const category = meta.category || "konzept";
    artObj = {
      slug,
      title,
      category,
      habitat: meta.habitat || "",
      group: meta.habitat || "",
      status: meta.status || "",
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      source_file: meta.source_file || `raw/${slug}.md`,
      rel_path: meta.rel_path || `wiki/${categoryDir(category)}/${slug}.md`,
      summary: meta.summary || "",
      key_points: [],
      body,
    };
  } else if (
    rawInput &&
    typeof rawInput === "object" &&
    typeof rawInput.body !== "string" &&
    (typeof rawInput.markdown === "string" || typeof rawInput.raw === "string" || typeof rawInput.rawMarkdown === "string")
  ) {
    const md = rawInput.markdown ?? rawInput.rawMarkdown ?? rawInput.raw;
    const { meta, body } = parseFrontmatter(md);
    const title = rawInput.title || meta.title || extractHeadingTitle(body) || rawInput.slug || "Artikel";
    const slug = rawInput.slug || meta.slug || slugifyTitle(title);
    const category = rawInput.category || meta.category || "konzept";
    artObj = {
      ...rawInput,
      slug,
      title,
      category,
      habitat: rawInput.habitat ?? meta.habitat ?? "",
      group: rawInput.group ?? rawInput.habitat ?? meta.habitat ?? "",
      status: rawInput.status ?? meta.status ?? "",
      tags: Array.isArray(rawInput.tags) ? rawInput.tags : (Array.isArray(meta.tags) ? meta.tags : []),
      source_file: rawInput.source_file || meta.source_file || `raw/${slug}.md`,
      rel_path: rawInput.rel_path || meta.rel_path || `wiki/${categoryDir(category)}/${slug}.md`,
      summary: rawInput.summary || meta.summary || "",
      key_points: Array.isArray(rawInput.key_points) ? rawInput.key_points : [],
      body,
    };
  } else {
    const src = rawInput && typeof rawInput === "object" ? rawInput : {};
    const title = src.title || extractHeadingTitle(src.body || "") || src.slug || "Artikel";
    const slug = src.slug || slugifyTitle(title);
    const category = src.category || "konzept";
    artObj = {
      ...src,
      slug,
      title,
      category,
      habitat: src.habitat || "",
      group: src.group || src.habitat || "",
      status: src.status || "",
      tags: Array.isArray(src.tags) ? src.tags : [],
      source_file: src.source_file || `raw/${slug}.md`,
      rel_path: src.rel_path || `wiki/${categoryDir(category)}/${slug}.md`,
      summary: src.summary || "",
      key_points: Array.isArray(src.key_points) ? src.key_points : [],
      body: typeof src.body === "string" ? src.body : "",
    };
  }

  const keyPoints = Array.isArray(artObj.key_points) ? artObj.key_points : [];
  const searchableBody = [artObj.summary, ...keyPoints, artObj.body].filter(Boolean).join("\n");
  const snippetBody = artObj.body || [artObj.summary, ...keyPoints].filter(Boolean).join("\n");
  const wikilinks = Array.isArray(artObj.wikilinks)
    ? artObj.wikilinks
    : Array.isArray(artObj.related) && artObj.related.length > 0
      ? artObj.related
      : extractWikilinks(searchableBody);

  const normTitle = normalize(artObj.title);
  const normBody = normalize(searchableBody);
  const titleWords = [...new Set([...(normTitle.match(/[a-z0-9]{2,}/g) || []), ...artObj.slug.split("-").filter(Boolean)])];
  const bodyWordsRawAll = normBody.match(/[a-z0-9]{2,}/g) || [];
  const bodyWords = [...new Set(bodyWordsRawAll)];
  const bodyContentWordsRaw = bodyWordsRawAll.filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  const tagWords = [...new Set(artObj.tags.flatMap((t) => normalize(t).match(/[a-z0-9]{2,}/g) || []))];
  const summaryContentWordsRaw = artObj.summary
    ? (normalize(artObj.summary).match(/[a-z0-9]{3,}/g) || []).filter((w) => !STOPWORDS.has(w))
    : [];
  const inlineWikilinks = extractWikilinks(searchableBody);

  return {
    slug: artObj.slug,
    title: artObj.title,
    category: artObj.category,
    habitat: artObj.habitat,
    group: artObj.group || artObj.habitat || "",
    status: String(artObj.status || "").trim(),
    tags: artObj.tags,
    source_file: artObj.source_file,
    rel_path: artObj.rel_path,
    summary: artObj.summary || "",
    wikilinks,
    inlineWikilinks,
    body: searchableBody,
    snippetBody,
    normTitle,
    titleWords,
    titleWordSet: new Set(titleWords),
    bodyWords,
    bodyContentWordsRaw,
    summaryContentWordsRaw,
    bodyWordSet: new Set(bodyWords),
    tagWords,
    tagWordSet: new Set(tagWords),
  };
}

function getCorpusRetrievalCache(articles) {
  const rawList = Array.isArray(articles) ? articles : [];
  if (Array.isArray(articles)) {
    const cached = RETRIEVAL_INDEX_CACHE.get(articles);
    if (cached && cached.rawLength === rawList.length) {
      return cached;
    }
  }
  const entry = {
    rawLength: rawList.length,
    rawList,
    preparedAll: rawList.map(prepareRetrievalArticle),
    vocabByCat: new Map(),
    keywordByCat: new Map(),
    vectorByCat: new Map(),
    graphByCat: new Map(),
    articleConcepts: new Map(),
    snippetCache: new Map(),
  };
  if (Array.isArray(articles)) {
    RETRIEVAL_INDEX_CACHE.set(articles, entry);
  }
  return entry;
}

function getFilteredWithVocab(cache, category) {
  const catKey = category || "";
  const existing = cache.vocabByCat.get(catKey);
  if (existing) return existing;

  const filtered = filterArticlesByCategory(cache.preparedAll, catKey);
  const corpusWordSet = new Set();
  const corpusStemSet = new Set();
  const corpusWordList = [];
  for (const art of filtered) {
    for (const w of art.titleWords) {
      if (!corpusWordSet.has(w)) {
        corpusWordSet.add(w);
        corpusWordList.push(w);
        if (w.length >= 6) corpusStemSet.add(stemDe(w));
      }
    }
    for (const w of art.tagWords) {
      if (!corpusWordSet.has(w)) {
        corpusWordSet.add(w);
        corpusWordList.push(w);
        if (w.length >= 6) corpusStemSet.add(stemDe(w));
      }
    }
    for (const w of art.bodyWords) {
      if (!corpusWordSet.has(w)) {
        corpusWordSet.add(w);
        corpusWordList.push(w);
        if (w.length >= 6) corpusStemSet.add(stemDe(w));
      }
    }
  }
  const anchoredConcepts = new Set();
  for (const cId of CONCEPT_BY_ID.keys()) {
    if (isConceptAnchoredInCorpus(cId, corpusWordSet)) {
      anchoredConcepts.add(cId);
    }
  }
  const bundle = { filtered, corpusWordSet, corpusStemSet, corpusWordList, anchoredConcepts };
  cache.vocabByCat.set(catKey, bundle);
  return bundle;
}

function filterArticlesByCategory(preparedAll, category) {
  const cleanCat = typeof category === "string" ? category.trim() : "";
  if (!cleanCat) return preparedAll;
  const normCat = normalize(cleanCat);
  return preparedAll.filter(
    (a) =>
      a.category === cleanCat ||
      normalize(a.habitat) === normCat ||
      normalize(a.group) === normCat
  );
}

function normalizeRetrievalOptions(limitOrOptions) {
  const isOpts = Boolean(limitOrOptions && typeof limitOrOptions === "object");
  const rawLimit = isOpts ? limitOrOptions.limit : limitOrOptions;
  const limit = Math.min(Math.max(Number(rawLimit) || 5, 1), 15);
  const category = isOpts && typeof limitOrOptions.category === "string" ? limitOrOptions.category.trim() : "";
  return { limit, category };
}

function getAllNormalizedWords(text) {
  return normalize(text).match(/[a-z0-9]{2,}/g) || [];
}

function getConceptWeightsForWords(words, weightMultiplier = 1, targetMap = new Map()) {
  const wordCounts = new Map();
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (!w || w.length < 2 || STOPWORDS.has(w)) continue;
    wordCounts.set(w, (wordCounts.get(w) || 0) + 1);
  }
  for (const [w, count] of wordCounts.entries()) {
    const cIds = classifyWordConcepts(w);
    if (!cIds.length) continue;
    const add = count * weightMultiplier;
    for (let i = 0; i < cIds.length; i++) {
      const cId = cIds[i];
      targetMap.set(cId, (targetMap.get(cId) || 0) + add);
    }
  }
  return targetMap;
}

function isConceptAnchoredInCorpus(cId, corpusWordSet) {
  const c = CONCEPT_BY_ID.get(cId);
  if (!c || !corpusWordSet) return false;
  let exactHits = 0;
  for (const term of c.exact) {
    if (corpusWordSet.has(term)) {
      if (term.length >= 9) return true;
      exactHits += 1;
      if (exactHits >= 2) return true;
    }
  }
  return false;
}

function tokenMatchesAnchoredConcept(tok, vocabBundle) {
  if (vocabBundle && vocabBundle.anchoredConcepts) {
    const cIds = classifyWordConcepts(tok);
    return cIds.some((cId) => vocabBundle.anchoredConcepts.has(cId));
  }
  const cIds = classifyWordConcepts(tok);
  return cIds.some((cId) => isConceptAnchoredInCorpus(cId, vocabBundle?.corpusWordSet));
}

const QUERY_META_NOUNS = new Set([
  "uebersicht",
  "zusammenfassung",
  "vergleich",
  "erklaerung",
  "frage",
  "fragen",
  "beispiel",
  "beispiele",
  "analyse",
  "liste",
  "tabelle",
  "details",
  "infos",
  "informationen",
  "fakten",
  "antwort",
  "check",
  "pruefung",
  "hintergrund",
  "ursache",
  "ursachen",
  "folgen",
  "unterschied",
  "unterschiede",
  "vorteile",
  "nachteile",
  "status",
  "daten",
  "werte",
  "zahlen",
  "quelle",
  "quellen",
  "dokument",
  "dokumente",
  "artikel",
  "inhalt",
  "thema",
  "themen",
  "overview",
  "summary",
  "comparison",
  "facts",
]);

function hasUnknownCoreNoun(query, tokens, vocabBundle) {
  const { filtered, corpusWordSet, corpusStemSet, corpusWordList } = vocabBundle;
  if (!tokens.length || !filtered.length) return false;

  // Extract capitalized surface tokens (split hyphens like "Krypto-Wallet")
  const rawParts = String(query || "").match(/[\p{L}\p{N}]+/gu) || [];
  const capitalizedNorms = new Set();
  for (const part of rawParts) {
    if (/^\p{Lu}/u.test(part)) {
      capitalizedNorms.add(normalize(part));
    }
  }
  const hasAnyCapitalizedCore = [...capitalizedNorms].some(
    (n) => n.length >= 4 && !STOPWORDS.has(n) && !QUERY_META_NOUNS.has(n)
  );

  for (const tok of tokens) {
    const isCapitalized = capitalizedNorms.has(tok);
    const minLen = hasAnyCapitalizedCore && isCapitalized ? 4 : 5;
    if (tok.length < minLen || STOPWORDS.has(tok) || QUERY_META_NOUNS.has(tok)) continue;
    const isCoreCandidate = hasAnyCapitalizedCore ? isCapitalized : true;
    if (!isCoreCandidate) continue;

    if (corpusWordSet.has(tok)) continue;
    if (tok.length >= 6 && corpusStemSet?.has(stemDe(tok))) continue;
    if (tokenMatchesAnchoredConcept(tok, vocabBundle)) continue;
    if (!matchesWordSet(corpusWordSet, corpusWordList, tok)) {
      return true;
    }
  }
  return false;
}

function extractCharTrigrams(tokens) {
  const counts = new Map();
  for (const tok of tokens) {
    if (tok.length < 4 || STOPWORDS.has(tok)) continue;
    const padded = `_${tok}_`;
    for (let i = 0; i <= padded.length - 3; i++) {
      const tri = padded.slice(i, i + 3);
      counts.set(tri, (counts.get(tri) || 0) + 1);
    }
  }
  return counts;
}

function l2Norm(vec) {
  let sum = 0;
  for (const v of vec.values()) sum += v * v;
  return Math.sqrt(sum);
}

function cosineSimilarityMaps(vecA, normA, vecB, normB) {
  if (!normA || !normB || !vecA.size || !vecB.size) return 0;
  const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA];
  let dot = 0;
  for (const [k, v] of smaller.entries()) {
    const bv = larger.get(k);
    if (bv !== undefined) dot += v * bv;
  }
  const cos = dot / (normA * normB);
  return Math.max(0, Math.min(1, cos));
}

function getLexicalFieldTokens(art) {
  const titleSet = art.titleWordSet;
  const tagSet = art.tagWordSet;
  const summaryWords =
    art.summaryContentWordsRaw ||
    getAllNormalizedWords(art.summary || "").filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  const summarySet = new Set(summaryWords);
  const bodyRaw =
    art.bodyContentWordsRaw ||
    getAllNormalizedWords(art.body || "").filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  return { titleSet, tagSet, summarySet, summaryWords, bodyRaw };
}

function lexicalWordMatchesQuery(docWord, queryTok, queryStem) {
  if (docWord === queryTok) return true;
  if (docWord.length >= 6 && queryTok.length >= 6 && stemDe(docWord) === queryStem) {
    return true;
  }
  return false;
}

const STEM_CACHE = new Map();
function fastStemDe(w) {
  if (w.length < 6) return w;
  let s = STEM_CACHE.get(w);
  if (s === undefined) {
    s = stemDe(w);
    STEM_CACHE.set(w, s);
  }
  return s;
}

function fastMatchesWordSet(wordSet, wordList, tok) {
  if (wordSet.has(tok)) return true;
  return matchesWordSet(wordSet, wordList, tok);
}

function getKeywordIndex(cache, category) {
  const catKey = category || "";
  const existing = cache.keywordByCat.get(catKey);
  if (existing) return existing;

  const { filtered } = getFilteredWithVocab(cache, catKey);
  const docData = filtered.map((art) => {
    const { titleSet, tagSet, summarySet, summaryWords, bodyRaw } = getLexicalFieldTokens(art);
    const stemCounts = new Map();
    const rawSet = new Set();

    const addUniqueWord = (w, weight) => {
      rawSet.add(w);
      const st = fastStemDe(w);
      stemCounts.set(st, (stemCounts.get(st) || 0) + weight);
    };

    for (let i = 0; i < art.titleWords.length; i++) {
      const w = art.titleWords[i];
      if (w.length >= 3 && !STOPWORDS.has(w)) addUniqueWord(w, 3.0);
    }
    for (let i = 0; i < art.tagWords.length; i++) {
      const w = art.tagWords[i];
      if (w.length >= 3 && !STOPWORDS.has(w)) addUniqueWord(w, 2.0);
    }
    for (let i = 0; i < summaryWords.length; i++) addUniqueWord(summaryWords[i], 1.8);

    const bodyCounts = new Map();
    for (let i = 0; i < bodyRaw.length; i++) {
      const w = bodyRaw[i];
      bodyCounts.set(w, (bodyCounts.get(w) || 0) + 1);
    }
    for (const [w, cnt] of bodyCounts.entries()) {
      addUniqueWord(w, cnt);
    }

    return {
      art,
      titleSet,
      tagSet,
      summarySet,
      rawSet,
      stemCounts,
    };
  });

  const built = { filtered, total: filtered.length, docData };
  cache.keywordByCat.set(catKey, built);
  return built;
}

/**
 * 1. Pure lexical TF-IDF / token-match search (NO semantic concept expansion, NO graph hops).
 */
export function searchKeywordCorpus(articles, query, limitOrOptions = 5) {
  const { limit, category } = normalizeRetrievalOptions(limitOrOptions);
  const tokens = tokenize(query);
  if (!tokens.length) return [];

  const cache = getCorpusRetrievalCache(articles);
  const vocabBundle = getFilteredWithVocab(cache, category);
  const { total, docData } = getKeywordIndex(cache, category);
  if (!total) return [];

  if (hasUnknownCoreNoun(query, tokens, vocabBundle)) {
    return [];
  }

  // Document frequency per query token (exact or stemDe)
  const docFreq = new Map();
  for (const qTok of tokens) {
    const qStem = qTok.length >= 6 ? stemDe(qTok) : qTok;
    let df = 0;
    for (const d of docData) {
      if (d.rawSet.has(qTok) || d.stemCounts.has(qStem)) {
        df += 1;
      }
    }
    docFreq.set(qTok, df);
  }

  const scored = [];
  for (const d of docData) {
    const { art } = d;
    const matchedTokens = [];
    let tfidfSum = 0;
    let titleMatchCount = 0;

    for (const qTok of tokens) {
      const qStem = qTok.length >= 6 ? stemDe(qTok) : qTok;
      const inRaw = d.rawSet.has(qTok);
      const tfWeight = d.stemCounts.get(qStem) || 0;
      if (!inRaw && tfWeight <= 0) continue;

      // Double-check strict lexical match
      const exactTitleHit =
        d.titleSet.has(qTok) ||
        art.titleWords.some((w) => lexicalWordMatchesQuery(w, qTok, qStem));
      if (exactTitleHit) titleMatchCount += 1;

      const df = docFreq.get(qTok) || 1;
      const idf = Math.log((total + 1) / (df + 0.5)) + 0.5;
      const effectiveTf = 1 + Math.log(Math.max(1, tfWeight));
      const exactBonus = inRaw ? 1.15 : 1.0;

      tfidfSum += effectiveTf * idf * exactBonus;
      matchedTokens.push(qTok);
    }

    if (matchedTokens.length === 0) continue;

    const coverage = matchedTokens.length / tokens.length;
    const finalScore = tfidfSum * (0.55 + 0.45 * coverage) + titleMatchCount * 2.5;

    scored.push({
      art,
      matchedTokens,
      score: Number(finalScore.toFixed(2)),
    });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map(({ art, matchedTokens, score }) => {
    const snipKey = `${art.slug}|${matchedTokens.join(",")}`;
    let snippet = cache.snippetCache.get(snipKey);
    if (snippet === undefined) {
      snippet = extractSnippet(art.snippetBody, matchedTokens);
      cache.snippetCache.set(snipKey, snippet);
    }
    return {
      slug: art.slug,
      title: art.title,
      category: art.category,
      habitat: art.habitat,
      group: art.group,
      status: art.status,
      wikilink: `[[${art.slug}|${art.title}]]`,
      rel_path: art.rel_path,
      source_file: art.source_file,
      snippet: snippet || art.summary,
      matched_tokens: matchedTokens,
      score,
      mode: "keyword",
      explanation: `Direkte Stichworttreffer (${matchedTokens.length}/${tokens.length}): ${matchedTokens.join(", ")}`,
    };
  });
}

function getVectorIndex(cache, category) {
  const catKey = category || "";
  const existing = cache.vectorByCat.get(catKey);
  if (existing) return existing;

  const vocabBundle = getFilteredWithVocab(cache, catKey);
  const { filtered } = vocabBundle;
  const total = filtered.length;
  const docConceptDf = new Map();
  const docTokenDf = new Map();
  const docTrigramDf = new Map();

  const docs = filtered.map((art) => {
    const titleTokens = art.titleWords.filter((w) => w.length >= 3 && !STOPWORDS.has(w));
    const tagTokens = art.tagWords.filter((w) => w.length >= 3 && !STOPWORDS.has(w));
    const summaryTokens =
      art.summaryContentWordsRaw ||
      getAllNormalizedWords(art.summary || "").filter((w) => w.length >= 3 && !STOPWORDS.has(w));
    const bodyTokens =
      art.bodyContentWordsRaw ||
      getAllNormalizedWords(art.body || "").filter((w) => w.length >= 3 && !STOPWORDS.has(w));

    const rawConcepts = new Map();
    getConceptWeightsForWords(titleTokens, 3.0, rawConcepts);
    getConceptWeightsForWords(tagTokens, 2.2, rawConcepts);
    getConceptWeightsForWords(summaryTokens, 1.8, rawConcepts);
    getConceptWeightsForWords(bodyTokens, 1.0, rawConcepts);

    const rawStems = new Map();
    const addStem = (w, weight) => {
      const st = w.length >= 5 ? fastStemDe(w) : w;
      rawStems.set(st, (rawStems.get(st) || 0) + weight);
    };
    for (let i = 0; i < titleTokens.length; i++) addStem(titleTokens[i], 5.0);
    for (let i = 0; i < tagTokens.length; i++) addStem(tagTokens[i], 2.5);
    for (let i = 0; i < summaryTokens.length; i++) addStem(summaryTokens[i], 1.8);
    const bodyCounts = new Map();
    for (let i = 0; i < bodyTokens.length; i++) {
      const bw = bodyTokens[i];
      bodyCounts.set(bw, (bodyCounts.get(bw) || 0) + 1);
    }
    for (const [bw, cnt] of bodyCounts.entries()) {
      addStem(bw, cnt);
    }

    // Extract char-trigrams over title/tag/summary + top unique long body tokens (keeps cold build <100ms)
    const uniqueTriSet = new Set();
    for (let i = 0; i < titleTokens.length; i++) if (titleTokens[i].length >= 4) uniqueTriSet.add(titleTokens[i]);
    for (let i = 0; i < tagTokens.length; i++) if (tagTokens[i].length >= 4) uniqueTriSet.add(tagTokens[i]);
    for (let i = 0; i < summaryTokens.length; i++) if (summaryTokens[i].length >= 5) uniqueTriSet.add(summaryTokens[i]);
    let bodyTriCount = 0;
    for (let i = 0; i < art.bodyWords.length && bodyTriCount < 80; i++) {
      const bw = art.bodyWords[i];
      if (bw.length >= 6 && !STOPWORDS.has(bw)) {
        uniqueTriSet.add(bw);
        bodyTriCount += 1;
      }
    }
    const rawTrigrams = extractCharTrigrams([...uniqueTriSet]);

    for (const cId of rawConcepts.keys()) {
      docConceptDf.set(cId, (docConceptDf.get(cId) || 0) + 1);
    }
    for (const st of rawStems.keys()) {
      docTokenDf.set(st, (docTokenDf.get(st) || 0) + 1);
    }
    for (const tri of rawTrigrams.keys()) {
      docTrigramDf.set(tri, (docTrigramDf.get(tri) || 0) + 1);
    }

    return { art, rawConcepts, rawStems, rawTrigrams };
  });

  // Build weighted L2-normalized vectors for each document
  const docVectors = docs.map((d) => {
    const cVec = new Map();
    let docMaxConcept = 0;
    for (const [cId, tf] of d.rawConcepts.entries()) {
      const df = docConceptDf.get(cId) || 1;
      const idf = Math.log((total + 1) / (df + 0.5)) + 0.6;
      const val = (1 + Math.log(tf)) * idf;
      cVec.set(cId, val);
      if (val > docMaxConcept) docMaxConcept = val;
    }
    const tVec = new Map();
    for (const [st, tf] of d.rawStems.entries()) {
      const df = docTokenDf.get(st) || 1;
      const idf = Math.log((total + 1) / (df + 0.5)) + 0.5;
      tVec.set(st, (1 + Math.log(tf)) * idf);
    }
    const gVec = new Map();
    for (const [tri, tf] of d.rawTrigrams.entries()) {
      const df = docTrigramDf.get(tri) || 1;
      const idf = Math.log((total + 1) / (df + 0.5)) + 0.25;
      gVec.set(tri, (1 + Math.log(tf)) * idf);
    }
    return {
      art: d.art,
      rawConcepts: d.rawConcepts,
      cVec,
      cNorm: l2Norm(cVec),
      docMaxConcept,
      tVec,
      tNorm: l2Norm(tVec),
      gVec,
      gNorm: l2Norm(gVec),
    };
  });

  const built = {
    vocabBundle,
    total,
    docConceptDf,
    docTokenDf,
    docTrigramDf,
    docVectors,
  };
  cache.vectorByCat.set(catKey, built);
  return built;
}

/**
 * 2. Semantic Concept + Char-Trigram + TF-IDF Cosine Similarity Vector Search.
 */
export function searchVectorCorpus(articles, query, limitOrOptions = 5) {
  const { limit, category } = normalizeRetrievalOptions(limitOrOptions);
  const tokens = tokenize(query);
  if (!tokens.length) return [];

  const cache = getCorpusRetrievalCache(articles);
  const vecIndex = getVectorIndex(cache, category);
  const { vocabBundle, total, docConceptDf, docTokenDf, docTrigramDf, docVectors } = vecIndex;
  if (!total) return [];

  // Critical Negative-Trap Guardrail: unseen core nouns must never be rescued by trigrams or filler words
  if (hasUnknownCoreNoun(query, tokens, vocabBundle)) {
    return [];
  }

  // Build query vectors
  const queryAllWords = getAllNormalizedWords(query).filter((w) => w.length >= 2 && !STOPWORDS.has(w));
  const qRawConcepts = getConceptWeightsForWords(queryAllWords, 1.5, new Map());
  const qConceptVec = new Map();
  for (const [cId, tf] of qRawConcepts.entries()) {
    const df = docConceptDf.get(cId) || 0;
    if (df === 0) continue; // concept not represented in active corpus
    const idf = Math.log((total + 1) / (df + 0.5)) + 0.6;
    qConceptVec.set(cId, (1 + Math.log(tf)) * idf);
  }
  const qConceptNorm = l2Norm(qConceptVec);

  const qTokenVec = new Map();
  for (const tok of tokens) {
    const st = tok.length >= 5 ? stemDe(tok) : tok;
    const df = docTokenDf.get(st) || 0;
    const idf = Math.log((total + 1) / (df + 0.5)) + 0.5;
    qTokenVec.set(st, (qTokenVec.get(st) || 0) + idf);
  }
  const qTokenNorm = l2Norm(qTokenVec);

  const qRawTrigrams = extractCharTrigrams(tokens);
  const qTrigramVec = new Map();
  for (const [tri, tf] of qRawTrigrams.entries()) {
    const df = docTrigramDf.get(tri) || 0;
    const idf = Math.log((total + 1) / (df + 0.5)) + 0.25;
    qTrigramVec.set(tri, (1 + Math.log(tf)) * idf);
  }
  const qTrigramNorm = l2Norm(qTrigramVec);

  const hasQueryConcepts = qConceptNorm > 0;
  let qConceptWeightSum = 0;
  for (const v of qConceptVec.values()) qConceptWeightSum += v;
  const scored = [];

  for (const dv of docVectors) {
    const cosC = hasQueryConcepts ? cosineSimilarityMaps(qConceptVec, qConceptNorm, dv.cVec, dv.cNorm) : 0;
    const cosT = cosineSimilarityMaps(qTokenVec, qTokenNorm, dv.tVec, dv.tNorm);
    const cosG = cosineSimilarityMaps(qTrigramVec, qTrigramNorm, dv.gVec, dv.gNorm);

    // Concept subspace recall relative to the document's primary theme (avoids penalizing rich multi-topic docs)
    let effectiveCosC = cosC;
    if (hasQueryConcepts && cosC > 0 && dv.cVec.size > 0) {
      const docMaxConcept = dv.docMaxConcept;
      let focusWeighted = 0;
      for (const [cId, qW] of qConceptVec.entries()) {
        const dW = dv.cVec.get(cId) || 0;
        if (dW > 0 && docMaxConcept > 0) {
          focusWeighted += qW * Math.min(1, dW / (docMaxConcept * 0.55));
        }
      }
      const queryConceptFocus = qConceptWeightSum > 0 ? focusWeighted / qConceptWeightSum : 0;
      effectiveCosC = Math.min(1, 0.25 * cosC + 0.75 * queryConceptFocus);
    }

    // Multi-view unit-normalized embedding cosine similarity
    const similarity = hasQueryConcepts
      ? Math.min(1, 0.76 * effectiveCosC + 0.18 * cosT + 0.06 * cosG)
      : Math.min(1, 0.72 * cosT + 0.28 * cosG);

    if (similarity < 0.16) continue;

    scored.push({
      dv,
      similarity,
      score: Number((similarity * 100).toFixed(1)),
      similarityPct: Math.round(similarity * 100),
    });
  }

  scored.sort((a, b) => b.similarity - a.similarity || b.score - a.score);
  return scored.slice(0, limit).map(({ dv, similarity, score, similarityPct }) => {
    const matchedConcepts = [];
    for (const cId of qConceptVec.keys()) {
      if (dv.cVec.has(cId)) {
        const label = CONCEPT_BY_ID.get(cId)?.label || cId;
        matchedConcepts.push(label);
      }
    }

    const matchedTokens = tokens.filter(
      (tok) =>
        dv.art.titleWordSet.has(tok) ||
        dv.art.tagWordSet.has(tok) ||
        dv.art.bodyWordSet.has(tok) ||
        fastMatchesWordSet(dv.art.titleWordSet, dv.art.titleWords, tok) ||
        fastMatchesWordSet(dv.art.tagWordSet, dv.art.tagWords, tok) ||
        fastMatchesWordSet(dv.art.bodyWordSet, dv.art.bodyWords, tok)
    );

    const snippetSeedTokens = [...matchedTokens];
    for (const cId of qConceptVec.keys()) {
      if (!dv.cVec.has(cId)) continue;
      const concept = CONCEPT_BY_ID.get(cId);
      if (concept) {
        for (const term of concept.exact.slice(0, 6)) {
          if (dv.art.bodyWordSet.has(term) || dv.art.titleWordSet.has(term)) {
            snippetSeedTokens.push(term);
          }
        }
      }
    }

    const uniqueSeedTokens = [...new Set(snippetSeedTokens)];
    const snipKey = `${dv.art.slug}|${uniqueSeedTokens.join(",")}`;
    let snippet = cache.snippetCache.get(snipKey);
    if (snippet === undefined) {
      snippet = extractSnippet(dv.art.snippetBody, uniqueSeedTokens);
      cache.snippetCache.set(snipKey, snippet);
    }
    const explanation = matchedConcepts.length > 0
      ? `Semantische Ähnlichkeit ${similarityPct} % über Thema: ${matchedConcepts.slice(0, 3).join(", ")}`
      : `Vektor-Ähnlichkeit ${similarityPct} % über Wortstämme & Teilwörter`;

    return {
      slug: dv.art.slug,
      title: dv.art.title,
      category: dv.art.category,
      habitat: dv.art.habitat,
      group: dv.art.group,
      status: dv.art.status,
      wikilink: `[[${dv.art.slug}|${dv.art.title}]]`,
      rel_path: dv.art.rel_path,
      source_file: dv.art.source_file,
      snippet: snippet || dv.art.summary,
      matched_tokens: matchedTokens,
      score,
      similarity: Number(similarity.toFixed(4)),
      similarityPct,
      matchedConcepts,
      mode: "vector",
      explanation,
    };
  });
}

function getGraphIndex(cache, category) {
  const catKey = category || "";
  const existing = cache.graphByCat.get(catKey);
  if (existing) return existing;

  const vocabBundle = getFilteredWithVocab(cache, catKey);
  const { filtered } = vocabBundle;
  const { rawList, preparedAll } = cache;

  // Build slug/title maps across active filtered corpus
  const slugMap = new Map();
  const slugSet = new Set();
  const titleToSlug = new Map();
  for (const art of filtered) {
    slugMap.set(art.slug, art);
    slugSet.add(art.slug);
    titleToSlug.set(normalize(art.title).replace(/\s+/g, " ").trim(), art.slug);
  }

  // Extract full bidirectional adjacency (related + inline [[slug]] in body + prepared.wikilinks)
  const forwardAdj = new Map();
  const biAdj = new Map();
  for (const slug of slugSet) {
    forwardAdj.set(slug, new Set());
    biAdj.set(slug, new Set());
  }

  rawList.forEach((rawItem, idx) => {
    const art = preparedAll[idx];
    if (!art || !slugMap.has(art.slug)) return;
    const bodyLinks = art.inlineWikilinks || extractWikilinks(art.body);
    const rawTargets = new Set([
      ...(Array.isArray(art.wikilinks) ? art.wikilinks : []),
      ...(rawItem && typeof rawItem === "object" && Array.isArray(rawItem.related) ? rawItem.related : []),
      ...bodyLinks,
    ]);
    for (const rawT of rawTargets) {
      const targetSlug = normalizeLinkTarget(rawT, slugSet, titleToSlug);
      if (!targetSlug || targetSlug === art.slug || !slugMap.has(targetSlug)) continue;
      forwardAdj.get(art.slug).add(targetSlug);
      biAdj.get(art.slug).add(targetSlug);
      biAdj.get(targetSlug).add(art.slug);
    }
  });

  const built = { vocabBundle, filtered, slugMap, slugSet, titleToSlug, forwardAdj, biAdj };
  cache.graphByCat.set(catKey, built);
  return built;
}

/**
 * 3. Multi-Hop [[Wikilink]] Knowledge Graph Traversal (1–2 Hops from Top Anchor Seeds).
 */
export function searchGraphCorpus(articles, query, limitOrOptions = 5) {
  const { limit, category } = normalizeRetrievalOptions(limitOrOptions);
  const tokens = tokenize(query);
  if (!tokens.length) return [];

  const cache = getCorpusRetrievalCache(articles);
  const graphIdx = getGraphIndex(cache, category);
  const { vocabBundle, filtered, slugMap, forwardAdj, biAdj } = graphIdx;
  if (!filtered.length) return [];

  // Respect negative-trap guardrail
  if (hasUnknownCoreNoun(query, tokens, vocabBundle)) {
    return [];
  }

  // Find top 2–3 anchor seeds combining Vector & fast Keyword lexical seeds (reuses cached indices!)
  const preVec =
    limitOrOptions && typeof limitOrOptions === "object" && Array.isArray(limitOrOptions._vectorSeeds)
      ? limitOrOptions._vectorSeeds
      : null;
  const preKw =
    limitOrOptions && typeof limitOrOptions === "object" && Array.isArray(limitOrOptions._keywordSeeds)
      ? limitOrOptions._keywordSeeds
      : null;
  const vectorSeeds = preVec ?? searchVectorCorpus(articles, query, { category, limit: 3 });
  const keywordSeeds = preKw ?? searchKeywordCorpus(articles, query, { category, limit: 3 });
  const lexicalSeeds =
    keywordSeeds.length > 0 || vectorSeeds.length > 0
      ? keywordSeeds
      : searchCorpus(articles, query, { category, limit: 3 });

  const seedMap = new Map();
  for (const vs of vectorSeeds) {
    seedMap.set(vs.slug, {
      slug: vs.slug,
      strength: Math.max(0.55, Math.min(1.0, (vs.similarity || 0.6) * 1.05)),
      matchedConcepts: new Set(vs.matchedConcepts || []),
    });
  }
  for (const ls of lexicalSeeds) {
    const lexStrength = Math.max(0.45, Math.min(0.88, (ls.score || 15) / 25));
    const existing = seedMap.get(ls.slug);
    if (!existing) {
      seedMap.set(ls.slug, {
        slug: ls.slug,
        strength: lexStrength,
        matchedConcepts: new Set(),
      });
    } else {
      existing.strength = Math.max(existing.strength, lexStrength);
    }
  }

  const seeds = [...seedMap.values()]
    .sort((a, b) => b.strength - a.strength)
    .slice(0, 3);

  if (seeds.length === 0) return [];

  // Query concepts for bridge relevance boosting
  const queryWords = getAllNormalizedWords(query).filter((w) => w.length >= 2 && !STOPWORDS.has(w));
  const queryConcepts = new Set(getConceptWeightsForWords(queryWords, 1, new Map()).keys());

  const vecIdx = getVectorIndex(cache, category);
  const vecBySlug = new Map(vecIdx.docVectors.map((dv) => [dv.art.slug, dv.rawConcepts]));
  const articleConceptCache = cache.articleConcepts;
  const getArtConcepts = (slug) => {
    if (articleConceptCache.has(slug)) return articleConceptCache.get(slug);
    const vecConcepts = vecBySlug.get(slug);
    if (vecConcepts) {
      const cSet = new Set(vecConcepts.keys());
      articleConceptCache.set(slug, cSet);
      return cSet;
    }
    const art = slugMap.get(slug);
    const cMap = new Map();
    if (art) {
      getConceptWeightsForWords(art.titleWords, 2, cMap);
      getConceptWeightsForWords(art.tagWords, 1.5, cMap);
      getConceptWeightsForWords(art.bodyWords, 1, cMap);
    }
    const cSet = new Set(cMap.keys());
    articleConceptCache.set(slug, cSet);
    return cSet;
  };

  const edgeRelevance = (fromSlug, toSlug) => {
    const isForward = forwardAdj.get(fromSlug)?.has(toSlug);
    const isMutual = isForward && forwardAdj.get(toSlug)?.has(fromSlug);
    const dirWeight = isMutual ? 1.05 : isForward ? 1.0 : 0.88;
    const deg = biAdj.get(toSlug)?.size || 1;
    const hubDamping = 1 / (1 + 0.025 * Math.max(0, deg - 3));
    return dirWeight * hubDamping;
  };

  const tokenStemList = tokens.map((t) => (t.length >= 6 ? stemDe(t) : t));
  const nodeBonusCache = new Map();
  const nodeRelevanceBonus = (slug) => {
    const cachedBonus = nodeBonusCache.get(slug);
    if (cachedBonus !== undefined) return cachedBonus;

    const art = slugMap.get(slug);
    if (!art) {
      nodeBonusCache.set(slug, 0);
      return 0;
    }
    let bonus = 0;
    const artConcepts = getArtConcepts(slug);
    let conceptOverlap = 0;
    for (const cId of queryConcepts) {
      if (artConcepts.has(cId)) conceptOverlap += 1;
    }
    if (conceptOverlap > 0) {
      bonus += Math.min(0.24, conceptOverlap * 0.12);
    }
    let tokenOverlap = 0;
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      const st = tokenStemList[i];
      if (
        art.titleWordSet.has(t) ||
        art.bodyWordSet.has(t) ||
        art.titleWordSet.has(st) ||
        art.bodyWordSet.has(st)
      ) {
        tokenOverlap += 1;
      }
    }
    if (tokenOverlap > 0) {
      bonus += Math.min(0.18, tokenOverlap * 0.07);
    }
    nodeBonusCache.set(slug, bonus);
    return bonus;
  };

  // Track best graph path and multi-seed reinforcement per node
  const candidates = new Map();
  const recordVisit = (slug, hop, path, pathScore, seedSlug) => {
    const prev = candidates.get(slug);
    if (!prev) {
      candidates.set(slug, {
        slug,
        hop,
        path,
        bestPathScore: pathScore,
        seedSet: new Set([seedSlug]),
      });
      return;
    }
    prev.seedSet.add(seedSlug);
    // Prefer shorter hop if tied/better, or higher pathScore if same hop (never overwrite hop=0 anchor with hop>0)
    if (hop < prev.hop || (hop === prev.hop && pathScore > prev.bestPathScore)) {
      prev.hop = hop;
      prev.path = path;
      prev.bestPathScore = pathScore;
    }
  };

  for (const seed of seeds) {
    recordVisit(seed.slug, 0, [seed.slug], seed.strength * 0.92 + nodeRelevanceBonus(seed.slug), seed.slug);

    const neighbors1 = [...(biAdj.get(seed.slug) || [])];
    for (const n1 of neighbors1) {
      const rel1 = edgeRelevance(seed.slug, n1);
      const score1 = seed.strength * 0.72 * rel1 + nodeRelevanceBonus(n1);
      recordVisit(n1, 1, [seed.slug, n1], score1, seed.slug);

      const neighbors2 = [...(biAdj.get(n1) || [])];
      for (const n2 of neighbors2) {
        if (n2 === seed.slug || n2 === n1) continue;
        const rel2 = edgeRelevance(n1, n2);
        const score2 = seed.strength * 0.48 * rel1 * rel2 + nodeRelevanceBonus(n2);
        recordVisit(n2, 2, [seed.slug, n1, n2], score2, seed.slug);
      }
    }
  }

  // Compute final reinforced scores first, deferring expensive snippet extraction to selected top items
  const enriched = [];
  for (const entry of candidates.values()) {
    const art = slugMap.get(entry.slug);
    if (!art) continue;
    const multiPathBonus = entry.hop > 0 && entry.seedSet.size > 1
      ? 0.18 * (entry.seedSet.size - 1)
      : 0;
    const rawTotal = entry.bestPathScore + multiPathBonus;
    const scaledScore = Number(Math.min(100, rawTotal * 100).toFixed(1));
    enriched.push({ entry, art, score: scaledScore });
  }

  const anchors = enriched.filter((e) => e.entry.hop === 0).sort((a, b) => b.score - a.score);
  const hop1Bridges = enriched.filter((e) => e.entry.hop === 1).sort((a, b) => b.score - a.score);
  const hop2Bridges = enriched.filter((e) => e.entry.hop === 2).sort((a, b) => b.score - a.score);
  const allBridges = [...hop1Bridges, ...hop2Bridges].sort((a, b) => b.score - a.score);

  // Guarantee diverse selection: strongest anchor(s) + at least 1–2 genuine Graph-bridge results (hop >= 1)
  const selectedRaw = [];
  const pickedSlugs = new Set();
  const pushItem = (item) => {
    if (!item || pickedSlugs.has(item.art.slug) || selectedRaw.length >= limit) return;
    pickedSlugs.add(item.art.slug);
    selectedRaw.push(item);
  };

  if (anchors.length > 0) {
    pushItem(anchors[0]);
  }
  const desiredBridges = limit >= 3 ? Math.min(2, allBridges.length) : Math.min(1, allBridges.length);
  if (desiredBridges >= 1 && hop1Bridges.length > 0) {
    pushItem(hop1Bridges[0]);
  }
  if (desiredBridges >= 2) {
    if (hop2Bridges.length > 0) {
      pushItem(hop2Bridges[0]);
    } else if (hop1Bridges.length > 1) {
      pushItem(hop1Bridges[1]);
    }
  }

  // Fill remaining slots by overall graph score across anchors + bridges
  const remainingPool = [...anchors, ...allBridges].sort((a, b) => b.score - a.score);
  for (const item of remainingPool) {
    if (selectedRaw.length >= limit) break;
    pushItem(item);
  }

  selectedRaw.sort((a, b) => b.score - a.score || a.entry.hop - b.entry.hop);

  return selectedRaw.map(({ entry, art, score }) => {
    const pathTitles = entry.path.map((s) => slugMap.get(s)?.title || s);
    const degree = biAdj.get(entry.slug)?.size || 0;
    const multiSeedNote =
      entry.hop > 0 && entry.seedSet.size > 1
        ? ` (über ${entry.seedSet.size} Anker bestätigt)`
        : "";
    const pathLinks = entry.path.map((s) => `[[${s}]]`).join(" → ");
    const explanation =
      entry.hop === 0
        ? `Direkter Graph-Anker zur Anfrage (${degree} [[Wikilink]]-Verbindungen)`
        : entry.hop === 1
          ? `1 Sprung über ${pathLinks}${multiSeedNote}`
          : `2 Sprünge über ${pathLinks}${multiSeedNote}`;

    const matchedTokens = tokens.filter(
      (tok) =>
        art.titleWordSet.has(tok) ||
        art.tagWordSet.has(tok) ||
        art.bodyWordSet.has(tok) ||
        fastMatchesWordSet(art.titleWordSet, art.titleWords, tok) ||
        fastMatchesWordSet(art.tagWordSet, art.tagWords, tok) ||
        fastMatchesWordSet(art.bodyWordSet, art.bodyWords, tok)
    );
    const seedToks = matchedTokens.length ? matchedTokens : tokens;
    const snipKey = `${art.slug}|${seedToks.join(",")}`;
    let snippet = cache.snippetCache.get(snipKey);
    if (snippet === undefined) {
      snippet = extractSnippet(art.snippetBody, seedToks);
      cache.snippetCache.set(snipKey, snippet);
    }

    return {
      slug: art.slug,
      title: art.title,
      category: art.category,
      habitat: art.habitat,
      group: art.group,
      status: art.status,
      wikilink: `[[${art.slug}|${art.title}]]`,
      rel_path: art.rel_path,
      source_file: art.source_file,
      snippet: snippet || art.summary,
      matched_tokens: matchedTokens,
      hop: entry.hop,
      path: entry.path,
      pathTitles,
      viaBridge: entry.hop > 0,
      score,
      mode: "graph",
      explanation,
    };
  });
}

/**
 * 4. 3-Way Comparison across Keyword, Vector Cosine, and Multi-Hop Wikilink Graph.
 */
export function compareRetrievalModes(articles, query, limitOrOptions = 5) {
  const { limit, category } = normalizeRetrievalOptions(limitOrOptions);
  const keyword = searchKeywordCorpus(articles, query, limitOrOptions);
  const vector = searchVectorCorpus(articles, query, limitOrOptions);
  const graph = searchGraphCorpus(
    articles,
    query,
    limit >= 3
      ? {
          limit,
          category,
          _vectorSeeds: vector.slice(0, 3),
          _keywordSeeds: keyword.slice(0, 3),
        }
      : limitOrOptions
  );

  const kwSlugs = new Set(keyword.map((r) => r.slug));
  const vecSlugs = new Set(vector.map((r) => r.slug));
  const grSlugs = new Set(graph.map((r) => r.slug));

  const allSlugs = [];
  const seen = new Set();
  for (const list of [keyword, vector, graph]) {
    for (const item of list) {
      if (!seen.has(item.slug)) {
        seen.add(item.slug);
        allSlugs.push(item.slug);
      }
    }
  }

  const sharedSlugs = [];
  const keywordOnlySlugs = [];
  const vectorOnlySlugs = [];
  const graphOnlySlugs = [];

  for (const slug of allSlugs) {
    const inK = kwSlugs.has(slug);
    const inV = vecSlugs.has(slug);
    const inG = grSlugs.has(slug);
    const count = (inK ? 1 : 0) + (inV ? 1 : 0) + (inG ? 1 : 0);
    if (count >= 2) {
      sharedSlugs.push(slug);
    } else if (inK) {
      keywordOnlySlugs.push(slug);
    } else if (inV) {
      vectorOnlySlugs.push(slug);
    } else if (inG) {
      graphOnlySlugs.push(slug);
    }
  }

  const graphBridges = graph.filter((g) => g.viaBridge);
  const topConcept = vector.find((v) => v.matchedConcepts?.length)?.matchedConcepts?.[0] || "";
  const sampleGraphOnly = graphOnlySlugs.slice(0, 2).map((s) => `[[${s}]]`).join(", ");

  let takeaway;
  if (keyword.length === 0 && vector.length === 0 && graph.length === 0) {
    takeaway =
      "Keiner der 3 Suchwege findet passende Belege — die Anfrage liegt außerhalb der Wissensbasis (ehrliche Lücke).";
  } else if (keyword.length > 0 && vector.length === 0 && graph.length === 0) {
    takeaway =
      `Die Stichwortsuche liefert zwar ${keyword.length} oberflächliche Worttreffer, doch Vektor- und Graph-Suche erkennen die Wissenslücke (unbekannter Kernbegriff) und melden ehrlich 0 Treffer.`;
  } else if (keyword.length === 0 && vector.length > 0) {
    takeaway =
      `Die Stichwortsuche findet 0 exakte Worttreffer; die Vektor-Suche erkennt jedoch das Thema${topConcept ? ` („${topConcept}“)` : ""} in ${vector.length} Treffern` +
      (graphBridges.length > 0
        ? ` und die Graph-Suche ergänzt ${graphBridges.length} verknüpfte Brücke(n) über [[Wikilinks]].`
        : ".");
  } else if (graphOnlySlugs.length > 0 && graphBridges.length > 0) {
    takeaway =
      `Stichwort (${keyword.length}) und Vektor (${vector.length}) liefern direkte Treffer; ` +
      `die Graph-Suche erschließt zusätzlich ${graphOnlySlugs.length} verknüpfte(n) Kontext-Artikel über 1–2 [[Wikilink]]-Sprünge (${sampleGraphOnly}).`;
  } else if (vectorOnlySlugs.length > 0) {
    takeaway =
      `Die Vektor-Suche findet ${vectorOnlySlugs.length} zusätzliche semantische Treffer ohne exakte Wortgleichheit` +
      (topConcept ? ` („${topConcept}“)` : "") +
      `; der Graph liefert ${graph.length} vernetzte Treffer (davon ${graphBridges.length} über Brücken).`;
  } else {
    takeaway =
      `Alle 3 Suchwege konvergieren auf ${sharedSlugs.length} gemeinsame(n) Kerntreffer — Stichworte, Semantik und [[Wikilink]]-Verbindungen stützen dieselben Quellen.`;
  }

  return {
    query,
    limit,
    keyword,
    vector,
    graph,
    diff: {
      sharedSlugs,
      vectorOnlySlugs,
      graphOnlySlugs,
      keywordOnlySlugs,
      takeaway,
    },
  };
}
