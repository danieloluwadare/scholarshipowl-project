import { Router } from 'express';
import { checklistService } from '../services/checklistService.js';
import { checklistItemPatchSchema } from '../validation/schemas.js';

export const checklistRouter = Router();

/**
 * Idempotent: creates the checklist if it doesn't exist, or returns
 * the existing one. The student can hit this safely on every visit
 * to the dashboard, which is exactly what the spec's "Persistence"
 * acceptance criterion calls for.
 */
checklistRouter.post('/:profileId/programs/:programId/checklist', (req, res, next) => {
  try {
    const items = checklistService.getOrCreate(req.params.profileId, req.params.programId);
    res.status(201).json({ items });
  } catch (err) {
    next(err);
  }
});

checklistRouter.get('/:profileId/programs/:programId/checklist', (req, res, next) => {
  try {
    const items = checklistService.list(req.params.profileId, req.params.programId);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

checklistRouter.patch('/:profileId/checklist/:requirementId', (req, res, next) => {
  try {
    const patch = checklistItemPatchSchema.parse(req.body);
    const item = checklistService.updateItem(
      req.params.profileId,
      req.params.requirementId,
      patch,
    );
    res.json(item);
  } catch (err) {
    next(err);
  }
});
