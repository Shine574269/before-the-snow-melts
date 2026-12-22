# 在雪融化之前 · Before the Snow Melts

献给 UoM MSc Robotics 老师和同学们的一个冬日小游戏——我们这些学生都是今年九月第一次来到曼城的硕士新生，这是大家在这里的第一个圣诞；也谢谢一学期里带着我们调代码、修机器人的老师们。

圣诞前夜，你在实验室调参数调到最后一刻，眼看着 Oxford Road 站的末班车开走了。暴风雪封住了曼彻斯特，你遇见了同样被困在站台上的同学 Dream——她和你一样，九月才第一次来到曼城。为了赶上 Piccadilly 那班开往机场的凌晨夜车，两个人决定临时组队，穿过整座城市。

## 怎么玩

直接用浏览器打开 `index.html`，或者访问本仓库的 GitHub Pages 页面。完整通关约 3～4 小时，每章开始时自动存档（保存在本机浏览器里），可以随时从标题页继续或选章重玩。

| 操作 | 键盘 | 手机 |
| --- | --- | --- |
| 移动 | ← → / A D | ◀ ▶ |
| 跳跃 / 二段跳 / 心跳合击 | 空格 | 跳 / 合击 |
| 冲刺 / 守护 | K / Shift | 冲 |
| 射出灯火 | J | 射 |
| 互动 / 继续对话 | E / Enter | E |

## 序章 + 九章（约 3～4 小时）

除结局外，各章都按「教学 → 机制升级 → 机制组合 → 高潮挑战」设计，用 Phaser 以 1920×1080 高清明亮画风呈现。

0. **序章 · 实验室的最后一夜** — 平安夜 23:05 的机器人实验室（3D 渲染的房间）：调 PID 让机械臂不再抖（超调、调节时间、稳态误差三项达标）、给 TurtleBot 编三段回充电桩的路线、用两连杆机械臂把星星放上圣诞树、白板上的便利贴和老师的留言、机器人小测验、小黄鸭调试法。写给曼大 Robotics 的老师和同学
1. **错过末班车** — 可自由走动的曼彻斯特街区（Oxford Road 站、曼大主楼、MECD 工程楼、唐人街、运河、Metrolink）；路人证词、8 只隐藏蜜蜂、物理套圈、战术射击摊
2. **屋顶狂奔** — 自由路线跑酷：蹬墙跳、滑铲、钩索摆荡、空中冲刺、完美落地动量、会随表现调速的暴风雪；阁楼八音盒节奏教学
3. **失控的雪橇** — 合作厨房教学（酸甜苦辣汤），然后出发前调 PID，五段伪 3D 雪橇竞速（森林、冰湖、冰洞、雪崩、峡谷）
4. **圣诞庆典** — 三局两胜雪球战术赛、空间移动合作厨房、三首曲目的节奏音乐会、自己设计的烟花秀……然后钟停了
5. **列车保卫战** — 横版战术防守：车厢耐久、有限弹药、维修、炮台、六种各有应对方式的敌人、Dream 被抓走
6. **失散** — 暴雪求生：体温、灯油、生命；光的取舍；只能躲避的敌人；Dream 的能力全部变灰
7. **钟楼地下** — 俯视角随机地牢：连招、弹反、完美闪避、破防、元素反应、连击评级、双人技能树、Dream 战术指令
8. **钟楼镜廊 · 共享心跳** — 五层镜像谜题、四种记忆锁、证据板推理，然后是五阶段的最终 Boss
9. **在雪融化之前** — Piccadilly 站，天快亮了

技能、装备、默契值、线索、证词、纪念品会贯穿全程并带进最终战；每项能力都写着它来自哪段和 Dream 的共同经历。

## 核心玩法：冰火协作

你是冰（J），负责冻住：造路、冻敌人、冻路面、冻水。Dream 是火（E，个别章节是 K），负责融化与燃烧：烧开冰墙、热气托举、取暖、照明。两者叠在一起产生反应：融化、碎冰、蒸汽。每一章都是这套规则的一个变体，第一次进入时会弹出一张「冰火协作」规则卡。

## 关卡结构：教学 → 掌握 → 组合 → 检验 → 创新

