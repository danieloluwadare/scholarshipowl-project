<template>
  <div class="card flex items-center gap-5">
    <div class="relative h-24 w-24">
      <svg viewBox="0 0 36 36" class="h-24 w-24 -rotate-90">
        <circle cx="18" cy="18" r="15.5" fill="none" class="stroke-slate-200" stroke-width="3" />
        <circle
          cx="18"
          cy="18"
          r="15.5"
          fill="none"
          :class="ringColor"
          stroke-width="3"
          stroke-linecap="round"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="offset"
        />
      </svg>
      <div class="absolute inset-0 flex items-center justify-center text-lg font-semibold text-slate-900" data-testid="readiness-percent">
        {{ percent }}%
      </div>
    </div>
    <div>
      <p class="text-sm font-medium text-slate-500">Readiness score</p>
      <p class="text-xl font-semibold text-slate-900">
        {{ completed }} / {{ totalRequired }} required complete
      </p>
      <p class="mt-1 text-xs text-slate-500">{{ statusLabel }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  score: number;
  completed: number;
  totalRequired: number;
}>();

const circumference = 2 * Math.PI * 15.5;

const percent = computed(() => Math.round(props.score * 100));

const offset = computed(() => {
  const clamped = Math.max(0, Math.min(1, props.score));
  return circumference * (1 - clamped);
});

const ringColor = computed(() => {
  if (props.score >= 0.8) return 'stroke-emerald-500';
  if (props.score >= 0.5) return 'stroke-amber-500';
  return 'stroke-rose-500';
});

const statusLabel = computed(() => {
  if (props.totalRequired === 0) return 'No required items for this program.';
  if (props.score === 1) return 'Ready! Submit your application.';
  if (props.score >= 0.8) return 'Almost there.';
  if (props.score >= 0.5) return 'Making progress.';
  return 'Just getting started.';
});
</script>
