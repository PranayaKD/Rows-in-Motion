import { describe, expect, it } from 'vitest';
import { SQL_SYLLABUS } from './syllabus';
import { SUBTOPIC_CONTENT } from './subtopicContent';
import { VISUAL_REGISTRY } from './visualRegistry';

describe('VISUAL_REGISTRY', () => {
  const allSections = SQL_SYLLABUS.flatMap((stage) =>
    stage.modules.flatMap((mod) => mod.sections),
  );

  it('declares a visual field for every lesson in SQL_SYLLABUS', () => {
    for (const sec of allSections) {
      const spec = VISUAL_REGISTRY[sec.id];
      expect(spec, `Missing visual spec for ${sec.id} (${sec.title})`).toBeDefined();
      expect(['query', 'change', 'concept', 'none']).toContain(spec.visual);
    }
  });

  it('ensures every non-none lesson has a working scene', () => {
    for (const sec of allSections) {
      const spec = VISUAL_REGISTRY[sec.id];
      if (spec.visual === 'none') continue;

      if (spec.visual === 'concept') {
        expect(
          spec.conceptSteps && spec.conceptSteps.length >= 2,
          `Concept lesson ${sec.id} must have at least 2 scripted steps`,
        ).toBe(true);
      } else {
        const content = SUBTOPIC_CONTENT[sec.id];
        expect(
          content?.exampleSql && content.exampleSql.trim().length > 0,
          `${spec.visual} lesson ${sec.id} must have non-empty exampleSql`,
        ).toBe(true);
      }
    }
  });
});
