<script setup>
import { computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import AppCard from '@/components/AppCard.vue';
import EnrollmentForm from '@/components/enrollments/EnrollmentForm.vue';
import CourseRoster from '@/components/enrollments/CourseRoster.vue';
import { useStudentsStore } from '@/stores/students';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';

const route = useRoute();
const router = useRouter();
const students = useStudentsStore();
const courses = useCoursesStore();
const enrollments = useEnrollmentsStore();

// The roster course lives in the URL (?course=CIS%203339) so it survives refreshes and can be linked to.
const rosterCourseId = computed(() => (typeof route.query.course === 'string' ? route.query.course : ''));

onMounted(() => {
  students.fetchStudents({ force: true });
  courses.fetchCourses({ force: true });
});

watch(
  rosterCourseId,
  (courseId) => {
    if (courseId) enrollments.loadRoster(courseId);
    else enrollments.clearRoster();
  },
  { immediate: true }
);

function showRoster(courseId) {
  if (courseId === rosterCourseId.value) {
    enrollments.loadRoster(courseId); // same query -> watcher won't fire, reload manually
  } else {
    router.replace({ query: { ...route.query, course: courseId } });
  }
}
</script>

<template>
  <div class="page-head">
    <h1>Enrollments</h1>
    <p class="page-head__lead">Enroll students in courses and view each course's roster.</p>
  </div>

  <div class="grid grid--sidebar">
    <AppCard title="Enroll a student" description="Pick an existing student and course.">
      <EnrollmentForm @enrolled="showRoster" />
    </AppCard>

    <AppCard title="Students in course" description="Select a course to list everyone enrolled in it.">
      <CourseRoster :course-id="rosterCourseId" @show="showRoster" />
    </AppCard>
  </div>
</template>
