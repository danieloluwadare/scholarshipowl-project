<template>
  <form class="space-y-5" @submit.prevent="onSubmit">
    <div class="grid sm:grid-cols-2 gap-4">
      <div>
        <label for="name" class="label">Full name</label>
        <input
          id="name"
          v-model.trim="form.name"
          name="name"
          type="text"
          class="input"
          placeholder="Ada Lovelace"
          required
          minlength="1"
          maxlength="120"
        />
        <p v-if="errors.name" class="mt-1 text-xs text-rose-600">{{ errors.name }}</p>
      </div>
      <div>
        <label for="email" class="label">Email</label>
        <input
          id="email"
          v-model.trim="form.email"
          name="email"
          type="email"
          class="input"
          placeholder="you@example.com"
          required
        />
        <p v-if="errors.email" class="mt-1 text-xs text-rose-600">{{ errors.email }}</p>
      </div>
    </div>

    <div class="grid sm:grid-cols-2 gap-4">
      <div>
        <label for="educationLevel" class="label">Education level</label>
        <select id="educationLevel" v-model="form.educationLevel" name="educationLevel" class="input">
          <option value="HIGH_SCHOOL">High school</option>
          <option value="ASSOCIATES">Associate's</option>
          <option value="BACHELORS">Bachelor's</option>
          <option value="MASTERS">Master's</option>
        </select>
      </div>
      <div>
        <label for="targetTerm" class="label">Target term</label>
        <select id="targetTerm" v-model="form.targetTerm" name="targetTerm" class="input">
          <option value="FALL_2026">Fall 2026</option>
          <option value="SPRING_2027">Spring 2027</option>
          <option value="FALL_2027">Fall 2027</option>
          <option value="SPRING_2028">Spring 2028</option>
        </select>
      </div>
    </div>

    <div class="grid sm:grid-cols-2 gap-4">
      <div>
        <label for="gpa" class="label">GPA <span class="text-slate-400">(optional, 0–4.5)</span></label>
        <input
          id="gpa"
          v-model.number="form.gpa"
          name="gpa"
          type="number"
          step="0.01"
          min="0"
          max="4.5"
          class="input"
          placeholder="3.7"
        />
        <p v-if="errors.gpa" class="mt-1 text-xs text-rose-600">{{ errors.gpa }}</p>
      </div>
      <div>
        <label for="testScore" class="label">SAT/GRE score <span class="text-slate-400">(optional)</span></label>
        <input
          id="testScore"
          v-model.number="form.testScore"
          name="testScore"
          type="number"
          class="input"
          placeholder="1450"
        />
      </div>
    </div>

    <p v-if="serverError" class="text-sm text-rose-600">{{ serverError }}</p>

    <div class="flex items-center justify-end gap-3 pt-2">
      <button type="submit" class="btn-primary" :disabled="submitting">
        {{ submitting ? 'Creating profile…' : 'Create profile' }}
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import type { StudentProfile, EducationLevel, TargetTerm } from '@app/shared';

const emit = defineEmits<{ created: [profile: StudentProfile] }>();

const form = reactive({
  name: '',
  email: '',
  educationLevel: 'HIGH_SCHOOL' as EducationLevel,
  targetTerm: 'FALL_2027' as TargetTerm,
  gpa: null as number | null,
  testScore: null as number | null,
});

const errors = reactive<Record<string, string>>({});
const submitting = ref(false);
const serverError = ref<string | null>(null);

function validate(): boolean {
  for (const k of Object.keys(errors)) delete errors[k];
  if (!form.name) errors.name = 'Name is required';
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = 'Please enter a valid email';
  if (form.gpa !== null && form.gpa !== undefined) {
    if (form.gpa < 0 || form.gpa > 4.5) errors.gpa = 'GPA must be between 0 and 4.5';
  }
  return Object.keys(errors).length === 0;
}

async function onSubmit() {
  serverError.value = null;
  if (!validate()) return;
  submitting.value = true;
  try {
    const api = useApi();
    const profile = await api.post<StudentProfile>('/api/profiles', {
      name: form.name,
      email: form.email,
      educationLevel: form.educationLevel,
      targetTerm: form.targetTerm,
      gpa: form.gpa ?? null,
      testScores: form.testScore ? { SAT: form.testScore } : null,
    });
    emit('created', profile);
  } catch (err) {
    serverError.value = err instanceof Error ? err.message : 'Something went wrong';
  } finally {
    submitting.value = false;
  }
}
</script>
