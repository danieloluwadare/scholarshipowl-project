<template>
  <section class="max-w-2xl mx-auto">
    <h1 class="text-2xl font-bold text-slate-900">Create your profile</h1>
    <p class="mt-2 text-sm text-slate-600">
      We use this to tailor your readiness checklist. Nothing leaves your local machine.
    </p>

    <div class="card mt-6">
      <ProfileForm @created="onCreated" />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { StudentProfile } from '@app/shared';

const profile = useProfileStore();
const router = useRouter();

async function onCreated(p: StudentProfile) {
  profile.setProfile(p);
  await router.push('/programs');
}
</script>
