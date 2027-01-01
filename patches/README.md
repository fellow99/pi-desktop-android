# patches/ — 上游补丁集

> 当前上游基线：`pi-web` tag **`v0.27.0`**（commit `5b5b6ff0`）。
> **v0.22.0（2026-12-10）**：上游 #1979 把 `~/ ` 判断抽出为 `isHomeRelative()` 并在 `app/api/cwd/validate/route.ts` 导入，致 `0003-cwd-adb-path-alias-normalize` 与 `0005-directory-picker` 的 validate hunk **上下文漂移**（0005 叠加依赖 0003 先落）。处置：detached worktree 按序应用，0003 的 validate 手工重放 —— **采纳上游 `isHomeRelative`**，保留 `if (!requested)` 检查 + adb 别名归一化 + `describePathForms` hint；其余 6 条按新基线重生成（hunk 行号顺移，语义逐字不变）；pristine v0.22.0 上按序 apply 全绿（7/7）+ 反向往返回 pristine 全 PASS；`assemble-payload.mjs` `PI_WEB_PATCH_TAG=v0.22.0`。

## 0. 已登记补丁 — `P014-1`

### P014-1 — pi-web 插件平台槽位（面板标签页 + 设置分区注册表化 + `/api/platform-plugins/**`）

| 项 | 内容 |
|---|---|
| 文件 | `patches/v0.27.0/0000-plugin-platform.patch`（UTF-8 / LF，**与 `pi-desktop/patches/v0.27.0/0001-plugin-platform.patch` 内容逐字相同**） |
| 全局编号 | `P014-1` |
| 打补丁的上游 | `pi-web` tag **`v0.27.0`**（`5b5b6ff0`） |
| 为什么编号是 `0000-` | 本工程 v0.25.0 目录下已有 `0001`–`0008`；该补丁与它们**无交集**（只新增文件 + 7 处最小插入），但必须先落，故用 `0000` 前缀，避免与既有编号冲突、也不打乱既有补丁的文件名 |
| **触发条件** | 需求 `014-plugin-platform`：pi-web 无 UI 插件插槽（ADR 0008 收窄；CONTRIBUTING 拒收 UI slots beyond a web card）。插件平台需要面板标签页槽与**可动态注册**的设置分区 |
| **实施时机** | 构建期，与其它补丁同一阶段：`prepare-next` / `assemble-payload` 的补丁阶段按文件名排序幂等应用，构建后回退；`../pi-web` 在构建窗口外保持 pristine |
| **替代方案** | ① 复用 web cards（只换工具卡卡体，加不了面板与设置分区，否决）；② 运行时 DOM 注入（依赖上游 DOM、React 重渲染丢弃、升级静默失效，否决）；③ 每插件一条补丁（漂移面随插件数线性增长，否决） |
| **为什么路径是 `/api/platform-plugins/**`** | `/api/plugins/**` 已被 pi-web 自身占用（pi 包管理）。两套概念必须分路径 |
| **载荷门禁** | `assemble-payload` 的 `PI_WEB_PATCH_MARKERS` 含 `platform-plugins` —— 补丁「应用了但没进产物」会被拦下 |
| **回退方式** | 在同一阶段反向应用；本工程关停/回退脚本按登记清单处理 |
| **规格 / 设计** | 父工程 `specs/014-plugin-platform/`、`docs/014-插件机制.md` |

## 0.0 v0.27.0 rebase 记录（2027-01-01）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.27.0`**（`5b5b6ff0`）· `pi` tag **`v1.12.0`**（`145f6b3a1f`） |
| 生成方式 | 独立 detached worktree @ `v0.27.0`；`v0.26.1` 补丁逐条 `git apply --reject` → 冲突 hunk 手工重放 → 逐条 commit → `git diff` 导出 `patches/v0.27.0/<同名>.patch`；UTF-8 / LF |
| 上游变更（v0.26.1→v0.27.0） | 177 提交 / 528 文件：手机远程访问增强、长会话/多任务性能优化、通知增强、远程桌面插件、复制会话到其他项目、项目移动关联新路径、失败重试、法语界面（新增 `lib/i18n/messages/fr.ts`）、双会话 cookie（#2476）、目录选择器键盘导航（#2597）等 |
| 冲突与处置 | 同 `pi-desktop-ark`（`android-roots` / `adb` 别名变体、Android All-files 权限门）：`DirectoryPicker.tsx` 合并上游键盘导航与可访问性改进、保留根 Tab/无路径输入/权限流；`browse/route.ts` 合并 `isPermissionError`；新法语包 `fr.ts` 补入 `plugins.*` 7 键 + `directoryPicker.*` 6 键 |
| 验证 | pristine v0.27.0 worktree 顺序 apply 全绿（6/6）；反序 reverse 后 `git status --porcelain` 为空；i18n 七语言包键集/占位符一致 |

