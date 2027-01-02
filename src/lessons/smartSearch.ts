import { SQL_SYLLABUS } from './syllabus';
import { SUBTOPIC_CONTENT } from './subtopicContent';

export interface SearchHit {
  id: string;
  moduleId: string;
  moduleTitle: string;
  title: string;
  score: number;
}

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

export function smartSearchLessons(rawQuery: string, limit = 8): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const qTokens = q.split(/\s+/).filter(Boolean);

  const hits: SearchHit[] = [];
  for (const stage of SQL_SYLLABUS) {
    for (const mod of stage.modules) {
      for (const sec of mod.sections) {
        const titleLower = sec.title.toLowerCase();
        const summaryLower = (SUBTOPIC_CONTENT[sec.id]?.summary ?? '').toLowerCase();
        const haystack = `${sec.id} ${titleLower} ${summaryLower}`;

        let score = 0;
        if (sec.id === q) score += 100;
        if (titleLower.includes(q)) score += 60;
        else if (haystack.includes(q)) score += 30;

        const words = titleLower.split(/[\s,/()-]+/).filter(Boolean);
        for (const qt of qTokens) {
          if (haystack.includes(qt)) {
            score += 20;
          } else {
            let best = 99;
            for (const w of words) {
              if (Math.abs(w.length - qt.length) <= 2) {
                best = Math.min(best, editDistance(qt, w));
              }
            }
            if (best <= 2) score += 15 - best * 4;
          }
        }

        if (score > 0) {
          hits.push({
            id: sec.id,
            moduleId: mod.id,
            moduleTitle: mod.title,
            title: sec.title,
            score,
          });
        }
      }
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}
