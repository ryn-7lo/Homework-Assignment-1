<script setup>
import { computed, onMounted, ref } from 'vue';
import AppCard from '@/components/AppCard.vue';
import DataState from '@/components/DataState.vue';
import CourseForm from '@/components/courses/CourseForm.vue';
import CourseTable from '@/components/courses/CourseTable.vue';
import { useCoursesStore } from '@/stores/courses';
import { useNotificationStore } from '@/stores/notifications';

const courses = useCoursesStore();
const notify = useNotificationStore();
const busyId = ref('');

const description = computed(() => `${courses.count} course${courses.count === 1 ? '' : 's'} offered`);

// Always refresh so enrollment counts are current.
onMounted(() => courses.fetchCourses({ force: true }));

async function remove(course) {
  const extra = course.enrollmentCount
    ? ` ${course.enrollmentCount} enrollment${course.enrollmentCount === 1 ? '' : 's'} will also be removed.`
    : '';
  if (!window.confirm(`Delete ${course.courseId} — ${course.courseName}?${extra}`)) return;
  busyId.value = course.courseId;
  try {
    const { message } = await courses.deleteCourse(course.courseId);
    notify.success(message);
  } catch (err) {
    notify.error(err.message);
    if (err.status === 404) courses.fetchCourses({ force: true });
  } finally {
    busyId.value = '';
  }
}
</script>

<template>
  <div class="page-head">
    <h1>Courses</h1>
    <p class="page-head__lead">Add courses, see how many students are in each, and remove courses.</p>
  </div>

  <div class="grid grid--sidebar">
    <AppCard title="Add a course" description="Course IDs must be unique.">
      <CourseForm />
    </AppCard>

    <AppCard title="All courses" :description="description">
      <DataState
        :loading="courses.loading && !courses.loaded"
        :error="courses.error"
        :empty="!courses.courses.length"
        loading-text="Loading courses…"
        empty-title="No courses yet"
        empty-text="Use the form to add the first course."
        @retry="courses.fetchCourses({ force: true })"
      >
        <CourseTable :courses="courses.sortedCourses" :busy-id="busyId" @delete="remove" />
      </DataState>
    </AppCard>
  </div>
</template>
