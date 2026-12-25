# 东南大学 · 四牌楼校区 3D 实景漫游

一个**单文件、离线可开**的东南大学四牌楼校区 3D 漫游页面。基于 Three.js r147（UMD 内嵌，无需联网、无需构建环境），打开 `index.html` 即可在浏览器里逛校园。

![晴晨俯瞰](screenshots/01-dawn-overview.png)

## 画面风格

按两张实拍照片的质感重做了光影：低角度暖色阳光 + 长影、自定义天空（深蓝渐变 / 太阳光晕 / 淡云）、环境反射贴图、ACES 电影级色调映射、雨后湿亮地面与积水倒影、带黄叶树冠的法国梧桐（实例化叶卡，可投下斑驳树影）。

| 主题 | 对应氛围 | 说明 |
|---|---|---|
| **初雪** `snow` | 雪中校门 | 灰白阴天、屋顶积雪、枝头雪挂、飘雪粒子、行人撑伞、亮窗、地面与草坪覆雪 |
| **晴晨** `dawn` | 逆光球场（默认） | 低角度逆光、深蓝天空、细长斜影、积水与反光球场 |
| **正午** `noon` | 晴天俯视 | 高角度阳光、清晰阴影 |
| **黄昏** `dusk` | 暖色斜阳 | 橙紫天空、亮窗比例最高 |
| **秋日** `autumn` | 梧桐向晚 | 暖金斜阳、金色法桐叶、大道飘落的梧桐叶、红瓦四坡顶与积水倒影 |

| 秋日俯瞰 | 大礼堂铜穹顶特写 |
|---|---|
| ![秋日俯瞰](screenshots/09-autumn-overview.png) | ![铜穹顶特写](screenshots/10-hall-dome-detail.png) |

| 雪中校门 | 逆光球场 |
|---|---|
| ![雪中校门](screenshots/03-gate-snow.png) | ![逆光球场](screenshots/04-courts-dawn.png) |

| 涌泉池与大礼堂 | 初雪俯瞰 |
|---|---|
| ![涌泉池](screenshots/05-fountain-dawn.png) | ![初雪俯瞰](screenshots/02-snow-overview.png) |

## 校园还原

总平面按学校官方《校区导览图》与公开史料排布（单位：1 = 1 m；+x 东、−x 西、+z 南、−z 北），共还原 30 余处建筑与场地：

- **中央轴线**：南大门（四组方柱 + 黑底金字「東南大學」匾 + 半开铁栅门 + 门外信号灯 / 路障 / 入口指示牌）→ 中央大道（15 m 沥青路 + 两侧法桐与草坪）→ **涌泉池**（正八边形，中央一大喷泉 + 周围八个小喷泉，位于大礼堂正前方中轴线）→ **大礼堂**（八角墙、爱奥尼巨柱、山花、铜绿穹顶、1965 年两翼；中门可进入，内有舞台与 360 个红座椅）→ 中心楼 → 李文正楼（双铜穹顶）。
- **运动与园林**：操场（400 码跑道、6 条分道线、足球场、四角灯塔）位于**大礼堂正北**，校史馆在操场北侧，体育馆在操场西侧坐西朝东；北区篮球场 8 片、网球场 2 片、排球场 2 片；梅庵与六朝松在校区西北角。
- **东侧**：孟芳图书馆、中大院、健雄院、致知堂、金陵院、建筑设计研究院、道桥实验室、图书馆新馆（红砖白带）、五四楼、五五楼、中山院、东南院（中庭 + 天桥）、前工院、群贤楼、亚洲建筑档案中心、吴健雄纪念馆。
- **西侧与南侧**：南高院、河海院、西门、东门，以及成贤街 / 四牌楼 / 北京东路 / 进香河路周边示意楼群。

其他细节：实例化窗户与亮窗、雪顶实例、积水镜面、行人（雪天撑伞）、绕跑道跑步者、飞鸟、飘雪、秋日落叶、旗帜、喷泉粒子、小地图、罗盘、比例尺、建筑点击简介。

### 与开源「四牌楼建筑志」的融合

