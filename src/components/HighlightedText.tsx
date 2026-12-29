import React from 'react';

/**
 * Strips module numbering and chapter numbering prefixes (for both Set A and Set B)
 * so UI navigation lists and headings display purely the plain chapter name.
 */
export function getPlainChapterName(name?: string | null): string {
  if (!name) return '';
  return name
    .replace(/^Module\s+\d+(?:\s*\([^)]*\))?\s*[–—-]\s*Chapter\s+\d+\s*:\s*/i, '')
    .replace(/^M\d+(?:\s+Part\s+[IVX]+)?\s*(?:Ch(?:apter)?\s*[\d\s&–—-]+)?\s*:\s*/i, '')
    .replace(/^Chapter\s+\d+\s*:\s*/i, '')
    .trim();
}

export interface HighlightedTextProps {
  text: string;
  searchQuery?: string;
  /** Bold leading "Label:" prefix in bullets (default true) */
  boldPrefix?: boolean;
  /** Set true when rendered inside an always-dark container (e.g., flipped dark flashcard) */
  onDark?: boolean;
  /**
   * Break enumerated pointers ((a), (b), (c)..., (i), (ii)..., (1), (2)..., Step 1/2),
   * explicit newlines, and top-level semicolon lists onto fresh indented lines (default true).
   */
  multilinePoints?: boolean;
  /**
   * Also split multi-sentence statutory/concept paragraphs into distinct indented point lines
   * (enabled on Statutory Blueprints, Concept Blueprints, Summary Bulletins & Limit Charts).
   */
  splitSentences?: boolean;
  /** Internal flag when an external <strong>Heading:</strong> already precedes this text in an <li>. */
  hasExternalHeading?: boolean;
}

export interface StructuredPointLine {
  indent: 0 | 1 | 2 | 3;
  marker?: string;
  markerKind?: 'alpha' | 'roman' | 'numeric' | 'step' | 'bullet';
  content: string;
}

const STATUTORY_PATTERN =
  String.raw`(?:(?:Sub-section|Section|Sec\.?|Rule|Reg\.?|Regulation|Schedule|Clause|Para|Part|Form|SA|AS|Ind AS)\s+(?:No\.?\s*)?(?:[A-Z]{1,5}-)?[IVX\d]+(?:\([a-zA-Z0-9]+\))*(?:[–-](?:[A-Z]{1,5}-)?[IVX\d]+(?:\([a-zA-Z0-9]+\))*)?|u\/s\s+\d+[A-Z]*(?:\([a-zA-Z0-9]+\))*|r\/w\s+(?:Sec\.?|Rule|Reg\.?)\s*\d+[A-Z]*(?:\([a-zA-Z0-9]+\))*|\b(?:DIR|MR|MGT|ADT|AOC|CHG|INC|STK|PAS|SH|FC|BEN|DPT|CRA|IEPF|GNL)-\d+[A-Z]*\b|\b(?:NCLT|NCLAT|SFIO|SEBI|LODR|SAST|PIT|ICDR|NFRA|RBI|FEMA|FCRA|IBC|CIRP|PPIRP|CoC|IRP|MCA|RoC|LRS|ECB|OEE|DMAIC|DMADV|Kaizen|Six Sigma|Kanban|Takt Time|Backflush Costing|Throughput Accounting|Balanced Scorecard|Value Chain Analysis|Target Costing|Life Cycle Costing|Value Engineering|Pareto Analysis|Transfer Pricing|Residual Income|Activity Based Costing|EVA|TQM|TPM|SMED|BPR|JIT|VMI|CLV|XBRL|CARO)\b)`;

const THRESHOLD_PATTERN =
  String.raw`(?:(?:Rs\.?|INR|₹|USD|\$)\s*\d[\d,]*(?:\.\d+)?(?:\s*(?:Crores?|Cr\.?|Lakhs?|Lacs?|Millions?|Mn|Billions?|Bn|Thousands?|K))?(?:\s*\/\s*(?:FY|year|annum|day|month|quarter|sitting|meeting|director))?|\b\d+(?:\.\d+)?%|\b\d+\/\d+(?:st|nd|rd|th)?\b|\b\d+(?:\s*(?:to|–|-)\s*\d+)?\s+(?:days?|months?|years?|yrs?|hours?|hrs?|weeks?|consecutive\s+terms?|consecutive\s+years?|financial\s+years?|working\s+days?)\b|\b\d+x\b)`;