## 0.0 v0.26.1 rebase 记录（2026-12-28）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.26.1`**（`5e5d582f`）· `pi` tag **`v1.12.0`**（`145f6b3a1f`） |
| 生成方式 | 独立 detached worktree @ `v0.26.1`；`v0.25.0` 补丁逐条 `git apply --reject` → 冲突 hunk 手工重放 → 逐条 commit → `git diff HEAD~1 HEAD > patches/v0.26.1/<同名>.patch`；UTF-8 / LF |
| 上游变更（v0.25.0→v0.26.1） | 63 提交 / 250 文件：安卓应用与手机远程访问（beta，#2361）、升级 pi 1.12.0（#2337）、粘贴文件附件（#2314）、Markdown 预览引用（#2354）、系统提示词面板（#2279）、隐藏文件夹排最后（#2318）、移动端 Back 分层关闭（#2278）、会话导出改进程内（#2311）、CLI 启动不写安装目录（#2381）、终端跟随应用主题（#2375）等 UI/性能/安全修复 |
| 冲突与处置 | `SettingsPanel.tsx`（plugin-platform）与 `lib/directory-browser.ts`（directory-picker）上下文冲突：上游 #2278 改 Back 分层、#2318 改排序比较器（隐藏文件夹排最后）；手工重放保留上游语义与本工程目录选择器 / 插件设置分区语义。**`0004-session-export` 丢弃**：上游 #2311 删除 CLI-spawn 路径、改为始终进程内 `exportFromFile`，已取代本工程守卫补丁（用户确认） |
| 验证 | pristine v0.26.1 worktree 顺序 apply 全绿（6/6）；反序 reverse 后 `git status --porcelain` 为空 |

## 0.0 v0.25.0 rebase 记录（2026-12-25）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.25.0`**（`167d493f`）· `pi` tag **`v1.11.0`**（`968e93846b`，与上轮相同） |
| 生成方式 | 独立 detached worktree @ `v0.25.0`；`v0.24.1` 补丁逐条 `git apply --reject` → 冲突 hunk 手工重放 → 逐条 commit → `git diff HEAD~1 HEAD > patches/v0.25.0/<同名>.patch`；UTF-8 / LF |
| 上游变更（v0.24.1→v0.25.0） | 51 提交 / 206 文件：预览密钥双清单轮换且失败中止启动（`0f36ef55`）、Android Back 用 `CloseWatcher`（`#2229`）、打包启动器改进、i18n 懒加载及 UI/性能修复 |
| 冲突与处置 | `SettingsPanel.tsx`（plugin-platform）、`DirectoryPicker.tsx` / `lib/directory-browser.ts`（选择器补丁）上下文冲突；手工重放保留上游 `useBackToClose` 与 `compareFileNames` 语义，并保留本工程补丁语义；其余补丁带 offset 干净应用 |
| 验证 | pristine v0.25.0 worktree 顺序 apply 全绿（7/7 或 4/4）；反序 reverse 后 `git status --porcelain` 为空 |

