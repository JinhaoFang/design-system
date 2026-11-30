# 调研：`pablostanley/efecto-plugin` 技能架构与本库对照

- **调研日期**：2026-11-30
- **一手源码来源**：本地只读克隆 `references/pablostanley/efecto-plugin`（锁定提交 `1394b1c70cfa75cfd55c8659cc88df41685ff4ac`，MIT 许可），交叉核对官方文档 `efecto.app/docs`（Tools / Skills）。
- **调研目的**：为本库**第 1 阶段（编写 `.agents/skills/` 产品技能与自查闭环）**和**第 2 阶段（ADR-0003 应用界面主题包与状态检查器）**提供源码级对标，明确哪些技能编写机制和工具契约值得借鉴，哪些属于不同路线、明确不照搬。

---

## 一、核心结论

1. **最值得第 1 阶段产品技能直接借鉴的四项写法**：
   - **「知识（Skills）+ 动作（Tools）」显式分离**：技能负责教 agent「怎么按载体思考与做设计判断」，不把工具参数说明书和审美判断糊在一起；
   - **载体心智切换段（Mindset）**：针对不同载体给出反直觉的观看尺度与文案纪律（如社交配图 1080px 画布在手机上按约 1/3 尺寸阅读、幻灯片 30pt/6×6 铁律），直接解决 AI 拿「网页脑」做配图和幻灯片的通病；
   - **前置「硬坑清单（Critical Gotchas）+ 四条交付门禁（Required Structure and Quality Gate）」**：把最高频失败点和「未归零不得宣布完成」的检查-修复-复审循环写成硬契约；
   - **大文档分层读取（Scoped Reads）**：读取时先 `outline` / 单载体摘要再下钻子树，并控制上下文开销。
2. **最值得第 2 阶段（应用界面）借鉴的两项工程契约**：
   - **`audit_design` 与 `repair_design --dryRun` 的职责分层**：检查器不仅报问题，还区分「需要设计判断的项」和「可确定性安全修复的机械项（如纯黑替换、触控热区下限、缺失布局声明）」；
   - **基于 shadcn CSS 变量的语义主题互操作**：Efecto 通过 19 个标准语义变量（`--background`、`--foreground`、`--primary`、`--ring` 等）实现一键导入 `globals.css` 与亮/暗模式切换；本库体系目前以材质命名令牌（如 `paper`、`ink`、`prussian`、`sensitizer`），第 2 阶段落地主题包时需要设计一层**材质令牌 → 组件库语义槽位**的显式适配映射。
3. **明确不借鉴的部分（也是本库的差异化护城河）**：
   - 不走云端画布 + SSE 会话路线，坚持仓库存体系数据、本地 HTML 代码直出与真实无头浏览器实测；
   - 不照搬 `efecto-plugin` 技能示例里大量出现的 Tailwind 灰白三栏等大卡片 SaaS 范式；
   - 坚守本库已验证的四项差异化能力：**材质锚点驱动 → 动静同源动效 → 中文排版自动检查 → 感觉词复述与盲选品味笔记**。

---

## 二、仓库构成与一手源码核查

克隆仓库 `references/pablostanley/efecto-plugin`（提交 `1394b1c`）采用 Claude Code / Cursor 双插件清单 + 顶层 `skills/` 镜像布局（`diff -rq skills efecto/skills` 确认两份技能完全一致）：

| 路径 | 行数 / 作用 | 源码实测备注 |
|---|---|---|
| `README.md`、`AGENTS.md` | 101 行 / 55 行；安装方式、68 个 MCP 工具分组与 6 步工作流 | 面向 Claude Code、Cursor、Windsurf、Codex、Gemini CLI 等 MCP 客户端 |
| `skills/web-design/SKILL.md` | 1,447 行；网页与应用界面技能 | 涵盖会话路由、68 工具表、原生动效、Lummi 搜图、11 种 WebGL Shader + 28 种滤镜 + 18 种后处理、JSX 规则、8 类区块模板、完整 SaaS 配方、响应式、暗色与语义主题系统 |
| `skills/graphic-design/SKILL.md` | 1,103 行；幻灯片、海报、邮件头、OG 图、名片、简历、菜单、信息图、邀请函、长文档 | 按 13 种平面媒介逐一给出画布尺寸、排版字阶、信息层级与禁用项；幻灯片支持 `speakerNotes` 演讲者备注 |
| `skills/social-media/SKILL.md` | 594 行；Instagram、YouTube、TikTok、Pinterest、Facebook、X、LinkedIn 配图 | 强化「Poster Mindset」「Gen-Z 短文案纪律」「各平台安全区（如 TikTok 底 20% / 顶 15%）」与轮播一致性 |
| `efecto/.claude-plugin/plugin.json`、`.claude-plugin/marketplace.json` | 插件与市场元数据（MIT） | 一处版本漂移实证：元数据描述仍写「46 tools」，而 `README.md`、`AGENTS.md` 和三份 `SKILL.md` 已更新为「68 MCP tools」 |

