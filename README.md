# 在雪融化之前 · Before the Snow Melts

**▶ 在线游玩：https://shine574269.github.io/before-the-snow-melts/**

一个曼大（University of Manchester）MSc Robotics 学生自己做的冬日浏览器小游戏，中英双语。

平安夜，你在实验室调机器人调到最后一刻，Oxford Road 站的末班车开走了。暴风雪封住了曼彻斯特，你遇见了同样被困在站台上的同学 Dream。为了赶上 Piccadilly 开往机场的凌晨夜车，两个人临时组队，穿过整座城市。

> 电脑或手机的浏览器都能玩（推荐 Chrome，手机请横屏），不用安装。完整通关大约 3～4 小时，每章自动存档。在微信里点开会提示换到手机浏览器。

## 怎么玩

开局填名字、专业、学校，挑外观（性别可选）。存档按「名字 + 专业 + 学校」区分，换设备也能接着玩。

| 操作 | 按键 |
| --- | --- |
| 移动 | 方向键 / WASD |
| 跳 / 确认 / 继续对话 | 空格 |
| 主要动作 | J |
| 互动 | E |
| 离开小游戏 | Esc |
| 暂停 | P / Esc |
| 卡关提示（只在解谜和找路的地方有） | H |

每个小游戏开始前都会有一张规则卡，底部的按键栏会显示这一关实际能用的键。

## 章节

| | 章节 | 玩法 |
| --- | --- | --- |
| 0 | 实验室的最后一夜 | 修电路板、TurtleBot 编程送礼物、白板留言 |
| 1 | 错过末班车 | 自由走动的曼彻斯特街区；圣诞市集捞金色小鸭、消消乐 |
| 2 | 屋顶狂奔 | 三车道跑酷，跳烟囱、滑铲、Dream 的暖风飞行；阁楼修八音盒 |
| 3 | 失控的雪橇 | 横版雪坡越野（跳台空翻）、冰湖滑行解谜 |
| 4 | 圣诞庆典 | 雪球对决、广场音乐会、手势舞、碰碰车、雪球蛇、包饺子、弹古筝、烟花 |
| 5 | 列车保卫战 | 雪球炸弹清怪，救被冻住的 Dream，打首领 |
| 6 | 失散 | 暴雪求生：体温、灯油、光 |
| 7 | 钟楼地下 | 横版闯关（二段跳） |
| 8 | 钟楼镜廊 | 十层双人镜像谜题、记忆锁、证据板、随机地牢，最终 Boss |
| 9 | 在雪融化之前 | Piccadilly 站，天快亮了 |

章节之间会回到一张曼彻斯特夜间地图：时钟从 23:48 开始走，每章按表现评 S / A / B / C，评价越好花掉的「夜里的时间」越少；路上的绕路选择会改变时间、体温、电量和默契。剧情里有几个选择会影响后面的玩法和结局对白。

## 其他

