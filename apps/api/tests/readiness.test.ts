import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import request from 'supertest';

// Use a throwaway DB for the whole test file.
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'scholarshipowl-api-'));
process.env.DB_PATH = path.join(tmpDir, 'test.db');

// Imports below depend on DB_PATH, so they must come after we set it.
const { createApp } = await import('../src/app.js');
const { initDb, closeDb } = await import('../src/db/index.js');
const { runSeed } = await import('../src/db/seed.js');

const app = createApp();

beforeAll(() => {
  initDb();
  runSeed();
});

afterAll(() => {
  closeDb();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('Readiness flow', () => {
  it('end-to-end: create profile -> generate checklist -> mark complete -> assert score & missing & timeline', async () => {
    const profileRes = await request(app)
      .post('/api/profiles')
      .send({
        name: 'Test Student',
        email: `test+${Date.now()}@example.com`,
        educationLevel: 'HIGH_SCHOOL',
        gpa: 3.7,
        testScores: { SAT: 1450 },
        targetTerm: 'FALL_2027',
      })
      .expect(201);

    const profileId = profileRes.body.id as string;
    const programId = 'prog_cs_bs';

    const checklistRes = await request(app)
      .post(`/api/profiles/${profileId}/programs/${programId}/checklist`)
      .expect(201);

    const items = checklistRes.body.items as Array<{ requirementId: string; status: string; dueDate: string }>;
    expect(items.length).toBeGreaterThan(0);
    expect(items.every((i) => i.status === 'PENDING')).toBe(true);
    expect(items.every((i) => /^\d{4}-\d{2}-\d{2}$/.test(i.dueDate))).toBe(true);

    const checklistRes2 = await request(app)
      .post(`/api/profiles/${profileId}/programs/${programId}/checklist`)
      .expect(201);
    expect(checklistRes2.body.items.length).toBe(items.length);

    const initialReadinessRes = await request(app)
      .get(`/api/profiles/${profileId}/programs/${programId}/readiness`)
      .expect(200);

    const initial = initialReadinessRes.body;
    expect(initial.completed).toBe(0);
    expect(initial.readinessScore).toBe(0);
    expect(initial.totalRequired).toBeGreaterThan(0);
    expect(initial.missingRequirements.length).toBe(initial.totalRequired);
    expect(initial.nextMilestones.length).toBeGreaterThan(0);
    const milestoneDates = initial.nextMilestones.map((m: { dueDate: string }) => m.dueDate);
    const sortedDates = [...milestoneDates].sort();
    expect(milestoneDates).toEqual(sortedDates);

    const firstRequiredMissing = initial.missingRequirements[0];
    expect(firstRequiredMissing.required).toBe(true);

    await request(app)
      .patch(`/api/profiles/${profileId}/checklist/${firstRequiredMissing.id}`)
      .send({ status: 'COMPLETE', notes: 'Done!' })
      .expect(200);

    const afterRes = await request(app)
      .get(`/api/profiles/${profileId}/programs/${programId}/readiness`)
      .expect(200);

    const after = afterRes.body;
    expect(after.completed).toBe(1);
    expect(after.readinessScore).toBeCloseTo(1 / after.totalRequired);
    expect(after.missingRequirements.length).toBe(initial.missingRequirements.length - 1);
    expect(
      after.missingRequirements.find((r: { id: string }) => r.id === firstRequiredMissing.id),
    ).toBeUndefined();

    const timelineRes = await request(app)
      .get(`/api/profiles/${profileId}/programs/${programId}/timeline`)
      .expect(200);
    const events = timelineRes.body.events as Array<{ date: string; status: string; relatedRequirementId: string }>;
    // One event per requirement + one for the program deadline itself.
    expect(events.length).toBe(items.length + 1);
    const dates = events.map((e) => e.date);
    expect(dates).toEqual([...dates].sort());
    const completedEvent = events.find((e) => e.relatedRequirementId === firstRequiredMissing.id);
    expect(completedEvent?.status).toBe('COMPLETE');
  });

  it('rejects invalid profile input with 400 + validation error shape', async () => {
    const res = await request(app)
      .post('/api/profiles')
      .send({ name: '', email: 'not-an-email', educationLevel: 'WRONG', targetTerm: 'NEVER' })
      .expect(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details).toBeDefined();
  });

  it('returns 404 with consistent shape for unknown program', async () => {
    const res = await request(app).get('/api/programs/does-not-exist').expect(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
