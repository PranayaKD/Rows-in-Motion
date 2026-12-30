export type Difficulty = 'easy' | 'medium' | 'hard';

export interface LessonExercise {
  id: string;
  difficulty: Difficulty;
  prompt: string;
  hint: string;
  solutionSql: string;
  orderMatters: boolean;
}

export interface LessonContent {
  id: string;
  chapterIndex: number;
  title: string;
  summary: string;
  explanation: string[];
  syntax: string;
  exampleSql: string;
  commonMistake: {
    badSql: string;
    whyWrong: string;
    fixedSql: string;
  };
  exercises: [LessonExercise, LessonExercise, LessonExercise];
}
