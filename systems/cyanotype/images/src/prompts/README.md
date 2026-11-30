# 生图配方

蓝晒的影印是海藻和实景留下的影子，通透的藻体、星空与人物轮廓代码画不出来，原图用生图模型（`docs/workflow/README.md`「图像与评审」）。这里只放提示词和做法，不放接口地址和密钥（方案第 5.4 节）。

| 原图 | 提示词 | 请求尺寸 | 用在 |
| --- | --- | --- | --- |
| `hero-tongzao` | `hero-tongzao.txt` | 1536x1024 | 首屏晒版 `hero`、`hero-tall` 和光照图 `hero-light` |
| `zicai`、`hutai` | 同名 `.txt` | 1024x1024、1024x1536 | 高潮带晒版 |
| `shichun`、`shuweizao` | 同名 `.txt` | 1024x1024、1024x1536 | 中潮带晒版 |
| `shihuacai`、`shanhuzao`、`qundaicai` | 同名 `.txt` | 1024x1024、1024x1024、1024x1536 | 低潮带晒版；`shanhuzao` 另用于晒印五步 `step-1` 至 `step-5` |
| `dome-night`、`primary-mirror`、`summit-road`、`eyepiece-night` | 同名 `.txt`（带 `#nostyle`） | 1536x1024 | 共享测试内容（山顶天文台）四张蓝晒图版 |

- 出图：`node systems/cyanotype/images/src/generate.mjs systems/cyanotype/images/src/prompts/<名字>.txt <原图目录>/<名字>.png`。提示词文件第一行 `#size` 是请求尺寸（服务实际返回的画幅可能不同，照用）；海藻标本默认拼接 `_style.txt` 的阿特金斯影印画风，天文台实景带 `#nostyle` 直接描述蓝晒单色影印/纪实图版。
- 成品：`node systems/cyanotype/images/src/finish.mjs <原图目录> [标识...]`。原图只取明暗，得到光照图，再交给页面上实时运行的同一个感光着色器曝光、水洗，烘焙成带刷痕边的透明底 WebP。颜色全部来自 `system.tokens.json`，改了色值重跑这一步即可。
- 合作方标识：五枚共享测试内容单色蓝图标识（`mark-*.svg`）由 `node systems/cyanotype/images/src/build.mjs` 从 `art/marks.mjs` 确定性生成。
- 挑图：主体清晰完整、四周留够深普鲁士蓝底、没有边框和文字才用。生成原图不进 git，只提交成品。
- 没有生图方式时：用无图方案（空晒版加蓝图线图），或自己晒一张真的扫描进来，同样走 `finish.mjs`。
