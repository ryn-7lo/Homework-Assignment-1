<script setup>
import { RouterLink } from 'vue-router';

defineProps({
  courses: { type: Array, required: true },
  busyId: { type: String, default: '' },
});
defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="table table--stack">
      <caption class="visually-hidden">All courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Course name</th>
          <th scope="col" class="num">Enrolled</th>
          <th scope="col"><span class="visually-hidden">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course._id">
          <td data-label="Course ID"><span class="badge">{{ course.courseId }}</span></td>
          <td data-label="Course name" class="table__strong">{{ course.courseName }}</td>
          <td data-label="Enrolled" class="num">{{ course.enrollmentCount ?? 0 }}</td>
          <td class="table__actions">
            <RouterLink
              class="btn btn--secondary btn--sm"
              :to="{ name: 'enrollments', query: { course: course.courseId } }"
              :aria-label="`View students enrolled in ${course.courseId}`"
            >
              Roster
            </RouterLink>
            <button
              type="button"
              class="btn btn--danger-ghost btn--sm"
              :disabled="busyId === course.courseId"
              :aria-label="`Delete course ${course.courseId}`"
              @click="$emit('delete', course)"
            >
              {{ busyId === course.courseId ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
