import { defineStore } from 'pinia';
import type { StudentProfile } from '@app/shared';

const STORAGE_KEY = 'scholarshipowl:profile';

interface PersistedProfile {
  profileId: string;
  name: string;
  email: string;
  lastProgramId: string | null;
}

export const useProfileStore = defineStore('profile', {
  state: () => ({
    profileId: null as string | null,
    name: '' as string,
    email: '' as string,
    lastProgramId: null as string | null,
  }),
  actions: {
    setProfile(profile: StudentProfile) {
      this.profileId = profile.id;
      this.name = profile.name;
      this.email = profile.email;
      this.persist();
    },
    setLastProgram(programId: string) {
      this.lastProgramId = programId;
      this.persist();
    },
    clear() {
      this.profileId = null;
      this.name = '';
      this.email = '';
      this.lastProgramId = null;
      if (import.meta.client) localStorage.removeItem(STORAGE_KEY);
    },
    persist() {
      if (!import.meta.client) return;
      if (!this.profileId) return;
      const payload: PersistedProfile = {
        profileId: this.profileId,
        name: this.name,
        email: this.email,
        lastProgramId: this.lastProgramId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    },
    hydrateFromStorage() {
      if (!import.meta.client) return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      try {
        const data = JSON.parse(raw) as PersistedProfile;
        this.profileId = data.profileId;
        this.name = data.name;
        this.email = data.email;
        this.lastProgramId = data.lastProgramId ?? null;
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    },
  },
});
