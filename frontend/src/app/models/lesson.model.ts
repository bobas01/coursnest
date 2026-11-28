export interface CheckResult {
  label: string;
  passed: boolean;
  detail: string;
}

export interface ExerciseFile {
  path: string; // chemin relatif dans backend/src/sandbox/
  content: string;
}

export interface VocabularyItem {
  term: string;
  definition: string;
}

export interface SyntaxExample {
  title: string;
  code: string;
}

export interface Lesson {
  id: string;
  number: number;
  chapter: string;
  title: string;
  subtitle: string;
  duration: string;
  concept: {
    intro: string;
    keyPoints: string[];
    symfonyParallel?: string;
  };
  vocabulary?: VocabularyItem[];
  mission: {
    summary: string;
    steps: string[];
  };
  syntaxExample?: SyntaxExample;
  hints: string[];
  starterFiles: ExerciseFile[];
  solutionFiles: ExerciseFile[];
  runChecks: (baseUrl: string) => Promise<CheckResult[]>;
}
