import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/pages/Home.vue'
import Reserve from '@/pages/Reservation.vue'
import Contact from '@/pages/Contact.vue'
import RoomDetail from '@/pages/RoomDetail.vue'

const routes = [
  { path: '/', component: Home },
  { path: '/rooms/:id', component: RoomDetail }, 
  { path: '/reserve', component: Reserve },
  { path: '/contact', component: Contact },
  { path: '/:pathMatch(.*)*', component: () => import('@/pages/NotFound.vue') },
]

export default createRouter({ history: createWebHistory(), routes })

