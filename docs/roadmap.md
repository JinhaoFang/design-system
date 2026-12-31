# 路线图

## 目标

1. **建成设计体系库**：按方案第 8 节的五个阶段推进，0 打地基 → 1 用起来（盲选验收）→ 2 应用界面 → 3 提取 → 4 扩充。阶段内容和验收标准见 `docs/面向 AI Agent 的设计体系库_v0.3.md` 第 8 节。
2. **用双角色流程开发**：设计负责人是和用户对话的主会话，工程负责人由它按席位派发，用 `run-spec` 执行 spec。这是这套做法第一次迁移到别的仓库，迁移和使用中发现的问题回报给方法层仓库 `JinhaoFang/agent-workflow`（2026-10-31 之前是 `JinhaoFang/video-studio`）。

## 已定（2026-11-05）

| 事项 | 决定 | 写在哪 |
|---|---|---|
| 分工 | 设计负责人是主会话，工程负责人按席位派发（框架和模型写在个人席位配置里，仓库只登记工作类型：工单用 `前端`，每批合并后走目标场景用 `试跑`）；体系本身和词典的确认归设计负责人，工具归工程负责人；用户是需求方和裁判 | `AGENTS.md`「角色」、`docs/roles/` |
| 工单 | 只在 GitHub Issues 存一份，按 issue 号派发；执行角色标签 `role:*` 和分诊标签并存 | `docs/agents/issue-tracker.md` |
| 执行 | 用 `run-spec`，从 video-studio 的 tag 安装，2026-10-15 起 `workflow-v1`，2026-10-29 升到 `workflow-v3`，2026-10-31 改从 `JinhaoFang/agent-workflow` 安装 `workflow-v4`，2026-11-06 升到 `workflow-v5`，2026-11-15 升到 `workflow-v6`，2026-11-17 升到 `workflow-v7`，2026-12-31 升到 `workflow-v8.1` 并加装 `ui-design`；`implement-spec` 已移除 | `docs/workflow/README.md`、`docs/agents/run-spec.md` |
| 协作边界（11-05 用户已定） | 工单准确定位参照、定稿、契约和验收产物，实现位置由执行者决定；父 spec 正文是当前决定唯一来源；工程推送只在派发明确授权时限本工单分支；书面产物用中文、标识符用英文；本仓规则已同步 | `AGENTS.md`「共同规则」、`docs/agents/issue-tracker.md`、`docs/roles/engineering.md`；[工单 #90](https://github.com/JinhaoFang/design-system/issues/90) |
| 独立审查（11-05 用户已定） | 由用户决定是否启动派发前独立审查，选择后按 `run-spec` 做 | `docs/roles/design.md`「工作流」、`docs/workflow/README.md`「一项工作的生命周期」 |
| 路线图职责（11-05 用户已定） | 每个阶段收尾有变化时只更新已定与待定，当前进度看打开的 spec；保留长期下一步方向和历史阶段索引 | `docs/roles/design.md`、`docs/workflow/README.md`「路线图」 |
| 分支与合并 | 每个 spec 一个集成分支 `spec/<号>-<短名>`；PR 只能用 merge commit（GitHub 设置已锁定）；`integration/phase-0` 合回 `main` 后不再使用 | `docs/agents/issue-tracker.md` |
| 工程席位权限 | 完全权限 | `docs/agents/run-spec.md` |
| 提交格式 | 类型、范围、中文摘要、正文，尾注 `Refs`、`Role` | `AGENTS.md` |
| 技能 | Matt 的技能和 video-studio 保持一致（19 个），不进 git；`run-spec` 装在 `.claude/skills/` 和 `.agents/skills/`，派发层对执行者屏蔽；不再需要 DispatchDock | `docs/workflow/README.md`「技能放在哪里」 |
| 命令手册 | 从 `AGENTS.md` 移到单独的文档，`AGENTS.md` 留指针（spec #1 用户故事 63 要求 agent 不必从代码推断用法，靠这个指针做到） | `docs/cli.md` |
| 美学立场、幻灯片格式 | 品质门槛而非风格过滤；第一期交付 HTML 幻灯片 | `docs/adr/` |
| 裁判验收（spec #1） | 用户 2026-10-12 授权：spec #1 余下工单的裁判验收由设计负责人代行，按领域判断给结论和评语，照常写进验收记录 | 本文、各工单的验收评论 |
| 样张与种子体系（PR #55 审查） | 用户 2026-10-13 决定：每套体系的样张用自己的题材和结构，先经用户确认内容；共享的天文台内容只作测试内容；移除精密工业；代码画得假的图改用生图（个人配置在仓库根目录被忽略的 `.env`） | 方案 3.9 节、8.1 节，`docs/workflow/README.md`「图像与评审」 |
| 体系交付范围 | 用户 2026-10-13 决定：纸本编辑之后的体系只做网页（体系正文、数值、网页排法、一件网页样张）；社交配图、幻灯片、PDF 等衍生产物和衍生脚本先不做 | 本文、spec #1 评论 |
| 体系分工（spec #1 复盘） | 2026-10-13：体系的决定和定稿由设计负责人在主会话亲手做，定稿之后同类的批量实现照定稿派出去；只有文字方向不算定稿 | `docs/roles/design.md` |
| 做决定（spec #65 期间复核） | 2026-10-15：范围、费用和难回头的方向先给用户看；其余由设计负责人按推荐定，写进 spec 或工单，回复里单列；工作方式的反馈记进规则文档或本文的待定项 | `docs/roles/design.md`「工作流」 |
| 开发护栏 | `pnpm verify` 按步骤表依次检查和测试；提交信息由 commit-msg 钩子和 CI 分支检查把关；CI 不加自动重试，集成分支推送不跑 CI | `docs/workflow/README.md`「护栏」、`docs/cli.md` |
| 方向稿分支（spec #1） | 2026-10-31：`design/riso`、`prototype/paper-editorial-direction` 是孔版印刷、纸本编辑两份体系说明写明的来源，留在远端；`design/ind` 是精密工业的半成品，验收过的完整版本在 `b1752c4` 移除前的历史里，已删除 | `systems/riso-print/SYSTEM.md`、`systems/paper-editorial/SYSTEM.md` 的来源一行 |
| 公开仓库里的范例截图 | 用户 2026-11-03 决定：仓库已公开，此前入库的 9 条范例截图留着，不清理；之后新增的外部范例按方案 3.8 节只进链接和标注，截图和录屏留在采集者本机（PR #89 起） | 本文、方案 3.8 节 |
| 应用界面阶段（11-11 用户提出，位置和定位交设计负责人定） | 应用界面不再是非目标，作为第 2 阶段，排在用起来之后、提取之前；给成熟组件库套体系，不自建组件库；具体用哪些库（组件、动画、交互等各方面）进入该阶段时再调研和确认（用户 11-11） | [ADR-0003](adr/0003-app-ui-via-mature-component-libraries.md)、方案第 8 节与 8.2 节 |
| PR #89 范例裁决与后续转化 | 用户 2026-11-08 批准 POLA 母亲节、Contra Labs，拒绝 QClay synex；拒绝条目保留裁决记录。先合并范例收录，再单独明确两个已批准案例的转化目标、题材和交付范围，经确认后实现和验收 | 各范例 `approval`、本文、PR #89 |
| 两套新体系（spec #94） | 用户 11-11 核收通过油画网点（来自 Contra Labs）、色纸剪贴（来自 POLA），只交付网页；两套体系想要的「随滚动逐帧联动」按进入视口触发实现，用户决定暂不优化入场运行时 | 两套体系的 `acceptance.md`、PR #98 |
| 蓝晒体系（spec #103） | 用户 2026-11-30 审阅「潮间带标本馆」成品后决定正式收入体系库（只交付网页，库里第 5 套种子体系、首套冷色单色深色满版体系）；补齐 16 种网页共享排法、测试内容 4 晒版与 5 蓝图标识，以及朱雀仿宋（`zhuque-fangsong-400`）SIL OFL-1.1 自动子集化 | `systems/cyanotype/acceptance.md`、`src/font-subset-licenses.json`、PR #109 |
| 交互方法论与外部技能对标（2026-11-30） | 提炼《The Life of a Composer》组件与交互思考方法沉淀为仓内复用指南，并完成 `pablostanley/efecto-plugin` 一手源码调研；不另开独立 spec，分别作为第 1 阶段产品技能和第 2 阶段应用界面（ADR-0003）的直接输入 | `docs/design/interaction-craft.md`、`docs/research/pablo-stanley-efecto-plugin.md` |

## 进度

- [x] 方案 v0.3、术语表、两份 ADR
- [x] 第 0 阶段（spec #1）：工具链和库数据（#2～#16、#29）；两套种子体系（纸本编辑三种载体，孔版印刷只做网页），验收记录在各体系的 `acceptance.md`；工具补强 #42～#54。PR #55 审查后返工：标准样张拆成测试内容和体系样张（#56），移除精密工业（#57），纸本编辑换字体（#58、#61），预览导航与体系总览页 v2（#59、#60），孔版印刷体系样张重做为露天电影季（#62、#63），收尾审查返工 #64。汇报见 `docs/reports/spec-1-phase-0.html`
- [x] 迁移到双角色流程：检查点 PR #30 把 `integration/phase-0` 合回 `main`；迁移本身是 PR #31
- [x] 彩排（spec #32 开发护栏）：`run-spec` 完整走了一遍，汇报见 `docs/reports/spec-32-dev-guardrails.html`
- [x] spec #65 工具改进：命令手册按命令分节、一条事实一行，加长行检查（#66、#70）；网页构建顺带产出分段截图和首屏入场抽帧拼图（#67）；CI 恢复通过（#72）。汇报见 `docs/reports/spec-65-tool-polish.html`
- [x] spec #94 两套新种子体系：油画网点（样张「乡音库」）、色纸剪贴（样张「栖桐植物园百年」），由 PR #89 批准的两条外部范例转化；同一 PR 把应用界面纳入第 2 阶段（ADR-0003）。汇报见 `docs/reports/spec-94-two-new-systems.html`
- [x] spec #103 蓝晒正式入库：补齐蓝晒 16 种网页共享排法、测试内容 4 张同源着色器烘焙晒版与 5 枚合作方蓝图 SVG 标识，接入朱雀仿宋 SIL OFL-1.1 自动子集化（#104～#108），5 套体系全量回归通过。汇报见 `docs/reports/spec-103-cyanotype-system.html`
- [ ] 第 1～4 阶段

## 下一步

1. **三件新样张入范例库**：把「乡音库」「栖桐植物园百年」「潮间带标本馆」作为「原创」范例提交候选，由裁判批准。
2. **第 1 阶段**：「用起来（盲选验收）」，先按方案第 8 节写 spec。新会话从对齐开始，这也是 video-studio 那边检验这一轮流程改进的真实 spec。

## 待定

- **CI 上的截图报错**：10-13 起 CI 每次都失败，其实是一条回归用例超时，不是偶发，#72 已修。截图报错（spec #32 的 #33）在 #67 的抽帧里又出现过一次，现在网页构建的 `web-qa.json` 会记下失败发生在导航前、导航中还是入场中，再出现时据此定位；"体系总览页有 4 个错误"的根因仍未锁定。
- **产品技能与 worktree**：方案定的是产品技能放 `.agents/skills/` 并进 git；现在整个 `.agents` 不进 git，按目录软链接进 worktree。第 1 阶段开始写产品技能时，要改成第三方技能逐个软链接，或者第三方技能也进 git。
- **第 0 阶段的遗留**：幻灯片 PDF 约 15MB（颗粒层打印时被栅格化）；排法之间不能共享样式；体系总览页长文的孤字警告。详见各体系 `acceptance.md`「留给以后的」。
- **`src/` 的组织**：34 个文件平铺，要不要分组由用户裁决。
