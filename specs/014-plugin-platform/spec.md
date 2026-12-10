# 014 — 插件机制（plugin-platform）· pi-desktop-android 落点（系统 WebView + 进程内 Node）

> **需求编号:** 014-plugin-platform · **端:** Android（系统 WebView + `aosp-node-bridge` 进程内 Node）
> **权威规格:** 父工程 [`../../../specs/014-plugin-platform/spec.md`](../../../specs/014-plugin-platform/spec.md)
> **Status:** Implemented（适配层）；构建 ⬜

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

## 3. 验证状态

| 项 | 状态 |
|---|---|
| 适配层代码 | ✅ |
| APK 构建 | ⬜ 需重装载荷（`assemble-payload` / `provision-*`） |
| 真机功能 | ⬜ 待安排 |
