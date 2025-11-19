<script setup lang="ts">
import { ref, computed, watch, onMounted } from "vue";
import { useRoute } from "vue-router";
import { makeReservation } from "@/api";
import { fetchAllRooms } from "@/api/rooms";
import type { Room } from "@/api/types";

const route = useRoute();
const namePattern = /^[A-Za-z\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7A3]{2,50}$/
const emailMaxLen = 254
const jpPhoneRegex = /^(0\d{9,10}|\+81\d{9,10})$/

const rooms = ref<Room[]>([]);
const room_id = ref("");
const guests = ref(1);

const guest_name = ref<string>("");
const guest_email = ref<string>("");
const guest_tel = ref<string>("");

const checkin_date = ref("");
const checkout_date = ref("");

const nameError = ref("");
const emailError = ref("");
const telError = ref("");

// 2) ===== 정규식/검증 함수 =====

function validateName(v: string) {
  const s = v.trim();
  if (!s) return (nameError.value = "名前は必須です。");
  if (!namePattern.test(s))
    return (nameError.value = "英字・日本語・韓国語のみ。記号・数字不可。");
  nameError.value = "";
}


function validateEmail(v: string) {
  const s = v.trim();
  if (!s) return (emailError.value = "メールは必須です。");
  if (s.length > emailMaxLen || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))
    return (emailError.value = "メール形式が正しくありません。");
  emailError.value = "";
}

const normalizePhone = (raw: string) => raw.replace(/(?!^\+)\D/g, "");
function validateTel(v: string) {
  const s = normalizePhone(v);
  if (!s) return (telError.value = "電話番号は必須です。");
  if (!jpPhoneRegex.test(s))
    return (telError.value = "国内10-11桁 or +81後9-10桁で入力してください。");
  telError.value = "";
}

watch(guest_name, validateName)
watch(guest_email, validateEmail)
watch(guest_tel, validateTel)

// ✅ 드롭다운 데이터 로딩 상태/에러

const loading = ref(true);
const loadError = ref<string>("");

// ✅ 제출 상태/에러
const submitting = ref(false);
const formError = ref(""); // ← 폼 전용 에러 문자열
const success = ref<{ id: string; token?: string } | null>(null);
const selectedRoom = computed(
  () => rooms.value.find((r) => r.room_id === room_id.value) ?? null
);
const maxGuests = computed(() =>
  (selectedRoom.value?.room_capacity ?? 1) + 1
)

// ✅ 옵션 가공
const roomOptions = computed(() => {
  // 맨 위 placeholder 옵션 추가
  const base = [{ value: "", text: "部屋を選択してください", disabled: true }];
  const opts = rooms.value.map((r) => ({
    value: r.room_id,
    text: `${r.room_name} (${r.room_id})`,
    // 가격도 표시하려면: text: `${r.room_name} - ￥${r.price_per_night.toLocaleString()} (${r.room_id})`
  }));
  return [...base, ...opts];
});

function toLocalISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
const today = ref(toLocalISODate(new Date()));
const minCheckout = computed(() => {
  return checkin_date.value || today.value;
});
watch(checkin_date, () => {
  if (checkin_date.value && checkin_date.value < today.value) {
    checkin_date.value = today.value;
  }
  if (checkout_date.value && checkout_date.value < minCheckout.value) {
    checkout_date.value = minCheckout.value;
  }
});

watch(checkout_date, () => {
  if (checkout_date.value && checkout_date.value < today.value) {
    checkout_date.value = minCheckout.value;
  }
});

watch([room_id, guests], () => {
  if (guests.value > maxGuests.value) guests.value = maxGuests.value
  if (guests.value < 1) guests.value = 1
});

// ✅ 최초 로딩
onMounted(async () => {
  const res = await fetchAllRooms();
  loading.value = false;
  if (res.success) {
    rooms.value = res.data;
    const initial =
      (route.query.room as string) || (route.query.room_id as string) || "";
    if (rooms.value.some((r) => r.room_id === initial)) room_id.value = initial;
  } else {
    loadError.value = res.error;
  }
});

const canSubmit = computed(() =>
  !!room_id.value &&
  !!checkin_date.value &&
  !!checkout_date.value &&
  guests.value >= 1 &&
  guests.value <= maxGuests.value &&
  !nameError.value && !emailError.value && !telError.value &&
  !!guest_name.value && !!guest_email.value && !!guest_tel.value
)

async function submitReservation() {
  const res = await makeReservation({
    room_id: room_id.value,
    checkin_date: checkin_date.value,
    checkout_date: checkout_date.value,
    guests: guests.value,
    guest_name: guest_name.value,
    guest_email: guest_email.value,
    guest_tel: guest_tel.value,
  });
  submitting.value = false;
  if ((res as any).success) {
    success.value = {
      id: (res as any).reservation_id,
      token: (res as any).confirmation_token,
    };
  } else {
    formError.value = (res as any).error || "Failed to create reservation";
  }

  watch(guest_name, validateName);
watch(guest_email, validateEmail);
watch(guest_tel, validateTel);
}

</script>

<template>
  <main class="container">
    <h1>Reservation</h1>

    <!-- ✅ 단일 폼만 사용 -->
    <form class="grid" @submit.prevent="submitReservation">
      <!-- Room -->
      <label class="form-label fw-semibold">Room</label>
      <BFormSelect
        v-model="room_id"
        :options="roomOptions"
        :disabled="loading || !!loadError"
        class="mb-3"
      />

      <!-- Guests (capacity 제한 바인딩) -->
      <label>Guests</label>
      <input
        type="number"
        v-model.number="guests"
        :min="1"
        :max="maxGuests"
        :placeholder="`最大 ${maxGuests} 名`"
      />
      <small v-if="selectedRoom">
  定員: {{ selectedRoom.room_capacity }}名（+1名まで予約可）
</small>

<label>Name</label>
<input
  v-model="guest_name"
  required
  maxlength="50"
  @blur="validateName(guest_name)"
  :class="{ 'is-invalid': !!nameError }"
/>
<small v-if="nameError" class="text-danger">{{ nameError }}</small>

<label>Email</label>
<input
  type="email"
  v-model="guest_email"
  required
  maxlength="254"
  autocomplete="email"
  @blur="validateEmail(guest_email)"
  :class="{ 'is-invalid': !!emailError }"
/>
<small v-if="emailError" class="text-danger">{{ emailError }}</small>

<label>Phone</label>
<input
  v-model="guest_tel"
  required
  inputmode="tel"
  placeholder="ハイフン無しで入力"    
  @blur="validateTel(guest_tel)"
  :class="{ 'is-invalid': !!telError }"
/>
<small v-if="telError" class="text-danger">{{ telError }}</small>

      <!-- Dates -->
      <label>Check-in</label>
      <input type="date" v-model="checkin_date" :min="today" />
      <label>Check-out</label>
      <input type="date" v-model="checkout_date" :min="minCheckout" />

      <button :disabled="submitting || !canSubmit" type="submit">
        Reserve
      </button>
    </form>

    <!-- 로딩/에러 메시지 -->
    <p v-if="loadError" class="error mt-2">Failed to load rooms: {{ loadError }}</p>
    <p v-if="formError" class="error mt-2">{{ formError }}</p>

    <!-- 성공 메시지 -->
    <section v-if="success" class="success mt-3">
      <p>予約を受け付けました。確認メールをご確認ください。</p>

    </section>
  </main>
</template>