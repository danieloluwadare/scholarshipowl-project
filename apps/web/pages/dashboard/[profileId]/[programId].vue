<template>
  <section class="space-y-8">
    <header class="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <NuxtLink :to="`/programs/${programId}`" class="text-sm text-brand-700 hover:underline">&larr; Program details</NuxtLink>
        <h1 class="mt-2 text-2xl font-bold text-slate-900">
          {{ program?.name ?? 'Loading…' }}
        </h1>
        <p v-if="program" class="text-sm text-slate-600">
          Application deadline <span class="font-medium text-slate-800">{{ formatDate(program.applicationDeadline) }}</span>
        </p>
      </div>
      <div v-if="profile.name" class="text-sm text-slate-500">
        Signed in as <span class="font-medium text-slate-700">{{ profile.name }}</span>
      </div>
    </header>

    <div v-if="loading" class="text-slate-500">Loading dashboard…</div>
    <div v-else-if="loadError" class="text-rose-600">
      {{ loadError }}
      <p class="mt-2 text-sm">
        <NuxtLink :to="`/programs/${programId}`" class="text-brand-700 hover:underline">Try starting the checklist again</NuxtLink>
      </p>
    </div>

    <template v-else-if="readiness">
      <div class="grid lg:grid-cols-3 gap-4">
        <ReadinessScore
          class="lg:col-span-1"
          :score="readiness.readinessScore"
          :completed="readiness.completed"
          :total-required="readiness.totalRequired"
        />
        <div class="lg:col-span-2">
          <MissingRequirements :items="readiness.missingRequirements" />
        </div>
      </div>

      <div class="grid lg:grid-cols-3 gap-4">
        <div class="lg:col-span-2 space-y-4">
          <ChecklistGroup
            v-for="group in checklistGroups"
            :key="group.title"
            :title="group.title"
            :items="group.items"
            @toggle="onToggle"
          />
        </div>
        <div class="lg:col-span-1">
          <Timeline :events="timeline" />
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
import type {
  ChecklistItem,
  Program,
  ReadinessSnapshot,
  TimelineEvent,
  RequirementType,
} from '@app/shared';

const route = useRoute();
const profile = useProfileStore();
const api = useApi();

const profileId = route.params.profileId as string;
const programId = route.params.programId as string;

const program = ref<Program | null>(null);
const checklist = ref<ChecklistItem[]>([]);
const readiness = ref<ReadinessSnapshot | null>(null);
const timeline = ref<TimelineEvent[]>([]);
const loading = ref(true);
const loadError = ref<string | null>(null);

async function loadAll() {
  loadError.value = null;
  try {
    const [p, c, r, t] = await Promise.all([
      api.get<Program>(`/api/programs/${programId}`),
      api.get<{ items: ChecklistItem[] }>(`/api/profiles/${profileId}/programs/${programId}/checklist`),
      api.get<ReadinessSnapshot>(`/api/profiles/${profileId}/programs/${programId}/readiness`),
      api.get<{ events: TimelineEvent[] }>(`/api/profiles/${profileId}/programs/${programId}/timeline`),
    ]);
    program.value = p;
    checklist.value = c.items;
    readiness.value = r;
    timeline.value = t.events;
  } catch (err) {
    loadError.value = err instanceof Error ? err.message : 'Failed to load dashboard';
  } finally {
    loading.value = false;
  }
}

async function refreshDerived() {
  const [r, t] = await Promise.all([
    api.get<ReadinessSnapshot>(`/api/profiles/${profileId}/programs/${programId}/readiness`),
    api.get<{ events: TimelineEvent[] }>(`/api/profiles/${profileId}/programs/${programId}/timeline`),
  ]);
  readiness.value = r;
  timeline.value = t.events;
}

async function onToggle(item: ChecklistItem) {
  const previousStatus = item.status;
  const nextStatus = item.status === 'COMPLETE' ? 'PENDING' : 'COMPLETE';

  const idx = checklist.value.findIndex((c) => c.id === item.id);
  if (idx !== -1) {
    checklist.value[idx] = { ...checklist.value[idx], status: nextStatus };
    if (readiness.value && item.requirement.required) {
      const delta = nextStatus === 'COMPLETE' ? 1 : -1;
      const newCompleted = Math.max(0, readiness.value.completed + delta);
      readiness.value = {
        ...readiness.value,
        completed: newCompleted,
        readinessScore: readiness.value.totalRequired
          ? newCompleted / readiness.value.totalRequired
          : 1,
      };
    }
  }

  try {
    await api.patch(`/api/profiles/${profileId}/checklist/${item.requirementId}`, {
      status: nextStatus,
    });
    await refreshDerived();
  } catch (err) {
    if (idx !== -1) {
      checklist.value[idx] = { ...checklist.value[idx], status: previousStatus };
    }
    loadError.value = err instanceof Error ? err.message : 'Failed to update item';
  }
}

const checklistGroups = computed(() => {
  const order: Array<{ key: RequirementType; title: string }> = [
    { key: 'APPLICATION_FORM', title: 'Application' },
    { key: 'TRANSCRIPT',       title: 'Transcripts' },
    { key: 'TEST_SCORE',       title: 'Test scores' },
    { key: 'ESSAY',            title: 'Essays' },
    { key: 'RECOMMENDATION',   title: 'Recommendations' },
    { key: 'PORTFOLIO',        title: 'Portfolio' },
  ];
  return order
    .map(({ key, title }) => ({
      title,
      items: checklist.value
        .filter((i) => i.requirement.type === key)
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    }))
    .filter((g) => g.items.length > 0);
});

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}

onMounted(() => {
  profile.setLastProgram(programId);
  void loadAll();
});
</script>
