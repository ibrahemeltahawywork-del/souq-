import { createApp } from 'vue'
import { createRouter, createWebHistory } from 'vue-router'
import './style.css'
import App from './App.vue'
import { auth } from './api.js'
const routes = [
  { path: '/', component: () => import('./views/Home.vue') },
  { path: '/shop/:id', component: () => import('./views/Shop.vue') },
  { path: '/cart', component: () => import('./views/Cart.vue') },
  { path: '/orders', component: () => import('./views/Orders.vue'), meta: { role: ['customer', 'vendor', 'admin'] } },
  { path: '/login', component: () => import('./views/Login.vue') },
  { path: '/register', component: () => import('./views/Register.vue') },
  { path: '/vendor', component: () => import('./views/Vendor.vue'), meta: { role: ['vendor'] } },
  { path: '/admin/shop/:id', component: () => import('./views/Vendor.vue'), meta: { role: ['admin'] } },
  { path: '/admin', component: () => import('./views/Admin.vue'), meta: { role: ['admin'] } }
]
const router = createRouter({ history: createWebHistory(), routes })
router.beforeEach(to => { if (to.meta.role && !to.meta.role.includes(auth.user?.role)) return '/login' })
createApp(App).use(router).mount('#app')
