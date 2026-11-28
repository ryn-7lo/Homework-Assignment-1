<script setup>
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import SelectField from '@/components/SelectField.vue';
import { useStudentsStore } from '@/stores/students';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const emit = defineEmits(['enrolled']);

const studentsStore = useStudentsStore();
const coursesStore = useCoursesStore();
const enrollments = useEnrollmentsStore();
const notify = useNotificationStore();

const studentId = ref('');
const courseId = ref('');
const errors = ref({});
const formError = ref('');
const submitting = ref(false);

const studentOptions = computed(() =>
  studentsStore.sortedStudents.map((s) => ({ value: s.studentId, label: `${s.name} (${s.studentId})` }))
);
const courseOptions = computed(() =>
  coursesStore.sortedCourses.map((c) => ({ value: c.courseId, label: `${c.courseId} — ${c.courseName}` }))
);

const loading = computed(() => studentsStore.loading || coursesStore.loading);
const loadError = computed(() => studentsStore.error || coursesStore.error);

function reload() {
  studentsStore.fetchStudents({ force: true });
  coursesStore.fetchCourses({ force: true });
}

const missingData = computed(
  () => studentsStore.loaded && coursesStore.loaded && (!studentOptions.value.length || !courseOptions.value.length)
);

async function submit() {
  formError.value = '';
  errors.value = {};
  if (!studentId.value) errors.value.studentId = 'Select a student.';
  if (!courseId.value) errors.value.courseId = 'Select a course.';
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const { message, enrollment } = await enrollments.enroll(studentId.value, courseId.value);
    notify.success(message);
    studentId.value = ''; // keep the course selected so several students can be enrolled quickly
    emit('enrolled', enrollment.course.courseId);
  } catch (err) {
    if (err.details) errors.value = { ...err.details };
    formError.value = err.message;
    // The student or course may have been deleted elsewhere; refresh the pickers.
    if (err.status === 404) {
      studentsStore.fetchStudents({ force: true });
      coursesStore.fetchCourses({ force: true });
    }
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <div v-if="loading && !missingData" class="state state--loading" role="status">
    <span class="spinner" aria-hidden="true"></span>
    <span>Loading students and courses…</span>
  </div>

  <div v-else-if="loadError" class="state state--error" role="alert">
    <p class="state__title">Could not load students and courses</p>
    <p class="state__text">{{ loadError }}</p>
    <button type="button" class="btn btn--secondary btn--sm" @click="reload">Try again</button>
  </div>

  <div v-else-if="missingData" class="state state--empty">
    <p class="state__title">You need at least one student and one course</p>
    <p class="state__text">
      <template v-if="!studentOptions.length"><RouterLink to="/students">Add a student</RouterLink></template>
      <template v-if="!studentOptions.length && !courseOptions.length"> and </template>
      <template v-if="!courseOptions.length"><RouterLink to="/courses">add a course</RouterLink></template>
      before creating an enrollment.
    </p>
  </div>

  <form v-else class="form" novalidate @submit.prevent="submit">
    <p v-if="formError" class="alert alert--error" role="alert">{{ formError }}</p>

    <SelectField
      v-model="studentId"
      label="Student"
      placeholder="-- Select a student --"
      required
      :options="studentOptions"
      :error="errors.studentId"
    />
    <SelectField
      v-model="courseId"
      label="Course"
      placeholder="-- Select a course --"
      required
      :options="courseOptions"
      :error="errors.courseId"
    />

    <div class="form__actions">
      <button type="submit" class="btn btn--primary" :disabled="submitting">
        <span v-if="submitting" class="spinner spinner--sm" aria-hidden="true"></span>
        {{ submitting ? 'Enrolling…' : 'Enroll student' }}
      </button>
    </div>
  </form>
</template>