## 0.0 v0.24.1 rebase 记录（2026-12-24）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.24.1`**（`216256170b09d537383fa568cd27c1303ed8bfb4`，annotated tag `52fb7a27`，`Release v0.24.1`）· `pi` tag **`v1.11.0`**（`968e93846beaa5c881d32ed95dd8b7be072e323f`） |
| 生成方式 | 独立 detached worktree `.tmp/wt-0241` @ `v0.24.1`；逐条 `git apply`（零冲突）→ `git add` → 逐条 `git commit` → `git diff HEAD^ HEAD > patches/v0.24.1/<同名>.patch`；全目录 **UTF-8 / LF** |
| 上游变更（v0.23.0→v0.24.1） | 197 文件，+9446/−1079，45 提交：`pi` 1.11.0 升级（#2202）、通知开关（浏览器通知/完成回合/需输入，#2171）、顶栏面板 Esc/外点关闭（#2205）、工具卡片 diff 与图片随其余输出一并折叠（`8a119efe`）、子 agent shell 环境净化与 worktree 隔离守卫（#2175/#2176）、新增阿拉伯语 locale（#2201）等 |
| 冲突与处置 | **零冲突、零 `.rej`**：7 条在 v0.24.1 上全部干净应用（`git apply` 以 offset 落位）；上游有改动的共享文件仅 `components/AppShell.tsx`、`components/SettingsPanel.tsx`、`lib/i18n/messages/*.ts` 5 语（0000/0005/0008 的 hunk 行号顺移，语义逐字不变），其余文件上游零改动 |
| 验证 | ① pristine v0.24.1 worktree 按文件名排序**依次** `git apply --check` + `git apply` 全绿（7/7；后序补丁依赖前序已应用）；② **反序** `git apply --reverse`（0008→0005→0004→0003→0002→0001→0000）7/7，`git status --porcelain` 为空 |

### 本轮变更

| 补丁 | 变更 |
|---|---|
| `0000-plugin-platform` | 无冲突，重生成。`components/AppShell.tsx` / `components/SettingsPanel.tsx` / `lib/i18n/messages/{en,ko,ru,zh-CN,zh-TW}.ts` 上游本轮有改动（顶栏 Esc 关闭 #2205、阿拉伯语 locale #2201），hunk 以 offset 落位，语义逐字不变；其余新增文件上游零改动 |
| `0001-terminal-capability-unsupported` | 无冲突，重生成（`app/api/terminal/route.ts`、`lib/terminal-capability.ts` 上游零改动；Android PTY 分支不变） |
| `0002-cwd-sandbox-root-from-android-roots` | 无冲突，重生成（`app/api/cwd/browse/route.ts`、`lib/directory-browser.ts` 上游零改动） |
| `0003-cwd-adb-path-alias-normalize` | 无冲突，重生成（`app/api/agent/new/route.ts`、`app/api/cwd/validate/route.ts`、`app/api/cwd/browse/route.ts` 上游零改动） |
| `0004-session-export-runtime-identity-guard` | 无冲突，重生成（`app/api/sessions/[id]/export/route.ts` 上游零改动） |
| `0005-directory-picker` | 无冲突，重生成（`app/api/cwd/browse/route.ts`、`components/DirectoryPicker.tsx`、`app/api/host/perm/route.ts`、`lib/directory-browser.ts` 上游零改动；仅 i18n 5 语文件 hunk offset 顺移） |
| `0008-system-back` | 无冲突，重生成。`components/AppShell.tsx` 上游 #2205 改动文件其它区域，`pi-popstate` 监听 hunk 以 offset 33 落位，语义不变 |

## 0.0 v0.22.2 rebase 记录（2026-12-12）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.22.2`**（`a2d252698c34400704c9bc3bb624ee6025475ed2`，annotated tag，`Release v0.22.2`）· `pi` tag **`v1.10.0`**（`23b38e60d`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-0222 v0.22.2`；逐条 `git apply`（`0000` 两处 import hunk 手工重放）→ `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.22.2/<同名>.patch`；全目录 **UTF-8 / LF** |
| 冲突与处置 | **仅 `0000-plugin-platform` 两处 import 重放**（上游首屏懒加载重构 import 区）；其余 6 条干净应用 |
| 验证 | ① pristine v0.22.2 worktree 按文件名排序依次 `git apply` 全绿（7/7）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空 |

