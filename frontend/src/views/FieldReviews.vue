<template>
  <section class="field-page">
    <header class="page-head">
      <div><h2>巡查交班复核</h2><p class="page-desc">接收巡查交班文件，记录仍需补查的地点。</p></div>
      <RouterLink class="field-link" to="/field-rounds">巡查任务</RouterLink>
    </header>
    <label class="field-label">交班文件 <input type="file" accept=".json,application/json" @change="loadFile" /></label>
    <p v-if="error" role="alert">{{ error }}</p>
    <article v-if="draft" class="field-panel" aria-label="待复核交班">
      <h3>{{ draft.name }} · {{ draft.date }}</h3>
      <p>样线 {{ draft.route }} · 带队人 {{ draft.lead }} · 图册 {{ draft.revision }}</p>
      <p>{{ draft.note }}</p>
      <ul><li v-for="point in draft.checkpoints" :key="point.id">{{ point.name }} · {{ point.done ? '已到达' : '待补查' }}</li></ul>
      <form class="field-form" @submit.prevent="confirm">
        <label>复核人 <input v-model="reviewer" maxlength="60" required /></label>
        <button type="submit" class="btn primary">登记复核</button>
      </form>
    </article>
    <h3>复核登记</h3>
    <p v-if="!reviews.length">暂无复核登记。</p>
    <template v-else>
      <button type="button" class="btn" @click="downloadReviews(reviews)">下载复核记录</button>
      <ul class="field-checkpoints"><li v-for="row in reviews" :key="row.round.id">{{ row.round.name }} · {{ row.round.date }} · {{ row.reviewer }} · {{ row.result }}</li></ul>
    </template>
  </section>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { allReviews, confirmReview, downloadReviews, readDelivery } from '@/field/receipts'
import type { FieldRound } from '@/field/rounds'

const reviews = ref(allReviews())
const draft = ref<FieldRound>()
const error = ref('')
const reviewer = ref('')

async function loadFile(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  draft.value = undefined
  error.value = ''
  if (!file) return
  try {
    draft.value = await readDelivery(file)
  } catch {
    error.value = '无法读取巡查交班，请重新选择巡查任务下载的文件。'
  }
}

function confirm() {
  if (!draft.value) return
  try {
    confirmReview(draft.value, reviewer.value)
    reviews.value = allReviews()
    draft.value = undefined
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '无法登记复核'
  }
}
</script>
