<script setup>
/**
 * Wraps a data region and shows the right state: loading, error (with retry),
 * empty, or the actual content (default slot).
 */
defineProps({
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  empty: { type: Boolean, default: false },
  loadingText: { type: String, default: 'Loading…' },
  emptyTitle: { type: String, default: 'Nothing here yet' },
  emptyText: { type: String, default: '' },
  retryable: { type: Boolean, default: true },
});
defineEmits(['retry']);
</script>

<template>
  <div v-if="loading" class="state state--loading" role="status">
    <span class="spinner" aria-hidden="true"></span>
    <span>{{ loadingText }}</span>
  </div>
  <div v-else-if="error" class="state state--error" role="alert">
    <p class="state__title">Something went wrong</p>
    <p class="state__text">{{ error }}</p>
    <button v-if="retryable" type="button" class="btn btn--secondary btn--sm" @click="$emit('retry')">Try again</button>
  </div>
  <div v-else-if="empty" class="state state--empty">
    <p class="state__title">{{ emptyTitle }}</p>
    <p v-if="emptyText" class="state__text">{{ emptyText }}</p>
    <slot name="empty-action" />
  </div>
  <slot v-else />
</template>