- **排行榜与世界地图**：通关后可以留下成绩；标题页的世界地图可以钉上自己的家乡。这两样会公开显示，开局有提示，名字可以写昵称。
- **摄像头**：第 4 章的手势舞会用到摄像头，画面只在本机识别，不上传；没有摄像头就没法继续。
- **访客版（英文）**：[guest/](https://shine574269.github.io/before-the-snow-melts/guest/) 有一段约 15 分钟的机器人导览，所有章节都已打开，小游戏和章节都能跳过；存档独立，不连排行榜。正式版的规则不变。
- **测试版**：[test.html](https://shine574269.github.io/before-the-snow-melts/test.html) 可以直接跳章，存档独立，不写入排行榜。

## 技术

- [Phaser 3](https://phaser.io/) + TypeScript + Vite，最后打包成一个可以直接打开的 `index.html`
- 更新说明：`src/whatsnew.json`，新的写在最上面，中英文都要（`ch` 是相关章节，可以不写）；版本号由 `./build.sh` 自动生成，开着的页面会自己发现新版本
- 构建：`./build.sh`（`src/js/` 的经典引擎部分 + `app/src/` 的 Phaser 场景）
- 手势识别：[MediaPipe](https://github.com/google-ai-edge/mediapipe)（Apache 2.0），随游戏放在 `assets/mediapipe/`，把游戏放到别处时要连同这个文件夹一起带上
- 双语：`tools/i18n.py` 把中文字面量改写成中英切换，字典在 `tools/i18n_en.json`
- 配乐是原创旋律，由浏览器实时演奏真乐器的录音采样（`src/js/01b_orch.js`，读取 `assets/audio/orchestra.bin`）；采样没到之前先用合成音
- 标题画面和结局播放情歌录音，市集、暴风雪、汽笛、烟花、踩雪也是录音（`src/js/01c_rec.js`）
- 剧情插图在 `assets/cg/`，用到时才下载。**部署时要把 `index.html` 和整个 `assets/audio/`、`assets/cg/`、`assets/mediapipe/` 放在一起**

## 素材来源

- 情歌：Romantics Love Valentines Day（prettyjohn1），[Pixabay](https://pixabay.com/)，Pixabay Content License
- 现场录音：火车汽笛（Pixabay 535290）、圣诞市集（Pixabay 57425）、暴风雪 Snowstorm Wind（Dragon-Studio，Pixabay 584727）、踩雪 Walking in Snow（two_hats，Pixabay 295683），Pixabay Content License，都经过剪辑
- 第二批声音，均来自 [Pixabay](https://pixabay.com/)，Pixabay Content License：
  - 配乐：Epic Action Overture（rockot，245050）、Dark Mystery Piano（Universfield，161660）、Kind Soul Gentle Classical Piano（Art_Roseman，655925）
  - 音效：Church Bell Toll（Universfield，156464）、Glacier Ice Breaking（Dragon-Studio，450458）、Riding Train Interior（freesound_community，64643）、Droplets in a Cave（freesound_community，6785）、Boiling Water（freesound_community，79323）
- 第三批声音，均来自 [Pixabay](https://pixabay.com/)，Pixabay Content License，都经过剪辑：Waltz Musette（Abydos_Music，208658）、Crowd cheer in school auditorium（Driken5482，236699）、Sword Slash and Swing 和 Sword Slash With Metallic Impact（DavidDumaisAudio，185432、185435）、Frost Spell Impact（Dragon-Studio，499662）、Sledding on snow（SSPsurvival，16590）、Clock wheel（spinopel，364926）
- 烟花与欢呼：Wikimedia Commons 的 Fireworks_piece.ogg、Fireworks_end_of_act_applause.ogg（stephan）和 Fireworks_in_distance_5.ogg（ezwa），公有领域
- 乐器采样：[VSCO 2 Community Edition](https://versilian-studios.com/vsco-community/)，CC0
- 插图的环境光和材质贴图：[Poly Haven](https://polyhaven.com/) 等，经 `@pmndrs/assets`，CC0；渲染脚本在 `tools/cg/`，音频处理脚本在 `tools/audio/`
- 会动的插画：`assets/cg/live/` 是每张图的景深、呼吸和摆动图（`tools/cg/run_live.js`、`packlive.py`）；第 3 章的分层背景在 `assets/bg/`（`run_hill.js`、`packhill.py`），第 4 章跳舞的舞台是 `stage*.webp`（`packstage.py`，画面代码在 `app/src/stageArt.ts`），其余场景的渲染背景由 `pack*.py`（共用 `packkit.py`）打包，画面代码在 `app/src/art/`
- 剧情插图与远景：用 three.js 搭的 3D 场景渲染（`tools/cg.html`），模型来自 [Kenney Holiday Kit](https://kenney.nl/assets/holiday-kit)
- 字体：[霞鹜文楷 LXGW WenKai](https://github.com/lxgw/LxgwWenKai)、[站酷快乐体 ZCOOL KuaiLe](https://fonts.google.com/specimen/ZCOOL+KuaiLe)、[Fredoka](https://fonts.google.com/specimen/Fredoka)（均为 SIL OFL，按用到的字裁剪后内嵌）
- 手写字：[Long Cang](https://github.com/googlefonts/longcang)（中文）、[Caveat](https://github.com/googlefonts/caveat)（英文），SIL OFL，按用到的字裁剪（`tools/hand.py`）
- 剧情动画（`assets/cg/film/`，`_f` 是长发主角）和拍照机的照片（`assets/cg/booth/`）：用同一套 three.js 场景渲染
- 古筝录音：[XSXB-Band-Samples](https://github.com/sparklecatta-lang/XSXB-Band-Samples)（CC0），原始录音为 Freesound 上 [Pufermufin 的古筝](https://freesound.org/people/Pufermufin/sounds/396868/)（CC0），截短后放在 `assets/audio/guzheng/`；弹的曲子《风雪》是原创的（`app/src/guzhengTune.ts`）
- 恰恰伴奏：原创编曲（`tools/audio/chacha.py`），用 [VCSL](https://github.com/sgossner/VCSL) 和 VSCO 2 Community Edition 的录音合成，均为 CC0
- 粒子、音效、冰雪素材：[Kenney](https://kenney.nl/)（Particle Pack、Smoke Particles、RPG Audio、Platformer Art Winter），CC0
- 世界地图城市坐标：[GeoNames](https://www.geonames.org/)（CC BY 4.0）

---

Made by Dream · MSc Robotics, The University of Manchester