## 0.0 v0.22.0 rebase 记录（2026-12-10）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.22.0`**（`50ce24a34544d593df951b905930d95175e9096c`，annotated tag `843212309219f3bb670360a3a3d1f38f22ff3de9`，`Release v0.22.0`）· `pi` tag **`v1.9.0`**（`1a6ac0bd5f435e21e35f1f9314ac24765664820d`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-022 v0.22.0`；逐条 `git apply`（`0003` validate hunk 手工重放）→ `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.22.0/<同名>.patch`；**未经 PowerShell 重定向**，全目录 **UTF-8 / LF** |
| 上游变更（v0.21.0→v0.22.0） | 181 文件（含扩展页脚/页眉、`stop_subagent`、`@` 菜单显式路径、终端多开、samplingParams 编辑等；`isHomeRelative` 自 `lib/directory-browser.ts` 抽出） |
| 冲突与处置 | 7 条中 **5 条无冲突**（`0000`/`0001`/`0002`/`0004`/`0008`，按序累加直接应用）；**`0003-cwd-adb-path-alias-normalize` 1 处漂移**：`app/api/cwd/validate/route.ts` 导入区 —— 采纳上游 `isHomeRelative`，保留 `if (!requested)` 检查 + adb 别名归一化 + `describePathForms` hint；`0005-directory-picker` 随 0003 落定后干净应用 |
| 验证 | ① pristine v0.22.0 上按文件名排序**依次** `git apply --check` + `git apply` 全绿（7/7；后序补丁依赖前序已应用）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空；③ i18n 键集校验：`Object.keys(enMessages)` ⊆ `en` / `zh-CN` / `zh-TW` / `ko` 各语言包键集 |

## 0.0b v0.21.0 rebase 记录（2026-12-06）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.21.0`**（`0b010e2df52dfedc249a9b573190c46cd7048efb`，annotated tag `e483da43b795eed115a893e000662cf791de14c3`，`Release v0.21.0`）· `pi` tag **`v1.8.0`**（`867444aa64f64a5dd69efe74a620530fa5fd37ea`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-021 v0.21.0`；逐条 `git apply --reject`（冲突条目手工重放）→ `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.21.0/<同名>.patch`；**未经 PowerShell 重定向**，全目录 **UTF-8 / LF** |
| 上游变更（v0.20.0→v0.21.0） | 373 文件，+28978/−13403 |
| 冲突与处置 | 本仓 **2 条**（`0003`、`0005`）上下文漂移；四端合计 6/16 条需手工重放 |
| 验证 | ① pristine v0.21.0 上按文件名排序**依次** `git apply --check` + `git apply` 全绿（6/6）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空；③ i18n 键集校验：`Object.keys(enMessages)` ⊆ `en` / `zh-CN` / `zh-TW` / `ko` 各语言包键集 |

### 本轮变更

| 补丁 | 变更 |
|---|---|
| `0001-terminal-capability-unsupported` | 无冲突，重生成（`app/api/terminal/route.ts` 上游零改动；`lib/terminal-capability.ts` 的 Android PTY 分支不变） |
| `0002-cwd-sandbox-root-from-android-roots` | 无冲突，重生成（`app/api/cwd/browse/route.ts`、`lib/directory-browser.ts` 上游零改动） |
| `0003-cwd-adb-path-alias-normalize` | **上下文漂移，手工重放**：上游 0.21.0 把 `app/api/agent/new/route.ts` / `app/api/cwd/validate/route.ts` 的错误构造改用 `refusal` / `httpErrorStatus` / `cwdMissingBody`，致本补丁 hunk 拒绝。处置：重放本补丁的 `normalizeAndroidSandboxPath` 归一化，并**保留上游 `cwdMissingBody` 的 missing-cwd 语义**（ENOENT/ENOTDIR 仍返回 `cwdMissingBody`，叠加本补丁的 `hint`） |
| `0004-session-export-runtime-identity-guard` | 无冲突，重生成（`app/api/sessions/[id]/export/route.ts` 上游零改动） |
| `0005-directory-picker` | **上下文漂移，三方合并重放**（与 ark `0005` 同源）：保留本补丁「主目录 Tab + 无自由路径输入 + 权限归因」，**采纳上游 `motion-open-*` / `var(--danger)`**，并**保留上游 `browseRef` 乱序响应守卫**；`lib/i18n/messages/{en,ko}.ts` 补入本补丁新增的 6 个 `directoryPicker.*` 键 |
| `0008-system-back` | 无冲突，重生成。上游重构 `components/AppShell.tsx`，本补丁 `pi-popstate` 监听 hunk 上下文完整 |

