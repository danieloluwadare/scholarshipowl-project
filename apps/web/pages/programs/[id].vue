<template>
  <section v-if="program">
    <NuxtLink to="/programs" class="text-sm text-brand-700 hover:underline">&larr; Back to programs</NuxtLink>
    <div class="mt-4 flex items-start justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">{{ program.name }}</h1>
        <p class="mt-1 text-sm text-slate-600">
          <span class="pill bg-slate-100 text-slate-700 mr-2">{{ degreeLabel(program.degreeType) }}</span>
          Application deadline <span class="font-medium text-slate-800">{{ formatDate(program.applicationDeadline) }}</span>
        </p>
      </div>
      <button class="btn-primary" :disabled="starting" data-testid="start-checklist" @click="startChecklist">
        {{ starting ? 'Starting…' : (profile.profileId ? 'Start my checklist' : 'Sign in to start') }}
      </button>
    </div>

    <p v-if="startError" class="mt-3 text-sm text-rose-600">{{ startError }}</p>

    <div class="mt-8">
      <h2 class="text-lg font-semibold text-slate-900">Requirements</h2>
      <ul class="mt-4 space-y-3">
        <li v-for="r in program.requirements" :key="r.id" class="card">
          <div class="flex items-start justify-between gap-4">
            <div>
              <div class="flex items-center gap-2">
                <h3 class="font-medium text-slate-900">{{ r.title }}</h3>
                <span :class="r.required ? 'pill bg-rose-50 text-rose-700' : 'pill bg-slate-100 text-slate-600'">
                  {{ r.required ? 'Required' : 'Optional' }}
                </span>
                <span class="pill bg-brand-50 text-brand-700">{{ typeLabel(r.type) }}</span>
              </div>
              <p v-if="r.description" class="mt-1 text-sm text-slate-600">{{ r.description }}</p>
            </div>
            <span class="text-xs text-slate-500 whitespace-nowrap">{{ r.dueOffsetDays }} days before deadline</span>
          </div>
        </li>
      </ul>
    </div>
  </section>
  <section v-else-if="pending" class="text-slate-500">Loading…</section>
  <section v-else class="text-rose-600">Program not found.</section>
</template>

<script setup lang="ts">
import type { Program } from '@app/shared';

const route = useRoute();
const router = useRouter();
const profile = useProfileStore();
const config = useRuntimeConfig();
const apiBase = config.public.apiBaseUrl;
const id = route.params.id as string;

const { data: program, pending } = await useFetch<Program>(
  new URL(`/api/programs/${id}`, apiBase).toString(),
);

const starting = ref(false);
const startError = ref<string | null>(null);

async function startChecklist() {
  if (!profile.profileId) {
    await router.push('/onboarding');
    return;
  }
  startError.value = null;
  starting.value = true;
  try {
    const api = useApi();
    await api.post(`/api/profiles/${profile.profileId}/programs/${id}/checklist`);
    profile.setLastProgram(id);
    await router.push(`/dashboard/${profile.profileId}/${id}`);
  } catch (err) {
    startError.value = err instanceof Error ? err.message : 'Could not start checklist';
  } finally {
    starting.value = false;
  }
}

function degreeLabel(d: string): string {
  switch (d) {
    case 'BACHELORS': return "Bachelor's";
    case 'MASTERS':   return "Master's";
    case 'PHD':       return 'PhD';
    default:          return d;
  }
}

function typeLabel(t: string): string {
  return t.replace('_', ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}
</script>
