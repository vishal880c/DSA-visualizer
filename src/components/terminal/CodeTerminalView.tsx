import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookmarkCheck,
  Check,
  Code2,
  Copy,
  Eraser,
  FilePlus2,
  FolderOpen,
  Play,
  RotateCcw,
  Save,
  Terminal,
  TerminalSquare,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  deleteCodeSnippet,
  loadLocalSnippets,
  loadSavedSnippets,
  saveCodeSnippet,
  type SavedCodeSnippet,
} from '../../services/snippetService';
import { SmartCodeEditor } from './SmartCodeEditor';

type TerminalLang = 'java' | 'cpp' | 'python' | 'js';
type MobilePane = 'code' | 'input' | 'output';

interface LangRuntimeStatus {
  supported: boolean;
  mode?: string;
  version: string | null;
  reason?: string;
}

interface TerminalStatusBundle {
  java: LangRuntimeStatus;
  cpp: LangRuntimeStatus;
  python: LangRuntimeStatus;
  js: LangRuntimeStatus;
}

interface ExecutionResult {
  supported: boolean;
  mode?: string;
  compiled?: boolean;
  exitCode: number | null;
  stdout: string;
  stderr: string;
  reason?: string;
  durationMs: number;
  command: string;
  ranAt: string;
}

interface PresetItem {
  id: string;
  label: string;
  code: string;
  stdin: string;
}

interface LanguageConfig {
  id: TerminalLang;
  label: string;
  shortLabel: string;
  fileName: string;
  endpoint: string;
  commandPreview: string;
  accentText: string;
  accentBg: string;
  accentBorder: string;
  indentTrigger: '{' | ':';
  quickSnippets: Array<{ label: string; insert: string; cursorBack?: number }>;
  presets: PresetItem[];
}

