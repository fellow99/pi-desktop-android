# 014 — 插件机制（plugin-platform）· pi-desktop-android 落点（系统 WebView + 进程内 Node）

> **需求编号:** 014-plugin-platform · **端:** Android（系统 WebView + `aosp-node-bridge` 进程内 Node）
> **权威规格:** 父工程 [`../../../specs/014-plugin-platform/spec.md`](../../../specs/014-plugin-platform/spec.md)
> **Status:** Implemented（适配层 + 第二轮插件机制 UI 同步）；构建 ⬜

## 1. 本端职责

与 HarmonyOS 版同构：Node 由 `aosp-node-bridge` 在应用进程内 `dlopen libnode.so` 起一份，pi-web 的 Next 服务在其中。
插件宿主**只能 inprocess**。

| 面 | 本端落点 |
|---|---|
| 宿主 | 载荷引导脚本（pi-web server 启动处）`createPluginHost({ platform: "android", filesDir, supportsIsolated: false })` |
| 发布 | 同进程全局注册表 |
| 独立进程 | ❌ 不支持；`isolated` 降级 inprocess + WARN |
| 原生能力 | 经既有 Kotlin 桥回调 |
| 配置根 | `<filesDir>/pi-desktop/`（与 `PI_CODING_AGENT_DIR=<filesDir>/pi-agent` 同层） |
| UI | 同一份 pi-web 补丁（`patches/<tag>/`） |

## 2. 本端特有约束

- **FR-014-N01** 宿主 MUST 与 pi-web 服务器同进程。
- **FR-014-N02** `isolated` 请求 MUST 降级 + WARN。
- **FR-014-N03** 插件 MUST NOT 需要 pnpm / 便携 Node（本端已有原生 Node）；`npm` 安装能力缺失时走「随载荷预置」。
- **FR-014-N04** 权限只能声明 + 展示 + 告警（无第二进程可隔离）。

## 2.1 第二轮更新（2027-01-02）

- 本端与 desktop 共用同一份 pi-web 补丁 `P014-1`（本工程 `patches/v0.27.0/0000-plugin-platform.patch`），第二轮同步更新：
  - `Settings › 插件` 混合平台插件维护界面（「平台」保存目标/列表分组/详情/启停/删除，走 `/api/platform-plugins`）；
  - 右侧面板标签栏「插件」重开菜单（`reopenPluginPanelTab`，`closedTabs` 仅本页内存）；
  - i18n 七语言新增键。
- 平台插件的宿主包修复（Windows npm 执行）与 UI 补丁均由共享 `@fellow99/pi-desktop-plugin-host` 与同一份 pi-web 补丁携带；本端安装能力限制仍见 FR-014-N03 / FR-014-A04（`npm` 不可用时走随载荷预置）。
- 第二轮本端补丁 MUST 与 pi-desktop 的 `patches/v0.27.0/0001-plugin-platform.patch` 逐字节一致。

## 3. 验证状态

| 项 | 状态 |
|---|---|
| 适配层代码 | ✅ |
| APK 构建 | ⬜ 需重装载荷（`assemble-payload` / `provision-*`） |
| 真机功能 | ⬜ 待安排 |
| 第二轮更新（2027-01-02）：P014-1 同步与补丁往返 | ✅ 三端补丁 SHA-256 一致（`1df49f8f…`），pristine v0.27.0 上 apply/reverse 通过 |
