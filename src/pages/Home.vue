<!-- Home.vue -->
<script setup lang="ts">
import { ref, onMounted } from "vue";
import { fetchAllRooms } from "@/api";
import type { Room } from "@/api/types";

const rooms = ref<Room[]>([]);
const yen = new Intl.NumberFormat("ja-JP", {
  style: "currency",
  currency: "JPY",
});
// 1) assets/img 내부의 png/jpg/webp를 전부 불러서 "파일명 → 실제 URL" 맵 생성
// 1) /src/assets/img 내의 파일들을 전부 URL로 불러오기
const rawModules = import.meta.glob('@/assets/img/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

// 2) "파일이름(확장자 제거) -> URL" 맵으로 변환
function base(key: string) {
  const f = key.split('/').pop()!;        // 'room-001.png'
  return f.replace(/\.[^.]+$/, '');       // 'room-001'
}
const imageMap: Record<string, string> = Object.fromEntries(
  Object.entries(rawModules).map(([k, v]) => [base(k), v]),
);

// 3) placeholder는 new URL 로 안전하게 확보 (글롭 키에 의존 X)
const PLACEHOLDER = new URL('@/assets/img/placeholder.png', import.meta.url).toString();

/** id(=room_id)로 이미지 찾기: 없으면 placeholder */
function imgById(id: string): string {
  const url = imageMap[id];
  if (!url) console.warn('[imgById] not found:', id);
  return url ?? PLACEHOLDER;
}

onMounted(async () => {
  const res = await fetchAllRooms();
  if (res.success) {
    rooms.value = res.data;
  } else {
    console.error(res.error);
  }
});
</script>

<template>
  <main class="container my-4">
    <section class="rooms-grid">
      <article v-for="r in rooms" :key="r.room_id" class="room-card">
        <div class="room-card__image">
          <!-- ✅ 함수 '호출' 해서 string 전달 -->
          <img :src="imgById(r.room_id)" :alt="r.room_name" loading="lazy" />
        </div>

        <div class="room-card__body">
          <h3 class="room-card__title">{{ r.room_name }}</h3>
          <p class="room-card__address">{{ r.address }}</p>
          <p class="room-card__meta">
            Capacity: {{ r.room_capacity }} ・
            {{ yen.format(r.price_per_night) }}/night
          </p>

          <RouterLink
            :to="`/rooms/${encodeURIComponent(r.room_id)}`"
            class="btn btn-primary w-100 mt-auto">
            more...
          </RouterLink>
        </div>
      </article>
    </section>
  </main>
</template>

<style scoped>
.rooms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 24px;
}
.room-card {
  display: flex;
  flex-direction: column;
  height: 520px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 22px rgba(0, 0, 0, 0.06);
  border: 1px solid rgba(0, 0, 0, 0.06);
}
/* ✅ 클래스명 __ 로 통일 */
.room-card__image {
  aspect-ratio: 3 / 4;
  overflow: hidden;
  background: #f4f6f8;
}
.room-card__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}
.room-card:hover .room-card__image img {
  transform: scale(1.05);
}

.room-card__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
}
.room-card__title {
  font-size: 1.25rem;
  margin: 0;
}
.room-card__address {
  color: #475569;
  margin: 0;
}
.room-card__meta {
  color: #6b7280;
  margin: 0;
}
</style>
