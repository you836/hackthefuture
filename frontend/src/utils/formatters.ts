import type { EditableDeliverable, EditableQuestion } from '../types/brief';

export function formatBriefForCopy(
  projectBrief: string,
  deliverables: EditableDeliverable[]
): string {
  const lines: string[] = [projectBrief.trim()];

  if (deliverables.length > 0) {
    lines.push('', 'Deliverables Checklist');
    for (const item of deliverables) {
      lines.push(`${item.checked ? '[x]' : '[ ]'} ${item.title}`);
    }
  }

  return lines.join('\n').trim();
}

export function formatQuestionsForCopy(questions: EditableQuestion[]): string {
  const selected = questions.filter((q) => q.selected);
  if (selected.length === 0) {
    return 'No clarification questions selected.';
  }

  const lines: string[] = [
    'Hi,',
    '',
    'Thanks for sharing your project request! Before we finalize the scope and timeline, could you please clarify a few quick questions?',
    '',
  ];

  selected.forEach((q, idx) => {
    lines.push(`${idx + 1}. [${q.priority}] ${q.question}`);
  });

  lines.push('', 'Once we have these details, I will share the final project plan.');
  return lines.join('\n');
}

export function formatFullPackageForCopy(
  originalRequest: string,
  projectBrief: string,
  deliverables: EditableDeliverable[],
  questions: EditableQuestion[]
): string {
  return [
    'ORIGINAL CLIENT REQUEST',
    `"${originalRequest}"`,
    '',
    'PROJECT BRIEF',
    formatBriefForCopy(projectBrief, deliverables),
    '',
    'CLIENT QUESTIONS',
    formatQuestionsForCopy(questions),
  ].join('\n');
}
