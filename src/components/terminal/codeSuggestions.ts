export type EditorLanguage = 'java' | 'cpp' | 'python' | 'js';

export interface CodeSuggestionItem {
  id: string;
  trigger: string;
  label: string;
  detail: string;
  kind: 'shortcut' | 'keyword' | 'snippet' | 'symbol';
  /** Use `|` inside template to mark where the cursor should land after insertion */
  template: string;
  aliases?: string[];
}

const JAVA_SUGGESTIONS: CodeSuggestionItem[] = [
  {
    id: 'java-psvm',
    trigger: 'psvm',
    aliases: ['main'],
    label: 'psvm',
    detail: 'public static void main(String[] args)',
    kind: 'shortcut',
    template: 'public static void main(String[] args) {\n    |\n}',
  },
  {
    id: 'java-class-main',
    trigger: 'cmain',
    aliases: ['classMain', 'starter'],
    label: 'class Main',
    detail: 'Full Main class template',
    kind: 'snippet',
    template:
      'public class Main {\n    public static void main(String[] args) {\n        |\n    }\n}',
  },
  {
    id: 'java-sout',
    trigger: 'sout',
    aliases: ['sysout', 'print', 'println', 'System.out.println'],
    label: 'System.out.println()',
    detail: 'Print line to console',
    kind: 'shortcut',
    template: 'System.out.println(|);',
  },
  {
    id: 'java-souf',
    trigger: 'souf',
    aliases: ['printf', 'System.out.printf'],
    label: 'System.out.printf()',
    detail: 'Formatted print',
    kind: 'shortcut',
    template: 'System.out.printf("|%n");',
  },
  {
    id: 'java-scanner',
    trigger: 'sc',
    aliases: ['scanner', 'Scanner', 'input'],
    label: 'Scanner sc',
    detail: 'Read standard input',
    kind: 'shortcut',
    template: 'Scanner sc = new Scanner(System.in);\n|',
  },
  {
    id: 'java-import-util',
    trigger: 'imputil',
    aliases: ['import', 'Arrays', 'ArrayList', 'HashMap'],
    label: 'import java.util.*',
    detail: 'Import utility classes',
    kind: 'snippet',
    template: 'import java.util.*;\n|',
  },
  {
    id: 'java-fori',
    trigger: 'fori',
    aliases: ['for'],
    label: 'for (int i = 0; ...)',
    detail: 'Indexed for loop',
    kind: 'shortcut',
    template: 'for (int i = 0; i < |; i++) {\n    \n}',
  },
  {
    id: 'java-foreach',
    trigger: 'fore',
    aliases: ['foreach', 'for'],
    label: 'for (var item : arr)',
    detail: 'Enhanced for-each loop',
    kind: 'shortcut',
    template: 'for (int x : |) {\n    \n}',
  },
  {
    id: 'java-while',
    trigger: 'while',
    aliases: ['wh'],
    label: 'while (...) { }',
    detail: 'While loop',
    kind: 'keyword',
    template: 'while (|) {\n    \n}',
  },
  {
    id: 'java-ifelse',
    trigger: 'ifelse',
    aliases: ['if'],
    label: 'if (...) { } else { }',
    detail: 'Conditional branch',
    kind: 'keyword',
    template: 'if (|) {\n    \n} else {\n    \n}',
  },
  {
    id: 'java-if',
    trigger: 'if',
    label: 'if (...) { }',
    detail: 'If statement',
    kind: 'keyword',
    template: 'if (|) {\n    \n}',
  },
  {
    id: 'java-arraylist',
    trigger: 'alist',
    aliases: ['ArrayList', 'list'],
    label: 'ArrayList<Integer>',
    detail: 'Dynamic list',
    kind: 'snippet',
    template: 'ArrayList<Integer> list = new ArrayList<>();\n|',
  },
  {
    id: 'java-hashmap',
    trigger: 'hmap',
    aliases: ['HashMap', 'map'],
    label: 'HashMap<Integer, Integer>',
    detail: 'Key-value hash map',
    kind: 'snippet',
    template: 'HashMap<Integer, Integer> map = new HashMap<>();\n|',
  },
  {
    id: 'java-sort',
    trigger: 'sort',
    aliases: ['Arrays.sort'],
    label: 'Arrays.sort()',
    detail: 'Sort array ascending',
    kind: 'snippet',
    template: 'Arrays.sort(|);',
  },
  {
    id: 'java-try',
    trigger: 'try',
    label: 'try { } catch',
    detail: 'Exception handling',
    kind: 'keyword',
    template: 'try {\n    |\n} catch (Exception e) {\n    e.printStackTrace();\n}',
  },
  {
    id: 'java-return',
    trigger: 'ret',
    aliases: ['return'],
    label: 'return ;',
    detail: 'Return statement',
    kind: 'keyword',
    template: 'return |;',
  },
];

