---
name: build-scene
description: Make or change a 3D walk-through scene for the learning app (the "Walk into the Bible" section, app/src/data/scenes and app/src/scripts/scenes). Use for a new scene such as the temple or Paul's shipwreck, for better effects or models in an existing scene, and for linking a scene from lessons.
---

# Build a Scene | 做一个场景

A scene lets the reader walk through a place the Bible describes. Four agents make it, and each owns its own files. The coordinator writes down the contract between them before anyone starts.<br>
场景让读者走进圣经描写的一个地方。它由四个 agent 来做，各管各的文件。动手之前，由调度的 agent 先把彼此之间的约定写下来。

## Roles | 分工

| Role / 角色 | Makes / 做什么 | Owns / 管哪些文件 |
| --- | --- | --- |
| Historian / 史料 | Finds what history and archaeology add or correct, with a source for each line. A second agent checks the sources. / 查历史和考古能补充、纠正什么，每一条都有来源。来源由另一个 agent 复核。 | A list outside the repository / 仓库以外的一份清单 |
| Artist / 美术 | Models, light, materials, camera and speed / 模型、光、材质、镜头和流畅度 | `app/src/scripts/scenes/` |
| Writer / 内容 | Text of every stop, questions, links from lessons / 每一站的文字、小题、课程里的入口 | `app/src/data/scenes/` |
| Reviewer / 审核 | Reads the text blind, and looks at screenshots of every stop on a phone and on a wide screen / 不看答案先做题，再看每一站在手机和宽屏上的截图 | Nothing in the repository / 不改仓库 |

The writer may also be the coordinator. The artist and the reviewer must be different agents.<br>
写内容的可以兼任调度。美术和审核必须是不同的 agent。

## Choose the place | 选哪个地方

Take a place that the text describes with measurements, a route or an order of events. When most of the picture would have to be invented, write a lesson instead.<br>
选经文写了尺寸、路线或先后经过的地方。如果大半画面都要靠想象，就写成课，不做场景。

## Rules | 规矩

- Every stop says what the text gives (`stated`) and what the scene adds (`guess`). When the model shows something the text does not say, it goes under `guess`.<br>每一站都写明经文给出了什么（`stated`），场景自己加了什么（`guess`）。模型里有经文没说的东西，就写进 `guess`。
- History goes in `history`, one plain sentence with its source, worded no more firmly than the source. A likeness between two things does not prove that an event happened.<br>史料写进 `history`，一句平实的话加上来源，语气不能比来源更肯定。两样东西相似，不能证明某件事发生过。
- Do not draw God. Do not give people or cherubim detailed faces.<br>不画神。人和基路伯不画清楚的脸。
- The repository holds no pictures, models or sound files. Make them in code. The page loads nothing from other sites.<br>仓库里不放图片、模型和声音文件，都用代码做。页面不从别的网站加载东西。
- The text of every stop is in the page and can be read without 3D.<br>每一站的文字都在网页里，没有 3D 也能读。
- The engine stays out of the files that every visitor downloads: the service worker does not store it ahead of time (see `app/src/lib/pwa-integration.mjs`).<br>3D 引擎不放进每个访客都要下载的文件里：service worker 不会提前缓存它（见 `app/src/lib/pwa-integration.mjs`）。
- On a phone: at most 220 draw calls and 350,000 triangles, and a low setting that turns itself on when frames are slow. With reduced motion, the camera cuts and does not travel.<br>手机上：每帧最多 220 次绘制、350,000 个三角形，画面慢的时候自动换到低档。读者设置了减少动态效果时，镜头直接切换，不移动。
- The page must answer while a scene is being built. Put `await breathe()` (`kit.js`) between the parts, build figures one at a time, draw nothing before `prepare3d()` has finished, and set light and lens before it with `draw(0)`. Measure the longest task in a real Chrome (a `PerformanceObserver` for `longtask`): on a computer with a graphics chip that is not busy, no part should hold the page much longer than half a second. Open the scene with `globalThis.sceneCheck = true` once and read the console: the live page does not report shader errors.<br>搭建场景时，页面必须还能回应读者。各部分之间放 `await breathe()`（在 `kit.js` 里），人物一个一个做；`prepare3d()` 完成以前什么都不画，在它之前用 `draw(0)` 摆好光线和镜头。在真的 Chrome 里量最长的任务（用 `PerformanceObserver` 看 `longtask`）：在有显卡、又不忙的电脑上，任何一段都不应该让页面停住超过半秒太多。再设 `globalThis.sceneCheck = true` 打开一次，看控制台：上线的页面不报告着色器错误。
- A software renderer hides mistakes that a phone shows. Set the edge fade of every see-through layer to 1 for a moment and look: no large shape may appear. Then have someone open the scene on a real phone before the merge.<br>电脑上的软件渲染会掩盖手机上才看得到的错误。把每一层半透明效果的边缘淡出临时改成 1 看一遍，不能出现大块的形状。合并之前，再请人在真的手机上打开看一遍。

## Check | 检查

```bash
python3 app/tools/check_scenes.py
python3 app/tools/check_lessons.py --update-lock
```

Run the second command when a stop uses a verse that is new to the lock; it needs `app/tools/.sources`. Then follow `.claude/skills/ship-change/SKILL.md`. Say in the pull request whether the scene was tried on a real phone.<br>
某一站用了锁文件里没有的经节，就运行第二条命令；它需要 `app/tools/.sources`。然后照 `.claude/skills/ship-change/SKILL.md` 提交。在 PR 里写明有没有在真的手机上试过。
