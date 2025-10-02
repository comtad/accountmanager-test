import { createRouter, createWebHistory } from 'vue-router'
import AccountsManagement from '@/pages/AccountsManagement.vue'

const routes = [
    {
        path: '/',
        name: 'AccountsManagement',
        component: AccountsManagement
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/'
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router