<script setup>
import { RouterLink } from 'vue-router';

const links = [
  { to: '/', label: 'Overview' },
  { to: '/students', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' },
];
</script>

<template>
  <header class="header">
    <div class="container header__inner">
      <RouterLink to="/" class="brand" aria-label="Student Enrollment home">
        <span class="brand__mark" aria-hidden="true">SE</span>
        <span class="brand__text">Student Enrollment</span>
      </RouterLink>
      <nav aria-label="Main">
        <ul class="nav">
          <li v-for="link in links" :key="link.to">
            <RouterLink :to="link.to" class="nav__link" exact-active-class="nav__link--active">
              {{ link.label }}
            </RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 10;
}
.header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 64px;
  flex-wrap: wrap;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--ink);
  text-decoration: none;
  font-weight: 700;
  font-size: 1.05rem;
}
.brand__mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: var(--primary);
  color: #fff;
  font-size: 0.8rem;
  letter-spacing: 0.02em;
}
.nav {
  display: flex;
  gap: 0.25rem;
  list-style: none;
  margin: 0;
  padding: 0;
  overflow-x: auto;
}
.nav__link {
  display: block;
  padding: 0.5rem 0.8rem;
  border-radius: 8px;
  color: var(--muted);
  text-decoration: none;
  font-weight: 500;
  white-space: nowrap;
}
.nav__link:hover {
  background: var(--surface-alt);
  color: var(--ink);
}
.nav__link--active {
  background: var(--primary-soft);
  color: var(--primary-strong);
}
@media (max-width: 560px) {
  .header__inner {
    padding-block: 0.6rem;
  }
  .nav {
    width: 100%;
  }
}
</style>
