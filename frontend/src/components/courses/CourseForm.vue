<script setup>
import { reactive, ref } from 'vue';
import FormField from '@/components/FormField.vue';
import { useCoursesStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';
import { validateCourse, normalizeCourseId } from '@/utils/validation';

const emit = defineEmits(['added']);

const courses = useCoursesStore();
const notify = useNotificationStore();

const blank = () => ({ courseId: '', courseName: '' });
const form = reactive(blank());
const errors = ref({});
const submitting = ref(false);
const formError = ref('');

async function submit() {
  formError.value = '';
  errors.value = validateCourse(form);
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const { course, message } = await courses.addCourse({
      courseId: normalizeCourseId(form.courseId),
      courseName: form.courseName.trim(),
    });
    notify.success(message);
    Object.assign(form, blank());
    errors.value = {};
    emit('added', course);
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

    <FormField
      v-model="form.courseId"
      label="Course ID"
      required
      maxlength="20"
      hint="e.g. CIS 3339 (saved in upper case)"
      :error="errors.courseId"
    />
    <FormField
      v-model="form.courseName"
      label="Course name"
      required
      maxlength="150"
      hint="e.g. Enterprise Applications Development"
      :error="errors.courseName"
    />

    <div class="form__actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        <span v-if="submitting" class="spinner spinner--sm" aria-hidden="true"></span>
        {{ submitting ? 'Adding…' : 'Add course' }}
      </button>
      <button type="button" class="btn btn--ghost" :disabled="submitting" @click="reset">Clear</button>
    </div>
  </form>
</template>
