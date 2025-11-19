// types.ts (예시)
export type Room = {
  room_id: string
  room_name: string
  room_capacity: number
  price_per_night: number
  address: string
  interior: string
  image_url?: string
}

export type ApiResult<T> =
  | { success: true; data: T }
  | { success: false; error: string }