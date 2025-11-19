<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchRoomById } from '@/api'
import type { Room } from '@/api'

const route = useRoute()
const router = useRouter()
const id = route.params.id as string

const room = ref<Room | null>(null)
const loading = ref(true)
const error = ref('')
const yen = new Intl.NumberFormat('ja-JP', { style:'currency', currency:'JPY' })

const imageModules = import.meta.glob('@/assets/img/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

function filenameWithoutExt(key: string) {
  const file = key.split('/').pop()!;
  return file.replace(/\.[^.]+$/, '');
}

// ✅ new URL로 placeholder 확보
const PLACEHOLDER = new URL('@/assets/img/placeholder.png', import.meta.url).toString();

function imgById(id: string): string {
  const hit = Object.entries(imageModules).find(([k]) => filenameWithoutExt(k) === id);
  return hit ? hit[1] : PLACEHOLDER;
}

onMounted(async () => {
  try {
    const res = await fetchRoomById(id);
    if (res.success) room.value = res.data;
    else error.value = res.error || 'Failed to load';
  } finally {
    loading.value = false;
  }
});

function goReserve() {
  if (!room.value) return;
  router.push({ path: '/reserve', query: { room: room.value.room_id } });
}
// 템플릿 사용 인식 안될 때 임시 억제용(나중에 삭제 가능)
// void goReserve
</script>

<template>
  <main class="container my-4">
    <div v-if="loading">Loading...</div>
    <div v-else-if="error" class="alert alert-danger">{{ error }}</div>

    <!-- ✅ room이 있을 때만 상세 표시 -->
    <div v-else-if="room" class="detail">
      <div class="detail__image">
        <img :src="imgById(room.room_id)" :alt="room.room_name" />
      </div>
      <div class="detail__body">
        <h1 class="mb-2">{{ room.room_name }}</h1>
        <p class="text-muted mb-2">{{ room.address }}</p>
        <p class="mb-3">Capacity: {{ room.room_capacity }}</p>
        <p class="mb-4 fw-bold">{{ yen.format(room.price_per_night) }}/night</p>
        <p class="mb-4">Interior: {{ room.interior }}</p>

        <div class="d-flex gap-2">
          <button class="btn btn-primary" @click="goReserve">i want this room</button>
          <RouterLink class="btn btn-outline-secondary" to="/">back</RouterLink>
        </div>
      </div>
    </div>

    <!-- ✅ room이 없을 때 -->
    <div v-else class="alert alert-warning">Room not found.</div>
  </main>
</template>

<style scoped>
.detail{ display:grid; grid-template-columns: 1fr 1fr; gap:24px; }
.detail__image{ aspect-ratio: 3/4; overflow:hidden; border-radius:16px; background:#f4f6f8; }
.detail__image img{ width:100%; height:100%; object-fit:cover; }
@media (max-width: 900px){
  .detail{ grid-template-columns: 1fr; }
}
</style>


