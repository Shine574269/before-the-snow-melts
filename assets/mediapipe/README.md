# MediaPipe（手势舞用的手势识别）

舞台手势舞在玩家自己的浏览器里识别手势，摄像头画面不上传。只有开始手势舞时才会下载这个文件夹里的文件。

- `vision_bundle.js`、`wasm/`：来自 npm 包 `@mediapipe/tasks-vision` 0.10.14（`vision_bundle.mjs` 改名为 `.js`，去掉了 source map 那一行；文件末尾加了一段本游戏自己的代码，只给 2026-12-29 之前打开、没有更新检查的旧页面显示更新提示，其余未改）
- `gesture_recognizer.task`：MediaPipe Gesture Recognizer，float16，版本 1，未改动

Copyright The MediaPipe Authors. Licensed under the Apache License, Version 2.0; see `LICENSE`.