const CPP_SUGGESTIONS: CodeSuggestionItem[] = [
  {
    id: 'cpp-main',
    trigger: 'main',
    aliases: ['starter', 'intmain', 'cpp'],
    label: 'int main()',
    detail: 'Standard C++17 entry point',
    kind: 'shortcut',
    template:
      '#include <iostream>\nusing namespace std;\n\nint main() {\n    |\n    return 0;\n}',
  },
  {
    id: 'cpp-inc',
    trigger: 'inc',
    aliases: ['#include', 'include', 'bits'],
    label: '#include <iostream>',
    detail: 'Include header file',
    kind: 'shortcut',
    template: '#include <iostream>\n|',
  },
  {
    id: 'cpp-cout',
    trigger: 'cout',
    aliases: ['print', 'out'],
    label: 'cout << ... << "\\n"',
    detail: 'Print to stdout',
    kind: 'shortcut',
    template: 'cout << | << "\\n";',
  },
  {
    id: 'cpp-cin',
    trigger: 'cin',
    aliases: ['input', 'read'],
    label: 'cin >> ...',
    detail: 'Read from stdin',
    kind: 'shortcut',
    template: 'cin >> |;',
  },
  {
    id: 'cpp-fori',
    trigger: 'fori',
    aliases: ['for'],
    label: 'for (int i = 0; ...)',
    detail: 'Indexed for loop',
    kind: 'shortcut',
    template: 'for (int i = 0; i < |; i++) {\n    \n}',
  },
  {
    id: 'cpp-fore',
    trigger: 'fore',
    aliases: ['for', 'range'],
    label: 'for (auto &x : v)',
    detail: 'Range-based loop',
    kind: 'shortcut',
    template: 'for (auto &x : |) {\n    \n}',
  },
  {
    id: 'cpp-while',
    trigger: 'while',
    aliases: ['wh'],
    label: 'while (...) { }',
    detail: 'While loop',
    kind: 'keyword',
    template: 'while (|) {\n    \n}',
  },
  {
    id: 'cpp-if',
    trigger: 'if',
    label: 'if (...) { }',
    detail: 'Conditional branch',
    kind: 'keyword',
    template: 'if (|) {\n    \n}',
  },
  {
    id: 'cpp-vec',
    trigger: 'vec',
    aliases: ['vector'],
    label: 'vector<int> v',
    detail: 'STL dynamic array',
    kind: 'snippet',
    template: 'vector<int> |;',
  },
  {
    id: 'cpp-umap',
    trigger: 'umap',
    aliases: ['unordered_map', 'map'],
    label: 'unordered_map<int, int>',
    detail: 'Hash map container',
    kind: 'snippet',
    template: 'unordered_map<int, int> |;',
  },
  {
    id: 'cpp-sort',
    trigger: 'sort',
    aliases: ['stl'],
    label: 'sort(v.begin(), v.end())',
    detail: 'Sort STL container',
    kind: 'snippet',
    template: 'sort(|.begin(), |.end());',
  },
  {
    id: 'cpp-fastio',
    trigger: 'fastio',
    aliases: ['ios'],
    label: 'ios::sync_with_stdio(false)',
    detail: 'Fast C++ I/O setup',
    kind: 'shortcut',
    template: 'ios::sync_with_stdio(false);\ncin.tie(nullptr);\n|',
  },
  {
    id: 'cpp-ret',
    trigger: 'ret',
    aliases: ['return'],
    label: 'return 0;',
    detail: 'Return statement',
    kind: 'keyword',
    template: 'return |;',
  },
];

