<template>
  <div class="app-shell">
    <aside class="app-side">
      <h1 class="app-title">生态监测汇编</h1>
      <nav class="nav-list">
        <a class="nav-item" :href="`${base}desk.html`">性能剖析看板</a>
        <RouterLink v-for="item in navItems" :key="item.path" :to="item.path" class="nav-item">
          {{ item.label }}
        </RouterLink>
      </nav>
    </aside>
    <main class="app-main">
      <header class="app-head">
        <span class="head-desc">记录野外生态监测的样方、物种、环境因子和样品数据。</span>
      </header>
      <RouterView :key="$route.path" />
    </main>
  </div>
</template>

<script setup lang="ts">
const base = import.meta.env.BASE_URL
const navItems = [{ label: "运营概览", path: "/" }, { label: "路线图册", path: "/field-atlas" }, { label: "巡查任务", path: "/field-rounds" }, { label: "巡查交班复核", path: "/field-reviews" }, { label: "样方记录", path: "/plot" }, { label: "样线记录", path: "/transect" }, { label: "物种名录", path: "/species" }, { label: "物候记录", path: "/phenology" }, { label: "土壤剖面", path: "/soil_profile" }, { label: "水样采集", path: "/water_sample" }, { label: "冠层测量", path: "/canopy" }, { label: "凋落物框", path: "/litter" }, { label: "红外相机", path: "/camera_trap" }, { label: "鸣声记录", path: "/sound_rec" }, { label: "小气候站", path: "/climate_log" }, { label: "年轮样本", path: "/growth_ring" }, { label: "昆虫诱集", path: "/insect_trap" }, { label: "孢粉样品", path: "/pollen" }, { label: "标记重捕", path: "/mark_recap" }, { label: "生境描述", path: "/habitat" }, { label: "遥感影像", path: "/remote_img" }, { label: "野外巡查", path: "/site_visit" }]
</script>