---

## 三、值得第 1 阶段产品技能吸收的五项编写机制

### 1. 载体特异性「心智切换（Mindset）」先于代码模板
- **源码出处**：`skills/social-media/SKILL.md` L236–L280（`Mindset: Think Poster, Not Website`、`Copywriting`）；`skills/graphic-design/SKILL.md` L241–L273（`Mindset: Design for the Context`、`Slide Design Rules`）。
- **怎么做的**：在给任何模板之前，先扭转模型的默认网页习惯——例如明确指出社媒画布虽是 `1080px` 宽但手机信息流只呈现约 `375px`，因此「把网页 `text-base` 换成 `text-xl`，最小不低于 `text-lg`，不是按比例放大，而是按 1/3 观看分辨率重新选角色」；幻灯片强制「一页一观点、30pt 最小字号、6 词 × 6 行上限、演讲者备注写口播稿而非复述页内文字」。
- **对本库的启发**：本库第 1 阶段覆盖「网页 / 幻灯片 / 社交配图」三种载体，产品技能不应只给一套通用流程，而应在每个载体入口前置**载体观看距离、版面密度、文案长度与中文阅读节奏的硬心智切换段**。

### 2. 前置「Critical Gotchas + Required Structure and Quality Gate」硬门禁
- **源码出处**：`skills/web-design/SKILL.md` L1097–L1144；`skills/graphic-design/SKILL.md` L135–L150；`skills/social-media/SKILL.md` L136–L152。
- **怎么做的**：三份技能都把最容易悄悄出错的渲染坑（如漏 `flex flex-col` 导致子节点叠在 `(0,0)`、Tailwind 4 任意 hex 运行时静默失效、`flex-1` 不被映射）单列成 `Critical Gotchas`，紧接四条不可绕过的交付门禁：
  1. 语义命名每个有意义图层（禁止 `Frame` / `Text` / `Icon`）；
  2. 多子节点容器显式声明 `flex` / `grid`；
  3. 按祖先链合成背景（含透明度与当前亮/暗主题解析）核算 WCAG AA 对比度；
  4. **Audit until clean**：改完必调 `audit_design` → 批量修复 → 复审，三类必改问题归零前禁止宣布完成。
- **对本库的启发**：第 1 阶段编写本库产品技能时，可以把本库已经踩过的真实坑（例如 `src/layout.ts` 对缺省槽位的 `<span data-ds-slot>` 包装判空、`pnpm ds build` 后必看分段截图与入场拼图、字体子集许可与 `craft.md` 人工把关项）写成同类前置 `Gotchas + 交付门禁`，并要求 `pnpm ds build` 报错归零且实屏核图通过后才能交付。

### 3. 上下文预算意识：大文档分层读取（Scoped Reads）
- **源码出处**：`skills/web-design/SKILL.md` L155–L158；`skills/graphic-design/SKILL.md` L118。
- **怎么做的**：`get_document` 明确提醒整树读取会撑爆上下文，推荐先传 `outline: true` / `artboardId` / `maxDepth`，并在返回结果里附带估算 token 数，由 agent 决定是否下钻 `get_node_tree`。
- **对本库的启发**：本库已有 5 套体系、后续还会扩充；第 1 阶段产品技能应明确**按需读取协议**——先读 `SYSTEM.md` 检索头与 `library/lexicon/` 确定体系，再只读选定体系的正文、目标载体排法与该次构建的 `report.md`，避免把全库所有体系和排法一股脑读进上下文。