const PROHIBITION_PATTERN =
  String.raw`(?:\b(?:PROHIBITED|EXEMPTED|EXEMPT|NON-COMPOUNDABLE|ULTRA VIRES|VOID AB INITIO|DISQUALIFIED|INELIGIBLE|FORFEITED|BARRED|MANDATORILY|NOT)\b|\bnot\s+(?:exceeding|less\s+than|more\s+than|later\s+than|eligible|permitted|allowed|applicable|compoundable|refundable)\b)`;

const TRIGGER_PATTERN =
  String.raw`(?:\b(?:Special Resolution|Ordinary Resolution|Unanimous Board Resolution|Unanimous Resolution|Board Resolution|arm's length(?:\s+basis)?|ordinary course of business|pari passu|whichever is LATER|whichever is EARLIER|whichever is LOWER|whichever is HIGHER|whichever is LESS|whichever is MORE|LATER|EARLIER|LOWER|HIGHER|MANDATORY|COMPULSORY|Related Party Transaction|Independent Director|Small Shareholders' Director|Audit Committee|Nomination & Remuneration Committee|CSR Committee|Registered Valuer|Nidhi Company|Foreign Contribution|Corporate Debtor|Operational Creditor|Financial Creditor|Resolution Plan|Bottleneck Resource|Relevant Cost|Opportunity Cost|Sunk Cost|Goal Congruence)\b)`;

