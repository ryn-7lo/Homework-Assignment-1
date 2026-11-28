<script setup>
defineProps({
  students: { type: Array, required: true },
  caption: { type: String, default: 'Students' },
  /** studentId currently being deleted (disables its button). */
  busyId: { type: String, default: '' },
  deleteLabel: { type: String, default: 'Delete' },
  showDelete: { type: Boolean, default: true },
});
defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="table table--stack">
      <caption class="visually-hidden">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Student ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP</th>
          <th v-if="showDelete" scope="col"><span class="visually-hidden">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student._id">
          <td data-label="Name" class="table__strong">{{ student.name }}</td>
          <td data-label="Student ID"><span class="badge">{{ student.studentId }}</span></td>
          <td data-label="Phone">{{ student.phone }}</td>
          <td data-label="ZIP">{{ student.zip }}</td>
          <td v-if="showDelete" class="table__actions">
            <button
              type="button"
              class="btn btn--danger-ghost btn--sm"
              :disabled="busyId === student.studentId"
              :aria-label="`${deleteLabel} ${student.name} (${student.studentId})`"
              @click="$emit('delete', student)"
            >
              {{ busyId === student.studentId ? 'Working…' : deleteLabel }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
