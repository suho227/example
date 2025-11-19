<script setup lang="ts">
import { ref, computed } from 'vue'
import { sendContactMessage } from '@/api'

const email = ref('')
const name = ref('')
const message = ref('')

const sending = ref(false)
const done = ref(false)
const error = ref('')

let lastSentAt = 0

const ariaBusy = computed(() => sending.value)

const isValid = computed(() => {
  const e = email.value.trim()
  const m = message.value.trim()
  return e.length > 3 && m.length >= 5
})

async function submitForm() {
  error.value = ''
  done.value = false

  const now = Date.now()
  if (now - lastSentAt < 1500) return
  lastSentAt = now

  // 최종 방어
  if (!isValid.value) { error.value = '入力内容を確認してください。'; return }

  sending.value = true
  try {
    const res = await sendContactMessage({
      email: email.value.trim(),
      name: name.value.trim() || undefined,
      message: message.value.trim(),
    })
    if (res.success) {
      done.value = true
      email.value = ''
      name.value = ''
      message.value = ''
    } else {
      error.value = res.error || '送信に失敗しました。しばらくしてから再度お試しください。'
    }
  } catch (e: any) {
    error.value = 'ネットワークエラーが発生しました。'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <main class="container">
    <h1>Contact</h1>

    <!-- ✅ .prevent 로 기본 제출 차단 -->
    <form @submit.prevent="submitForm" class="form" novalidate>
      <label>
        Your Email
        <input type="email" v-model.trim="email" required autocomplete="email" />
      </label>

      <label>
        Your Name (optional)
        <input type="text" v-model.trim="name" autocomplete="name" />
      </label>

      <label>
        Message
        <textarea rows="5" v-model.trim="message" required minlength="5"></textarea>
      </label>

      <!-- ✅ 유효성 & 전송 중 상태로 비활성화 -->
      <button type="submit" :disabled="sending" :aria-busy="ariaBusy">
        {{ sending ? 'Sending...' : 'Send' }}
      </button>

      <p v-if="error" class="error">{{ error }}</p>
      <p v-else-if="done" class="ok">
        Thank you. Your message has been received. We'll reply by email.
      </p>
    </form>
  </main>
</template>
