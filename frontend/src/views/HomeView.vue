<script setup>
import { computed, onMounted } from 'vue';
import { RouterLink } from 'vue-router';
import { useStudentsStore } from '@/stores/students';
import { useCoursesStore } from '@/stores/courses';

const students = useStudentsStore();
const courses = useCoursesStore();

onMounted(() => {
  students.fetchStudents({ force: true });
  courses.fetchCourses({ force: true });
});

const loading = computed(() => (students.loading && !students.loaded) || (courses.loading && !courses.loaded));
const error = computed(() => students.error || courses.error);

const stats = computed(() => [
  { label: 'Students', value: students.count, to: '/students', action: 'Manage students' },
  { label: 'Courses', value: courses.count, to: '/courses', action: 'Manage courses' },
  { label: 'Enrollments', value: courses.totalEnrollments, to: '/enrollments', action: 'Manage enrollments' },
]);
</script>

<template>
  <div class="page-head">
    <h1>Overview</h1>
    <p class="page-head__lead">A quick look at the students, courses and enrollments stored in MongoDB.</p>
  </div>

  <p v-if="error" class="alert alert--error" role="alert">{{ error }}</p>

  <ul class="stats" :aria-busy="loading ? 'true' : 'false'">
    <li v-for="stat in stats" :key="stat.label" class="stat">
      <span class="stat__label">{{ stat.label }}</span>
      <span class="stat__value">{{ loading ? '—' : stat.value }}</span>
      <RouterLink :to="stat.to" class="stat__link">{{ stat.action }} →</RouterLink>
    </li>
  </ul>

  <section class="card" aria-labelledby="steps-heading">
    <header class="card__header">
      <h2 id="steps-heading" class="card__title">Getting started</h2>
    </header>
    <div class="card__body">
      <ol class="steps">
        <li><RouterLink to="/students">Add students</RouterLink> with a name, student ID, phone number and ZIP code.</li>
        <li><RouterLink to="/courses">Add courses</RouterLink> with a course ID such as CIS 3339 and a course name.</li>
        <li><RouterLink to="/enrollments">Enroll students</RouterLink> in courses and view each course's roster.</li>
      </ol>
      <p class="muted">Deleting a student or course automatically removes the related enrollments.</p>
    </div>
  </section>
</template>
