import type { JavaMcqQuestion, JavaModuleId } from '../../../types/java';
import { BEGINNER_JAVA_MCQS } from './beginnerMcqs';
import { INTERMEDIATE_JAVA_MCQS } from './intermediateMcqs';
import { ADVANCED_JAVA_MCQS } from './advancedMcqs';

export const ALL_JAVA_MCQS: JavaMcqQuestion[] = [
  ...BEGINNER_JAVA_MCQS,
  ...INTERMEDIATE_JAVA_MCQS,
  ...ADVANCED_JAVA_MCQS,
];

export const JAVA_MCQS_BY_MODULE: Record<JavaModuleId, JavaMcqQuestion[]> = ALL_JAVA_MCQS.reduce(
  (acc, item) => {
    if (!acc[item.moduleId]) acc[item.moduleId] = [];
    acc[item.moduleId].push(item);
    return acc;
  },
  {} as Record<JavaModuleId, JavaMcqQuestion[]>,
);
