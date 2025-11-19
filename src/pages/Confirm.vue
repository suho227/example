<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { sendContactMessage } from '@/api/index'

const route = useRoute()
const status = ref<'idle' | 'success' | 'error'>('idle')
const message = ref('')

onMounted(async () => {
  const token = route.query.token as string
  if (!token) {
    status.value = 'error'
    message.value = 'Missing confirmation token.'
    return
  }

  const res = await sendContactMessage
  if ((res as any).success) {
    status.value = 'success'
    message.value = 'Reservation confirmed successfully.'
  } else {
    status.value = 'error'
    message.value = (res as any).error || 'Failed to confirm reservation.'
  }
})
</script>

<template>
  <main class="container">
    <h1>Confirm Reservation</h1>
    <p :class="{ ok: status==='success', error: status==='error' }">{{ message }}</p>
    <router-link to="/">Back to home</router-link>
  </main>
</template>


