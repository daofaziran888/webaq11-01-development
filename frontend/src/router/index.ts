import { createRouter, createWebHistory } from 'vue-router'

import Overview from '@/views/Overview.vue'
import WorkbenchView from '@/views/WorkbenchView.vue'
import FieldAtlas from '@/views/FieldAtlas.vue'
import FieldRounds from '@/views/FieldRounds.vue'
import FieldReviews from '@/views/FieldReviews.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'overview', component: Overview },
    { path: '/field-atlas', name: 'field-atlas', component: FieldAtlas },
    { path: '/field-rounds', name: 'field-rounds', component: FieldRounds },
    { path: '/field-reviews', name: 'field-reviews', component: FieldReviews },
    { path: '/:moduleKey', name: 'module', component: WorkbenchView, props: true },
  ],
})

export default router
