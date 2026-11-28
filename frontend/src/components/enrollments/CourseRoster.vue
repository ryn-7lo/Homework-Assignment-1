<script setup>
import { computed, ref, watch } from 'vue';
import SelectField from '@/components/SelectField.vue';
import DataState from '@/components/DataState.vue';
import StudentTable from '@/components/students/StudentTable.vue';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';
import { useNotificationStore } from '@/stores/notifications';

const props = defineProps({
  /** Course currently shown (driven by the ?course= query string). */
  courseId: { type: String, default: '' },
});
const emit = defineEmits(['show']);

const coursesStore = useCoursesStore();
const enrollments = useEnrollmentsStore();
const notify = useNotificationStore();

const selected = ref(props.courseId);
const selectError = ref('');
const busyId = ref('');

watch(
  () => props.courseId,
  (value) => {
    selected.value = value;
  }
);

const courseOptions = computed(() =>
  coursesStore.sortedCourses.map((c) => ({ value: c.courseId, label: `${c.courseName} (${c.courseId})` }))
);

function show() {
  if (!selected.value) {
    selectError.value = 'Select a course to list its students.';
    return;
  }
  selectError.value = '';
  emit('show', selected.value);
}

async function unenroll(student) {
  const course = enrollments.rosterCourse;
  if (!window.confirm(`Remove ${student.name} from ${course?.courseId}?`)) return;
  busyId.value = student.studentId;
  try {
    const { message } = await enrollments.unenroll(student.enrollmentId);
    notify.success(message);
  } catch (err) {
    notify.error(err.message);
  } finally {
    busyId.value = '';
  }
}
</script>

<template>
  <form class="roster-picker" novalidate @submit.prevent="show">
    <SelectField
      v-model="selected"
      label="Course"
      placeholder="-- Select a course --"
      :options="courseOptions"
      :error="selectError"
      :disabled="coursesStore.loading"
    />
    <button type="submit" class="btn btn--primary" :disabled="enrollments.rosterLoading">List students</button>
  </form>

  <div class="roster-result" aria-live="polite">
    <DataState
      :loading="enrollments.rosterLoading"
      :error="enrollments.rosterError"
      :empty="!enrollments.rosterCourse"
      loading-text="Loading roster…"
      empty-title="No course selected"
      empty-text="Choose a course above to see who is enrolled."
      @retry="emit('show', courseId)"
    >
      <p class="roster-heading">
        <strong>{{ enrollments.rosterCourse.courseId }}</strong> — {{ enrollments.rosterCourse.courseName }}
        <span class="muted">· {{ enrollments.roster.length }} student{{ enrollments.roster.length === 1 ? '' : 's' }}</span>
      </p>
      <DataState
        :empty="!enrollments.roster.length"
        empty-title="No students enrolled yet"
        empty-text="Use the enrollment form to add students to this course."
      >
        <StudentTable
          :students="enrollments.roster"
          :caption="`Students enrolled in ${enrollments.rosterCourse.courseId}`"
          :busy-id="busyId"
          delete-label="Unenroll"
          @delete="unenroll"
        />
      </DataState>
    </DataState>
  </div>
</template>

<style scoped>
.roster-picker {
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
  flex-wrap: wrap;
}
.roster-picker :deep(.field) {
  flex: 1 1 240px;
  margin: 0;
}
.roster-picker .btn {
  margin-top: 1.75rem;
}
.roster-result {
  margin-top: 1.25rem;
}
.roster-heading {
  margin: 0 0 0.75rem;
}
@media (max-width: 560px) {
  .roster-picker .btn {
    margin-top: 0;
    width: 100%;
  }
}
</style>