### 4. 素材与视觉处理前置（Search / Prepare Before Layout）
- **源码出处**：`skills/web-design/SKILL.md` L387–L391（`Search before designing`）、L395–L505（Shader Nodes & Visual Effects）。
- **怎么做的**：强调「先找图或定视觉处理，再围绕图像排布版式」，并把 ASCII、Dither、Halftone、Grain、Vignette 等后处理封装为可声明的参数配方。
- **对本库的启发**：这与本库孔版印刷、油画网点、蓝晒（同源 WebGL 曝光着色器烘焙底图与测试图）的实践不谋而合。第 1 阶段技能应把「先定作品概念与图像方案（代码生成还是生图 + 体系着色器后处理），再排版面」作为强制顺序，杜绝先堆灰框占位再事后贴图。

### 5. 端到端完整配方（Complete Recipe）+ 响应式分步改法
- **源码出处**：`skills/web-design/SKILL.md` L1155–L1328。
- **怎么做的**：除零散规则外，附带一条从建画板到逐区块构建、再到 1440px → 768px → 375px 响应式改写的完整示范链路，大幅降低模型把规则拼接走样的概率。
- **对本库的启发**：第 1 阶段产品技能中，为每种载体附一条精炼的「简报 → 感觉词复述 → 选体系与排法 → 构建并检查 → 视觉复核」端到端示例路径。

---

## 四、质量校验对照：`audit_design` / `repair_design` vs 本库检查器

以下逐项对照 `efecto-plugin`（源码 `web-design/SKILL.md` L258–L259、L1140–L1144 及 `efecto.app/docs`）与本库当前检查器（`src/checker/rules/index.ts` `ALL_RULES`）：

| 维度 | `efecto-plugin`（`audit_design` / `repair_design`） | 本库当前检查器（`src/checker/rules/index.ts`） | 对照结论与后续行动 |
|---|---|---|---|
| **纯黑纯白与中性色** | 检纯黑（`repair` 自动改 `zinc-950`）、中性色一致性 | `texture-floor/pure-black-white`、`texture-floor/hueless-gray` | **本库已领先**（带色相灰、严格拒绝 `#000`/`#fff`，不硬编码某个灰阶名） |
| **对比度** | 检低对比组合；按祖先链含 alpha 合成核算 WCAG AA | `contrast/insufficient`、`contrast/text-over-image` | 均覆盖真实渲染对比度；第 2 阶段需补亮/暗双主题及各组件交互态检查 |
| **数值与间距合规** | 检 4pt 网格对齐、`repair` 转换任意 Tailwind 值为 inline style | `value-compliance/color`、`font-size`、`spacing`、`radius` | **本库更严**（强制来自体系令牌，而非通用 4pt 网格） |
| **排版与中文工艺** | 字阶、字重对比、字号大小 | `cjk-typography/missing-spacing`、`line-start-forbidden`、`line-end-forbidden`、`orphan-line` + 4 条 `fonts/*` 规则 | **本库显著领先**（完整中文排印 + 字体清单/缺字/授权/字形检查） |
| **构图与材质物理** | 未见构图比率与光源物理检查 | `composition/jump-rate`、`layout-rate`、`image-rate`、`texture-floor/shadow-direction`、`texture-floor/radius-nesting` | **本库显著领先** |
| **防 AI 模板化（Slop）** | `slop` 检查项（单调布局检测）；但技能自身模板仍大量用三栏等大白卡 | `anti-homogeneity/adjacent-same-layout`、`anti-homogeneity/equal-card-grid` | 本库规则更硬、与排法体系耦合更紧 |
| **动效底线** | 仅通过原生 preset 约束默认时长，无渲染后自动检查 | `MOTION_RULES`（时长阶梯、缓动集、仅合成属性、尊重减少动态效果） | **本库显著领先** |
| **触控热区与无障碍交互态** | `audit_design` 检查 `touch targets`，`repair_design` 自动放大过小热区 | **当前缺失**（第 0 阶段聚焦展示型页面） | **第 2 阶段重点补齐**：连同 `docs/design/interaction-craft.md` 的 `16px` 输入防缩放、`:focus-visible` 焦点环、无 `hover` 退化一并进应用界面检查器 |
| **结构语义与自动修复** | 检 `generic-layer-name`、`implicit-block-container`；提供 `repair_design({ dryRun: true })` 安全修复 | 仅报告问题，构建阶段已有中西文自动加距；无通用 `--fix` | 第 1 阶段保持「检查只报不乱改审美」；第 2 阶段可评估对纯机械安全项提供 dry-run 修复建议 |

---

## 五、令牌互操作对照（直通第 2 阶段 ADR-0003）

