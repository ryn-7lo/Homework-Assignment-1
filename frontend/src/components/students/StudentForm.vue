<script setup>
import { reactive, ref } from 'vue';
import FormField from '@/components/FormField.vue';
import { useStudentsStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';
import { validateStudent } from '@/utils/validation';

const emit = defineEmits(['added']);

const students = useStudentsStore();
const notify = useNotificationStore();

const blank = () => ({ name: '', studentId: '', phone: '', zip: '' });
const form = reactive(blank());
const errors = ref({});
const submitting = ref(false);
const formError = ref('');

async function submit() {
  formError.value = '';
  errors.value = validateStudent(form);
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const payload = {
      name: form.name.trim(),
      studentId: form.studentId.trim(),
      phone: form.phone.trim(),
      zip: form.zip.trim(),
    };
    const { student, message } = await students.addStudent(payload);
    notify.success(message);
    Object.assign(form, blank());
    errors.value = {};
    emit('added', student);
  } catch (err) {
    if (err.details) errors.value = { ...err.details };
    formError.value = err.message;
  } finally {
    submitting.value = false;
  }
}

function reset() {
  Object.assign(form, blank());
  errors.value = {};
  formError.value = '';
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="submit">
    <p v-if="formError" class="alert alert--error" role="alert">{{ formError }}</p>

    <FormField v-model="form.name" label="Full name" required autocomplete="name" maxlength="100" :error="errors.name" />
    <div class="form__row">
      <FormField
        v-model="form.studentId"
        label="Student ID"
        required
        inputmode="numeric"
        maxlength="10"
        hint="Digits only, e.g. 1001"
        :error="errors.studentId"
      />
      <FormField
        v-model="form.zip"
        label="ZIP code"
        required
        inputmode="numeric"
        autocomplete="postal-code"
        maxlength="10"
        hint="e.g. 77001"
        :error="errors.zip"
      />
    </div>
    <FormField
      v-model="form.phone"
      label="Phone"
      type="tel"
      required
      autocomplete="tel"
      maxlength="20"
      hint="e.g. 555-1234 or 713-555-1234"
      :error="errors.phone"
    />

    <div class="form__actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        <span v-if="submitting" class="spinner spinner--sm" aria-hidden="true"></span>
        {{ submitting ? 'Adding…' : 'Add student' }}
      </button>
      <button type="button" class="btn btn--ghost" :disabled="submitting" @click="reset">Clear</button>
    </div>
  </form>
</template>
