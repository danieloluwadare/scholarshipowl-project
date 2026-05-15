import { checklistRepo } from '../repos/checklistRepo.js';
import { programRepo } from '../repos/programRepo.js';
import { profileRepo } from '../repos/profileRepo.js';
import { NotFoundError } from '../errors.js';
import {
  buildTimeline,
  computeReadinessSnapshot,
} from './readinessComputation.js';

export const readinessService = {
  compute(profileId: string, programId: string) {
    if (!profileRepo.getById(profileId)) {
      throw new NotFoundError('Profile not found');
    }
    const program = programRepo.getById(programId);
    if (!program) throw new NotFoundError('Program not found');

    const items = checklistRepo.listFor(profileId, programId);
    return computeReadinessSnapshot(profileId, programId, program, items);
  },

  timeline(profileId: string, programId: string) {
    if (!profileRepo.getById(profileId)) {
      throw new NotFoundError('Profile not found');
    }
    const program = programRepo.getById(programId);
    if (!program) throw new NotFoundError('Program not found');

    const items = checklistRepo.listFor(profileId, programId);
    return buildTimeline(program, items);
  },
};