| 章节 | 教学 | 掌握 | 组合 | 检验 | 创新（不止一种解法） |
|---|---|---|---|---|---|
| 1 小镇 | 走路、对话、拾取 | 套圈 / 射击摊 | 支线 + 商店 + 金币 | 射击高分、找齐 8 只蜜蜂 | 委托顺序自由、唐人街秘密商店 |
| 2 屋顶 | 跑、跳、滑铲 | 蹬墙、冲刺、完美落地 | 钩索 + 风 + 冰桥 / 托举 | 暴风雪追逐 + 救 Dream | 冰桥接住 Dream、蒸汽升腾拿高处碎片 |
| 3 雪橇 | 做饭 + PID 调参 | 漂移、擦边加速 | 冰路 + 融冰墙 + 冰湖救援 | 雪崩追逐、峡谷飞跃 | 冻哪段路、改装怎么配 |
| 4 庆典 | 每个摊位的单独玩法 | 雪球、合作厨房 | 冰火双声部音乐会 | 烟花设计 | 隐藏菜单、礼物盒密码 |
| 5 列车 | 射击、修理 | 冻结 + 碎冰 / 融化 | 炮台 + 补给 + 救 Dream | 首领波次 | 冰火联合炮台、炮台升级路线 |
| 6 暴雪 | 体温、灯油、光 | 影子 / 飞蛾 / 高个子 | 冰封耗体温、烧灯取暖、制作 | 钟楼下被包围 | 火把插在哪、走哪条路、帮过的人 |
| 7 地牢 | 冰霜剑、弹反 | 破防、元素反应 | 换人、换位、合击、装备流派 | 精英词缀、齿轮守卫 | 构筑自由、元素连锁 |
| 8 镜廊 | 同步 | 镜像、交替 | 无摩擦 + 传送、冰与火 | 回声（三人踩机关） | 冰与火层多种顺序 |
| 终章 Boss | 独立作战 | 破碎的钟楼 | 保护 Dream、共享心跳 | 最后同步 | 装备 / 选择 / 和声改变打法 |

## 重玩

通关后，标题页会出现「挑战与番外」：New Game+（带着装备和技能重来，敌人更强）、Boss 挑战、地牢无尽、雪橇计时赛，以及番外「那几盏灯」（Dream 视角的暴雪一夜）。

## 背景音乐

游戏自带两段原创旋律：一段抒情的主旋律，用在初遇、阁楼、Boss 战之后和告别；一段轻快的冒险旋律，用在屋顶和雪橇。它们在不同章节分别用八音盒、钢琴、弦乐、心跳等编曲演奏，全部由浏览器实时合成，没有使用任何现成歌曲。

## 排行榜

完整通关后会算出成绩，可以留下名字上榜，标题画面也会解锁排行榜、相册和「Dream 小测验」。在 Claude 分享链接里游玩时，同学们共用一份排行榜；在 GitHub Pages 或本地打开时，排行榜只保存在当前设备上。

## 素材来源

- 全屏剧情插图、标题画面、远景城市天际线：用 three.js 搭 3D 场景渲染（场景脚本 `tools/cg.html`，模型来自 Kenney Holiday Kit，人物是代码搭的低多边形角色），男女主角两套
- 字体：[霞鹜文楷 LXGW WenKai](https://github.com/lxgw/LxgwWenKai)（剧情文字）、[站酷快乐体 ZCOOL KuaiLe](https://fonts.google.com/specimen/ZCOOL+KuaiLe)（界面）、[Fredoka](https://fonts.google.com/specimen/Fredoka)（数字与英文），均为 SIL OFL，按游戏用到的字裁剪后内嵌（`tools/fonts.py`）
- 粒子与烟雾特效：[Kenney · Particle Pack](https://kenney.nl/assets/particle-pack)、[Kenney · Smoke Particles](https://kenney.nl/assets/smoke-particles)
- 打击、脚步、金币、开门等音效：[Kenney · RPG Audio](https://kenney.nl/assets/rpg-audio)
- 冰块、冰柱、雪球：[Kenney · Platformer Art Winter](https://kenney.nl/assets/platformer-art-winter)
- 圣诞树、雪人、礼物、驯鹿、雪橇等道具与图标：[Kenney · Holiday Kit](https://kenney.nl/assets/holiday-kit)（3D 模型，用 three.js 渲染成 2D 图）
- 菜单与按钮音效：[Kenney · Interface Sounds](https://kenney.nl/assets/interface-sounds)
- 按钮、面板、缎带标题：[Kenney · UI Pack - Adventure](https://kenney.nl/assets/ui-pack-adventure)（重新调色成冬夜配色）
- 键帽提示：[Kenney · Input Prompts](https://kenney.nl/assets/input-prompts)；系统图标：[Kenney · Game Icons](https://www.kenney.nl/assets/game-icons)

以上均为 CC0 授权（见 `assets/kenney/` 里的 License 文件）。其余画面与音乐均为代码绘制和程序生成；挑选和压缩后的素材在 `assets/kenney/`，`tools/kassets.py` 会把它们打包进单文件游戏。

## 开发

技术栈：**Phaser 3 + TypeScript + Vite**（新章节）+ 原生 Canvas 2D / Web Audio（早期章节，逐步迁移中）。所有美术和音乐都由代码生成，没有外部图片或音频。

```
src/shell.html        页面外壳、界面和样式
src/js/*.js           经典引擎与早期章节
app/src/main.ts       入口：先启动经典引擎，再按需启动 Phaser
app/src/scenes/*.ts   Phaser 章节（Town、Rooftop、Sled、Festival、TrainDef、Survival、Undercroft、Mirror、Archive、Boss）
app/src/skills.ts     双人技能树（每项能力都写着它来自哪段回忆）
build.sh              一键构建，输出单文件 index.html
```

构建：`cd app && npm install && cd .. && ./build.sh`