const PYTHON_SUGGESTIONS: CodeSuggestionItem[] = [
  {
    id: 'py-print',
    trigger: 'pr',
    aliases: ['print', 'sout', 'log'],
    label: 'print()',
    detail: 'Print to output',
    kind: 'shortcut',
    template: 'print(|)',
  },
  {
    id: 'py-printf',
    trigger: 'pf',
    aliases: ['fstring', 'print'],
    label: 'print(f"...")',
    detail: 'Formatted f-string print',
    kind: 'shortcut',
    template: 'print(f"|")',
  },
  {
    id: 'py-def',
    trigger: 'def',
    aliases: ['fn', 'func'],
    label: 'def name():',
    detail: 'Define function',
    kind: 'keyword',
    template: 'def |():\n    ',
  },
  {
    id: 'py-for',
    trigger: 'fori',
    aliases: ['for', 'range'],
    label: 'for i in range(...):',
    detail: 'Range loop',
    kind: 'shortcut',
    template: 'for i in range(|):\n    ',
  },
  {
    id: 'py-fore',
    trigger: 'fore',
    aliases: ['for', 'enum', 'enumerate'],
    label: 'for idx, val in enumerate(...):',
    detail: 'Loop with index & value',
    kind: 'shortcut',
    template: 'for idx, val in enumerate(|):\n    ',
  },
  {
    id: 'py-while',
    trigger: 'while',
    aliases: ['wh'],
    label: 'while ...:',
    detail: 'While loop',
    kind: 'keyword',
    template: 'while |:\n    ',
  },
  {
    id: 'py-if',
    trigger: 'if',
    label: 'if ...:',
    detail: 'If condition',
    kind: 'keyword',
    template: 'if |:\n    ',
  },
  {
    id: 'py-ifelse',
    trigger: 'ifelse',
    aliases: ['if', 'elif'],
    label: 'if ...: else:',
    detail: 'If / Else block',
    kind: 'shortcut',
    template: 'if |:\n    \nelse:\n    ',
  },
  {
    id: 'py-main',
    trigger: 'main',
    aliases: ['__main__', 'ifmain'],
    label: 'if __name__ == "__main__":',
    detail: 'Script entry guard',
    kind: 'shortcut',
    template: 'if __name__ == "__main__":\n    |',
  },
  {
    id: 'py-input',
    trigger: 'inp',
    aliases: ['input', 'read'],
    label: 'input().strip()',
    detail: 'Read line from stdin',
    kind: 'shortcut',
    template: 'input().strip()|',
  },
  {
    id: 'py-inplist',
    trigger: 'nums',
    aliases: ['map', 'list', 'split'],
    label: 'list(map(int, input().split()))',
    detail: 'Read space-separated integers',
    kind: 'shortcut',
    template: 'list(map(int, input().split()))|',
  },
  {
    id: 'py-class',
    trigger: 'class',
    aliases: ['cls'],
    label: 'class Name:',
    detail: 'Class with __init__',
    kind: 'keyword',
    template: 'class |:\n    def __init__(self):\n        pass',
  },
  {
    id: 'py-try',
    trigger: 'try',
    aliases: ['except'],
    label: 'try: ... except:',
    detail: 'Exception handling',
    kind: 'keyword',
    template: 'try:\n    |\nexcept Exception as err:\n    print(err)',
  },
  {
    id: 'py-listcomp',
    trigger: 'lc',
    aliases: ['comp'],
    label: '[x for x in ...]',
    detail: 'List comprehension',
    kind: 'snippet',
    template: '[x for x in |]',
  },
];