const LANGUAGE_CONFIGS: Record<TerminalLang, LanguageConfig> = {
  java: {
    id: 'java',
    label: 'Java',
    shortLabel: 'Java',
    fileName: 'Main.java',
    endpoint: '/api/java/run',
    commandPreview: 'javac Main.java && java Main',
    accentText: 'text-cyan-600 dark:text-cyan-400',
    accentBg: 'bg-cyan-600 hover:bg-cyan-500',
    accentBorder: 'border-cyan-500/35',
    indentTrigger: '{',
    quickSnippets: [
      { label: 'Tab', insert: '    ' },
      { label: '{ }', insert: '{}', cursorBack: 1 },
      { label: '( )', insert: '()', cursorBack: 1 },
      { label: '[ ]', insert: '[]', cursorBack: 1 },
      { label: ';', insert: ';' },
      { label: '" "', insert: '""', cursorBack: 1 },
      { label: 'sysout', insert: 'System.out.println();', cursorBack: 2 },
    ],
    presets: [
      {
        id: 'java-starter',
        label: 'Starter: Arrays & Loop',
        code: `import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        int[] nums = {12, 45, 7, 29, 64};
        Arrays.sort(nums);
        System.out.println("Sorted: " + Arrays.toString(nums));
        System.out.println("Max value: " + nums[nums.length - 1]);
    }
}`,
        stdin: '',
      },
      {
        id: 'java-stdin',
        label: 'Standard Input (Scanner)',
        code: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String name = sc.hasNextLine() ? sc.nextLine() : "Learner";
        int a = sc.hasNextInt() ? sc.nextInt() : 10;
        int b = sc.hasNextInt() ? sc.nextInt() : 20;
        System.out.println("Hello, " + name + "!");
        System.out.println("Sum = " + (a + b));
    }
}`,
        stdin: 'Vishal\n15 27\n',
      },
      {
        id: 'java-bsearch',
        label: 'DSA: Binary Search',
        code: `public class Main {
    static int binarySearch(int[] arr, int target) {
        int low = 0, high = arr.length - 1;
        while (low <= high) {
            int mid = low + (high - low) / 2;
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) low = mid + 1;
            else high = mid - 1;
        }
        return -1;
    }

    public static void main(String[] args) {
        int[] arr = {3, 8, 14, 21, 35, 49, 72};
        System.out.println("Index of 35: " + binarySearch(arr, 35));
    }
}`,
        stdin: '',
      },
    ],
  },
  cpp: {
    id: 'cpp',
    label: 'C++ 17',
    shortLabel: 'C++',
    fileName: 'main.cpp',
    endpoint: '/api/cpp/run',
    commandPreview: 'g++ -std=c++17 -O2 main.cpp -o main_bin && ./main_bin',
    accentText: 'text-blue-600 dark:text-blue-400',
    accentBg: 'bg-blue-600 hover:bg-blue-500',
    accentBorder: 'border-blue-500/35',
    indentTrigger: '{',
    quickSnippets: [
      { label: 'Tab', insert: '    ' },
      { label: '{ }', insert: '{}', cursorBack: 1 },
      { label: '( )', insert: '()', cursorBack: 1 },
      { label: '[ ]', insert: '[]', cursorBack: 1 },
      { label: ';', insert: ';' },
      { label: '<<', insert: ' << ' },
      { label: 'cout', insert: 'cout <<  << "\\n";', cursorBack: 9 },
    ],
    presets: [
      {
        id: 'cpp-starter',
        label: 'Starter: STL Vector & Sort',
        code: `#include <algorithm>
#include <iostream>
#include <vector>

using namespace std;

int main() {
    vector<int> nums = {42, 11, 89, 24, 56};
    sort(nums.begin(), nums.end());

    cout << "Sorted vector: ";
    for (int x : nums) {
        cout << x << " ";
    }
    cout << "\\nLargest element: " << nums.back() << "\\n";
    return 0;
}`,
        stdin: '',
      },
      {
        id: 'cpp-stdin',
        label: 'Standard Input (cin)',
        code: `#include <iostream>
#include <string>

using namespace std;

int main() {
    string name;
    int a = 0, b = 0;
    getline(cin, name);
    cin >> a >> b;
    cout << "Hello, " << (name.empty() ? "Coder" : name) << "!\\n";
    cout << "Product = " << (a * b) << "\\n";
    return 0;
}`,
        stdin: 'Vishal\n6 7\n',
      },
      {
        id: 'cpp-bsearch',
        label: 'DSA: Two-Sum Hash Map',
        code: `#include <iostream>
#include <unordered_map>
#include <vector>

using namespace std;

int main() {
    vector<int> nums = {2, 7, 11, 15};
    int target = 9;
    unordered_map<int, int> seen;

    for (int i = 0; i < (int)nums.size(); i++) {
        int need = target - nums[i];
        if (seen.count(need)) {
            cout << "Indices: [" << seen[need] << ", " << i << "]\\n";
            return 0;
        }
        seen[nums[i]] = i;
    }
    return 0;
}`,
        stdin: '',
      },
    ],
  },
  python: {
    id: 'python',
    label: 'Python 3',
    shortLabel: 'Python',
    fileName: 'main.py',
    endpoint: '/api/python/run',
    commandPreview: 'python3 -I -B main.py',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    accentBg: 'bg-emerald-600 hover:bg-emerald-500',
    accentBorder: 'border-emerald-500/35',
    indentTrigger: ':',
    quickSnippets: [
      { label: 'Tab', insert: '    ' },
      { label: ':', insert: ':' },
      { label: '( )', insert: '()', cursorBack: 1 },
      { label: '[ ]', insert: '[]', cursorBack: 1 },
      { label: '{ }', insert: '{}', cursorBack: 1 },
      { label: '" "', insert: '""', cursorBack: 1 },
      { label: 'print()', insert: 'print()', cursorBack: 1 },
    ],
    presets: [
      {
        id: 'py-starter',
        label: 'Starter: Comprehensions & Dict',
        code: `scores = [84, 92, 78, 96, 89]
passed = [s for s in scores if s >= 85]

print("All scores:", sorted(scores))
print(f"High scorers ({len(passed)}): {passed}")
print(f"Average: {sum(scores) / len(scores):.2f}")`,
        stdin: '',
      },
      {
        id: 'py-stdin',
        label: 'Standard Input (input())',
        code: `name = input().strip()
nums = list(map(int, input().split()))

print(f"Hello, {name}!")
print(f"Count={len(nums)}, Sum={sum(nums)}")`,
        stdin: 'Vishal\n10 20 30 40\n',
      },
      {
        id: 'py-stack',
        label: 'DSA: Valid Parentheses',
        code: `def is_valid(s: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in s:
        if ch in pairs.values():
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

for sample in ["({[]})", "([)]", "{[()]}"]:
    print(f"{sample:8} -> {is_valid(sample)}")`,
        stdin: '',
      },
    ],
  },
  js: {
    id: 'js',
    label: 'JavaScript',
    shortLabel: 'JS',
    fileName: 'main.js',
    endpoint: '/api/js/run',
    commandPreview: 'node main.js',
    accentText: 'text-amber-600 dark:text-amber-400',
    accentBg: 'bg-amber-600 hover:bg-amber-500',
    accentBorder: 'border-amber-500/35',
    indentTrigger: '{',
    quickSnippets: [
      { label: 'Tab', insert: '    ' },
      { label: '{ }', insert: '{}', cursorBack: 1 },
      { label: '( )', insert: '()', cursorBack: 1 },
      { label: '[ ]', insert: '[]', cursorBack: 1 },
      { label: '=>', insert: ' => ' },
      { label: ';', insert: ';' },
      { label: 'log()', insert: 'console.log();', cursorBack: 2 },
    ],
    presets: [
      {
        id: 'js-starter',
        label: 'Starter: Array Methods & Map',
        code: `const scores = [78, 94, 88, 99, 85];
const sorted = [...scores].sort((a, b) => a - b);
const avg = scores.reduce((sum, n) => sum + n, 0) / scores.length;

console.log("Sorted:", sorted.join(", "));
console.log(\`Average: \${avg.toFixed(2)}\`);`,
        stdin: '',
      },
      {
        id: 'js-stdin',
        label: 'Standard Input (fs stdin)',
        code: `const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split(/\\r?\\n/);
const name = lines[0] || "Developer";
const nums = (lines[1] || "5 10").trim().split(/\\s+/).map(Number);

console.log(\`Hello, \${name}!\`);
console.log("Sum =", nums.reduce((a, b) => a + b, 0));`,
        stdin: 'Vishal\n14 28 42\n',
      },
      {
        id: 'js-bsearch',
        label: 'DSA: Merge Intervals',
        code: `function mergeIntervals(intervals) {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [intervals[0]];
  for (let i = 1; i < intervals.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = intervals[i];
    if (curr[0] <= prev[1]) {
      prev[1] = Math.max(prev[1], curr[1]);
    } else {
      merged.push(curr);
    }
  }
  return merged;
}

console.log(JSON.stringify(mergeIntervals([[1, 3], [2, 6], [8, 10], [15, 18]])));`,
        stdin: '',
      },
    ],
  },
};

