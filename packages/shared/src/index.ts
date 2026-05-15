/**
 * Shared types between the API and the Web app.
 * Kept dependency-free so it can be imported from either side.
 */

export type DegreeType = 'BACHELORS' | 'MASTERS' | 'PHD';

export type RequirementType =
  | 'TRANSCRIPT'
  | 'ESSAY'
  | 'TEST_SCORE'
  | 'RECOMMENDATION'
  | 'APPLICATION_FORM'
  | 'PORTFOLIO';

export type EvidenceType = 'FILE' | 'TEXT' | 'LINK';

export type ChecklistStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETE';

export type TargetTerm =
  | 'FALL_2026'
  | 'SPRING_2027'
  | 'FALL_2027'
  | 'SPRING_2028';

export type EducationLevel =
  | 'HIGH_SCHOOL'
  | 'ASSOCIATES'
  | 'BACHELORS'
  | 'MASTERS';

export interface Requirement {
  id: string;
  programId: string;
  type: RequirementType;
  title: string;
  description: string | null;
  dueOffsetDays: number;
  required: boolean;
  evidenceType: EvidenceType;
}

export interface Program {
  id: string;
  name: string;
  degreeType: DegreeType;
  applicationDeadline: string; // ISO date (YYYY-MM-DD)
  requirements: Requirement[];
}

export interface ProgramSummary {
  id: string;
  name: string;
  degreeType: DegreeType;
  applicationDeadline: string;
  requirementCount: number;
}

export interface StudentProfile {
  id: string;
  name: string;
  email: string;
  educationLevel: EducationLevel;
  gpa: number | null;
  testScores: Record<string, number> | null;
  targetTerm: TargetTerm;
}

export interface ChecklistItem {
  id: string;
  profileId: string;
  programId: string;
  requirementId: string;
  status: ChecklistStatus;
  notes: string | null;
  /** computed: applicationDeadline - dueOffsetDays */
  dueDate: string;
  /** denormalized for UI convenience */
  requirement: Requirement;
}

export interface ReadinessSnapshot {
  profileId: string;
  programId: string;
  readinessScore: number; // 0..1
  completed: number;
  totalRequired: number;
  missingRequirements: Array<Requirement & { dueDate: string }>;
  nextMilestones: Array<Requirement & { dueDate: string }>;
}

export interface TimelineEvent {
  id: string;
  title: string;
  date: string;
  status: ChecklistStatus | 'NOT_STARTED';
  relatedRequirementId: string;
}

export interface ApiError {
  error: {
    code: 'NOT_FOUND' | 'VALIDATION_ERROR' | 'CONFLICT' | 'INTERNAL';
    message: string;
    details?: unknown;
  };
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}
