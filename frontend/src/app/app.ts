import { Component, computed, OnInit, signal } from '@angular/core';
import { ButtonDirective } from 'primeng/button';
import { CodeEditorComponent } from './components/code-editor/code-editor';
import { LESSONS } from './data/lessons.data';
import { CheckResult, ExerciseFile, Lesson } from './models/lesson.model';

const COMPLETED_KEY = 'cours-nestjs-completed-v2';
const DRAFTS_KEY = 'cours-nestjs-drafts-v2';

interface SyncResponse {
  ok: boolean;
  stage?: 'compile' | 'runtime' | 'sync';
  output?: string;
}

interface ChapterGroup {
  name: string;
  lessons: { lesson: Lesson; index: number }[];
}

@Component({
  selector: 'app-root',
  imports: [ButtonDirective, CodeEditorComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  protected readonly runnerUrl = 'http://localhost:3001';
  protected readonly nestUrl = 'http://localhost:3000';
  protected readonly lessons = LESSONS;

  protected readonly chapters: ChapterGroup[] = this.buildChapters();

  protected readonly currentIndex = signal(0);
  protected readonly menuOpen = signal(false);

  protected readonly completedIds = signal<string[]>(this.loadCompleted());
  private drafts: Record<string, ExerciseFile[]> = this.loadDrafts();

  protected readonly activeFiles = signal<ExerciseFile[]>([]);
  protected readonly activeFileIndex = signal(0);

  protected readonly runnerStatus = signal<'checking' | 'online' | 'offline'>('checking');
  protected readonly statusMessage = signal('Connexion au playground...');

  protected readonly isRunning = signal(false);
  protected readonly runPhase = signal<string>('');
  protected readonly syncError = signal<{ stage: string; output: string } | null>(null);
  protected readonly checkResults = signal<CheckResult[] | null>(null);
  protected readonly revealedHintsCount = signal(0);

  protected readonly currentLesson = computed(() => this.lessons[this.currentIndex()]);
  protected readonly currentFile = computed<ExerciseFile | null>(
    () => this.activeFiles()[this.activeFileIndex()] ?? null,
  );
  protected readonly completedCount = computed(() => this.completedIds().length);
  protected readonly progressPercent = computed(() =>
    Math.round((this.completedCount() / this.lessons.length) * 100),
  );
  protected readonly isCurrentCompleted = computed(() =>
    this.completedIds().includes(this.currentLesson().id),
  );
  protected readonly allChecksPassed = computed(() => {
    const results = this.checkResults();
    return results !== null && results.length > 0 && results.every((r) => r.passed);
  });

  ngOnInit(): void {
    this.loadLessonFiles(this.currentLesson());
    void this.checkRunnerStatus();
  }

  private buildChapters(): ChapterGroup[] {
    const map = new Map<string, { lesson: Lesson; index: number }[]>();
    this.lessons.forEach((lesson, index) => {
      const list = map.get(lesson.chapter) ?? [];
      list.push({ lesson, index });
      map.set(lesson.chapter, list);
    });
    return Array.from(map.entries()).map(([name, lessons]) => ({ name, lessons }));
  }

  protected async checkRunnerStatus(): Promise<void> {
    this.runnerStatus.set('checking');
    this.statusMessage.set('Vérification...');
    try {
      const res = await fetch(`${this.runnerUrl}/status`);
      if (res.ok) {
        this.runnerStatus.set('online');
        this.statusMessage.set('Playground prêt');
      } else {
        this.runnerStatus.set('offline');
        this.statusMessage.set('Playground erreur');
      }
    } catch {
      this.runnerStatus.set('offline');
      this.statusMessage.set('Hors ligne — lance "npm run start:dev" dans backend/');
    }
  }

  protected toggleMenu(): void {
    this.menuOpen.update((v) => !v);
  }

  protected selectLesson(index: number): void {
    if (index < 0 || index >= this.lessons.length) return;
    this.currentIndex.set(index);
    this.menuOpen.set(false);
    this.checkResults.set(null);
    this.syncError.set(null);
    this.revealedHintsCount.set(0);
    this.loadLessonFiles(this.lessons[index]);
  }

  protected nextLesson(): void {
    if (this.currentIndex() < this.lessons.length - 1) {
      this.selectLesson(this.currentIndex() + 1);
    }
  }

  protected prevLesson(): void {
    if (this.currentIndex() > 0) {
      this.selectLesson(this.currentIndex() - 1);
    }
  }

  protected selectFile(index: number): void {
    this.activeFileIndex.set(index);
  }

  protected onCodeChange(newContent: string): void {
    const files = this.activeFiles().map((f, i) =>
      i === this.activeFileIndex() ? { ...f, content: newContent } : f,
    );
    this.activeFiles.set(files);
    this.drafts[this.currentLesson().id] = files;
    this.saveDrafts();
  }

  protected resetLessonCode(): void {
    const lesson = this.currentLesson();
    const cloned = lesson.starterFiles.map((f) => ({ ...f }));
    this.activeFiles.set(cloned);
    this.activeFileIndex.set(0);
    delete this.drafts[lesson.id];
    this.saveDrafts();
    this.syncError.set(null);
    this.checkResults.set(null);
  }

  protected applySolution(): void {
    const lesson = this.currentLesson();
    const cloned = lesson.solutionFiles.map((f) => ({ ...f }));
    this.activeFiles.set(cloned);
    if (this.activeFileIndex() >= cloned.length) {
      this.activeFileIndex.set(0);
    }
    this.drafts[lesson.id] = cloned;
    this.saveDrafts();
    this.syncError.set(null);
  }

  protected async runAndVerify(): Promise<void> {
    if (this.isRunning()) return;
    const lesson = this.currentLesson();
    this.isRunning.set(true);
    this.syncError.set(null);
    this.checkResults.set(null);
    this.runPhase.set('Compilation TypeScript et démarrage de NestJS...');

    try {
      let syncRes: Response;
      try {
        syncRes = await fetch(`${this.runnerUrl}/sync`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ files: this.activeFiles() }),
        });
      } catch {
        this.runnerStatus.set('offline');
        this.statusMessage.set('Hors ligne — lance "npm run start:dev" dans backend/');
        this.syncError.set({
          stage: 'connexion',
          output:
            'Impossible de joindre le runner sur http://localhost:3001.\nLance "npm run start:dev" dans D:\\www\\coursNestJS\\backend.',
        });
        return;
      }

      this.runnerStatus.set('online');
      this.statusMessage.set('Playground prêt');

      const data = (await syncRes.json()) as SyncResponse;
      if (!data.ok) {
        this.syncError.set({
          stage: data.stage === 'compile' ? 'Erreur TypeScript' : 'Erreur au démarrage NestJS',
          output: data.output ?? 'Erreur inconnue.',
        });
        return;
      }

      this.runPhase.set('Exécution des tests HTTP...');
      const results = await lesson.runChecks(this.nestUrl);
      this.checkResults.set(results);

      if (results.length > 0 && results.every((r) => r.passed)) {
        this.markCompleted(lesson.id);
      }
    } finally {
      this.isRunning.set(false);
      this.runPhase.set('');
    }
  }

  protected revealNextHint(): void {
    const max = this.currentLesson().hints.length;
    if (this.revealedHintsCount() < max) {
      this.revealedHintsCount.update((c) => c + 1);
    }
  }

  protected isCompleted(lessonId: string): boolean {
    return this.completedIds().includes(lessonId);
  }

  protected resetAllProgress(): void {
    this.completedIds.set([]);
    this.saveCompleted([]);
    this.checkResults.set(null);
  }

  private loadLessonFiles(lesson: Lesson): void {
    const saved = this.drafts[lesson.id];
    const files =
      saved && saved.length > 0
        ? saved.map((f) => ({ ...f }))
        : lesson.starterFiles.map((f) => ({ ...f }));
    this.activeFiles.set(files);
    this.activeFileIndex.set(0);
  }

  private markCompleted(lessonId: string): void {
    if (!this.completedIds().includes(lessonId)) {
      const updated = [...this.completedIds(), lessonId];
      this.completedIds.set(updated);
      this.saveCompleted(updated);
    }
  }

  private loadCompleted(): string[] {
    try {
      const raw = localStorage.getItem(COMPLETED_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }

  private saveCompleted(ids: string[]): void {
    try {
      localStorage.setItem(COMPLETED_KEY, JSON.stringify(ids));
    } catch {
      // ignore
    }
  }

  private loadDrafts(): Record<string, ExerciseFile[]> {
    try {
      const raw = localStorage.getItem(DRAFTS_KEY);
      if (!raw) return {};
      return JSON.parse(raw) as Record<string, ExerciseFile[]>;
    } catch {
      return {};
    }
  }

  private saveDrafts(): void {
    try {
      localStorage.setItem(DRAFTS_KEY, JSON.stringify(this.drafts));
    } catch {
      // ignore
    }
  }
}
