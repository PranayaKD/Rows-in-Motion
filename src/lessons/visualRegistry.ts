import { SQL_SYLLABUS } from './syllabus';
import { SUBTOPIC_CONTENT } from './subtopicContent';

export type VisualKind = 'query' | 'change' | 'concept' | 'none';

export interface VisualSpec {
  id: string;
  visual: VisualKind;
  description: string;
  conceptSteps?: { title: string; detail: string }[];
}

const NONE_IDS = new Set([
  '1.1', '1.2', '2.1', '2.2', '2.3', '2.5', '2.6',
  '3.1', '3.2', '3.3', '3.4',
  '18.1', '18.2', '18.3',
  '19.1', '19.2', '19.3',
  '24.1', '24.2', '24.3',
  '25.1', '25.2', '25.3',
  '26.1', '26.2', '26.3',
  '27.4', '27.6',
]);

const CHANGE_IDS = new Set([
  '5.1', '5.2', '5.3', '5.4', '5.5', '6.5',
  '7.1', '7.2', '7.3', '7.4', '7.5', '7.6',
]);

const CONCEPT_IDS = new Set([
  '1.3', '1.4', '2.4', '4.1', '4.2', '4.3', '4.4', '4.5',
  '5.6', '6.1', '6.2', '6.3', '6.4', '9.8', '13.1', '13.2',
  '17.1', '17.2', '17.3', '17.4', '17.5',
  '20.1', '20.2', '20.3', '20.4', '20.5', '20.6', '20.7', '20.8',
  '21.1', '21.2', '21.3', '21.4', '21.5', '21.6', '21.7',
  '22.1', '22.2', '22.3', '22.4', '22.5', '22.6', '22.7', '22.8',
  '23.1', '23.2', '23.3', '23.4', '23.5',
  '24.4', '27.5', '27.7',
]);

function buildSpec(id: string, title: string): VisualSpec {
  if (NONE_IDS.has(id)) {
    return {
      id,
      visual: 'none',
      description: `Text-only topic (${title}); canvas and controls hidden.`,
    };
  }
  if (CHANGE_IDS.has(id)) {
    return {
      id,
      visual: 'change',
      description: `Before/after table state showing ${title} on a live table.`,
    };
  }
  if (CONCEPT_IDS.has(id)) {
    const content = SUBTOPIC_CONTENT[id];
    return {
      id,
      visual: 'concept',
      description: `Scripted visual scene illustrating ${title}.`,
      conceptSteps: [
        { title: '1. Core Idea', detail: content?.definition ?? title },
        { title: '2. How It Works', detail: content?.howItWorks ?? content?.concept ?? title },
        { title: '3. Key Rule / Edge Case', detail: content?.commonMistake ?? 'Verify edge cases.' },
      ],
    };
  }
  return {
    id,
    visual: 'query',
    description: `Live SELECT execution trace on employees/departments for ${title}.`,
  };
}

export const VISUAL_REGISTRY: Record<string, VisualSpec> = Object.fromEntries(
  SQL_SYLLABUS.flatMap((stage) =>
    stage.modules.flatMap((mod) =>
      mod.sections.map((sec) => [sec.id, buildSpec(sec.id, sec.title)]),
    ),
  ),
);

export function getVisualSpec(id: string | null | undefined): VisualSpec | null {
  if (!id) return null;
  return VISUAL_REGISTRY[id] ?? null;
}
