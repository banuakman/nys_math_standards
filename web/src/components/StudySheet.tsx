'use client';

import { useMemo, useState } from 'react';
import {
  Button,
  Cluster,
  EmptyState,
  Heading,
  Link,
  PrintRegion,
  QuestionFigure,
  Stack,
  Switch,
} from '@qb/design-system';
import type { SheetItem } from '@/data';
import { TYPE_LABEL } from '@/lib/format';
import { altFor, questionName, type QuestionImage } from '@/lib/questionImages';
import { useStudySheet } from '@/lib/studySheet';

export interface SheetEntry extends SheetItem {
  image: QuestionImage;
}

function pointsText(points: number | null): string | null {
  return points === null ? null : `${points} ${points === 1 ? 'point' : 'points'}`;
}

/** "NYSED, 2019 Grade 7 Mathematics Test, question 14 (NY-7.RP.2)" */
function sourceLine(e: SheetEntry): string {
  const q = e.questionIsItemId ? `item ${e.questionLabel}` : `question ${e.questionLabel}`;
  return `NYSED, ${e.year} Grade 7 Mathematics Test, ${q} (${e.standardCode})`;
}

function KeyLine({ n, e }: { n: number; e: SheetEntry }) {
  if (e.questionType === 'multiple_choice') {
    return <li>{e.answerKey ? `${n}. ${e.answerKey}` : `${n}. Multiple choice: the key for ${questionName(e.year, e.questionLabel, e.questionIsItemId)} is not in this data yet.`}</li>;
  }
  const what = [TYPE_LABEL[e.questionType], pointsText(e.points)].filter(Boolean).join(', ');
  return (
    <li>
      {`${n}. ${what}. `}
      {e.scoringPdfUrl ? (
        <Link href={e.scoringPdfUrl} external>
          {`Rubric: NYSED ${e.year} scoring materials (PDF)`}
        </Link>
      ) : (
        `The rubric for ${e.year} is not in this data.`
      )}
    </li>
  );
}

/** The study sheet (design-system/docs/patterns.md "Pick and print"). */
export function StudySheet({ entries }: { entries: SheetEntry[] }) {
  const sheet = useStudySheet();
  const byId = useMemo(() => new Map(entries.map((e) => [e.id, e])), [entries]);
  const picked = sheet.ids.flatMap((id) => (byId.has(id) ? [byId.get(id)!] : []));
  const [nameLine, setNameLine] = useState(true);
  const [sources, setSources] = useState(true);
  const [answerKey, setAnswerKey] = useState(false);
  const standards = [...new Set(picked.map((e) => e.standardCode))];

  return (
    <Stack gap="xl">
      <Stack gap="sm">
        <Heading level={1}>Study sheet</Heading>
        {standards.length ? <p>{`Standards: ${standards.join(', ')}`}</p> : null}
        {picked.length && nameLine ? <p>Name: ______________________________ Date: ______________</p> : null}
      </Stack>

      {picked.length === 0 ? (
        <EmptyState
          title="No questions on the study sheet yet"
          description="Open a standard, turn on the question images and tick the questions you want."
          action={<Link href="/">Browse the standards</Link>}
        />
      ) : (
        <>
          <PrintRegion print="hide">
            <Stack as="section" gap="md">
              <Heading level={2}>Before you print</Heading>
              <p>
                {`${picked.length} ${picked.length === 1 ? 'question' : 'questions'}, in the order shown. Print uses your browser's print window; choose "Save as PDF" there for a PDF. Buttons and these options are left off the paper.`}
              </p>
              <Stack gap="sm">
                <Switch label="Name and date line" checked={nameLine} onCheckedChange={setNameLine} />
                <Switch label="Source under each question" checked={sources} onCheckedChange={setSources} />
                <Switch label="Answer key on its own page" checked={answerKey} onCheckedChange={setAnswerKey} />
              </Stack>
              <Cluster gap="sm">
                <Button variant="primary" onClick={() => window.print()}>
                  Print or save as PDF
                </Button>
                <Button variant="danger" onClick={sheet.clear}>
                  Clear the sheet
                </Button>
              </Cluster>
            </Stack>
          </PrintRegion>

          <Stack as="ol" gap="xl">
            {picked.map((e, i) => (
              <li key={e.id}>
                <PrintRegion print="keep-together">
                  <QuestionFigure
                    src={e.image.src}
                    width={e.image.width}
                    height={e.image.height}
                    alt={altFor(e.year, e.questionLabel, e.questionIsItemId)}
                    caption={`Question ${i + 1}`}
                    loading="eager"
                    footnote={sources ? sourceLine(e) : undefined}
                    action={
                      <Cluster gap="sm">
                        <Button disabled={i === 0} onClick={() => sheet.move(e.id, -1)}>
                          Move up
                        </Button>
                        <Button disabled={i === picked.length - 1} onClick={() => sheet.move(e.id, 1)}>
                          Move down
                        </Button>
                        <Button onClick={() => sheet.set(e.id, false)}>Remove</Button>
                      </Cluster>
                    }
                  />
                </PrintRegion>
              </li>
            ))}
          </Stack>

          <p>Questions: New York State Education Department, released Grade 7 Mathematics Test questions.</p>

          {answerKey ? (
            <PrintRegion print="new-page">
              <Stack as="section" gap="md">
                <Heading level={2}>Answer key</Heading>
                <Stack as="ul" gap="xs">
                  {picked.map((e, i) => (
                    <KeyLine key={e.id} n={i + 1} e={e} />
                  ))}
                </Stack>
              </Stack>
            </PrintRegion>
          ) : null}
        </>
      )}
    </Stack>
  );
}