核心四座历史建筑（南大门、大礼堂、孟芳图书馆、中大院）的构件细节参考了开源项目 [KitaHare/seu-sipailou-3d](https://github.com/KitaHare/seu-sipailou-3d)（MIT），包括：

- 大礼堂铜皮八角穹顶的立缝、红棕色八角采光亭与金色宝顶、檐口齿饰与三联入口踏步；
- 孟芳图书馆与中大院的红瓦四坡顶、两层贯通的深廊 / 贴墙柱式与齿饰；
- 南大门方柱五道凹槽与阶梯形压顶；
- 点击这四座建筑后，简介面板底部会出现**构件特写**按钮（如「八角铜穹顶 / 爱奥尼柱廊 / 三联入口 / 四柱门廊 / 贴墙柱式 / 校名题额」等 13 处），点击即可环绕查看对应构件并显示说明；
- 顶栏「**梧桐向晚**」为中轴飞行导览，配合「秋日」主题可复现梧桐大道的金色氛围。

## 操作

| 操作 | 俯瞰模式 | 第一人称模式 |
|---|---|---|
| 旋转视角 | 左键拖拽 | 移动鼠标（需先点「锁定鼠标」） |
| 平移 / 移动 | 右键或 Shift + 左键拖拽 | `W A S D` / 方向键，`Shift` 加速 |
| 缩放 | 滚轮 | — |
| 点击建筑 | 显示简介 | 显示简介 |

顶栏按钮：**俯瞰全景 / 第一人称进入 / 自动巡游 / 梧桐向晚 / 锁定鼠标**；右侧五个主题按钮 **初雪 / 晴晨 / 正午 / 黄昏 / 秋日**；左侧为分组导览（核心轴线、运动与园林、东北教学区、南侧教学区、西侧院落），点击即可传送到对应视角。

## URL 参数

| 参数 | 取值 | 说明 |
|---|---|---|
| `?theme=` | `snow` / `dawn` / `noon` / `dusk` / `autumn` | 指定主题 |
| `?at=` | `gate` `ave` `fountain` `hall` `hallIn` `library` `zhongda` `wujx` `ding` `field` `courts` `gym` `museum` `meian` `pine` `jianxiong` `zhizhi` `jinling` `design` `zhongxin` `liwenzheng` `daoqiao` `libraryNew` `wusi` `wuwu` `zhongshan` `dongnan` `qiangong` `qunxian` `nangao` `archive` `hehai`，以及 13 个构件特写 `hall_dome` `hall_portico` `hall_doors` `hall_wings` `lib_portico` `lib_pediment` `lib_court` `zd_cols` `zd_facade` `zd_wings` `gate_sign` `gate_flutes` `gate_bays` | 直达某个视角 |
| `?view=walk` | — | 以第一人称启动 |

示例：`index.html?at=gate&theme=snow` 即雪中校门；`index.html?at=hall_dome&theme=autumn` 即秋日大礼堂铜穹顶特写。

## 目录结构

```
seu-sipailou-3d/
├── index.html              # 成品：单文件，双击即可打开（已内嵌 Three.js）
├── src/
│   └── seu-template.html   # 源码模板（含 /*__THREE__*/ 占位符）
├── vendor/
│   └── three.min.js        # Three.js r147（MIT License）
├── build.mjs               # 构建脚本：node build.mjs → 生成 index.html
├── screenshots/            # 预览截图
└── README.md
```

## 修改与构建

直接改 `src/seu-template.html`（HTML/CSS/JS 全部在这一个文件里），然后：

```bash
node build.mjs
```

会用 `vendor/three.min.js` 替换模板中的 `/*__THREE__*/` 并输出 `index.html`，不需要安装任何依赖。

## 说明

- Three.js 为 MIT 许可，版权归 three.js authors 所有；建筑构件细节与秋日氛围参考 [KitaHare/seu-sipailou-3d](https://github.com/KitaHare/seu-sipailou-3d)（MIT，完整原始项目见本仓库 `../seu-sipailou-atlas/`）。
- 校园建筑按公开资料与导览图做的**写实示意还原**，尺寸和细部为近似值，非测绘级精度；东南大学校名、建筑名称等仅作校园场景描述使用。
