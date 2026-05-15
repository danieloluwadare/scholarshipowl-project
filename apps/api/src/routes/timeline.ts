import { Router } from 'express';
import { readinessService } from '../services/readinessService.js';

export const timelineRouter = Router();

timelineRouter.get(
  '/:profileId/programs/:programId/timeline',
  (req, res, next) => {
    try {
      const events = readinessService.timeline(
        req.params.profileId,
        req.params.programId,
      );
      res.json({ events });
    } catch (err) {
      next(err);
    }
  },
);
