'use client';

import { Link } from '@qb/design-system';
import { useStudySheet } from '@/lib/studySheet';

/** The header's "Study sheet (N)" link (private build only, patterns.md "Pick and print"). */
export function StudySheetLink() {
  const { ids } = useStudySheet();
  return <Link href="/sheet/">{`Study sheet (${ids.length})`}</Link>;
}
