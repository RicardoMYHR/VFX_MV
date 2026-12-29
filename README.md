# 三年？三行！！　｜　特效师手书 MV

**一个特效师花了三年学会控制粒子。对面的人笑了，伸出三根手指。**

[English](docs/english.md) · [镜头画廊](docs/gallery.md) · [八处 UE 特效](docs/shots.md) · [合成与源码](docs/pipeline.md) · [下载离线演示](https://github.com/RicardoMYHR/VFX_MV/archive/refs/heads/main.zip)

![终段，绘图笔与手指在正中相遇](gallery/duel.jpg)

| 全片 | 母版 | 分镜 | 手书特效 | 画面工具 |
| --- | --- | --- | --- | --- |
| 04:31.60 | 1920 × 1080 · 60 fps | 186 镜 · 16,296 帧 | 8 处 · 2,360 帧 | Canvas 2D · WebGL 2 · Blender · UE Niagara |

开场，白发的 AI 把“三行”比给男主看。到了副歌，两个人各占半边画面，抢着把字推到观众面前。最后一次唱到 Niagara，画面突然安静下来。他翻过一格格参数，想知道自己的职业寿命写在哪里。

这里放的是这支片子的制作代码、分镜索引和镜头拆解。**想看它怎么动，先看下面的 3.67 秒。**

## 从材质图到一把火星

![材质节点接线，转场到男主身后的粒子爆发，静音循环](gallery/weave.webp)

第 127 镜最后一根材质线拉到画面坐标 `(1009, 519)`。切到第 128 镜，男主挥过手臂，156 个采样点从同一个位置飞出去。前一镜的接线动作给下一镜留下了一个明确的起点。上方是成片的无声预览，降采样到 15 fps。

[看材质节点](src/Niagara_V1/material.py) · [看手绘接线](src/Niagara_V2/ink-bloom.js) · [看速度和重力](src/Niagara_V2/flight.js) · [看 V1 到 V2 的对照](docs/shots.md#trajectory)

### 自己拆开这一帧

[下载 ZIP](https://github.com/RicardoMYHR/VFX_MV/archive/refs/heads/main.zip) 并解压，双击 **`demo/index.html`**。演示直接读取本地图片，无需安装 UE、Blender 或 Node.js。GitHub 文件页只显示 HTML 源码。

1. 选 **127 节点织网**，单看第 3 层，找线的终点。
2. 切到 **128 粒子肆狂**，关掉人物和歌词，看拖尾在哪里被遮住。
3. 拖动分界线，对比普通透明叠图与成片的调色、辉光。底部可按镜号查阅全曲 186 镜的时码、场景和立绘编号。

[![分层查看器实机截图，左侧是分层叠图，右侧是成片](gallery/inspector.jpg)](demo/index.html)

## 四段画面，四种节奏

| 纸上交锋 · 00:22 | 第一年学火 · 00:39 |
| --- | --- |
| ![三根手指与纸上的三条线](gallery/paper.jpg) | ![手心的火焰与学火两个字](gallery/fire.jpg) |
| 她把三根手指伸进纸页，红色横线一直穿到字后。 | 男主第一次托住火焰。火只占掌心大小，给右侧的字留出位置。 |
| **萨克斯穿城 · 02:02** | **翻遍面板 · 04:10** |
| ![双色轨迹飞过三维城市](gallery/sax.jpg) | ![一行空白的参数格](gallery/empty.jpg) |
| 蓝线和橙线沿街拐弯，两位主角即使离开画面也能被认出来。 | 一排空格停留 1.55 秒。等观众自己去找，才让最后一句出现。 |

[展开 22 张画面与原曲时码 →](docs/gallery.md)

## 这支片是怎样合起来的

```mermaid
flowchart TD
  A["原曲时码 · 186 镜"] --> B["时轴与场景表"]
  B --> C["Canvas 2D · 立绘、歌词与布景"]
  B --> D["Blender · 城市、纸景、舞台"]
  B --> E["UE · 材质图与 Niagara 采样"]
  E --> F["手绘接线与粒子运动"]
  F --> C
  D --> G["三维底片与手书叠层"]
  C --> G
  G --> H["WebGL 2 · 字形、调色、辉光"]
  H --> I["Playwright 取帧 · FFmpeg 分段编码"]
  I --> J["按帧区间合入 · 连续音轨 · 校验"]
```

| 想研究的效果 | 建议先读 |
| --- | --- |
| 字怎样从人物背后穿过 | [合成器](src/失控吧_字幕试片/stage.js) → [字形](src/失控吧_字幕试片/type.js) → [副歌调度](src/全曲手书/drop.js) |
| 一张分镜表怎样驱动整曲 | [全曲入口](src/全曲手书/film.cjs) · [186 镜索引](demo/shots.js) |
| 纸城、机房、纸鹤 | [Blender 场景](src/三维分段/scenes.py) · [手绘叠层](src/三维分段/plates.js) |
| 独奏中的光轨与重拍 | [城市生成](src/萨克斯独奏/city.py) · [穿城镜头](src/萨克斯独奏/flight.py) · [光轨绘制](src/萨克斯独奏/flight.js) |
| 五彩斑斓的黑 | [棱镜](src/女声说唱/prism.py) · [立绘关节](src/女声说唱/rig.js) · [动作](src/女声说唱/gesture.js) |
| UE 界面、掌心火与 Lifetime | [八处镜头表](docs/shots.md) · [火焰](src/Niagara_Seven/FireThunder_V2/effects.js) · [参数与曲线](src/Niagara_Seven/paint.js) |
| 替换局部画面，保留整曲同步 | [分段拼接](src/全曲合成/assemble.py) · [八段剪辑](src/Niagara_八段完整版/eight.py) · [音画校验](src/Niagara_完整版/verify.py) |

## 可以运行什么

克隆仓库后，可以离线拆解两镜、浏览全曲分镜，或用 Node.js 运行运动测试。测试读取两版相同的采样点，检查粒子速度、方向和最高点。

```sh
git clone https://github.com/RicardoMYHR/VFX_MV.git
cd VFX_MV
node tests/check.cjs
```

**还可以从零生成六个 Blender 工程。** 在仓库根目录执行下面两行，第一行生成场景，第二行从磁盘重新打开并验证。实测版本为 Blender 5.3.1，重建会写入同名文件。

```sh
blender -b --factory-startup --python-exit-code 1 -P src/三维分段/blender_run.py -- 1 2 3 4 5 6
blender -b --factory-startup --python-exit-code 1 -P src/三维分段/check_blends.py
```

| 03 · 机房街口 | 06 · 折纸归线 |
| --- | --- |
| ![机房里的发光轮廓](gallery/city.jpg) | ![纸鹤的折痕](gallery/fold.jpg) |

[六套场景与依赖清单](docs/pipeline.md) · [代码目录](src/)

公开包包含镜头样例和制作源码。完整音轨、成片视频、原始分层稿、工程资产和渲染缓存另存，无法仅靠这个仓库重渲整支 MV。画面、角色、文字与代码的权利由各自权利人保留，公开展示不授予素材再分发许可。

**制作**　RicardoMYHR · AI 辅助制作与特效实作。感谢 NikusonP 的 [vocaloid-style-mv-pipeline](https://github.com/EGSECDA/vocaloid-style-mv-pipeline)，本页参考了它按作品、画廊与技术实现组织案例的方式。
