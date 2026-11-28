<script setup>
import { ref, watch, useId } from 'vue';

const props = defineProps({
  term: { type: String, default: '' },
  searching: { type: Boolean, default: false },
  active: { type: Boolean, default: false },
});
const emit = defineEmits(['search', 'clear']);

const query = ref(props.term);
const inputId = useId();
const error = ref('');

watch(
  () => props.term,
  (value) => {
    query.value = value;
  }
);

function submit() {
  if (!query.value.trim()) {
    error.value = 'Enter a name or student ID to search.';
    return;
  }
  error.value = '';
  emit('search', query.value.trim());
}

function clear() {
  query.value = '';
  error.value = '';
  emit('clear');
}
</script>

<template>
  <form class="search" role="search" novalidate @submit.prevent="submit">
    <label :for="inputId" class="field__label">Search students</label>
    <div class="search__row">
      <input
        :id="inputId"
        v-model="query"
        type="search"
        class="field__control"
        placeholder="Name or student ID"
        autocomplete="off"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? `${inputId}-error` : undefined"
      />
      <button type="submit" class="btn btn--primary" :disabled="searching">
        <span v-if="searching" class="spinner spinner--sm" aria-hidden="true"></span>
        {{ searching ? 'Searching…' : 'Search' }}
      </button>
      <button v-if="active" type="button" class="btn btn--ghost" @click="clear">Show all</button>
    </div>
    <p v-if="error" :id="`${inputId}-error`" class="field__error">{{ error }}</p>
  </form>
</template>

<style scoped>
.search__row {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}
.search__row .field__control {
  flex: 1 1 220px;
}
</style>
