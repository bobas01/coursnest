export interface CheckResult {
  label: string;
  passed: boolean;
  detail: string;
}

export interface ExerciseFile {
  path: string; // chemin relatif dans backend/src/sandbox/
  content: string;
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
  mission: {
    summary: string;
    steps: string[];
  };
  hints: string[];
  starterFiles: ExerciseFile[];
  solutionFiles: ExerciseFile[];
  runChecks: (baseUrl: string) => Promise<CheckResult[]>;
}
