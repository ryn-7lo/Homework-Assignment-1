<script setup>
import { computed, onMounted, ref } from 'vue';
import AppCard from '@/components/AppCard.vue';
import DataState from '@/components/DataState.vue';
import StudentForm from '@/components/students/StudentForm.vue';
import StudentSearch from '@/components/students/StudentSearch.vue';
import StudentTable from '@/components/students/StudentTable.vue';
import { useStudentsStore } from '@/stores/students';
import { useNotificationStore } from '@/stores/notifications';

const students = useStudentsStore();
const notify = useNotificationStore();

const busyId = ref('');
const searchError = ref('');

const displayed = computed(() => (students.isSearchActive ? students.searchResults : students.sortedStudents));
const listTitle = computed(() => (students.isSearchActive ? 'Search results' : 'All students'));
const listDescription = computed(() => {
  if (students.isSearchActive) {
    const n = students.searchResults.length;
    return `${n} match${n === 1 ? '' : 'es'} for “${students.searchTerm}”`;
  }
  return `${students.count} student${students.count === 1 ? '' : 's'} on record`;
});

onMounted(() => students.fetchStudents({ force: true }));

async function runSearch(term) {
  searchError.value = '';
  try {
    await students.search(term);
  } catch (err) {
    searchError.value = err.message;
  }
}

function clearSearch() {
  searchError.value = '';
  students.clearSearch();
}

async function remove(student) {
  if (!window.confirm(`Delete ${student.name} (ID ${student.studentId})? Their enrollments will also be removed.`)) return;
  busyId.value = student.studentId;
  try {
    const { message } = await students.deleteStudent(student.studentId);
    notify.success(message);
  } catch (err) {
    notify.error(err.message);
    if (err.status === 404) students.fetchStudents({ force: true });
  } finally {
    busyId.value = '';
  }
}
</script>

<template>
  <div class="page-head">
    <h1>Students</h1>
    <p class="page-head__lead">Add students, look them up by name or ID, and remove records.</p>
  </div>

  <div class="grid grid--sidebar">
    <AppCard title="Add a student" description="All fields are required. Student IDs must be unique.">
      <StudentForm />
    </AppCard>

    <AppCard :title="listTitle" :description="listDescription">
      <StudentSearch
        :term="students.searchTerm"
        :searching="students.searching"
        :active="students.isSearchActive"
        @search="runSearch"
        @clear="clearSearch"
      />

      <div class="spacer"></div>

      <DataState
        :loading="(students.loading && !students.loaded) || students.searching"
        :error="searchError || students.error"
        :empty="!displayed.length"
        :loading-text="students.searching ? 'Searching…' : 'Loading students…'"
        :empty-title="students.isSearchActive ? 'No matching students' : 'No students yet'"
        :empty-text="
          students.isSearchActive
            ? 'Check the spelling or search by student ID.'
            : 'Use the form to add the first student.'
        "
        @retry="searchError ? runSearch(students.searchTerm) : students.fetchStudents({ force: true })"
      >
        <StudentTable :students="displayed" :caption="listTitle" :busy-id="busyId" @delete="remove" />
      </DataState>
    </AppCard>
  </div>
</template>
