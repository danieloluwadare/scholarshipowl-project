<template>
  <section class="card">
    <h3 class="font-semibold text-slate-900">Timeline</h3>
    <ol class="mt-4 relative">
      <div class="absolute top-0 bottom-0 left-2.5 w-px bg-slate-200" aria-hidden="true" />
      <li v-for="(event, idx) in events" :key="event.id" class="relative pl-9 pb-4 last:pb-0">
        <span
          class="absolute left-0 top-1 grid place-items-center h-5 w-5 rounded-full ring-2 ring-white"
          :class="dotClass(event.status)"
        />
        <div class="flex items-baseline justify-between gap-4">
          <p
            class="text-sm font-medium"
            :class="event.status === 'COMPLETE' ? 'text-slate-400 line-through' : 'text-slate-900'"
          >
            {{ event.title }}
          </p>
          <p class="text-xs text-slate-500 whitespace-nowrap">{{ formatDate(event.date) }}</p>
        </div>
        <span class="text-xs" :class="statusTextClass(event.status)">{{ statusLabel(event.status) }}</span>
      </li>
    </ol>
  </section>
</template>

<script setup lang="ts">
import type { TimelineEvent } from '@app/shared';

defineProps<{ events: TimelineEvent[] }>();

function dotClass(status: TimelineEvent['status']): string {
  switch (status) {
    case 'COMPLETE':    return 'bg-emerald-500';
    case 'IN_PROGRESS': return 'bg-amber-400';
    case 'PENDING':     return 'bg-slate-300';
    case 'NOT_STARTED':
    default:            return 'bg-slate-300';
  }
}

function statusTextClass(status: TimelineEvent['status']): string {
  switch (status) {
    case 'COMPLETE':    return 'text-emerald-600';
    case 'IN_PROGRESS': return 'text-amber-600';
    default:            return 'text-slate-500';
  }
}

function statusLabel(status: TimelineEvent['status']): string {
  switch (status) {
    case 'COMPLETE':    return 'Completed';
    case 'IN_PROGRESS': return 'In progress';
    case 'PENDING':     return 'Pending';
    case 'NOT_STARTED':
    default:            return 'Not started';
  }
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}
</script>
