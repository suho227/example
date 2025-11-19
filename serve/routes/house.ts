// serve/routes/house.ts
import { Router } from 'express'

const router = Router()

export type Room = {
  room_id: string
  room_name: string
  room_capacity: number
  price_per_night: number
  address: string
  interior: string
  image_url: string
  thumbnail_url: string
}

// ✅ house 배열 export 추가
export const house: Room[] = [
  {
    room_id: 'room-001',
    room_name: 'Deluxe Suite',
    room_capacity: 6,
    price_per_night: 120,
    address: 'seoul',
    interior: 'modern',
    image_url: '/assets/room1.png',
    thumbnail_url: '/assets/thumbs/room1.jpg'
  },
  {
    room_id: 'room-002',
    room_name: 'Family Room',
    room_capacity: 4,
    price_per_night: 180,
    address: 'tokyo',
    interior: 'antique',
    image_url: '/assets/room2.png',
    thumbnail_url: '/assets/thumbs/room2.jpg'
  },
  {
    room_id: 'room-003',
    room_name: 'Ocean View Room',
    room_capacity: 2,
    price_per_night: 150,
    address: 'okinawa',
    interior: 'resort',
    image_url: '/assets/room3.png',
    thumbnail_url: '/assets/thumbs/room3.jpg'
  }
]

router.get('/rooms', (_req, res) => res.json(house))
router.get('/rooms/:id', (req, res) => {
  const room = house.find(r => r.room_id === req.params.id)
  if (!room) return res.status(404).json({ error: 'NOT_FOUND' })
  res.json(room)
})

export default router
