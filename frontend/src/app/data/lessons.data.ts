import { Lesson } from '../models/lesson.model';
import { LESSONS_PART_1 } from './lessons-part1.data';
import { LESSONS_PART_2 } from './lessons-part2.data';

export const LESSONS: Lesson[] = [...LESSONS_PART_1, ...LESSONS_PART_2];