const JS_SUGGESTIONS: CodeSuggestionItem[] = [
  {
    id: 'js-log',
    trigger: 'log',
    aliases: ['clg', 'console', 'print', 'console.log'],
    label: 'console.log()',
    detail: 'Log output to terminal',
    kind: 'shortcut',
    template: 'console.log(|);',
  },
  {
    id: 'js-fn',
    trigger: 'fn',
    aliases: ['func', 'function'],
    label: 'function name() { }',
    detail: 'Function declaration',
    kind: 'shortcut',
    template: 'function |() {\n  \n}',
  },
  {
    id: 'js-arrow',
    trigger: 'afn',
    aliases: ['arrow', 'const'],
    label: 'const fn = () => { }',
    detail: 'Arrow function',
    kind: 'shortcut',
    template: 'const | = () => {\n  \n};',
  },
  {
    id: 'js-fori',
    trigger: 'fori',
    aliases: ['for'],
    label: 'for (let i = 0; ...)',
    detail: 'Indexed for loop',
    kind: 'shortcut',
    template: 'for (let i = 0; i < |; i++) {\n  \n}',
  },
  {
    id: 'js-forof',
    trigger: 'forof',
    aliases: ['for', 'each'],
    label: 'for (const item of arr)',
    detail: 'For-of loop',
    kind: 'shortcut',
    template: 'for (const item of |) {\n  \n}',
  },
  {
    id: 'js-while',
    trigger: 'while',
    aliases: ['wh'],
    label: 'while (...) { }',
    detail: 'While loop',
    kind: 'keyword',
    template: 'while (|) {\n  \n}',
  },
  {
    id: 'js-if',
    trigger: 'if',
    label: 'if (...) { }',
    detail: 'Conditional branch',
    kind: 'keyword',
    template: 'if (|) {\n  \n}',
  },
  {
    id: 'js-ifelse',
    trigger: 'ifelse',
    aliases: ['if', 'else'],
    label: 'if (...) { } else { }',
    detail: 'If / Else branch',
    kind: 'shortcut',
    template: 'if (|) {\n  \n} else {\n  \n}',
  },
  {
    id: 'js-stdin',
    trigger: 'stdin',
    aliases: ['fs', 'read', 'input'],
    label: 'fs.readFileSync(0, "utf8")',
    detail: 'Read Node.js standard input',
    kind: 'shortcut',
    template:
      'const fs = require("fs");\nconst lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);\n|',
  },
  {
    id: 'js-map',
    trigger: 'map',
    aliases: ['newMap'],
    label: 'new Map()',
    detail: 'Key-value Map',
    kind: 'snippet',
    template: 'const map = new Map(|);',
  },
  {
    id: 'js-set',
    trigger: 'set',
    aliases: ['newSet'],
    label: 'new Set()',
    detail: 'Unique value Set',
    kind: 'snippet',
    template: 'const set = new Set(|);',
  },
  {
    id: 'js-sort',
    trigger: 'sort',
    label: '.sort((a, b) => a - b)',
    detail: 'Numeric sort ascending',
    kind: 'snippet',
    template: 'sort((a, b) => a - b)|',
  },
  {
    id: 'js-try',
    trigger: 'try',
    aliases: ['catch'],
    label: 'try { } catch (err)',
    detail: 'Error handling',
    kind: 'keyword',
    template: 'try {\n  |\n} catch (err) {\n  console.error(err);\n}',
  },
  {
    id: 'js-ret',
    trigger: 'ret',
    aliases: ['return'],
    label: 'return ;',
    detail: 'Return statement',
    kind: 'keyword',
    template: 'return |;',
  },
];

const SUGGESTIONS_BY_LANG: Record<EditorLanguage, CodeSuggestionItem[]> = {
  java: JAVA_SUGGESTIONS,
  cpp: CPP_SUGGESTIONS,
  python: PYTHON_SUGGESTIONS,
  js: JS_SUGGESTIONS,
};

export interface TokenMatchContext {
  token: string;
  tokenStart: number;
  lineIndent: string;
}

/**
 * Extracts the current identifier/shortcut prefix directly before the cursor.
 */
