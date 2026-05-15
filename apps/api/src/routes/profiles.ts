import { Router } from 'express';
import { profileRepo } from '../repos/profileRepo.js';
import {
  profileCreateSchema,
  profileUpdateSchema,
} from '../validation/schemas.js';
import { NotFoundError } from '../errors.js';

export const profilesRouter = Router();

profilesRouter.post('/', (req, res, next) => {
  try {
    const input = profileCreateSchema.parse(req.body);
    const profile = profileRepo.create(input);
    res.status(201).json(profile);
  } catch (err) {
    next(err);
  }
});

profilesRouter.get('/:id', (req, res, next) => {
  try {
    const profile = profileRepo.getById(req.params.id);
    if (!profile) throw new NotFoundError('Profile not found');
    res.json(profile);
  } catch (err) {
    next(err);
  }
});

profilesRouter.patch('/:id', (req, res, next) => {
  try {
    const input = profileUpdateSchema.parse(req.body);
    const profile = profileRepo.update(req.params.id, input);
    if (!profile) throw new NotFoundError('Profile not found');
    res.json(profile);
  } catch (err) {
    next(err);
  }
});
