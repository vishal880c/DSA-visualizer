import type { JavaModuleId, JavaTopicNote } from '../../types/java';
import { BEGINNER_JAVA_NOTES } from './notesBeginner';
import { INTERMEDIATE_JAVA_NOTES } from './notesIntermediate';
import { ADVANCED_JAVA_NOTES } from './notesAdvanced';

export const ALL_JAVA_NOTES: JavaTopicNote[] = [
  ...BEGINNER_JAVA_NOTES,
  ...INTERMEDIATE_JAVA_NOTES,
  ...ADVANCED_JAVA_NOTES,
];

export const JAVA_NOTE_MAP: Record<JavaModuleId, JavaTopicNote> = ALL_JAVA_NOTES.reduce(
  (acc, item) => {
    acc[item.moduleId] = item;
    return acc;
  },
  {} as Record<JavaModuleId, JavaTopicNote>,
);
