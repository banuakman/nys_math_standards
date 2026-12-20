import { describe, expect, it } from 'vitest';
import { altFor, checkRecords, imageFor, questionName, QUESTIONS_URL } from '@/lib/questionImages';

const rec = { id: 'grade-7-2019-q14', image: { path: 'grade-7/2019/grade-7-2019-q14.png', dpi: 200, width: 1278, height: 629 } };

describe('question images (decision 25)', () => {
  it('serves the crop under /questions/ at its printed size (96/200 of its pixels)', () => {
    expect(imageFor(rec)).toEqual({ src: `${QUESTIONS_URL}grade-7/2019/grade-7-2019-q14.png`, width: 613, height: 302 });
  });

  it('names questions and 2013-2015 items', () => {
    expect(altFor(2019, '14', false)).toBe('Grade 7, 2019, question 14');
    expect(questionName(2014, '124070017_3', true)).toBe('2014 item 124070017_3');
  });

  it('accepts a complete set of records', () => {
    expect(checkRecords([rec], new Set([rec.id]))).toEqual([]);
  });

  it('reports unknown, duplicate, malformed and missing records', () => {
    const bad = { id: 'grade-7-1999-q1', image: { path: '../x.png', dpi: 0, width: 1, height: 1 } };
    const problems = checkRecords([rec, rec, bad], new Set([rec.id, 'grade-7-2019-q15']));
    expect(problems).toContain('grade-7-2019-q14: listed twice');
    expect(problems).toContain('grade-7-1999-q1: not in data/items.json');
    expect(problems).toContain('grade-7-1999-q1: image path, dpi or size missing or malformed');
    expect(problems).toContain('grade-7-2019-q15: no image record');
  });
});
