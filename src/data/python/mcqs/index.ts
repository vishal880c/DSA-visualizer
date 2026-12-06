import type { PythonModuleId, PythonMcqQuestion } from '../../../types/python';
import { BEGINNER_PYTHON_MCQS } from './beginner';
import { INTERMEDIATE_PYTHON_MCQS } from './intermediate';
import { ADVANCED_PYTHON_MCQS } from './advanced';

export const ALL_PYTHON_MCQS: PythonMcqQuestion[] = [
  ...BEGINNER_PYTHON_MCQS,
  ...INTERMEDIATE_PYTHON_MCQS,
  ...ADVANCED_PYTHON_MCQS,
];

export const PYTHON_MCQS_BY_MODULE: Record<PythonModuleId, PythonMcqQuestion[]> =
  ALL_PYTHON_MCQS.reduce(
    (acc, q) => {
      if (!acc[q.moduleId]) {
        acc[q.moduleId] = [];
      }
      acc[q.moduleId].push(q);
      return acc;
    },
    {} as Record<PythonModuleId, PythonMcqQuestion[]>,
  );