const CITATION_PREFIX_BEFORE_PAREN =
  /(?:^|[\s([,;])(?:Sec\.?|Sections?|Sub-sections?|Rules?|Reg\.?|Regulations?|Clauses?|Paras?|Parts?|Schedules?|Forms?|Items?|Entries|Entry|Articles?|Art\.?|Proviso\s+to|u\/s|u\/r|r\/w)$/i;

const NON_SENTENCE_ABBREV_END =
  /(?:^|[\s([/"'])(?:Rs|Re|Sec|Secs|Sub-sec|Reg|Regs|Rule|Art|Cl|Para|Ch|Pt|Sch|Vol|Fig|No|Nos|Sr|Jr|Mr|Mrs|Ms|Dr|Prof|Hon|St|Co|Cos|Ltd|Pvt|Inc|Corp|Govt|Dept|Assn|Bros|Cr|Lac|Lacs|Mn|Bn|vs|v|viz|etc|al|approx|min|max|avg|std|incl|excl|ref|op|cit)\.$|(?:^|[\s([/"'])(?:e\.g|i\.e|p\.a|p\.m|a\.m|u\.s|u\.k|r\.w|u\.r)\.$|(?:^|[\s([.])(?:[A-Z])\.$|\d\.$/i;

const ROMAN_SET = new Set([
  'i',
  'ii',
  'iii',
  'iv',
  'v',
  'vi',
  'vii',
  'viii',
  'ix',
  'x',
  'xi',
  'xii'
]);

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface CandidatePointer {
  start: number;
  end: number;
  markerText: string;
  rawToken: string;
  kind: 'alpha' | 'roman' | 'numeric' | 'step';
}

/**
 * Finds sequence-validated enumerated pointers ((a)(b)(c)..., (i)(ii)..., (1)(2)..., Step 1/2...)
 * at top-level parenthesis depth so statutory citations like Sec 167(1)(a) or Sec 241(1) & (2)
 * are never misidentified as list pointers.
 */
function findValidatedPointers(text: string): Array<CandidatePointer & { depth: 1 | 2 | 3 }> {
  const candidates: CandidatePointer[] = [];
  let parenDepth = 0;
  let bracketDepth = 0;
  let lastAlphaChar = '';
  let seenRomanIv = false;
  let seenRomanIx = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (ch === '[') {
      bracketDepth += 1;
      continue;
    }
    if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      continue;
    }

    if (parenDepth === 0 && bracketDepth === 0) {
      // 1. Check parenthesized pointer: (a), (b), (i), (ii), (1), (2)...
      if (ch === '(' && (i === 0 || /\s/.test(text[i - 1]))) {
        const beforeTrimmed = text.slice(0, i).trimEnd();
        if (!CITATION_PREFIX_BEFORE_PAREN.test(beforeTrimmed)) {
          const rest = text.slice(i);
          const m = rest.match(
            /^\(([a-z]|[ivx]{1,4}|\d{1,2})\)\s+(?![)\],;.:–\-&]|(?:and|or)\s*\()/i
          );
          if (m) {
            const rawOriginal = m[1];
            const token = rawOriginal.toLowerCase();
            // Only accept lowercase letters/roman or digits (reject uppercase acronyms like "(OPC) is...")
            const isAllDigits = /^\d+$/.test(rawOriginal);
            const isLowercaseToken = rawOriginal === token;

            if (isAllDigits || isLowercaseToken) {
              let kind: 'alpha' | 'roman' | 'numeric' | null = null;
              if (isAllDigits) {
                kind = 'numeric';
              } else if (token.length > 1 && ROMAN_SET.has(token)) {
                kind = 'roman';
                if (token === 'iv') seenRomanIv = true;
                if (token === 'ix') seenRomanIx = true;
              } else if (token.length === 1 && token >= 'a' && token <= 'z') {
                if (token === 'i' && lastAlphaChar !== 'h') {
                  kind = 'roman';
                } else if (token === 'v' && lastAlphaChar !== 'u' && seenRomanIv) {
                  kind = 'roman';
                } else if (token === 'x' && lastAlphaChar !== 'w' && seenRomanIx) {
                  kind = 'roman';
                } else {
                  kind = 'alpha';
                  lastAlphaChar = token;
                }
              }

              if (kind) {
                const markerText = `(${rawOriginal})`;
                candidates.push({
                  start: i,
                  end: i + m[0].length,
                  markerText,
                  rawToken: token,
                  kind
                });
                i += m[0].length - 1;
                continue;
              }
            }
          }
        }
      }

      // 2. Check "Step 1:", "Step 2:" pointer
      if ((ch === 'S' || ch === 's') && (i === 0 || /\s/.test(text[i - 1]))) {
        const rest = text.slice(i);
        const stepMatch = rest.match(/^(Step\s+(\d{1,2})\s*[:—–-])\s+/i);
        if (stepMatch) {
          candidates.push({
            start: i,
            end: i + stepMatch[0].length,
            markerText: stepMatch[1],
            rawToken: stepMatch[2],
            kind: 'step'
          });
          i += stepMatch[0].length - 1;
          continue;
        }
      }
    }

    if (ch === '(') {
      parenDepth += 1;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
    }
  }

  if (candidates.length < 2) return [];

  const hasOrderedPair = (kind: CandidatePointer['kind'], first: string, second: string): boolean => {
    let sawFirst = false;
    for (const c of candidates) {
      if (c.kind !== kind) continue;
      if (!sawFirst && c.rawToken === first) {
        sawFirst = true;
      } else if (sawFirst && c.rawToken === second) {
        return true;
      }
    }
    return false;
  };

  const validKinds = new Set<CandidatePointer['kind']>();
  if (hasOrderedPair('alpha', 'a', 'b')) validKinds.add('alpha');
  if (hasOrderedPair('roman', 'i', 'ii')) validKinds.add('roman');
  if (hasOrderedPair('numeric', '1', '2')) validKinds.add('numeric');
  if (hasOrderedPair('step', '1', '2')) validKinds.add('step');

  if (validKinds.size === 0) return [];

  const filtered = candidates.filter((c) => validKinds.has(c.kind));
  const kindDepthMap = new Map<CandidatePointer['kind'], 1 | 2 | 3>();
  let nextDepth: 1 | 2 | 3 = 1;
  for (const c of filtered) {
    if (!kindDepthMap.has(c.kind)) {
      kindDepthMap.set(c.kind, nextDepth);
      if (nextDepth < 3) {
        nextDepth = (nextDepth + 1) as 1 | 2 | 3;
      }
    }
  }

  return filtered.map((c) => ({
    ...c,
    depth: kindDepthMap.get(c.kind) || 1
  }));
}

/**
 * Splits text by top-level `; ` (ignoring semicolons inside parentheses or brackets).
 */
function splitTopLevelSemicolons(text: string): string[] {
  const parts: string[] = [];
  let parenDepth = 0;
  let bracketDepth = 0;
  let segStart = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') parenDepth += 1;
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
    else if (ch === '[') bracketDepth += 1;
    else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
    else if (
      ch === ';' &&
      parenDepth === 0 &&
      bracketDepth === 0 &&
      i + 1 < text.length &&
      /\s/.test(text[i + 1])
    ) {
      const piece = text.slice(segStart, i).trim();
      if (piece) parts.push(piece);
      segStart = i + 1;
    }
  }

  const tail = text.slice(segStart).trim();
  if (tail) parts.push(tail);
  return parts;
}

/**
 * Splits text into top-level sentences at `. ` (outside parentheses/brackets),
 * protecting legal, corporate, monetary, and academic abbreviations and decimals.
 */
function splitTopLevelSentences(text: string): string[] {
  const parts: string[] = [];
  let parenDepth = 0;
  let bracketDepth = 0;
  let segStart = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '(') parenDepth += 1;
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
    else if (ch === '[') bracketDepth += 1;
    else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
    else if (
      ch === '.' &&
      parenDepth === 0 &&
      bracketDepth === 0 &&
      i + 1 < text.length &&
      /\s/.test(text[i + 1])
    ) {
      const candidateSoFar = text.slice(segStart, i + 1).trim();
      if (!candidateSoFar || NON_SENTENCE_ABBREV_END.test(candidateSoFar)) {
        continue;
      }
      // Look ahead to first non-whitespace character
      let k = i + 1;
      while (k < text.length && /\s/.test(text[k])) k += 1;
      if (k < text.length && /[A-Z0-9"'(₹$[\u2264\u2265<>]/.test(text[k])) {
        parts.push(candidateSoFar);
        segStart = k;
        i = k - 1;
      }
    }
  }

  const tail = text.slice(segStart).trim();
  if (tail) parts.push(tail);
  return parts;
}

/**
 * Finds a top-level colon label (`Label: rest`) outside parentheses/brackets when short & clean.
 */
function findTopLevelColonIndex(text: string, maxLabelLength = 72): number {
  let parenDepth = 0;
  let bracketDepth = 0;
  const limit = Math.min(text.length, maxLabelLength + 1);
  for (let i = 0; i < limit; i += 1) {
    const ch = text[i];
    if (ch === '(') parenDepth += 1;
    else if (ch === ')') parenDepth = Math.max(0, parenDepth - 1);
    else if (ch === '[') bracketDepth += 1;
    else if (ch === ']') bracketDepth = Math.max(0, bracketDepth - 1);
    else if (ch === ':' && parenDepth === 0 && bracketDepth === 0 && i >= 2) {
      const prefix = text.slice(0, i);
      if (!/^https?$/i.test(prefix.trim()) && !/[.!?]\s/.test(prefix) && !prefix.includes('\n')) {
        return i;
      }
      return -1;
    }
  }
  return -1;
}

function appendPlainPoints(
  chunk: string,
  out: StructuredPointLine[],
  baseIndent: 0 | 1 | 2 | 3,
  splitSentences: boolean
): void {
  const trimmed = chunk.trim();
  if (!trimmed) return;

  const sentences = splitSentences ? splitTopLevelSentences(trimmed) : [trimmed];
  const promoteToBullets = sentences.length > 1;

  for (const sent of sentences) {
    const semiParts = splitTopLevelSemicolons(sent);
    if (semiParts.length <= 1) {
      if (promoteToBullets) {
        const ind = (Math.max(1, baseIndent)) as 1 | 2 | 3;
        out.push({ indent: ind, marker: '▸', markerKind: 'bullet', content: sent });
      } else {
        out.push({
          indent: baseIndent,
          ...(baseIndent >= 1 ? { marker: '▸', markerKind: 'bullet' as const } : {}),
          content: sent
        });
      }
    } else {
      // Check if semiParts[0] has a parent sub-heading before `:` while semiParts[1] is not a sibling `Label:`
      const colon0 = findTopLevelColonIndex(semiParts[0], 64);
      const colon1 = findTopLevelColonIndex(semiParts[1], 48);
      if (colon0 > 0 && colon1 === -1) {
        const parentHeading = semiParts[0].slice(0, colon0 + 1).trim();
        const firstSub = semiParts[0].slice(colon0 + 1).trim();
        const parentIndent = (promoteToBullets ? Math.max(1, baseIndent) : baseIndent) as 0 | 1 | 2 | 3;
        out.push({
          indent: parentIndent,
          ...(parentIndent >= 1 ? { marker: '▸', markerKind: 'bullet' as const } : {}),
          content: parentHeading
        });
        const childIndent = Math.min(3, parentIndent + 1) as 1 | 2 | 3;
        if (firstSub) {
          out.push({ indent: childIndent, marker: '▪', markerKind: 'bullet', content: firstSub });
        }
        for (let s = 1; s < semiParts.length; s += 1) {
          out.push({ indent: childIndent, marker: '▪', markerKind: 'bullet', content: semiParts[s] });
        }
      } else {
        const itemIndent = Math.max(1, baseIndent) as 1 | 2 | 3;
        for (const sp of semiParts) {
          out.push({ indent: itemIndent, marker: '▸', markerKind: 'bullet', content: sp });
        }
      }
    }
  }
}

/**
 * Parses a statutory, conceptual, or explanatory text into structured, hierarchically
 * indented lines so every point, sub-point, and (a)/(b)/(c)/(d) pointer starts on a fresh line.
 */
export function parseStructuredPointLines(
  rawText: string,
  options?: { splitSentences?: boolean }
): StructuredPointLine[] {
  const splitSentences = Boolean(options?.splitSentences);
  if (!rawText || !rawText.trim()) return [];

  const explicitLines = rawText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const out: StructuredPointLine[] = [];

  for (const line of explicitLines) {
    // Strip leading explicit bullet characters if already formatted as a multi-line string
    const explicitBulletMatch = line.match(/^(?:[•▪▸◦*-])\s+(.*)$/);
    const cleanLine = explicitBulletMatch ? explicitBulletMatch[1].trim() : line;
    const defaultIndent: 0 | 1 = explicitBulletMatch || explicitLines.length > 1 ? 1 : 0;

    const pointers = findValidatedPointers(cleanLine);
    if (pointers.length === 0) {
      appendPlainPoints(cleanLine, out, defaultIndent, splitSentences);
      continue;
    }

    // 1. Lead-in text before the first enumerated pointer
    const leadIn = cleanLine.slice(0, pointers[0].start).trim();
    if (leadIn) {
      appendPlainPoints(leadIn, out, defaultIndent, splitSentences);
    }

    // 2. Each enumerated pointer item ((a), (b), (c)... / (i), (ii)... / (1), (2)... / Step 1...)
    for (let pIdx = 0; pIdx < pointers.length; pIdx += 1) {
      const ptr = pointers[pIdx];
      const nextStart = pIdx + 1 < pointers.length ? pointers[pIdx + 1].start : cleanLine.length;
      const segText = cleanLine.slice(ptr.end, nextStart).trim();
      const isLastPointer = pIdx === pointers.length - 1;

      const nextPtr = pIdx + 1 < pointers.length ? pointers[pIdx + 1] : null;
      const startsNewSeriesNext =
        nextPtr !== null &&
        (nextPtr.rawToken === 'a' || nextPtr.rawToken === 'i' || nextPtr.rawToken === '1');

      if (isLastPointer || startsNewSeriesNext) {
        // Check if this pointer is followed by standalone concluding or next-series lead-in sentence(s)
        const trailingSentences = splitTopLevelSentences(segText);
        if (trailingSentences.length > 1) {
          out.push({
            indent: ptr.depth,
            marker: ptr.markerText,
            markerKind: ptr.kind,
            content: trailingSentences[0]
          });
          const restParagraph = trailingSentences.slice(1).join(' ');
          const parentIndent = (ptr.depth > 1 ? ptr.depth - 1 : defaultIndent) as 0 | 1 | 2;
          appendPlainPoints(
            restParagraph,
            out,
            splitSentences ? (Math.max(1, parentIndent) as 1 | 2) : parentIndent,
            splitSentences
          );
          continue;
        }
      }

      out.push({
        indent: ptr.depth,
        marker: ptr.markerText,
        markerKind: ptr.kind,
        content: segText
      });
    }
  }

  return out;
}

function renderTokenizedSegment(
  segment: string,
  searchQuery?: string,
  onDark = false
): React.ReactNode[] {
  const q = searchQuery?.trim();
  const hasSearch = Boolean(q && q.length >= 2);
  const searchGroup = hasSearch ? `(?<search>${escapeRegExp(q!)})|` : '';

  const masterRegex = new RegExp(
    `${searchGroup}(?<threshold>${THRESHOLD_PATTERN})|(?<prohibition>${PROHIBITION_PATTERN})|(?<statutory>${STATUTORY_PATTERN})|(?<trigger>${TRIGGER_PATTERN})`,
    'g'
  );

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyCounter = 0;

  while ((match = masterRegex.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      parts.push(segment.slice(lastIndex, match.index));
    }

    const token = match[0];
    const groups = match.groups || {};

    if (groups.search) {
      parts.push(
        <mark
          key={`kw-${keyCounter++}`}
          className={
            onDark
              ? 'bg-yellow-500/35 text-yellow-100 font-bold px-0.5 rounded'
              : 'bg-yellow-200 dark:bg-yellow-500/35 text-slate-950 dark:text-yellow-100 font-bold px-0.5 rounded'
          }
        >
          {token}
        </mark>
      );
    } else if (groups.threshold) {
      parts.push(
        <span
          key={`kw-${keyCounter++}`}
          className={
            onDark
              ? 'bg-amber-500/25 text-amber-200 font-bold px-1 rounded'
              : 'bg-amber-100 text-amber-950 dark:bg-amber-500/20 dark:text-amber-200 font-bold px-1 rounded'
          }
        >
          {token}
        </span>
      );
    } else if (groups.prohibition) {
      parts.push(
        <span
          key={`kw-${keyCounter++}`}
          className={
            onDark
              ? 'font-extrabold text-rose-300'
              : 'font-extrabold text-rose-700 dark:text-rose-300'
          }
        >
          {token}
        </span>
      );
    } else if (groups.statutory) {
      parts.push(
        <span
          key={`kw-${keyCounter++}`}
          className={
            onDark
              ? 'font-bold text-sky-300'
              : 'font-bold text-blue-700 dark:text-blue-300'
          }
        >
          {token}
        </span>
      );
    } else if (groups.trigger) {
      parts.push(
        <span
          key={`kw-${keyCounter++}`}
          className={
            onDark
              ? 'font-extrabold text-white underline decoration-amber-400/80 decoration-2 underline-offset-2'
              : 'font-extrabold text-slate-900 dark:text-white underline decoration-amber-400/80 decoration-2 underline-offset-2'
          }
        >
          {token}
        </span>
      );
    } else {
      parts.push(token);
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < segment.length) {
    parts.push(segment.slice(lastIndex));
  }

  return parts;
}

function renderLineContentWithSubLabel(
  content: string,
  searchQuery?: string,
  onDark = false,
  allowBoldLabel = true
): React.ReactNode {
  if (allowBoldLabel) {
    const colonIdx = findTopLevelColonIndex(content, 68);
    if (colonIdx > 0) {
      const prefix = content.slice(0, colonIdx);
      const rest = content.slice(colonIdx + 1);
      return (
        <>
          <strong
            className={
              onDark
                ? 'font-extrabold text-white'
                : 'font-extrabold text-slate-900 dark:text-white'
            }
          >
            {prefix}:
          </strong>
          {renderTokenizedSegment(rest, searchQuery, onDark)}
        </>
      );
    }
  }
  return <>{renderTokenizedSegment(content, searchQuery, onDark)}</>;
}

function renderStructuredLinesList(
  lines: StructuredPointLine[],
  searchQuery?: string,
  onDark = false
): React.ReactNode {
  return (
    <span className="block mt-1 space-y-1">
      {lines.map((line, idx) => {
        const effectiveIndent = Math.max(1, line.indent) as 1 | 2 | 3;
        const indentPadClass =
          effectiveIndent === 1
            ? 'pl-3 sm:pl-4'
            : effectiveIndent === 2
              ? 'pl-7 sm:pl-9'
              : 'pl-11 sm:pl-13';

        const isEnumeratedMarker =
          line.markerKind === 'alpha' ||
          line.markerKind === 'roman' ||
          line.markerKind === 'numeric' ||
          line.markerKind === 'step';

        const markerText = line.marker || '▸';

        return (
          <span
            key={idx}
            className={`flex items-baseline gap-2 leading-relaxed ${indentPadClass}`}
          >
            {isEnumeratedMarker ? (
              <span
                className={`font-mono font-extrabold text-[11px] shrink-0 select-text ${
                  line.markerKind === 'step' ? 'min-w-[3.2rem]' : 'min-w-[1.55rem]'
                } ${
                  onDark
                    ? 'text-amber-300'
                    : 'text-indigo-700 dark:text-amber-300'
                }`}
              >
                {markerText}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className={`shrink-0 select-none text-[10px] leading-none ${
                  onDark
                    ? 'text-amber-400/80'
                    : 'text-amber-600/85 dark:text-amber-400/80'
                }`}
              >
                {markerText}
              </span>
            )}
            <span className="flex-1 min-w-0">
              {renderLineContentWithSubLabel(line.content, searchQuery, onDark, true)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function HighlightedText({
  text,
  searchQuery,
  boldPrefix = true,
  onDark = false,
  multilinePoints = true,
  splitSentences = false,
  hasExternalHeading = false
}: HighlightedTextProps): React.ReactElement {
  if (!text) return <></>;

  // Extract leading "Heading:" prefix if boldPrefix is enabled
  let extractedHeading: string | null = null;
  let bodyText = text;

  if (boldPrefix && !hasExternalHeading) {
    const colonIdx = findTopLevelColonIndex(text, 85);
    if (colonIdx > 0) {
      extractedHeading = text.slice(0, colonIdx);
      bodyText = text.slice(colonIdx + 1);
    }
  }

  const headingPresent = hasExternalHeading || extractedHeading !== null;

  if (!multilinePoints) {
    return (
      <>
        {extractedHeading !== null && (
          <strong
            className={
              onDark
                ? 'font-extrabold text-white'
                : 'font-extrabold text-slate-900 dark:text-white'
            }
          >
            {extractedHeading}:
          </strong>
        )}
        {renderTokenizedSegment(bodyText, searchQuery, onDark)}
      </>
    );
  }

  const lines = parseStructuredPointLines(bodyText, { splitSentences });

  // Fast path: single plain point -> render inline cleanly
  if (lines.length <= 1 && !lines[0]?.marker) {
    const singleContent = lines[0]?.content ?? bodyText.trim();
    return (
      <>
        {extractedHeading !== null && (
          <strong
            className={
              onDark
                ? 'font-extrabold text-white'
                : 'font-extrabold text-slate-900 dark:text-white'
            }
          >
            {extractedHeading}:{' '}
          </strong>
        )}
        {hasExternalHeading && singleContent ? ' ' : ''}
        {renderTokenizedSegment(singleContent, searchQuery, onDark)}
      </>
    );
  }

  // Multi-point / Sub-point / Enumerated (a)(b)(c) rendering
  if (headingPresent) {
    const firstIsDirectLeadIn =
      lines[0].indent === 0 &&
      !lines[0].marker &&
      lines[0].content.trim().endsWith(':') &&
      lines.slice(1).every((l) => l.indent >= 1);

    const inlineLeadIn = firstIsDirectLeadIn ? lines[0].content.trim() : null;
    const remainingLines = firstIsDirectLeadIn ? lines.slice(1) : lines;

    return (
      <>
        {extractedHeading !== null && (
          <strong
            className={
              onDark
                ? 'font-extrabold text-white'
                : 'font-extrabold text-slate-900 dark:text-white'
            }
          >
            {extractedHeading}:
          </strong>
        )}
        {inlineLeadIn && (
          <>
            {' '}
            {renderTokenizedSegment(inlineLeadIn, searchQuery, onDark)}
          </>
        )}
        {renderStructuredLinesList(remainingLines, searchQuery, onDark)}
      </>
    );
  }

  // Standalone paragraph (no external or extracted bold heading):
  // Keep indent-0 lead-in lines at paragraph baseline and indent child pointer/point lines underneath.
  return (
    <span className="block space-y-1">
      {lines.map((line, idx) => {
        if (line.indent === 0 && !line.marker) {
          return (
            <span key={idx} className="block leading-relaxed">
              {renderLineContentWithSubLabel(line.content, searchQuery, onDark, false)}
            </span>
          );
        }

        const indentPadClass =
          line.indent <= 1
            ? 'pl-3 sm:pl-4'
            : line.indent === 2
              ? 'pl-7 sm:pl-9'
              : 'pl-11 sm:pl-13';

        const isEnumeratedMarker =
          line.markerKind === 'alpha' ||
          line.markerKind === 'roman' ||
          line.markerKind === 'numeric' ||
          line.markerKind === 'step';

        const markerText = line.marker || '▸';

        return (
          <span
            key={idx}
            className={`flex items-baseline gap-2 leading-relaxed ${indentPadClass}`}
          >
            {isEnumeratedMarker ? (
              <span
                className={`font-mono font-extrabold text-[11px] shrink-0 select-text ${
                  line.markerKind === 'step' ? 'min-w-[3.2rem]' : 'min-w-[1.55rem]'
                } ${
                  onDark
                    ? 'text-amber-300'
                    : 'text-indigo-700 dark:text-amber-300'
                }`}
              >
                {markerText}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className={`shrink-0 select-none text-[10px] leading-none ${
                  onDark
                    ? 'text-amber-400/80'
                    : 'text-amber-600/85 dark:text-amber-400/80'
                }`}
              >
                {markerText}
              </span>
            )}
            <span className="flex-1 min-w-0">
              {renderLineContentWithSubLabel(line.content, searchQuery, onDark, true)}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * Recursively highlights & structures string nodes inside static JSX blueprints (ChapterVisualizer)
 * so every multi-point <li> and every (a), (b), (c)... / (i), (ii)... / (1), (2)... pointer
 * sits on its own properly indented fresh line under the paragraph heading.
 */
export function highlightReactNode(
  node: React.ReactNode,
  searchQuery?: string
): React.ReactNode {
  if (typeof node === 'string') {
    if (!node.trim()) return node;
    return <HighlightedText text={node} searchQuery={searchQuery} boldPrefix={false} />;
  }

  if (Array.isArray(node)) {
    return node.map((child, idx) => (
      <React.Fragment key={idx}>{highlightReactNode(child, searchQuery)}</React.Fragment>
    ));
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    const typeName = typeof node.type === 'string' ? node.type : '';
    if (typeName === 'strong' || typeName === 'code' || typeName === 'h5') {
      return node;
    }

    if (typeName === 'li' && node.props && node.props.children !== undefined) {
      const childArr = React.Children.toArray(node.props.children);
      const first = childArr[0];
      const restAreStrings =
        childArr.length >= 2 &&
        React.isValidElement(first) &&
        first.type === 'strong' &&
        childArr.slice(1).every((c) => typeof c === 'string');

      if (restAreStrings) {
        const bodyStr = (childArr.slice(1) as string[]).join('');
        return React.cloneElement(node, {
          ...node.props,
          children: (
            <>
              {first}
              <HighlightedText
                text={bodyStr}
                searchQuery={searchQuery}
                boldPrefix={false}
                multilinePoints
                splitSentences
                hasExternalHeading
              />
            </>
          )
        });
      }
    }

    if (node.props && node.props.children !== undefined) {
      return React.cloneElement(node, {
        ...node.props,
        children: highlightReactNode(node.props.children, searchQuery)
      });
    }
  }

  return node;
}
