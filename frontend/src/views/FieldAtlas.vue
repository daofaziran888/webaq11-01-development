<template>
  <section class="field-page">
    <header class="page-head">
      <div><h2>路线图册</h2><p class="page-desc">查看监测地点、行进条件和现场检查点，安排当天的巡查。</p></div>
      <RouterLink class="field-link" to="/field-rounds">查看巡查任务</RouterLink>
    </header>
    <label class="field-label">按地点或生境查询 <input v-model="query" type="search" /></label>
    <p v-if="catalogError" role="alert">{{ catalogError }} <button class="btn" @click="reloadCatalog">重试目录</button></p>
    <p v-else-if="!sites.length" role="status">正在读取地点目录…</p>
    <div class="field-layout">
      <ul class="field-list" aria-label="地点目录">
        <li v-for="site in matches" :key="site.id">
          <button class="btn" :aria-pressed="chosen?.id === site.id" @click="openSite(site)">
            <strong>{{ site.name }}</strong><span>{{ site.habitat }} · {{ site.revision }}</span>
          </button>
        </li>
      </ul>
      <p v-if="sites.length && !matches.length" role="status">没有匹配的地点</p>
      <article v-if="chosen" class="field-panel" aria-label="地点资料">
        <h3>{{ chosen.name }} · {{ chosen.route }}</h3>
        <p v-if="detailError" role="alert">{{ detailError }} <button class="btn" @click="openSite(chosen)">重新读取地点</button></p>
        <template v-if="details && summary">
          <img class="field-map" :src="getTile(details.tile)" :alt="`${chosen.name}调查路线示意图`" />
          <p>{{ details.instructions }}</p>
          <p>路线 {{ summary.distance }} 米 · 海拔 {{ summary.low }} 至 {{ summary.high }} 米 · 累计爬升 {{ summary.gain }} 米</p>
          <aside v-if="details.notices.length" aria-label="通行提醒">
            <p v-for="notice in details.notices" :key="notice.text"><strong>{{ notice.severity }}</strong> {{ notice.text }}</p>
          </aside>
          <h4>检查点</h4>
          <ol><li v-for="point in details.checkpoints" :key="point.id">{{ point.name }}（{{ point.east }}, {{ point.north }}）<br />{{ point.note }}</li></ol>
          <p><RouterLink class="field-link" :to="`/transect?route=${encodeURIComponent(chosen.route)}`">查阅样线台账</RouterLink></p>
          <form class="field-form" @submit.prevent="schedule">
            <label>巡查日期 <input v-model="date" type="date" required /></label>
            <label>带队人 <input v-model="lead" maxlength="60" required /></label>
            <button class="btn primary" type="submit">创建巡查任务</button>
          </form>
          <p v-if="message" role="status">{{ message }}</p>
          <RouterLink v-if="latestRound" class="field-link" :to="`/field-rounds?round=${latestRound}`">打开刚创建的任务</RouterLink>
        </template>
        <p v-else-if="!detailError" role="status">正在读取地点资料…</p>
      </article>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getDossier, getSites, getTile, getTrack, routeSummary, type Dossier, type Site } from '@/field/catalog'
import { createRound } from '@/field/rounds'

const route = useRoute()
const sites = ref<Site[]>([])
const query = ref('')
const chosen = ref<Site>()
const details = ref<Dossier>()
const summary = ref<ReturnType<typeof routeSummary>>()
const catalogError = ref('')
const detailError = ref('')
const date = ref('')
const lead = ref('')
const message = ref('')
const latestRound = ref('')
const matches = computed(() => sites.value.filter(site => `${site.name} ${site.habitat} ${site.route}`.includes(query.value.trim())))

async function reloadCatalog() {
  catalogError.value = ''
  try {
    sites.value = await getSites()
    const fromLink = sites.value.find((site) => site.id === route.query.site)
    if (fromLink) await openSite(fromLink)
  } catch (error) {
    catalogError.value = error instanceof Error ? error.message : '无法读取地点目录'
  }
}

async function openSite(site: Site) {
  chosen.value = site
  details.value = undefined
  summary.value = undefined
  latestRound.value = ''
  message.value = ''
  detailError.value = ''
  try {
    const dossier = await getDossier(site.id)
    const track = await getTrack(site.id)
    if (chosen.value?.id !== site.id) return
    details.value = dossier
    summary.value = routeSummary(track)
  } catch (error) {
    if (chosen.value?.id === site.id) detailError.value = error instanceof Error ? error.message : '无法读取地点资料'
  }
}

function schedule() {
  if (!chosen.value || !details.value) return
  const round = createRound(chosen.value, details.value, date.value, lead.value)
  latestRound.value = round.id
  message.value = `已创建 ${round.name} 的 ${round.checkpoints.length} 个检查点巡查任务`
}

onMounted(reloadCatalog)
</script>