export function getTokenBeforeCursor(code: string, cursorPos: number): TokenMatchContext {
  const before = code.slice(0, cursorPos);
  const lineStart = before.lastIndexOf('\n') + 1;
  const lineTextBefore = before.slice(lineStart);
  const lineIndent = lineTextBefore.match(/^\s*/)?.[0] ?? '';

  const tokenMatch = before.match(/([a-zA-Z_#.$][a-zA-Z0-9_.$]*)$/);
  if (!tokenMatch) {
    return { token: '', tokenStart: cursorPos, lineIndent };
  }
  const token = tokenMatch[1];
  return {
    token,
    tokenStart: cursorPos - token.length,
    lineIndent,
  };
}

/**
 * Extracts user-defined variable/method/class identifiers from the editor content
 * so typing part of an identifier you already wrote suggests completing it.
 */
function extractCodeSymbols(code: string, excludeLower: string): CodeSuggestionItem[] {
  const counts = new Map<string, number>();
  const matches = code.match(/\b[a-zA-Z_][a-zA-Z0-9_]{2,32}\b/g) ?? [];
  for (const word of matches) {
    if (word.toLowerCase() === excludeLower) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return Array.from(counts.keys())
    .slice(0, 40)
    .map((sym) => ({
      id: `sym:${sym}`,
      trigger: sym,
      label: sym,
      detail: 'In file',
      kind: 'symbol' as const,
      template: `${sym}|`,
    }));
}

export function getCodeSuggestions(
  language: EditorLanguage,
  code: string,
  cursorPos: number,
  maxItems = 6,
): { context: TokenMatchContext; items: CodeSuggestionItem[] } {
  const context = getTokenBeforeCursor(code, cursorPos);
  const baseList = SUGGESTIONS_BY_LANG[language] ?? [];
  const query = context.token.trim().toLowerCase();

  if (!query) {
    // Starter shortcuts shown subtly in the bar when cursor isn't mid-word
    return {
      context,
      items: baseList.slice(0, 5),
    };
  }

  const scored: Array<{ item: CodeSuggestionItem; score: number }> = [];
  const seenLabels = new Set<string>();

  for (const item of baseList) {
    const trig = item.trigger.toLowerCase();
    const label = item.label.toLowerCase();
    const aliases = (item.aliases ?? []).map((a) => a.toLowerCase());

    let score = -1;
    if (trig === query) {
      score = 100;
    } else if (aliases.includes(query)) {
      score = 95;
    } else if (trig.startsWith(query)) {
      score = 88 - Math.min(20, trig.length - query.length);
    } else if (aliases.some((a) => a.startsWith(query))) {
      score = 80;
    } else if (label.startsWith(query)) {
      score = 72;
    } else if (trig.includes(query) || label.includes(query)) {
      score = 55;
    }

    if (score > 0) {
      const cleanPlain = item.template.replace(/\|/g, '');
      if (cleanPlain !== context.token) {
        seenLabels.add(item.label.toLowerCase());
        scored.push({ item, score });
      }
    }
  }

  if (query.length >= 2) {
    const symbols = extractCodeSymbols(code, query);
    for (const sym of symbols) {
      const lower = sym.trigger.toLowerCase();
      if (seenLabels.has(lower)) continue;
      if (lower.startsWith(query)) {
        scored.push({ item: sym, score: 65 });
      }
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return {
    context,
    items: scored.slice(0, maxItems).map((entry) => entry.item),
  };
}

/**
 * Applies a chosen suggestion at the active cursor/token position while preserving indentation.
 */
export function applyCodeSuggestion(
  code: string,
  cursorStart: number,
  cursorEnd: number,
  context: TokenMatchContext,
  suggestion: CodeSuggestionItem,
): { nextCode: string; nextCursorPos: number } {
  const indentedTemplate = suggestion.template
    .split('\n')
    .map((line, idx) => (idx === 0 ? line : `${context.lineIndent}${line}`))
    .join('\n');

  const markerIdx = indentedTemplate.indexOf('|');
  let insertedText =
    markerIdx >= 0
      ? `${indentedTemplate.slice(0, markerIdx)}${indentedTemplate.slice(markerIdx + 1)}`
      : indentedTemplate;

  const replaceFrom = context.token ? context.tokenStart : cursorStart;
  const replaceTo = Math.max(cursorEnd, cursorStart);

  // Avoid duplicating already-typed leading keywords on the same line (e.g. "public " + "public class Main")
  const currentLineStart = code.lastIndexOf('\n', Math.max(0, replaceFrom - 1)) + 1;
  const linePrefixBeforeToken = code.slice(currentLineStart, replaceFrom);
  const firstWordMatch = insertedText.match(/^([a-zA-Z_#]+\s+)/);
  let adjustedMarkerIdx = markerIdx;
  if (firstWordMatch && linePrefixBeforeToken.endsWith(firstWordMatch[1])) {
    const stripLen = firstWordMatch[1].length;
    insertedText = insertedText.slice(stripLen);
    if (adjustedMarkerIdx >= 0) {
      adjustedMarkerIdx = Math.max(0, adjustedMarkerIdx - stripLen);
    }
  }

  const nextCode = `${code.slice(0, replaceFrom)}${insertedText}${code.slice(replaceTo)}`;
  const nextCursorPos =
    adjustedMarkerIdx >= 0 ? replaceFrom + adjustedMarkerIdx : replaceFrom + insertedText.length;

  return { nextCode, nextCursorPos };
}
