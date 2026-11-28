<script setup>
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <div class="page-head">
    <h1>Page not found</h1>
    <p class="page-head__lead">There is no page at <code>{{ route.fullPath }}</code>.</p>
  </div>
  <RouterLink to="/" class="btn btn--primary">Back to overview</RouterLink>
</template>
