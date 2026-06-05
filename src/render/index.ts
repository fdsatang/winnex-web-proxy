import $ from "../gmTool/index";
import injectStorage from "./injectStorage";
import proxyLog from "./proxyLog";
import proxyApp from "./proxyApp";
import { log, isLocalhost } from "../utils/tool";
import { xhrProxy } from "../utils/proxy/xhrProxy";
import proxyWindowObj from "./proxyWindow";

const appInfo = $.DB.proxyAPPNameMeta.get();
const isOnTarget = $.DB.targetUrlMeta.get().includes(location.origin);
const appName = appInfo?.split("$")?.[0];
const enableLog = $.DB.enableLog.get();
const logMeta = $.DB.logMeta.get();
const termList = $.DB.termListMeta.get();

const { GM_getTab, GM_saveTab, GM_getTabs } = $;

const toolVisible = () => {
  return isLocalhost() || isOnTarget || location.href.includes("http://172.16.7.105/") || location.href.includes("127.0.0.1");
};

// # 注册菜单命令
const registerMenuCommand = (visible: boolean) => {
  if (!visible) return;
  $.GM_registerMenuCommand(enableLog ? "关闭主应用日志" : "开启主应用日志", () => {
    $.DB.enableLog.set(!enableLog);
    location.reload();
  });
};

// #收集tab信息
const collectTabInfo = () => {
  GM_getTab((tab: any) => {
    if (isOnTarget) {
      tab.target = "target";
      GM_saveTab(tab);
    }
    if (isLocalhost()) {
      tab.local = location.href;
      GM_saveTab(tab);
    }
  });
};

// #检查本地应用是否激活
const isLocalAppActive = (callback: Function) => {
  GM_getTabs((tabs: any) => {
    let localUrl = "";
    Object.keys(tabs).forEach((key) => {
      localUrl += tabs[key]?.local || "";
    });
    // 代理已经激活，但是本地应用已经被关闭了或者打开了其他的，异常，必须关闭代理
    if (appName && (!localUrl || !localUrl.includes(appName))) {
      // 关闭代理
      $.DB.proxyAPPNameMeta.set("");
      $.DB.proxyAPPScriptMeta.set({ js: [], css: [] });
      location.reload();
    }
    callback();
  });
};

// # 提示信息
const tip = () => {
  let tip = `欢迎使用本脚本！`;
  if (enableLog) {
    if (logMeta.clean) {
      tip = `⚠️⚠️⚠️脚本已经开启日志过滤⚠️⚠️⚠️`;
    } else {
      tip = `🔥🔥🔥主应用日志已开启🔥🔥🔥`;
    }
  }
  if (appName) {
    tip += `🚀🚀🚀${appName}🚀🚀🚀已经开启代理`;
  }
  tip += `   📑使用文档：https://www.yuque.com/persagy/aeg25i/pd7lgdvqn41bzp8i?singleDoc# [石小石Orz]`;
  log("winnex-web-proxy", tip);
};

// ! 初始化脚本
const init = async () => {
  // 初始化console.log
  const _console = ($.unsafeWindow as any).console;
  ($.unsafeWindow as any).originalLog = _console.log.bind(_console);

  const visible = toolVisible();
  if (!visible) return;

  // 注册菜单命令
  registerMenuCommand(visible);

  // 代理window对象 -> 实现window上自定义属性
  proxyWindowObj();

  // 收集tab信息 -> 实现Storage同步
  collectTabInfo();

  // 控制台脚本提示信息
  tip();

  // 代理xhr -> 术语配置&热更新修复
  xhrProxy(termList.some((item) => item.active) || !!appName);

  // 代理log
  proxyLog(enableLog);

  // 注入Storage 监听 -> 主应用信息同步
  injectStorage();

  // 代理子应用 -> 实现生产环境调试子应用
  isLocalAppActive(() => {
    proxyApp();
  });
};

export default {
  init,
  toolVisible: toolVisible()
};
