import type { JavaModuleId, JavaPracticeProblem } from '../../types/java';
import { JAVA_PRACTICE_GROUP_1 } from './practiceProblems1';
import { JAVA_PRACTICE_GROUP_2 } from './practiceProblems2';

export const ALL_JAVA_PRACTICE_PROBLEMS: JavaPracticeProblem[] = [
  ...JAVA_PRACTICE_GROUP_1,
  ...JAVA_PRACTICE_GROUP_2,
];

export const JAVA_PROBLEMS_BY_MODULE: Record<JavaModuleId, JavaPracticeProblem[]> =
  ALL_JAVA_PRACTICE_PROBLEMS.reduce(
    (acc, prob) => {
      if (!acc[prob.moduleId]) acc[prob.moduleId] = [];
      acc[prob.moduleId].push(prob);
      return acc;
    },
    {} as Record<JavaModuleId, JavaPracticeProblem[]>,
  );

export function getPracticeProblemsForModule(moduleId: JavaModuleId): JavaPracticeProblem[] {
  return ALL_JAVA_PRACTICE_PROBLEMS.filter((p) => p.moduleId === moduleId);
}
