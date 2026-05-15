<template>
  <div class="min-h-screen flex flex-col">
    <header class="bg-white border-b border-slate-200">
      <div class="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <NuxtLink to="/" class="flex items-center gap-2 font-semibold text-slate-900">
          <span class="inline-block h-7 w-7 rounded-lg bg-brand-600 text-white grid place-items-center font-bold">S</span>
          ScholarshipOwl Readiness
        </NuxtLink>
        <nav class="flex items-center gap-4 text-sm">
          <NuxtLink to="/programs" class="text-slate-700 hover:text-brand-700">Programs</NuxtLink>
          <NuxtLink
            v-if="profile.profileId"
            :to="profile.lastProgramId ? `/dashboard/${profile.profileId}/${profile.lastProgramId}` : '/programs'"
            class="text-slate-700 hover:text-brand-700"
          >
            My dashboard
          </NuxtLink>
          <NuxtLink v-if="!profile.profileId" to="/onboarding" class="btn-primary">Get started</NuxtLink>
        </nav>
      </div>
    </header>

    <main class="flex-1">
      <div class="max-w-6xl mx-auto px-6 py-8">
        <NuxtPage />
      </div>
    </main>

    <footer class="mt-16 border-t border-slate-200 bg-white">
      <div class="max-w-6xl mx-auto px-6 py-6 text-xs text-slate-500">
        Built for the ScholarshipOwl Senior Full Stack Developer task.
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
const profile = useProfileStore();

onMounted(() => {
  profile.hydrateFromStorage();
});
</script>
