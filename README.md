# 生态监测汇编

记录野外生态监测的样方、物种、环境因子和样品数据。

界面使用 Vue 3 + Vite + TypeScript。业务数据由
`frontend/src/data/` 下的本地数据层提供：首次打开用示例数据播种，之后的登记、筛选与状态流转
结果都持久化在浏览器 `localStorage` 里，刷新或重开浏览器都还在。dev server 已关掉自动打开页面，
启动后按终端打印的地址手工打开。

## 目录结构

```text
.
├── frontend/                 Vue 3 + Vite + TypeScript 前端（唯一运行单元）
│   ├── src/views/WorkbenchView.vue|tsx  全部模块共享工作台
│   ├── src/domain/           每个模块独立数据计算与状态逻辑
│   ├── src/api/local-service.ts   本地数据服务：列表、筛选、动作流转、导出
│   ├── src/data/             模块元数据 / 示例数据 / localStorage 持久化
│   └── vite.config.ts        dev server 配置（open: false，无 /api 代理）
├── .gitignore
└── docker-compose.yml
```

## 启动

```bash
cd frontend
npm ci
npm run dev
```

前端默认监听 `http://127.0.0.1:5173/`，dev server 不会自动打开浏览器，需要自己访问。

生产构建：

```bash
cd frontend
npm run build
```

## 业务模块

| 模块 | 目录 | 业务对象 | 主要字段 |
| --- | --- | --- | --- |
| 样方记录 | `plot` | 样方记录 | 样方编号、植被类型、覆盖度 |
| 样线记录 | `transect` | 样线记录 | 样线编号、起点坐标、终点坐标 |
| 物种名录 | `species` | 物种名录 | 物种名称、个体数量、活动迹象 |
| 物候记录 | `phenology` | 物候记录 | 物种名称、物候阶段、观察日期 |
| 土壤剖面 | `soil_profile` | 土壤剖面 | 剖面编号、土层厚度、有机质含量 |
| 水样采集 | `water_sample` | 水样采集 | 样瓶编号、采集点位、水体类型 |
| 冠层测量 | `canopy` | 冠层测量 | 测点编号、叶面积、郁闭度 |
| 凋落物框 | `litter` | 凋落物框 | 框号编号、收集周期、干重克数 |
| 红外相机 | `camera_trap` | 红外相机 | 相机编号、布设点位、存储卡号 |
| 鸣声记录 | `sound_rec` | 鸣声记录 | 记录编号、物种判断、录音时段 |
| 小气候站 | `climate_log` | 小气候站 | 站号编号、温湿读数、辐射值 |
| 年轮样本 | `growth_ring` | 年轮样本 | 样本编号、树种名称、年轮宽度 |
| 昆虫诱集 | `insect_trap` | 昆虫诱集 | 诱集器号、诱剂类型、捕获数量 |
| 孢粉样品 | `pollen` | 孢粉样品 | 样品编号、采样深度、孢粉类型 |
| 标记重捕 | `mark_recap` | 标记重捕 | 个体编号、标记方式、重捕位置 |
| 生境描述 | `habitat` | 生境描述 | 生境类型、干扰程度、坡向坡度 |
| 遥感影像 | `remote_img` | 遥感影像 | 影像编号、获取日期、空间分辨率 |
| 野外巡查 | `site_visit` | 野外巡查 | 巡查日期、巡查路线、发现事项 |

## 约定

- 所有模块共享 `frontend/src/views/WorkbenchView.vue|tsx`，读写统一走
  `frontend/src/api/local-service.ts`。
- 字段、状态、动作与流转目标集中在 `frontend/src/data/modules.ts`；示例数据在
  `frontend/src/data/seed.ts`。
- 状态流转由 `local-service.ts` 统一落盘，模块级字段校验和动作规则在
  `frontend/src/domain/<模块>.ts`，共享页面不写业务判断。
- 想回到初始数据：清掉浏览器里 `ecomonitor-desk:entries` 这一项，或调用 `resetModule(模块)`。

## 路线图册和巡查交班

路线图册用编入项目的示例地点和坐标演示现场作业。由图册打开地点，查看样线、示意图、通行提醒和检查点，填写日期和带队人后创建巡查任务。巡查人员结合实际到达情况勾选检查点，填写交班说明并下载 JSON。接班人可在巡查交班复核中导入这份文件、确认待补查地点并下载复核记录。所有任务与复核登记保存在同源浏览器中。性能剖析看板仍可从导航打开。