`efecto-plugin` 的主题系统（`skills/web-design/SKILL.md` L721–L757、L1354–L1447）证明了一点：**成熟应用组件生态（shadcn / Radix / Base UI）已高度收敛到一组语义 CSS 变量契约**。

本库现有五套种子体系（如 `systems/paper-editorial/system.tokens.json`、`systems/cyanotype/system.tokens.json`）采用**材质命名令牌**（例如 `paper`、`paper-light`、`ink`、`ink-2`、`rule`、`zhu`、`prussian`、`sensitizer`），这是展示型体系保持材质真实感的优势；但进入第 2 阶段给成熟组件库打包主题包时，无法让组件库直接识别 `zhu` 或 `sensitizer`，需要一层**显式的材质 → 语义映射契约**：

| 组件库语义槽位（以 Efecto / shadcn 为参照） | 作用 | 本库体系材质令牌映射思路（示例：纸本编辑 / 蓝晒） |
|---|---|---|
| `--background` / `--foreground` | 页面主底与主文 | `paper` / `ink`（蓝晒：`paper` / `prussian-deep`） |
| `--card` / `--card-foreground` | 浮层或面板表面 | `paper-light` 或 `paper-shade` / `ink`（按体系材质减量规则决定是否用框） |
| `--popover` / `--popover-foreground` | 菜单、浮层、命令面板 | `paper-light` / `ink` |
| `--primary` / `--primary-foreground` | 唯一主动作 | `ink` 或 `zhu` / `paper-light`（蓝晒：`sensitizer` / `prussian-deep` 或 `prussian` / `paper`） |
| `--secondary`、`--muted` / `*-foreground` | 次级底色与弱提示文 | `paper-shade`、`paper-deep` / `ink-2`、`ink-3` |
| `--accent` / `--accent-foreground` | 悬停选中与强调态 | 按体系高亮色减量使用，不得在表单和表格里泛滥 |
| `--destructive` / `--destructive-foreground` | 破坏性 / 错误语义 | **第 2 阶段必须显式补定义**（方案 8.2 节「状态色和强调色的关系」，尤其是蓝晒这类单色体系如何表达错误态而不破坏调性） |
| `--border`、`--input`、`--ring` | 分隔线、输入框边、焦点环 | `rule` / `rule-light` / 高对比体系色（`--ring` 必须通过第 2 阶段 `:focus-visible` 对比度检查） |
| `--radius` | 控件基准圆角 | 承接体系圆角令牌，并在嵌套组件上满足 `craft.md` 工-7 |

---

## 六、不借鉴项与落库行动映射

### 明确不借鉴
- **不引入外部云端画布或重型 MCP 画布协议**：本库定位是「版本化设计体系库 + 本地代码渲染 + 客观检查器」，不需要让 agent 驱动远程画布编辑器。
- **不引入 `efecto-plugin` 的默认视觉样板**：其 `web-design/SKILL.md` 中的示例区块（`bg-white` / `bg-gray-50` / `blue-600` / 三栏 `rounded-2xl shadow-sm` 卡片）正是本库要通过材质锚点与 `equal-card-grid` 规则坚决避免的 AI 默认风格。

### 行动映射表（分别接入后续阶段，暂不另开独立 spec）

| 目标阶段 | 具体落库输入 | 落地位置 |
|---|---|---|
| **第 1 阶段（用起来：产品技能与盲选）** | 1. 技能分载体设「观看尺度与文案心智切换段」<br>2. 前置本库实测 `Critical Gotchas` 与「构建零错 + 实屏看图」交付门禁<br>3. 约定按需分层读取 `SYSTEM.md` 检索头、排法与报告（控制上下文）<br>4. 固化「先定概念与图像方案，再排版面」的产出顺序 | 第 1 阶段 spec 与 `.agents/skills/` 本库产品技能 |
| **第 2 阶段（应用界面：ADR-0003）** | 1. 引入「材质令牌 → 组件库语义变量（含 `--destructive`、`--ring` 与亮/暗双套）」主题包映射层<br>2. 补齐触控热区、`:focus-visible` 对比度、移动端输入框 `>= 16px`、无 `hover` 退化检查<br>3. 纳入 `docs/design/interaction-craft.md` 的 8 条交互原则与「AI Composer 复合输入器」骨架候选 | 第 2 阶段 spec、`library/craft.md`、`src/checker/` 与应用界面主题包 |
