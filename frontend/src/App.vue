<script setup>
import { RouterView } from 'vue-router';
import AppHeader from '@/components/AppHeader.vue';
import ToastStack from '@/components/ToastStack.vue';
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <AppHeader />
  <main id="main" class="container main" tabindex="-1">
    <RouterView />
  </main>
  <footer class="footer">
    <div class="container">CIS 3339 · Student Enrollment · Vue 3 + Express + MongoDB</div>
  </footer>
  <ToastStack />
</template>