const LANG_ORDER: TerminalLang[] = ['java', 'cpp', 'python', 'js'];
const DRAFTS_STORAGE_KEY = 'dsa_code_terminal_drafts_v1';

interface StoredDrafts {
  activeLang: TerminalLang;
  drafts: Record<TerminalLang, { code: string; stdin: string }>;
}

function loadInitialDrafts(): StoredDrafts {
  const defaults: Record<TerminalLang, { code: string; stdin: string }> = {
    java: {
      code: LANGUAGE_CONFIGS.java.presets[0].code,
      stdin: LANGUAGE_CONFIGS.java.presets[0].stdin,
    },
    cpp: {
      code: LANGUAGE_CONFIGS.cpp.presets[0].code,
      stdin: LANGUAGE_CONFIGS.cpp.presets[0].stdin,
    },
    python: {
      code: LANGUAGE_CONFIGS.python.presets[0].code,
      stdin: LANGUAGE_CONFIGS.python.presets[0].stdin,
    },
    js: {
      code: LANGUAGE_CONFIGS.js.presets[0].code,
      stdin: LANGUAGE_CONFIGS.js.presets[0].stdin,
    },
  };
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return { activeLang: 'java', drafts: defaults };
    const parsed = JSON.parse(raw) as Partial<StoredDrafts>;
    const activeLang = LANG_ORDER.includes(parsed.activeLang as TerminalLang)
      ? (parsed.activeLang as TerminalLang)
      : 'java';
    const mergedDrafts = { ...defaults };
    for (const lang of LANG_ORDER) {
      const item = parsed.drafts?.[lang];
      if (item && typeof item.code === 'string') {
        mergedDrafts[lang] = {
          code: item.code,
          stdin: typeof item.stdin === 'string' ? item.stdin : '',
        };
      }
    }
    return { activeLang, drafts: mergedDrafts };
  } catch {
    return { activeLang: 'java', drafts: defaults };
  }
}

export interface TerminalChallengePrompt {
  id: string;
  title: string;
  subtitle: string;
  seq: number;
  language?: TerminalLang;
  code?: string;
  stdin?: string;
}

interface CodeTerminalViewProps {
  initialChallenge?: TerminalChallengePrompt | null;
}

function buildChallengeTemplate(lang: TerminalLang, challenge: TerminalChallengePrompt): string {
  const safeSubtitle = challenge.subtitle.replace(/\r?\n+/g, ' ').trim();
  const safeTitle = challenge.title.replace(/\r?\n+/g, ' ').trim();

  if (lang === 'java') {
    return `// ${safeSubtitle}\n// Problem: ${safeTitle}\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        // Write your logic here\n        System.out.println("Ready to solve!");\n    }\n}`;
  }
  if (lang === 'cpp') {
    return `// ${safeSubtitle}\n// Problem: ${safeTitle}\n#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your logic here\n    cout << "Ready to solve!\\n";\n    return 0;\n}`;
  }
  if (lang === 'python') {
    return `# ${safeSubtitle}\n# Problem: ${safeTitle}\n\ndef solve():\n    # Write your logic here\n    print("Ready to solve!")\n\nif __name__ == "__main__":\n    solve()`;
  }
  return `// ${safeSubtitle}\n// Problem: ${safeTitle}\nconst fs = require("fs");\nconst input = fs.readFileSync(0, "utf8").trim();\n\n// Write your logic here\nconsole.log("Ready to solve!");`;
}

