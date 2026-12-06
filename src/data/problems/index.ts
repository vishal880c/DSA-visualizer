import type { CodingProblem } from '../../types/problems';
import { GROUP_1_PROBLEMS } from './group1';
import { GROUP_2_PROBLEMS } from './group2';
import { GROUP_3_PROBLEMS } from './group3';
import { GROUP_4_PROBLEMS } from './group4';

export * from './helpers';

export const ALL_CODING_PROBLEMS: CodingProblem[] = [
  ...GROUP_1_PROBLEMS,
  ...GROUP_2_PROBLEMS,
  ...GROUP_3_PROBLEMS,
  ...GROUP_4_PROBLEMS,
];
