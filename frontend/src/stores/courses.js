import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { useEnrollmentsStore } from './enrollments';

export const useCoursesStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref('');

  const count = computed(() => courses.value.length);
  const totalEnrollments = computed(() => courses.value.reduce((sum, c) => sum + (c.enrollmentCount || 0), 0));
  const sortedCourses = computed(() => [...courses.value].sort((a, b) => a.courseId.localeCompare(b.courseId)));

  async function fetchCourses({ force = false } = {}) {
    if (loaded.value && !force) return;
    loading.value = true;
    error.value = '';
    try {
      courses.value = await api.courses.list();
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function addCourse(payload) {
    const { course, message } = await api.courses.create(payload);
    courses.value.push(course);
    return { course, message };
  }

  async function deleteCourse(courseId) {
    const result = await api.courses.remove(courseId);
    courses.value = courses.value.filter((c) => c.courseId !== courseId);
    useEnrollmentsStore().clearRosterIfCourse(courseId);
    return result;
  }

  /** Adjust a course's enrollment count after enroll/unenroll without refetching. */
  function adjustEnrollmentCount(courseId, delta) {
    const course = courses.value.find((c) => c.courseId === courseId);
    if (course) course.enrollmentCount = Math.max(0, (course.enrollmentCount || 0) + delta);
  }

  return {
    courses,
    loading,
    loaded,
    error,
    count,
    totalEnrollments,
    sortedCourses,
    fetchCourses,
    addCourse,
    deleteCourse,
    adjustEnrollmentCount,
  };
});
