/*
 * plugin-host.js —— 进程内插件宿主接线（module 014-plugin-platform / Android Edition）
 *
 * 本端只有**一个** Node 进程（`aosp-node-bridge`（`dlopen libnode.so`），进程内且只能起一次），pi-web 的 Next 服务
 * 就跑在它里面。插件宿主因此只能 **inprocess**：与 Next 同进程，`runtime:"isolated"` 由宿主降级 + WARN。
 *
 * 接线方式：`pi-web-launch.js` 在「服务已就绪」「ready marker 已写」之后调 `startPluginHost()`，
 * 于是同进程的 `/api/platform-plugins/**` 能取到全局注册表里的宿主对象（进程内直调，无端口/协议）。
 *
 * 原生能力：经既有 Node↔ArkTS 桥（同层 `host.js` 的 `invoke()`）转发。桥不可用时，宿主收到结构化
 * 失败（`native_unavailable`），插件侧看到错误而不是静默 undefined —— 与 004 的能力桥纪律一致。
 */
'use strict';

const path = require('path');

const REGISTRY_SYMBOL = Symbol.for('@fellow99/pi-desktop/plugin-host/v1');

let host = null;

/**
 * 宿主实现的位置。两种来源都接受，先命中先用：
 *   ① `<payload>/plugin-host/index.js` —— 组装时把 `pi-desktop/packages/plugin-host/dist` 投进载荷（推荐）；
 *   ② `<payload>/pi-web/node_modules/@fellow99/pi-desktop-plugin-host` —— 宿主包已作为 pi-web 的依赖装进载荷。
 * 都缺席时抛可读错误，由 startPluginHost 记日志（插件平台不可用，pi-web 照常运行）。
 */
function loadHostPackage(payloadRoot) {
  const candidates = [
    path.join(payloadRoot, 'plugin-host', 'index.js'),
    path.join(payloadRoot, 'pi-web', 'node_modules', '@fellow99', 'pi-desktop-plugin-host', 'dist', 'index.js'),
  ];
  const errors = [];
  for (const candidate of candidates) {
    try {
      return require(candidate);
    } catch (err) {
      errors.push(`${candidate}: ${describeError(err)}`);
    }
  }
  throw new Error(`未找到插件宿主包（${errors.join('；')}）`);
}

function describeError(err) {
  return err instanceof Error ? `${err.name}: ${err.message}` : String(err);
}

/**
 * 载荷内的桥客户端（与 bootstrap.js 同层）。缺席不阻断启动。
 *
 * 契约形状必须是宿主认识的**具名方法**（`showOpenDialog`/`notify`/`writeClipboard`/`openExternal`/
 * `openPath`），与桌面端 `plugin-host-service` 一致。桥的 `invoke()` 是「结构化失败以 reject 返回」
 * 的语义（`host.js` 契约 §3.5），所以我们把它包成 async 方法，缺能力时抛可读错误而不是返回空值。
 */
function createNativeBridge(payloadRoot) {
  let bridge = null;
  let unavailable = null;
  try {
    bridge = require(path.join(payloadRoot, 'host.js'));
  } catch (err) {
    unavailable = describeError(err);
  }

  const invoke = async (method, args) => {
    if (bridge === null) throw new Error(`native_unavailable: ${method}（桥客户端缺席：${unavailable}）`);
    return bridge.invoke(method, args);
  };

  return {
    async showOpenDialog(options) {
      return invoke('dialog.open', options ?? {});
    },
    async notify(title, body) {
      return invoke('notification.show', { title, body });
    },
    async writeClipboard(text) {
      return invoke('clipboard.write', { text });
    },
    async openExternal(url) {
      return invoke('shell.openExternal', { url });
    },
    async openPath(target) {
      return invoke('shell.openPath', { path: target });
    },
  };
}

/**
 * 启动插件宿主（幂等）。失败只记日志：插件平台不可用不得影响会话与 UI。
 * @param {{ payloadRoot: string, url: string, log: (message: string) => void }} options
 */
async function startPluginHost(options) {
  if (host) return host;
  const payloadRoot = options.payloadRoot;
  try {
    const { createPluginHost } = loadHostPackage(payloadRoot);
    const filesDir = process.env.PI_DESKTOP_FILES_DIR || process.env.HOME || payloadRoot;
    const created = createPluginHost({
      platform: 'android',
      home: process.env.HOME || filesDir,
      filesDir,
      agentDir: process.env.PI_CODING_AGENT_DIR || path.join(filesDir, 'pi-agent'),
      piWebBaseUrl: options.url,
      // 唯一的 Node 进程：只能进程内。
      supportsIsolated: false,
      native: createNativeBridge(payloadRoot),
      onWarn: (message) => options.log(`[plugin-host] WARN ${message}`),
    });
    await created.start();
    host = created;
    globalThis[REGISTRY_SYMBOL] = { version: 1, host: created };
    const plugins = await created.list().catch(() => []);
    options.log(`[plugin-host] 插件宿主已就绪（inprocess）：${plugins.length} 个插件`);
  } catch (err) {
    options.log(`[plugin-host] 宿主启动失败（不阻塞主流程）：${describeError(err)}`);
  }
  return host;
}

/** 停止宿主（关停钩子调用；幂等）。 */
async function stopPluginHost() {
  const current = host;
  if (!current) return;
  host = null;
  try {
    globalThis[REGISTRY_SYMBOL] = undefined;
  } catch (err) {
    // 全局表清理失败不影响进程退出。
    void err;
  }
  await current.stop();
}

module.exports = { startPluginHost, stopPluginHost };
