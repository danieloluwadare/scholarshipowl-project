import { describe, expect, it } from 'vitest';
import type { Program, Requirement } from '@app/shared';
import {
  buildTimeline,
  computeReadinessSnapshot,
} from '../../src/services/readinessComputation.js';

function req(partial: Partial<Requirement> & Pick<Requirement, 'id' | 'title' | 'required' | 'dueOffsetDays'>): Requirement {
  return {
    programId: 'prog_test',
    type: 'ESSAY',
    description: null,
    evidenceType: 'TEXT',
    ...partial,
  };
}

const baseProgram: Program = {
  id: 'prog_test',
  name: 'Test Program',
  degreeType: 'BACHELORS',
  applicationDeadline: '2027-06-30',
  requirements: [
    req({ id: 'r_far', title: 'Far out', required: true, dueOffsetDays: 90 }),
    req({ id: 'r_mid', title: 'Middle', required: true, dueOffsetDays: 30 }),
    req({ id: 'r_near', title: 'Soon', required: true, dueOffsetDays: 7 }),
    req({ id: 'r_opt', title: 'Optional essay', required: false, dueOffsetDays: 14 }),
  ],
};

describe('computeReadinessSnapshot', () => {
  it('scores 0 when no required items are complete', () => {
    const items = [
      { requirement_id: 'r_far', status: 'PENDING' as const },
      { requirement_id: 'r_mid', status: 'PENDING' as const },
      { requirement_id: 'r_near', status: 'PENDING' as const },
    ];
    const snap = computeReadinessSnapshot('p1', 'prog_test', baseProgram, items);
    expect(snap.completed).toBe(0);
    expect(snap.totalRequired).toBe(3);
    expect(snap.readinessScore).toBe(0);
    expect(snap.missingRequirements).toHaveLength(3);
    expect(snap.nextMilestones).toHaveLength(3);
  });

  it('counts only required requirements toward score and missing list', () => {
    const items = [
      { requirement_id: 'r_far', status: 'COMPLETE' as const },
      { requirement_id: 'r_mid', status: 'COMPLETE' as const },
      { requirement_id: 'r_near', status: 'COMPLETE' as const },
      { requirement_id: 'r_opt', status: 'PENDING' as const },
    ];
    const snap = computeReadinessSnapshot('p1', 'prog_test', baseProgram, items);
    expect(snap.totalRequired).toBe(3);
    expect(snap.completed).toBe(3);
    expect(snap.readinessScore).toBe(1);
    expect(snap.missingRequirements).toHaveLength(0);
    expect(snap.nextMilestones).toHaveLength(0);
  });

  it('treats IN_PROGRESS as incomplete for scoring and missing', () => {
    const items = [
      { requirement_id: 'r_far', status: 'COMPLETE' as const },
      { requirement_id: 'r_mid', status: 'IN_PROGRESS' as const },
      { requirement_id: 'r_near', status: 'PENDING' as const },
    ];
    const snap = computeReadinessSnapshot('p1', 'prog_test', baseProgram, items);
    expect(snap.completed).toBe(1);
    expect(snap.readinessScore).toBeCloseTo(1 / 3);
    expect(snap.missingRequirements.map((m) => m.id).sort()).toEqual(['r_mid', 'r_near']);
  });

  it('sorts missing requirements by computed due date ascending', () => {
    const items = [{ requirement_id: 'r_far', status: 'PENDING' as const }];
    const snap = computeReadinessSnapshot('p1', 'prog_test', baseProgram, items);
    const dates = snap.missingRequirements.map((m) => m.dueDate);
    const sorted = [...dates].sort();
    expect(dates).toEqual(sorted);
    // Larger dueOffsetDays => earlier calendar due date (farther before deadline).
    expect(snap.missingRequirements[0].id).toBe('r_far');
    expect(snap.missingRequirements.at(-1)?.id).toBe('r_near');
  });

  it('caps nextMilestones at five entries', () => {
    const reqs: Requirement[] = [];
    for (let i = 0; i < 8; i++) {
      reqs.push(
        req({
          id: `r_${i}`,
          title: `Req ${i}`,
          required: true,
          dueOffsetDays: 10 + i,
        }),
      );
    }
    const program: Program = {
      ...baseProgram,
      requirements: reqs,
    };
    const items = reqs.map((r) => ({ requirement_id: r.id, status: 'PENDING' as const }));
    const snap = computeReadinessSnapshot('p1', 'prog_test', program, items);
    expect(snap.missingRequirements).toHaveLength(8);
    expect(snap.nextMilestones).toHaveLength(5);
  });

  it('returns readinessScore 1 when there are zero required requirements', () => {
    const program: Program = {
      ...baseProgram,
      requirements: [req({ id: 'o1', title: 'Only optional', required: false, dueOffsetDays: 5 })],
    };
    const snap = computeReadinessSnapshot('p1', 'prog_test', program, []);
    expect(snap.totalRequired).toBe(0);
    expect(snap.readinessScore).toBe(1);
    expect(snap.completed).toBe(0);
    expect(snap.missingRequirements).toHaveLength(0);
  });

  it('handles checklist rows for requirements not on the program (ignored for score)', () => {
    const items = [
      { requirement_id: 'r_far', status: 'COMPLETE' as const },
      { requirement_id: 'r_mid', status: 'COMPLETE' as const },
      { requirement_id: 'r_near', status: 'COMPLETE' as const },
      { requirement_id: 'ghost', status: 'PENDING' as const },
    ];
    const snap = computeReadinessSnapshot('p1', 'prog_test', baseProgram, items);
    expect(snap.readinessScore).toBe(1);
  });
});

describe('buildTimeline', () => {
  it('includes every requirement plus the application deadline, sorted by date', () => {
    const items = [
      { requirement_id: 'r_far', status: 'COMPLETE' as const },
      { requirement_id: 'r_mid', status: 'PENDING' as const },
    ];
    const events = buildTimeline(baseProgram, items);
    expect(events).toHaveLength(baseProgram.requirements.length + 1);

    const dates = events.map((e) => e.date);
    expect([...dates].sort()).toEqual(dates);

    const deadline = events.find((e) => e.id === 'tl_deadline_prog_test');
    expect(deadline?.date).toBe('2027-06-30');
    expect(deadline?.relatedRequirementId).toBe('');

    const far = events.find((e) => e.relatedRequirementId === 'r_far');
    expect(far?.status).toBe('COMPLETE');
    const mid = events.find((e) => e.relatedRequirementId === 'r_mid');
    expect(mid?.status).toBe('PENDING');
  });

  it('uses NOT_STARTED when there is no checklist row for a requirement', () => {
    const events = buildTimeline(baseProgram, []);
    const near = events.find((e) => e.relatedRequirementId === 'r_near');
    expect(near?.status).toBe('NOT_STARTED');
  });
});
