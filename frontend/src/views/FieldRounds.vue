<template>
  <section class="field-page">
    <header class="page-head">
      <div><h2>巡查任务</h2><p class="page-desc">使用图册安排的检查点完成巡查，交班时保留实际查过的点位。</p></div>
      <RouterLink class="field-link" to="/field-atlas">返回路线图册</RouterLink>
    </header>
    <label class="field-label">按任务状态筛选
      <select v-model="status"><option value="">全部</option><option>待出发</option><option>巡查中</option><option>已交班</option></select>
    </label>
    <button class="btn" type="button" @click="reload">刷新任务</button>
    <p v-if="!visible.length">没有符合条件的巡查任务。</p>
    <div class="field-layout">
      <ul class="field-list" aria-label="巡查清单">
        <li v-for="round in visible" :key="round.id">
          <button class="btn" :aria-pressed="current?.id === round.id" @click="choose(round)">
            <strong>{{ round.name }}</strong><span>{{ round.date }} · {{ round.lead }} · {{ round.state }}</span>
          </button>
        </li>
      </ul>
      <article v-if="current" class="field-panel" aria-label="当前任务">
        <h3>{{ current.name }} · {{ current.state }}</h3>
        <p>带队人 {{ current.lead }} · 样线 {{ current.route }} · 资料 {{ current.revision }}</p>
        <ul class="field-checkpoints"><li v-for="point in current.checkpoints" :key="point.id">
          <label><input type="checkbox" :checked="point.done" :disabled="current.state !== '巡查中'" @change="check(point.id, $event)" /> {{ point.name }}</label>
        </li></ul>
        <button v-if="current.state === '待出发'" class="btn primary" @click="depart">开始巡查</button>
        <form v-if="current.state === '巡查中'" class="field-form" @submit.prevent="deliver">
          <label>交班说明 <textarea v-model="note" required /></label><button class="btn primary" type="submit">确认交班</button>
        </form>
        <template v-if="current.state === '已交班'">
          <p>{{ current.note }}</p><button class="btn" @click="downloadRound(current)">下载巡查交班</button>
        </template>
        <p v-if="message" role="alert">{{ message }}</p>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { deliverRound, downloadRound, fieldRounds, updateRound, type FieldRound } from '@/field/rounds'

const route = useRoute()
const rounds = ref(fieldRounds())
const selected = ref(typeof route.query.round === 'string' ? route.query.round : '')
const status = ref('')
const note = ref('')
const message = ref('')
const visible = computed(() => rounds.value.filter((round) => !status.value || round.state === status.value))
const current = computed(() => rounds.value.find((round) => round.id === selected.value))

function choose(round: FieldRound) {
  selected.value = round.id
  note.value = ''
  message.value = ''
}

function reload() {
  rounds.value = fieldRounds()
}

function depart() {
  if (!current.value) return
  updateRound({...current.value, state: '巡查中'})
  reload()
}

function check(id: string, event: Event) {
  const round = current.value
  if (round?.state !== '巡查中') return
  const done = (event.target as HTMLInputElement).checked
  updateRound({...round, checkpoints: round.checkpoints.map((point) => point.id === id ? {...point, done} : point)})
  reload()
}

function deliver() {
  if (!current.value) return
  try {
    deliverRound(current.value, note.value)
    reload()
  } catch (error) {
    message.value = error instanceof Error ? error.message : '暂时无法交班'
  }
}
</script>
