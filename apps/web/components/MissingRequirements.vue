<template>
  <div v-if="items.length > 0" class="rounded-xl border border-rose-200 bg-rose-50 p-5">
    <div class="flex items-start gap-3">
      <div class="h-8 w-8 rounded-full bg-rose-200 text-rose-800 grid place-items-center font-bold">!</div>
      <div class="flex-1">
        <h3 class="font-semibold text-rose-900">
          {{ items.length }} required {{ items.length === 1 ? 'item' : 'items' }} still missing
        </h3>
        <ul class="mt-2 text-sm text-rose-800 space-y-1" data-testid="missing-list">
          <li v-for="r in items" :key="r.id" class="flex justify-between gap-3">
            <span>{{ r.title }}</span>
            <span class="text-rose-600 text-xs whitespace-nowrap">due {{ formatDate(r.dueDate) }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
  <div v-else class="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
    <div class="flex items-start gap-3">
      <div class="h-8 w-8 rounded-full bg-emerald-200 text-emerald-800 grid place-items-center font-bold">✓</div>
      <div>
        <h3 class="font-semibold text-emerald-900">All required items complete</h3>
        <p class="text-sm text-emerald-800">You're ready to submit this application.</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Requirement } from '@app/shared';

defineProps<{ items: Array<Requirement & { dueDate: string }> }>();

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}
</script>
