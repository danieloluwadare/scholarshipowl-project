import { Router } from 'express';
import { programRepo } from '../repos/programRepo.js';
import { programListQuerySchema } from '../validation/schemas.js';
import { NotFoundError } from '../errors.js';

export const programsRouter = Router();

programsRouter.get('/', (req, res, next) => {
  try {
    const query = programListQuerySchema.parse(req.query);
    const result = programRepo.list(query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

programsRouter.get('/:id', (req, res, next) => {
  try {
    const program = programRepo.getById(req.params.id);
    if (!program) throw new NotFoundError('Program not found');
    res.json(program);
  } catch (err) {
    next(err);
  }
});
