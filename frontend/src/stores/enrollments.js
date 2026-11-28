import { ref } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { useCoursesStore } from './courses';

export const useEnrollmentsStore = defineStore('enrollments', () => {
  // Roster of the currently selected course.
  const rosterCourse = ref(null); // { courseId, courseName } or null
  const roster = ref([]);
  const rosterLoading = ref(false);
  const rosterError = ref('');

  async function loadRoster(courseId) {
    rosterLoading.value = true;
    rosterError.value = '';
    try {
      const { course, students } = await api.courses.roster(courseId);
      rosterCourse.value = course;
      roster.value = students;
    } catch (err) {
      rosterCourse.value = null;
      roster.value = [];
      rosterError.value = err.message;
    } finally {
      rosterLoading.value = false;
    }
  }

  function clearRoster() {
    rosterCourse.value = null;
    roster.value = [];
    rosterError.value = '';
  }

  async function enroll(studentId, courseId) {
    const result = await api.enrollments.create(studentId, courseId);
    useCoursesStore().adjustEnrollmentCount(result.enrollment.course.courseId, +1);
    if (rosterCourse.value?.courseId === result.enrollment.course.courseId) {
      await loadRoster(rosterCourse.value.courseId);
    }
    return result;
  }

  async function unenroll(enrollmentId) {
    const result = await api.enrollments.remove(enrollmentId);
    roster.value = roster.value.filter((s) => s.enrollmentId !== enrollmentId);
    if (rosterCourse.value) useCoursesStore().adjustEnrollmentCount(rosterCourse.value.courseId, -1);
    return result;
  }

  /** Called after a student is deleted (server already cascaded the enrollments). */
  function removeStudentFromRoster(studentId) {
    roster.value = roster.value.filter((s) => s.studentId !== studentId);
  }

  /** Called after a course is deleted. */
  function clearRosterIfCourse(courseId) {
    if (rosterCourse.value?.courseId === courseId) clearRoster();
  }

  return {
    rosterCourse,
    roster,
    rosterLoading,
    rosterError,
    loadRoster,
    clearRoster,
    enroll,
    unenroll,
    removeStudentFromRoster,
    clearRosterIfCourse,
  };
});
