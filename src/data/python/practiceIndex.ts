import type { PythonModuleId, PythonPracticeProblem } from '../../types/python';
import { BEGINNER_PYTHON_PROBLEMS } from './practiceBeginner';
import { INTERMEDIATE_PYTHON_PROBLEMS } from './practiceIntermediate';
import { ADVANCED_PYTHON_PROBLEMS } from './practiceAdvanced';

export const ALL_PYTHON_PROBLEMS: PythonPracticeProblem[] = [
  ...BEGINNER_PYTHON_PROBLEMS,
  ...INTERMEDIATE_PYTHON_PROBLEMS,
  ...ADVANCED_PYTHON_PROBLEMS,
];

export const PYTHON_PROBLEMS_BY_MODULE: Record<PythonModuleId, PythonPracticeProblem[]> =
  ALL_PYTHON_PROBLEMS.reduce(
    (acc, prob) => {
      if (!acc[prob.moduleId]) {
        acc[prob.moduleId] = [];
      }
      acc[prob.moduleId].push(prob);
      return acc;
    },
    {} as Record<PythonModuleId, PythonPracticeProblem[]>,
  );