## 0.0c v0.20.0 rebase 记录（2026-12-01）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.20.0`**（`ef517d7c86c6f2fbc66a901d6ff2f2215f905116`，annotated tag `06b0012e916a188485d5193dc69e2323ca182223`，`Release v0.20.0`）· `pi` tag **`v1.7.0`**（`fb0fe823539f6d04850f6e34748c01f01f212e1f`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-020 v0.20.0`；逐条 `git apply` → `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.20.0/<同名>.patch`；**未经 PowerShell 重定向**，全目录 **UTF-8 / LF** |
| 上游变更（v0.19.0→v0.20.0） | 71 文件，+4089/−988，11 提交 |
| 冲突与处置 | **零冲突**（本仓 6 条；四端合计 16 条）—— 在 pristine v0.20.0 上按文件名排序**依次** `git apply --check` 全绿；仅按新基线重生成 |
| 验证 | ① pristine v0.20.0 上按文件名排序**依次** `git apply --check` + `git apply` 全绿（6/6；后序补丁依赖前序已应用，不可单条孤立校验）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空 |

### 本轮变更

| 补丁 | 变更 |
|---|---|
| `0001-terminal-capability-unsupported` | 无冲突，重生成（`app/api/terminal/route.ts` 上游本轮零改动；`lib/terminal-capability.ts` 的 Android PTY 分支不变） |
| `0002-cwd-sandbox-root-from-android-roots` | 无冲突，重生成（`app/api/cwd/browse/route.ts`、`lib/directory-browser.ts` 上游零改动） |
| `0003-cwd-adb-path-alias-normalize` | 无冲突，重生成（`app/api/agent/new/route.ts`、`app/api/cwd/validate/route.ts` 上游零改动） |
| `0004-session-export-runtime-identity-guard` | 无冲突，重生成（`app/api/sessions/[id]/export/route.ts` 上游零改动） |
| `0005-directory-picker` | 无冲突，重生成。`components/DirectoryPicker.tsx`、`app/api/cwd/browse/route.ts`、`app/api/host/perm/route.ts`（本补丁新建）、`lib/directory-browser.ts` 上游零改动；`lib/i18n/messages/*.ts` 上游新增键与本补丁键无重叠 |
| `0008-system-back` | 无冲突，仅 hunk 行号随上游更新（`@ -507` → `@ -511`）。上游给 `components/AppShell.tsx` **新增** `handleFileEntryMoved` / `handleFileEntryDeleted` 回调，未触碰 `popstate` / 面板开合逻辑，语义不变 |

## 0.0d v0.19.0 rebase 记录（2026-11-27）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.19.0`**（`7b77aa1a01a74597280dd5bbc9221195411bddf4`，annotated tag `e5192a7557f73dadea42a76aab785f65597f2197`，`Release v0.19.0`）· `pi` tag **`v1.6.1`**（`ef4a1cfcca62b77ad3558337ff3e1c7f6beeadfe`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-019 v0.19.0`；逐条 `git apply`（冲突条目手工重放）→ `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.19.0/<同名>.patch`；**未经 PowerShell 重定向**，全目录 **UTF-8 / LF** |
| 上游变更（v0.18.0→v0.19.0） | 284 文件，+8976/−2383，44 提交 |
| 冲突与处置 | 见下「本轮变更」 |
| 验证 | ① pristine v0.19.0 上按文件名排序逐条 `git apply --check` + `git apply` 全绿（6/6）；② 反序 `git apply --reverse` 后 `git status --porcelain` 为空 |

### 本轮变更

