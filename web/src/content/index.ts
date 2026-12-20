// Question content for the private build only (decision 25). Read at build time from the
// content repository checkout named by QB_QUESTION_CONTENT; empty in the public build.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { CONTENT_ENV, imageFor, type ContentRecord, type QuestionImage } from '@/lib/questionImages';

export function contentDir(): string | null {
  const dir = process.env[CONTENT_ENV];
  return dir ? path.resolve(dir) : null;
}

export function isPrivateBuild(): boolean {
  return contentDir() !== null;
}

let cached: Map<string, QuestionImage> | null = null;

/** Image per released-question id; an empty map in the public build. */
export async function getQuestionImages(): Promise<Map<string, QuestionImage>> {
  if (cached) return cached;
  const dir = contentDir();
  if (!dir) return (cached = new Map());
  const records = JSON.parse(readFileSync(path.join(dir, 'questions.json'), 'utf8')) as ContentRecord[];
  return (cached = new Map(records.map((r) => [r.id, imageFor(r)])));
}
