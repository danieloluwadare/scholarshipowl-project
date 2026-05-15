import { subtractDays } from '../util/date.js';
import type {
  ChecklistStatus,
  Program,
  ReadinessSnapshot,
  Requirement,
  TimelineEvent,
} from '@app/shared';

const MILESTONE_LIMIT = 5;

/** Minimal checklist row shape for pure readiness/timeline math. */
export interface ChecklistStatusRow {
  requirement_id: string;
  status: ChecklistStatus;
}

/**
 * Pure readiness math: no DB, no HTTP. Used by `readinessService` and unit-tested directly.
 */
export function computeReadinessSnapshot(
  profileId: string,
  programId: string,
  program: Program,
  items: ChecklistStatusRow[],
): ReadinessSnapshot {
  const statusByReq = new Map<string, ChecklistStatus>(
    items.map((i) => [i.requirement_id, i.status]),
  );

  const requiredReqs = program.requirements.filter((r) => r.required);
  const completedCount = requiredReqs.filter(
    (r) => statusByReq.get(r.id) === 'COMPLETE',
  ).length;

  const withDueDate = (r: Requirement) => ({
    ...r,
    dueDate: subtractDays(program.applicationDeadline, r.dueOffsetDays),
  });

  const missingRequirements = requiredReqs
    .filter((r) => statusByReq.get(r.id) !== 'COMPLETE')
    .map(withDueDate)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const nextMilestones = missingRequirements.slice(0, MILESTONE_LIMIT);

  const readinessScore =
    requiredReqs.length === 0 ? 1 : completedCount / requiredReqs.length;

  return {
    profileId,
    programId,
    readinessScore,
    completed: completedCount,
    totalRequired: requiredReqs.length,
    missingRequirements,
    nextMilestones,
  };
}

/**
 * Pure timeline construction + chronological sort.
 */
export function buildTimeline(
  program: Program,
  items: ChecklistStatusRow[],
): TimelineEvent[] {
  const statusByReq = new Map<string, ChecklistStatus>(
    items.map((i) => [i.requirement_id, i.status]),
  );

  const events: TimelineEvent[] = program.requirements.map((r) => ({
    id: `tl_${r.id}`,
    title: r.title,
    date: subtractDays(program.applicationDeadline, r.dueOffsetDays),
    status: statusByReq.get(r.id) ?? 'NOT_STARTED',
    relatedRequirementId: r.id,
  }));

  events.push({
    id: `tl_deadline_${program.id}`,
    title: `${program.name} — application deadline`,
    date: program.applicationDeadline,
    status: 'NOT_STARTED',
    relatedRequirementId: '',
  });

  events.sort((a, b) => a.date.localeCompare(b.date));
  return events;
}
