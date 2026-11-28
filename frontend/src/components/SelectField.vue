<script setup>
import { computed, useId } from 'vue';

const model = defineModel({ type: String, default: '' });

const props = defineProps({
  label: { type: String, required: true },
  id: { type: String, default: '' },
  /** [{ value, label }] */
  options: { type: Array, default: () => [] },
  placeholder: { type: String, default: '-- Select --' },
  error: { type: String, default: '' },
  hint: { type: String, default: '' },
  required: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
});

const autoId = useId();
const selectId = computed(() => props.id || autoId);
const hintId = computed(() => `${selectId.value}-hint`);
const errorId = computed(() => `${selectId.value}-error`);
const describedBy = computed(
  () => [props.hint && !props.error && hintId.value, props.error && errorId.value].filter(Boolean).join(' ') || undefined
);
</script>

<template>
  <div class="field" :class="{ 'field--invalid': error }">
    <label :for="selectId" class="field__label">
      {{ label }}<span v-if="required" class="field__required" aria-hidden="true"> *</span>
    </label>
    <select
      :id="selectId"
      v-model="model"
      class="field__control field__control--select"
      :aria-required="required ? 'true' : undefined"
      :aria-invalid="error ? 'true' : undefined"
      :aria-describedby="describedBy"
      :disabled="disabled"
    >
      <option value="">{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
    <p v-if="hint && !error" :id="hintId" class="field__hint">{{ hint }}</p>
    <p v-if="error" :id="errorId" class="field__error">{{ error }}</p>
  </div>
</template>
