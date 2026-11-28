import { ref } from 'vue';
import { defineStore } from 'pinia';

/** App-wide toast messages, shown by <ToastStack>. */
export const useNotificationStore = defineStore('notifications', () => {
  const items = ref([]);
  let nextId = 1;

  function dismiss(id) {
    items.value = items.value.filter((n) => n.id !== id);
  }

  function push(type, message, timeout) {
    const id = nextId++;
    items.value.push({ id, type, message });
    if (timeout) setTimeout(() => dismiss(id), timeout);
    return id;
  }

  return {
    items,
    dismiss,
    success: (message) => push('success', message, 4000),
    info: (message) => push('info', message, 4000),
    error: (message) => push('error', message, 7000),
  };
});
