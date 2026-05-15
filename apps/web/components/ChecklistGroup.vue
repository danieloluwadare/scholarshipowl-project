<template>
  <section class="card">
    <header class="flex items-center justify-between">
      <h3 class="font-semibold text-slate-900">{{ title }}</h3>
      <span class="text-xs text-slate-500">{{ completed }} / {{ items.length }} complete</span>
    </header>
    <ul class="mt-3 divide-y divide-slate-100">
      <li
        v-for="item in items"
        :key="item.id"
        class="py-3 flex items-start gap-3"
        :data-testid="`checklist-item-${item.requirementId}`"
      >
        <input
          type="checkbox"
          class="mt-1 h-5 w-5 rounded border-slate-300 text-brand-600 focus:ring-brand-500 cursor-pointer"
          :checked="item.status === 'COMPLETE'"
          :disabled="busyIds.has(item.id)"
          :data-testid="`checklist-checkbox-${item.requirementId}`"
          @change="onToggle(item)"
        />
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <p
              class="font-medium"
              :class="item.status === 'COMPLETE' ? 'text-slate-400 line-through' : 'text-slate-900'"
            >
              {{ item.requirement.title }}
            </p>
            <span v-if="item.requirement.required" class="pill bg-rose-50 text-rose-700">Required</span>
            <span v-else class="pill bg-slate-100 text-slate-600">Optional</span>
          </div>
          <p v-if="item.requirement.description" class="mt-1 text-sm text-slate-500">{{ item.requirement.description }}</p>
          <p class="mt-1 text-xs text-slate-500">Due {{ formatDate(item.dueDate) }}</p>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
import type { ChecklistItem } from '@app/shared';

const props = defineProps<{
  title: string;
  items: ChecklistItem[];
}>();

const emit = defineEmits<{ toggle: [item: ChecklistItem] }>();

const busyIds = ref(new Set<string>());

const completed = computed(() => props.items.filter((i) => i.status === 'COMPLETE').length);

function onToggle(item: ChecklistItem) {
  if (busyIds.value.has(item.id)) return;
  busyIds.value.add(item.id);
  try {
    emit('toggle', item);
  } finally {
    setTimeout(() => busyIds.value.delete(item.id), 300);
  }
}

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(undefined, {
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC',
  });
}
</script>
