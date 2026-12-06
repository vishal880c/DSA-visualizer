import type { PythonModuleId, PythonTopicNote } from '../../types/python';
import { BEGINNER_PYTHON_NOTES } from './notesBeginner';
import { INTERMEDIATE_PYTHON_NOTES } from './notesIntermediate';
import { ADVANCED_PYTHON_NOTES } from './notesAdvanced';

export const ALL_PYTHON_NOTES: PythonTopicNote[] = [
  ...BEGINNER_PYTHON_NOTES,
  ...INTERMEDIATE_PYTHON_NOTES,
  ...ADVANCED_PYTHON_NOTES,
];

export const PYTHON_NOTES_MAP: Record<PythonModuleId, PythonTopicNote> = ALL_PYTHON_NOTES.reduce(
  (acc, note) => {
    acc[note.moduleId] = note;
    return acc;
  },
  {} as Record<PythonModuleId, PythonTopicNote>,
);
