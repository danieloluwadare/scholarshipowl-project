import { Router } from 'express';
import { readinessService } from '../services/readinessService.js';

export const readinessRouter = Router();

readinessRouter.get(
  '/:profileId/programs/:programId/readiness',
  (req, res, next) => {
    try {
      const snapshot = readinessService.compute(
        req.params.profileId,
        req.params.programId,
      );
      res.json(snapshot);
    } catch (err) {
      next(err);
    }
  },
);
