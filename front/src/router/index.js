import { createRouter, createWebHistory } from 'vue-router'
import Login from '../views/login.vue'
import adminka from '../views/adminka.vue'
import florist from '../views/florist.vue'
import saleForm from '../views/saleForm.vue'
import test from '../views/test.vue'
import reports from '../views/reports.vue'
import catalog from '../views/catalog.vue'
import clients from '../views/clients.vue'
import writeoff from '../views/writeoff.vue'
import shopOrders from '../views/shopOrders.vue'

const routes = [
    { path: '/', redirect: '/login' },
    { path: '/login', name: 'Login', component: Login },
    { path: '/adminka', name: 'adminka', component: adminka },
    { path: '/florist', name: 'florist', component: florist },
    { path: '/saleForm', name: 'saleForm', component: saleForm },
    { path: '/test', name: 'test', component: test },
    { path: '/reports', name: 'reports', component: reports },
    { path: '/catalog', name: 'catalog', component: catalog },
    { path: '/clients', name: 'clients', component: clients },
    { path: '/writeoff', name: 'writeoff', component: writeoff },
    { path: '/shopOrders', name: 'shopOrders', component: shopOrders },
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

router.beforeEach((to, from, next) => {
    const role = localStorage.getItem('role')

    if (!role && to.path !== '/login') {
        return next('/login')
    }

    if (role === 'florist' && to.path === '/login') {
        return next('/florist')
    }

    if (role === 'admin' && to.path === '/login') {
        return next('/adminka')
    }

    if (role === 'florist') {
        const allowed = ['/florist', '/saleForm', '/reports', '/catalog', '/clients', '/writeoff', '/settings', '/shopOrders']
        if (!allowed.includes(to.path)) return next('/florist')
    }

    if (role === 'admin') {
        const adminAllowed = ['/adminka', '/shopOrders', '/saleForm', '/reports', '/catalog', '/clients', '/writeoff', '/settings']
        if (!adminAllowed.includes(to.path)) return next('/adminka')
    }

    if (role === 'admin' && to.path === '/adminka') {
        return next()
    }

    if (role === 'admin') {
        const adminAllowed = ['/adminka', '/shopOrders', '/saleForm', '/reports', '/catalog', '/clients', '/writeoff', '/settings']
        if (!adminAllowed.includes(to.path)) return next('/adminka')
    }

    next()
})

export default router