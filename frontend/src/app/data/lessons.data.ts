import { Lesson } from '../models/lesson.model';
import { LESSONS_PART_0 } from './lessons-part0.data';
import { LESSONS_PART_1 } from './lessons-part1.data';
import { LESSONS_PART_2 } from './lessons-part2.data';
import { LESSON_GUIDES } from './lessons-guides.data';
import { LESSONS_PART_3 } from './lessons-part3.data';
import { LESSONS_PART_4 } from './lessons-part4.data';

// Applique les guides pédagogiques (vocabulaire, exemple de syntaxe, étapes et indices détaillés).
function applyGuide(lesson: Lesson): Lesson {
  const guide = LESSON_GUIDES[lesson.id];
  if (!guide) {
    return lesson;
  }
  return {
    ...lesson,
    vocabulary: guide.vocabulary,
    syntaxExample: guide.syntaxExample,
    mission: { ...lesson.mission, steps: guide.steps },
    hints: guide.hints,
  };
}

// Le numéro affiché (« Étape N ») suit l’ordre du cours, du chapitre 0 au dernier chapitre.
export const LESSONS: Lesson[] = [
  ...LESSONS_PART_0,
  ...LESSONS_PART_1,
  ...LESSONS_PART_2,
  ...LESSONS_PART_3,
  ...LESSONS_PART_4,
]
  .map(applyGuide)
  .map((lesson, index) => ({ ...lesson, number: index + 1 }));
