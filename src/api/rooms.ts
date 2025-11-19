import type { Room, ApiResult } from './types'

type ApiRoom =
  | Room
  | {
      id: string
      name: string
      capacity: number
      price: number
      address?: string
      interior?: string
    }

function normalize(r: ApiRoom): Room {
  if ('room_id' in r) return r
  return {
    room_id: r.id,
    room_name: r.name,
    room_capacity: r.capacity,
    price_per_night: r.price,
    address: r.address ?? '',
    interior: r.interior ?? '',
  }
}

// 전체 목록
export async function fetchAllRooms(): Promise<ApiResult<Room[]>> {
  try {
    const res = await fetch('/api/rooms')
    if (!res.ok) return { success: false, error: `HTTP ${res.status}` }
    const data = (await res.json()) as ApiRoom[]
    return { success: true, data: data.map(normalize) }
  } catch (e: any) {
    return { success: false, error: e?.message ?? 'Network error' }
  }
}

// 상세 조회
export async function fetchRoomById(id: string): Promise<ApiResult<Room>> {
  try {
    const res = await fetch(`/api/rooms/${encodeURIComponent(id)}`)
    if (!res.ok) return { success: false, error: `HTTP ${res.status}` }
    const data = (await res.json()) as ApiRoom
    return { success: true, data: normalize(data) }
  } catch (e: any) {
    return { success: false, error: e?.message ?? 'Network error' }
  }
}

// 재고/가용 여부 확인 (mock)
export async function checkAvailability(params: {
  roomId: string
  checkin: string
  checkout: string
  guests?: number
}): Promise<ApiResult<{ available: boolean }>> {
  await new Promise((r) => setTimeout(r, 200))
  if (!params.roomId) return { success: false, error: 'Invalid roomId' }
  const available = params.checkin !== params.checkout
  return { success: true, data: { available } }
}