export const CodeTerminalView: React.FC<CodeTerminalViewProps> = ({ initialChallenge }) => {
  const { user, authReady } = useAuth();
  const initialState = useMemo(() => loadInitialDrafts(), []);
  const [activeLang, setActiveLang] = useState<TerminalLang>(initialState.activeLang);
  const [drafts, setDrafts] = useState<Record<TerminalLang, { code: string; stdin: string }>>(
    initialState.drafts,
  );
  const [selectedPresetByLang, setSelectedPresetByLang] = useState<Record<TerminalLang, string>>({
    java: LANGUAGE_CONFIGS.java.presets[0].id,
    cpp: LANGUAGE_CONFIGS.cpp.presets[0].id,
    python: LANGUAGE_CONFIGS.python.presets[0].id,
    js: LANGUAGE_CONFIGS.js.presets[0].id,
  });

  const [savedSnippets, setSavedSnippets] = useState<SavedCodeSnippet[]>(() => loadLocalSnippets());
  const [selectedSavedIdByLang, setSelectedSavedIdByLang] = useState<
    Partial<Record<TerminalLang, string>>
  >({});
  const [savePanelOpen, setSavePanelOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [savingSnippet, setSavingSnippet] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingSnippetId, setDeletingSnippetId] = useState<string | null>(null);

  const [statuses, setStatuses] = useState<TerminalStatusBundle | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [running, setRunning] = useState(false);
  const [resultsByLang, setResultsByLang] = useState<Partial<Record<TerminalLang, ExecutionResult>>>({});
  const [requestErrorByLang, setRequestErrorByLang] = useState<Partial<Record<TerminalLang, string>>>({});
  const [copied, setCopied] = useState(false);
  const [mobilePane, setMobilePane] = useState<MobilePane>('code');

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const handledChallengeSeqRef = useRef<number>(0);

  const cfg = LANGUAGE_CONFIGS[activeLang];
  const currentDraft = drafts[activeLang];
  const currentResult = resultsByLang[activeLang] ?? null;
  const currentError = requestErrorByLang[activeLang] ?? null;
  const currentStatus = statuses?.[activeLang] ?? null;
  const langSavedSnippets = useMemo(
    () => savedSnippets.filter((s) => s.language === activeLang),
    [savedSnippets, activeLang],
  );
  const activeSavedId = selectedSavedIdByLang[activeLang] ?? null;
  const activeSavedSnippet = useMemo(
    () => langSavedSnippets.find((s) => s.id === activeSavedId) ?? null,
    [langSavedSnippets, activeSavedId],
  );

  useEffect(() => {
    if (!initialChallenge || initialChallenge.seq === handledChallengeSeqRef.current) return;
    handledChallengeSeqRef.current = initialChallenge.seq;
    const targetLang = initialChallenge.language ?? activeLang;
    if (initialChallenge.language && initialChallenge.language !== activeLang) {
      setActiveLang(initialChallenge.language);
    }
    setDrafts((prev) => ({
      ...prev,
      [targetLang]: {
        code: initialChallenge.code ?? buildChallengeTemplate(targetLang, initialChallenge),
        stdin: initialChallenge.stdin ?? '',
      },
    }));
    setSelectedPresetByLang((prev) => ({ ...prev, [targetLang]: 'challenge' }));
    setSelectedSavedIdByLang((prev) => ({ ...prev, [targetLang]: undefined }));
    setResultsByLang((prev) => ({ ...prev, [targetLang]: undefined }));
    setRequestErrorByLang((prev) => ({ ...prev, [targetLang]: undefined }));
    setSaveFeedback(null);
    setMobilePane('code');
  }, [initialChallenge, activeLang]);

  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFTS_STORAGE_KEY,
        JSON.stringify({ activeLang, drafts }),
      );
    } catch {
      // Ignore storage errors
    }
  }, [activeLang, drafts]);

  useEffect(() => {
    let active = true;
    const loadStatuses = async () => {
      setCheckingStatus(true);
      try {
        const res = await fetch('/api/terminal/status');
        if (!res.ok) throw new Error('Unable to inspect terminal runtimes');
        const data = (await res.json()) as TerminalStatusBundle;
        if (active) setStatuses(data);
      } catch {
        if (active) {
          setStatuses({
            java: { supported: true, mode: 'remote-sandbox', version: 'OpenJDK 21' },
            cpp: { supported: true, mode: 'remote-sandbox', version: 'C++17' },
            python: { supported: true, mode: 'remote-sandbox', version: 'Python 3' },
            js: { supported: true, mode: 'remote-sandbox', version: 'Node.js' },
          });
        }
      } finally {
        if (active) setCheckingStatus(false);
      }
    };
    void loadStatuses();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setSavedSnippets(loadLocalSnippets(user?.uid));
    if (!authReady) return;
    let active = true;
    void loadSavedSnippets(user)
      .then((list) => {
        if (active) setSavedSnippets(list);
      })
      .catch(() => {
        // Keep local cache if remote read fails temporarily
      });
    return () => {
      active = false;
    };
  }, [user, authReady]);

  useEffect(() => {
    setSaveFeedback(null);
    setConfirmDeleteId(null);
    if (activeSavedSnippet) {
      setSaveTitle(activeSavedSnippet.title);
    } else if (!savePanelOpen) {
      setSaveTitle('');
    }
  }, [activeLang, activeSavedSnippet, savePanelOpen]);

  const updateCurrentCode = (nextCode: string) => {
    setDrafts((prev) => ({
      ...prev,
      [activeLang]: { ...prev[activeLang], code: nextCode },
    }));
  };

  const updateCurrentStdin = (nextStdin: string) => {
    setDrafts((prev) => ({
      ...prev,
      [activeLang]: { ...prev[activeLang], stdin: nextStdin },
    }));
  };

  const handleSwitchToBlank = () => {
    setSelectedPresetByLang((prev) => ({ ...prev, [activeLang]: 'blank' }));
    setSelectedSavedIdByLang((prev) => {
      const next = { ...prev };
      delete next[activeLang];
      return next;
    });
    setDrafts((prev) => ({
      ...prev,
      [activeLang]: { code: '', stdin: '' },
    }));
    setResultsByLang((prev) => {
      const next = { ...prev };
      delete next[activeLang];
      return next;
    });
    setRequestErrorByLang((prev) => {
      const next = { ...prev };
      delete next[activeLang];
      return next;
    });
    setSaveFeedback(null);
    setMobilePane('code');
    window.requestAnimationFrame(() => {
      textareaRef.current?.focus();
    });
  };

  const handleLoadSavedSnippet = (snippet: SavedCodeSnippet) => {
    setSelectedPresetByLang((prev) => ({
      ...prev,
      [activeLang]: `saved:${snippet.id}`,
    }));
    setSelectedSavedIdByLang((prev) => ({ ...prev, [activeLang]: snippet.id }));
    setDrafts((prev) => ({
      ...prev,
      [activeLang]: { code: snippet.code, stdin: snippet.stdin },
    }));
    setResultsByLang((prev) => {
      const next = { ...prev };
      delete next[activeLang];
      return next;
    });
    setRequestErrorByLang((prev) => {
      const next = { ...prev };
      delete next[activeLang];
      return next;
    });
    setSaveTitle(snippet.title);
    setSaveFeedback(null);
    setMobilePane('code');
    window.requestAnimationFrame(() => {
      textareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  };

  const handleSelectPreset = (presetId: string) => {
    if (presetId === 'blank') {
      handleSwitchToBlank();
      return;
    }
    if (presetId === 'challenge' && initialChallenge) {
      setSelectedPresetByLang((prev) => ({ ...prev, [activeLang]: 'challenge' }));
      setSelectedSavedIdByLang((prev) => {
        const next = { ...prev };
        delete next[activeLang];
        return next;
      });
      setDrafts((prev) => ({
        ...prev,
        [activeLang]: {
          code: buildChallengeTemplate(activeLang, initialChallenge),
          stdin: '',
        },
      }));
      setResultsByLang((prev) => {
        const next = { ...prev };
        delete next[activeLang];
        return next;
      });
      setRequestErrorByLang((prev) => {
        const next = { ...prev };
        delete next[activeLang];
        return next;
      });
      setSaveFeedback(null);
      setMobilePane('code');
      return;
    }
    if (presetId.startsWith('saved:')) {
      const savedId = presetId.slice('saved:'.length);
      const saved = langSavedSnippets.find((s) => s.id === savedId);
      if (saved) handleLoadSavedSnippet(saved);
      return;
    }
    const found = cfg.presets.find((p) => p.id === presetId);
    if (!found) return;
    setSelectedPresetByLang((prev) => ({ ...prev, [activeLang]: presetId }));
    setSelectedSavedIdByLang((prev) => {
      const next = { ...prev };
      delete next[activeLang];
      return next;
    });
    setDrafts((prev) => ({
      ...prev,
      [activeLang]: { code: found.code, stdin: found.stdin },
    }));
    setResultsByLang((prev) => {
      const next = { ...prev };
      delete next[activeLang];
      return next;
    });
    setRequestErrorByLang((prev) => {
      const next = { ...prev };
      delete next[activeLang];
      return next;
    });
    setSaveFeedback(null);
    setMobilePane('code');
  };

  const handleReset = () => {
    const presetId = selectedPresetByLang[activeLang];
    if (presetId === 'blank') {
      handleSwitchToBlank();
      return;
    }
    if (presetId === 'challenge' && initialChallenge) {
      setDrafts((prev) => ({
        ...prev,
        [activeLang]: {
          code: buildChallengeTemplate(activeLang, initialChallenge),
          stdin: '',
        },
      }));
      setResultsByLang((prev) => {
        const next = { ...prev };
        delete next[activeLang];
        return next;
      });
      setRequestErrorByLang((prev) => {
        const next = { ...prev };
        delete next[activeLang];
        return next;
      });
      return;
    }
    if (presetId.startsWith('saved:')) {
      const saved = langSavedSnippets.find((s) => `saved:${s.id}` === presetId);
      if (saved) {
        handleLoadSavedSnippet(saved);
        return;
      }
    }
    const found = cfg.presets.find((p) => p.id === presetId) ?? cfg.presets[0];
    setDrafts((prev) => ({
      ...prev,
      [activeLang]: { code: found.code, stdin: found.stdin },
    }));
    setResultsByLang((prev) => {
      const next = { ...prev };
      delete next[activeLang];
      return next;
    });
    setRequestErrorByLang((prev) => {
      const next = { ...prev };
      delete next[activeLang];
      return next;
    });
  };

  const handleSaveSnippet = async (overwriteExisting: boolean) => {
    if (savingSnippet) return;
    setSaveFeedback(null);
    setSavingSnippet(true);
    try {
      const saved = await saveCodeSnippet(user, {
        snippetId: overwriteExisting && activeSavedSnippet ? activeSavedSnippet.id : undefined,
        language: activeLang,
        title: saveTitle,
        code: currentDraft.code,
        stdin: currentDraft.stdin,
      });
      setSavedSnippets((prev) => [saved, ...prev.filter((item) => item.id !== saved.id)]);
      setSelectedSavedIdByLang((prev) => ({ ...prev, [activeLang]: saved.id }));
      setSelectedPresetByLang((prev) => ({ ...prev, [activeLang]: `saved:${saved.id}` }));
      setSaveTitle(saved.title);
      setSavePanelOpen(false);
      setSaveFeedback({
        type: 'success',
        text: user
          ? `Saved "${saved.title}" to your account.`
          : `Saved "${saved.title}" to this browser.`,
      });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to save program.',
      });
    } finally {
      setSavingSnippet(false);
    }
  };

  const handleDeleteSnippet = async (snippetId: string) => {
    if (deletingSnippetId) return;
    setDeletingSnippetId(snippetId);
    setSaveFeedback(null);
    try {
      await deleteCodeSnippet(user, snippetId);
      setSavedSnippets((prev) => prev.filter((item) => item.id !== snippetId));
      setConfirmDeleteId(null);
      if (activeSavedId === snippetId) {
        setSelectedSavedIdByLang((prev) => {
          const next = { ...prev };
          delete next[activeLang];
          return next;
        });
        setSelectedPresetByLang((prev) => ({ ...prev, [activeLang]: 'blank' }));
      }
      setSaveFeedback({ type: 'success', text: 'Deleted saved program.' });
    } catch (err) {
      setSaveFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete program.',
      });
    } finally {
      setDeletingSnippetId(null);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentDraft.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleRun = async () => {
    if (running || !currentDraft.code.trim()) return;
    const langAtStart = activeLang;
    const configAtStart = LANGUAGE_CONFIGS[langAtStart];
    const draftAtStart = drafts[langAtStart];

    setRunning(true);
    setRequestErrorByLang((prev) => {
      const next = { ...prev };
      delete next[langAtStart];
      return next;
    });
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobilePane('output');
    }

    const started = performance.now();
    try {
      const res = await fetch(configAtStart.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: draftAtStart.code,
          stdin: draftAtStart.stdin,
        }),
      });
      const rawText = await res.text();
      let data: {
        supported?: boolean;
        mode?: string;
        compiled?: boolean;
        exitCode?: number | null;
        stdout?: string;
        stderr?: string;
        reason?: string;
        error?: string;
      } = {};
      try {
        data = rawText ? (JSON.parse(rawText) as typeof data) : {};
      } catch {
        data = {};
      }
      const elapsed = Math.round(performance.now() - started);

      if (!res.ok) {
        setRequestErrorByLang((prev) => ({
          ...prev,
          [langAtStart]: data.error ?? `Failed to execute ${configAtStart.label} code (HTTP ${res.status}).`,
        }));
      } else {
        setResultsByLang((prev) => ({
          ...prev,
          [langAtStart]: {
            supported: Boolean(data.supported),
            mode: data.mode,
            compiled: data.compiled,
            exitCode: data.exitCode ?? 0,
            stdout: data.stdout ?? '',
            stderr: data.stderr ?? '',
            reason: data.reason,
            durationMs: elapsed,
            command: configAtStart.commandPreview,
            ranAt: new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            }),
          },
        }));
      }
    } catch {
      setRequestErrorByLang((prev) => ({
        ...prev,
        [langAtStart]: `Network error while contacting ${configAtStart.label} runtime endpoint.`,
      }));
    } finally {
      setRunning(false);
    }
  };

  const canRun = !running && currentDraft.code.trim().length > 0;
  const hasErrorOutput = Boolean(
    currentError ||
      (currentResult &&
        (currentResult.compiled === false ||
          (currentResult.exitCode ?? 0) !== 0 ||
          currentResult.stderr)),
  );
  const hasSuccessOutput = Boolean(
    currentResult &&
      currentResult.compiled !== false &&
      (currentResult.exitCode ?? 0) === 0 &&
      !currentError,
  );

  return (
    <div className="h-full overflow-y-auto overflow-x-hidden p-3 sm:p-5 lg:p-6 pb-20 sm:pb-6 space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#090f24]/95 p-3 sm:p-5 space-y-4 min-w-0">
        {/* Header + Language Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 rounded-xl bg-slate-900 dark:bg-slate-800 border border-slate-700/80 flex items-center justify-center text-cyan-400 shrink-0">
              <TerminalSquare className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white truncate">
                Multi-Language Code Terminal
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums truncate">
                {checkingStatus
                  ? 'Inspecting Java, C++, Python, and JavaScript runtimes...'
                  : `${cfg.label} · ${currentStatus?.version ?? 'Sandbox Ready'} · 5s execution limit`}
              </p>
            </div>
          </div>

          {/* 4-Language Tab Bar */}
          <div
            className="grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
            role="tablist"
            aria-label="Select Programming Language"
          >
            {LANG_ORDER.map((langId) => {
              const item = LANGUAGE_CONFIGS[langId];
              const isSelected = activeLang === langId;
              return (
                <button
                  key={langId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveLang(langId)}
                  className={`min-h-[44px] sm:min-h-[36px] px-2.5 sm:px-4 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    isSelected
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <span className="sm:hidden">{item.shortLabel}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
          <select
            value={selectedPresetByLang[activeLang]}
            onChange={(e) => handleSelectPreset(e.target.value)}
            aria-label={`Load ${cfg.label} template or saved program`}
            className="w-full sm:w-auto sm:min-w-[260px] min-h-[44px] sm:min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-base sm:text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <optgroup label="Templates & Starters">
              {initialChallenge && (
                <option value="challenge">Challenge: {initialChallenge.title}</option>
              )}
              <option value="blank">Plain / Blank (Write Your Own Code)</option>
              {cfg.presets.map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </optgroup>
            {langSavedSnippets.length > 0 && (
              <optgroup label="My Saved Programs">
                {langSavedSnippets.map((item) => (
                  <option key={item.id} value={`saved:${item.id}`}>
                    Saved: {item.title}
                  </option>
                ))}
              </optgroup>
            )}
          </select>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSwitchToBlank}
              title="Open empty editor to write your own code from scratch"
              className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                selectedPresetByLang[activeLang] === 'blank'
                  ? `${cfg.accentBorder} bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white`
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-400'
              }`}
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              Blank
            </button>

            <button
              type="button"
              onClick={() => {
                setSaveFeedback(null);
                if (!savePanelOpen && activeSavedSnippet) {
                  setSaveTitle(activeSavedSnippet.title);
                }
                setSavePanelOpen((prev) => !prev);
              }}
              className={`min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                savePanelOpen
                  ? `${cfg.accentBorder} bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white`
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-slate-400'
              }`}
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className="min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-slate-400 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>

            <button
              type="button"
              onClick={handleRun}
              disabled={!canRun}
              title={`Run ${cfg.label} (Ctrl+Enter)`}
              className={`col-span-2 sm:col-span-1 min-h-[44px] sm:min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                canRun
                  ? `${cfg.accentBg} active:scale-[0.98] text-white shadow-sm cursor-pointer`
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed'
              }`}
            >
              <Play className="h-3.5 w-3.5 shrink-0" />
              {running ? 'Running...' : `Run ${cfg.shortLabel}`}
            </button>
          </div>
        </div>

        {/* Inline Save Program Form */}
        {savePanelOpen && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSaveSnippet(Boolean(activeSavedSnippet));
            }}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3 space-y-2.5"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <label
                htmlFor="terminal-save-title"
                className="text-xs font-semibold text-slate-800 dark:text-slate-200"
              >
                Save your {cfg.label} program
              </label>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {user
                  ? 'Syncs to your signed-in account'
                  : 'Saved in this browser · Sign in to sync across devices'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <input
                id="terminal-save-title"
                type="text"
                value={saveTitle}
                onChange={(e) => setSaveTitle(e.target.value)}
                maxLength={80}
                placeholder={`Program name (e.g. My ${cfg.shortLabel} Solution)`}
                className="flex-1 min-h-[44px] sm:min-h-[36px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-base sm:text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
              />
              <div className="flex flex-wrap items-center gap-2">
                {activeSavedSnippet && (
                  <button
                    type="button"
                    disabled={savingSnippet}
                    onClick={() => void handleSaveSnippet(true)}
                    className={`flex-1 sm:flex-none min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white whitespace-nowrap ${cfg.accentBg} disabled:opacity-60`}
                  >
                    {savingSnippet ? 'Saving...' : 'Update Saved'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={savingSnippet}
                  onClick={() => void handleSaveSnippet(false)}
                  className={`flex-1 sm:flex-none min-h-[44px] sm:min-h-[36px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                    activeSavedSnippet
                      ? 'border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:border-slate-400'
                      : `${cfg.accentBg} text-white`
                  } disabled:opacity-60`}
                >
                  {savingSnippet
                    ? 'Saving...'
                    : activeSavedSnippet
                      ? 'Save as New'
                      : 'Save Code'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSavePanelOpen(false);
                    setSaveFeedback(null);
                  }}
                  className="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {saveFeedback && (
          <div
            className={`rounded-xl border p-2.5 flex items-center justify-between gap-2 text-xs ${
              saveFeedback.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300'
            }`}
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              {saveFeedback.type === 'success' ? (
                <BookmarkCheck className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
              )}
              <span className="truncate">{saveFeedback.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setSaveFeedback(null)}
              className="text-[11px] font-medium opacity-75 hover:opacity-100 shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Mobile View Switcher (< lg) */}
        <div
          className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 lg:hidden"
          role="tablist"
          aria-label="Terminal Mobile View"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'code'}
            onClick={() => setMobilePane('code')}
            className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              mobilePane === 'code'
                ? `bg-white dark:bg-slate-800 ${cfg.accentText} shadow-sm`
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" />
            Code
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'input'}
            onClick={() => setMobilePane('input')}
            className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              mobilePane === 'input'
                ? `bg-white dark:bg-slate-800 ${cfg.accentText} shadow-sm`
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            Input
            {currentDraft.stdin.trim().length > 0 && (
              <span className="h-2 w-2 rounded-full bg-cyan-500" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mobilePane === 'output'}
            onClick={() => setMobilePane('output')}
            className={`min-h-[44px] rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 ${
              mobilePane === 'output'
                ? `bg-white dark:bg-slate-800 ${cfg.accentText} shadow-sm`
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            Terminal
            {running ? (
              <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" aria-hidden="true" />
            ) : hasErrorOutput ? (
              <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
            ) : hasSuccessOutput ? (
              <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
            ) : null}
          </button>
        </div>

        {/* Workspace Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 min-w-0">
          {/* Source Editor */}
          <div className={`lg:col-span-7 min-w-0 ${mobilePane === 'code' ? 'block' : 'hidden lg:block'}`}>
            <SmartCodeEditor
              language={activeLang}
              fileName={cfg.fileName}
              code={currentDraft.code}
              onChange={updateCurrentCode}
              onRun={() => void handleRun()}
              quickSnippets={cfg.quickSnippets}
              indentTrigger={cfg.indentTrigger}
              placeholder={`Write your ${cfg.label} code from scratch here, then click Save or Run ${cfg.shortLabel}...`}
              ariaLabel={`${cfg.label} Source Code Editor`}
              accentTextClass={cfg.accentText}
              heightClass="h-[270px] sm:h-[400px] lg:h-[450px]"
              editorRef={textareaRef}
            />
          </div>

          {/* Standard Input + Live Terminal Output */}
          <div className="lg:col-span-5 flex flex-col gap-3 min-w-0">
            <div
              className={`rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-3 min-w-0 ${
                mobilePane === 'input' ? 'block' : 'hidden lg:block'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="terminal-stdin-input"
                  className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
                >
                  Standard Input (stdin)
                </label>
                {currentDraft.stdin && (
                  <button
                    type="button"
                    onClick={() => updateCurrentStdin('')}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    <Eraser className="h-3 w-3" />
                    Clear
                  </button>
                )}
              </div>
              <textarea
                id="terminal-stdin-input"
                value={currentDraft.stdin}
                onChange={(e) => updateCurrentStdin(e.target.value)}
                rows={4}
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                autoComplete="off"
                placeholder={`Optional stdin passed to ${cfg.fileName}...`}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-base sm:text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div
              className={`flex-col gap-3 flex-1 min-w-0 ${
                mobilePane === 'output' ? 'flex' : 'hidden lg:flex'
              }`}
            >
              {currentError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{currentError}</span>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 flex-1 min-h-[240px] flex flex-col min-w-0">
                <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-2 pb-2 border-b border-slate-800/80">
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <Terminal className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                    Terminal Output
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {currentResult && (
                      <span
                        className={
                          currentResult.compiled !== false && currentResult.exitCode === 0
                            ? 'text-emerald-400 tabular-nums'
                            : 'text-rose-400 tabular-nums'
                        }
                      >
                        {currentResult.compiled === false
                          ? 'Compile Error'
                          : `Exit ${currentResult.exitCode ?? 0}`}
                        {` · ${currentResult.durationMs}ms`}
                      </span>
                    )}
                    {currentResult && (
                      <button
                        type="button"
                        onClick={() => {
                          setResultsByLang((prev) => {
                            const next = { ...prev };
                            delete next[activeLang];
                            return next;
                          });
                          setRequestErrorByLang((prev) => {
                            const next = { ...prev };
                            delete next[activeLang];
                            return next;
                          });
                        }}
                        className="text-slate-500 hover:text-slate-200 normal-case font-medium"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>

                <div className="font-mono text-xs text-slate-400 mb-2 truncate">
                  <span className="text-cyan-400">$</span> {cfg.commandPreview}
                </div>

                {currentResult ? (
                  <div className="space-y-2 font-mono text-xs overflow-auto flex-1">
                    {currentResult.reason && (
                      <p className="text-amber-300 whitespace-pre-wrap">{currentResult.reason}</p>
                    )}
                    {currentResult.stdout && (
                      <pre className="text-emerald-300 whitespace-pre-wrap break-words">
                        {currentResult.stdout}
                      </pre>
                    )}
                    {currentResult.stderr && (
                      <pre className="text-rose-400 whitespace-pre-wrap break-words">
                        {currentResult.stderr}
                      </pre>
                    )}
                    {!currentResult.stdout && !currentResult.stderr && !currentResult.reason && (
                      <p className="text-slate-500 italic">(Process exited cleanly with no output)</p>
                    )}
                    <div className="pt-2 border-t border-slate-800/70 text-[11px] text-slate-500 tabular-nums">
                      Finished at {currentResult.ranAt} · {currentResult.mode === 'remote-sandbox' ? 'Cloud Sandbox' : 'Local Runtime'}
                    </div>
                  </div>
                ) : (
                  <p className="font-mono text-xs text-slate-500">
                    {running
                      ? `Running ${cfg.fileName}...`
                      : `Tap "Run ${cfg.shortLabel}" (or press Ctrl+Enter) to execute ${cfg.fileName}.`}
                  </p>
                )}
              </div>

              {/* Mobile Quick Return / Re-run */}
              <div className="grid grid-cols-2 gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setMobilePane('code')}
                  className="min-h-[44px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Edit Code
                </button>
                <button
                  type="button"
                  onClick={handleRun}
                  disabled={!canRun}
                  className={`min-h-[44px] rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                    canRun
                      ? `${cfg.accentBg} text-white`
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  <Play className="h-3.5 w-3.5" />
                  {running ? 'Running...' : 'Run Again'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Saved Custom Programs Strip */}
        {langSavedSnippets.length > 0 && (
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <FolderOpen className={`h-4 w-4 ${cfg.accentText}`} />
                Saved {cfg.label} Programs ({langSavedSnippets.length})
              </div>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Click Load to open in editor
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {langSavedSnippets.map((item) => {
                const isActive = activeSavedId === item.id;
                const lines = item.code.split('\n').length;
                const isConfirmingDelete = confirmDeleteId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`rounded-xl border p-3 flex items-center justify-between gap-2 transition-colors ${
                      isActive
                        ? `${cfg.accentBorder} bg-slate-50 dark:bg-slate-900/90`
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums truncate">
                        {lines} {lines === 1 ? 'line' : 'lines'} ·{' '}
                        {new Date(item.updatedAtMs).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isConfirmingDelete ? (
                        <>
                          <button
                            type="button"
                            disabled={deletingSnippetId === item.id}
                            onClick={() => void handleDeleteSnippet(item.id)}
                            className="min-h-[44px] sm:min-h-[30px] px-3 sm:px-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-[11px] font-semibold"
                          >
                            {deletingSnippetId === item.id ? '...' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-[44px] sm:min-h-[30px] px-2.5 sm:px-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs sm:text-[11px] text-slate-600 dark:text-slate-300"
                          >
                            Keep
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => handleLoadSavedSnippet(item)}
                            className="min-h-[44px] sm:min-h-[30px] px-3 sm:px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-slate-400 text-xs font-medium text-slate-700 dark:text-slate-200"
                          >
                            Load
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(item.id)}
                            aria-label={`Delete ${item.title}`}
                            className="min-h-[44px] min-w-[44px] sm:min-h-[30px] sm:min-w-[30px] inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:text-rose-500 hover:border-rose-500/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
