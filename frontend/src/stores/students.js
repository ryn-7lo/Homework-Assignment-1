import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { api } from '@/api/client';
import { useCoursesStore } from './courses';
import { useEnrollmentsStore } from './enrollments';

export const useStudentsStore = defineStore('students', () => {
  // Full list (used by the Students view and the enrollment student picker).
  const students = ref([]);
  const loading = ref(false);
  const loaded = ref(false);
  const error = ref('');

  // Search state (kept in the store so it survives navigating away and back).
  const searchTerm = ref('');
  const searchResults = ref(null); // null = no active search
  const searching = ref(false);

  const count = computed(() => students.value.length);
  const sortedStudents = computed(() =>
    [...students.value].sort((a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId))
  );
  const isSearchActive = computed(() => searchResults.value !== null);

  async function fetchStudents({ force = false } = {}) {
    if (loaded.value && !force) return;
    loading.value = true;
    error.value = '';
    try {
      students.value = await api.students.list();
      loaded.value = true;
    } catch (err) {
      error.value = err.message;
    } finally {
      loading.value = false;
    }
  }

  async function search(term) {
    searchTerm.value = term.trim();
    if (!searchTerm.value) {
      clearSearch();
      return [];
    }
    searching.value = true;
    try {
      searchResults.value = await api.students.list(searchTerm.value);
      return searchResults.value;
    } finally {
      searching.value = false;
    }
  }

  function clearSearch() {
    searchTerm.value = '';
    searchResults.value = null;
  }

  async function addStudent(payload) {
    const { student, message } = await api.students.create(payload);
    students.value.push(student);
    return { student, message };
  }

  async function deleteStudent(studentId) {
    const result = await api.students.remove(studentId);
    students.value = students.value.filter((s) => s.studentId !== studentId);
    if (searchResults.value) searchResults.value = searchResults.value.filter((s) => s.studentId !== studentId);

    // Keep other views consistent with the server-side cascade.
    useEnrollmentsStore().removeStudentFromRoster(studentId);
    if (result.removedEnrollments) useCoursesStore().fetchCourses({ force: true });
    return result;
  }

  return {
    students,
    loading,
    loaded,
    error,
    searchTerm,
    searchResults,
    searching,
    count,
    sortedStudents,
    isSearchActive,
    fetchStudents,
    search,
    clearSearch,
    addStudent,
    deleteStudent,
  };
});
