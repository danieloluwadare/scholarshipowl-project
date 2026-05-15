<template>
  <section>
    <div class="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <h1 class="text-2xl font-bold text-slate-900">Programs</h1>
        <p class="mt-1 text-sm text-slate-600">Pick a program to generate your tailored readiness checklist.</p>
      </div>
      <div class="flex items-center gap-3">
        <input
          v-model="q"
          type="search"
          placeholder="Search programs…"
          class="input w-56"
          data-testid="program-search"
        />
        <select v-model="degreeType" class="input w-44" data-testid="program-degree-filter">
          <option value="">All degrees</option>
          <option value="BACHELORS">Bachelor's</option>
          <option value="MASTERS">Master's</option>
          <option value="PHD">PhD</option>
        </select>
      </div>
    </div>

    <div v-if="pending" class="mt-8 text-slate-500">Loading…</div>
    <div v-else-if="error" class="mt-8 text-rose-600">Failed to load programs.</div>
    <div v-else-if="data && data.items.length === 0" class="mt-8 text-slate-500">No programs match your filters.</div>

    <ul v-else-if="data" class="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <li v-for="p in data.items" :key="p.id" class="card hover:shadow-md transition cursor-pointer" @click="goTo(p.id)" data-testid="program-card">
        <div class="flex items-start justify-between gap-3">
          <h2 class="font-semibold text-slate-900">{{ p.name }}</h2>
          <span class="pill bg-slate-100 text-slate-700">{{ degreeLabel(p.degreeType) }}</span>
        </div>
        <p class="mt-3 text-sm text-slate-600">
          Deadline <span class="font-medium text-slate-800">{{ formatDate(p.applicationDeadline) }}</span>
        </p>
        <p class="text-sm text-slate-500">{{ p.requirementCount }} requirements</p>
        <div class="mt-4">
          <NuxtLink :to="`/programs/${p.id}`" class="text-sm font-medium text-brand-700 hover:underline">View details →</NuxtLink>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { PaginatedResult, ProgramSummary, DegreeType } from '@app/shared';

const q = ref('');
const degreeType = ref<'' | DegreeType>('');
const router = useRouter();

const config = useRuntimeConfig();
const apiBase = config.public.apiBaseUrl;

const { data, pending, error } = await useFetch<PaginatedResult<ProgramSummary>>(() => {
  const url = new URL('/api/programs', apiBase);
  if (q.value) url.searchParams.set('q', q.value);
  if (degreeType.value) url.searchParams.set('degreeType', degreeType.value);
  return url.toString();
}, { server: true });

function degreeLabel(d: string): string {
  switch (d) {
    case 'BACHELORS': return "Bachelor's";
    case 'MASTERS':   return "Master's";
    case 'PHD':       return 'PhD';
    default:          return d;
  }
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}

function goTo(id: string) {
  router.push(`/programs/${id}`);
}
</script>
