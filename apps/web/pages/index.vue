<template>
  <section class="space-y-10">
    <div class="text-center max-w-2xl mx-auto pt-8">
      <p class="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 ring-1 ring-inset ring-brand-200">
        EdTech · Admissions readiness
      </p>
      <h1 class="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        Know exactly what's missing
      </h1>
      <p class="mt-4 text-lg text-slate-600">
        Build a personalized checklist for any program. Track every requirement,
        every deadline, and your readiness score — all in one place.
      </p>
      <div class="mt-8 flex items-center justify-center gap-3">
        <NuxtLink :to="profile.profileId ? '/programs' : '/onboarding'" class="btn-primary text-base px-5 py-2.5">
          {{ profile.profileId ? 'Browse programs' : 'Get started' }}
        </NuxtLink>
        <NuxtLink
          v-if="profile.profileId && profile.lastProgramId"
          :to="`/dashboard/${profile.profileId}/${profile.lastProgramId}`"
          class="btn-secondary text-base px-5 py-2.5"
        >
          Continue where you left off
        </NuxtLink>
      </div>
      <p v-if="profile.profileId" class="mt-4 text-sm text-slate-500">
        Signed in as <span class="font-medium text-slate-700">{{ profile.name }}</span>.
        <button class="text-brand-600 hover:underline ml-1" @click="profile.clear()">Sign out</button>
      </p>
    </div>

    <div class="grid sm:grid-cols-3 gap-4">
      <div class="card">
        <h3 class="font-semibold text-slate-900">1. Build your profile</h3>
        <p class="mt-2 text-sm text-slate-600">Tell us your education level, GPA, target term, and test scores.</p>
      </div>
      <div class="card">
        <h3 class="font-semibold text-slate-900">2. Pick a program</h3>
        <p class="mt-2 text-sm text-slate-600">Browse the catalog and select a target. We auto-generate a tailored checklist.</p>
      </div>
      <div class="card">
        <h3 class="font-semibold text-slate-900">3. Stay on track</h3>
        <p class="mt-2 text-sm text-slate-600">Mark items complete, watch your readiness score climb, and keep an eye on upcoming milestones.</p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const profile = useProfileStore();
</script>
