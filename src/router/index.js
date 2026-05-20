import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ShopView from '../views/ShopView.vue'

const routes = [
  { path: '/', component: HomeView },
  { path: '/shop', component: ShopView },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})