| 补丁 | 变更 |
|---|---|
| `0001-terminal-capability-unsupported` | **导入重定位**：上游给 `app/api/terminal/route.ts` 加了 `import { errorMessage } from "@/lib/errors"`，正好落在本补丁插入 `terminalCapability` 导入的位置。本轮改为插在 `errorMessage` 之后。`lib/terminal-capability.ts` 的 Android PTY 分支（`globalThis.__piWebPty`）不变 |
| `0002-cwd-sandbox-root-from-android-roots` | 无冲突，逐字节沿用 |
| `0003-cwd-adb-path-alias-normalize` | 无冲突，（**重生成**：hunk 内容逐字不变，`index` 哈希与 hunk 行号随上游重排） |
| `0004-session-export-runtime-identity-guard` | 无冲突，（**重生成**：hunk 内容逐字不变，`index` 哈希与 hunk 行号随上游重排） |
| `0005-directory-picker` | **1 处上下文冲突**：同 Ark，上游 `createDirectory` 改用 `readJsonOrThrow` + 两处 `errorMessage(cause)`。处置：`--exclude=components/DirectoryPicker.tsx` 应用其余文件后在 v0.19.0 上重放该文件（上游 5 处改动逐一采纳：2 条 import + `createDirectory` + 2 处 `errorMessage(cause)`；`loadDirectories` 保留 `BrowseError`）。补丁 44093 B |
| `0008-system-back` | 无冲突，（**重生成**：hunk 内容逐字不变，`index` 哈希与 hunk 行号随上游重排） |

## 0.0e v0.18.0 rebase 记录（2026-11-22）

| 项 | 内容 |
|---|---|
| 上游基线 | `pi-web` tag **`v0.18.0`**（`2daa0d131eae6c2fd8c2a80872eee01ea3c7a0a1`，annotated tag `38bb6805`）· `pi` tag **`v1.6.0`**（`faac585884ae2c013a6b1400f3e9e77f10b34bac`） |
| 生成方式 | 独立 detached worktree `git worktree add --detach ../.tmp/wt-018 v0.18.0`；逐条 `git apply`（冲突条目手工重放）→ `git add` → `git commit` → `git diff HEAD^ HEAD > patches/v0.18.0/<同名>.patch`；全目录 **UTF-8 / LF** |
| 行尾口径修正 | v0.17.0 目录下 7 条补丁中 6 条为 **CRLF**（仅 `0007` 为 LF）。LF 工作树上 `git apply` 对 CRLF 补丁必然失败，只有 Git-for-Windows（`core.autocrlf=true`）能容错。本轮起统一 LF，并已在 LF 环境逐条验证 |
| 冲突与处置 | `0001`/`0004` 与上游 v0.18.0 冲突，见下「本轮变更」 |

### 本轮变更

| 补丁 | 变更 |
|---|---|
| `0001-terminal-capability-unsupported` | **重定位**：上游 #1750 在 `app/api/terminal/route.ts` 顶部新增 `import { cwdMissingBody } from "@/lib/missing-cwd"` 并把 `stat(cwd)` 包进 try/catch 返回 400，致原 hunk 上下文漂移。本轮把 `import { terminalCapability }` 插到 `cwdMissingBody` 之后、`createTerminal` 之前，`GET()` 与 `POST` 能力门位置不变 |
| `0002-cwd-sandbox-root-from-android-roots` | 无冲突，重新生成 |
| `0003-cwd-adb-path-alias-normalize` | 无冲突，重新生成 |
| `0004-session-export-runtime-identity-guard` | **删除冗余 hunk 片段**：上游 #1695 已自行加 `/* webpackIgnore: true */`，本轮保留首 hunk 与 `console.warn` 诊断块，删去重复的 import 行改写与 4 行中文说明 |
| `0005-directory-picker` | 无冲突，重新生成 |
| `0008-system-back` | 无冲突，重新生成 |

> **301 退场（2026-11-24）**：`0007-sync-daemon-settings-tab` 已移除 —— 中枢服务（`301-sync-daemon`）对接由 `pi-desktop` 单独提供，本工程不再内嵌 sync-daemon、不再随载荷分发 `@pi-agent-hub/*`；补丁目录保留编号空洞（0006 早已并入 0005，0007 本轮退役），既有编号不复用。
