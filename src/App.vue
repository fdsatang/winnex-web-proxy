<template>
  <div class="winnex-web-proxy" ref="box" :style="{ top, left }" v-drag :class="[{ 'panel-visible': panelVisible }, { proxy: proxyApp }]" @mouseleave="panelVisible = false">
    <div class="web-proxy-box">
      <div class="monkey-tip" v-if="tipVisible">
        <p style="margin-bottom: 6px;">本次更新内容</p>
        <p>1：增加AI标记功能</p>
        <p style="color: red;font-weight: 600;">2：默认关闭脚本，需要在脚本中开启【启用前端代理】</p>
        <p>3：代码优化，增强代理稳定性</p>
        <p>4：修复自动更新异常的bug</p>
        <p>5：修复现场环境代理异常的bug</p>
      </div>
      <div class="proxy-content-wrap v-drag-handle">
        <span class="icon-wrap">
          <Svg name="move" :color="proxyApp ? '#c00' : '#0065B3'"></Svg>
        </span>
        <div class="proxy-hover-wrap">
          <span class="name">{{ appName || "winnex-web-proxy" }}</span>
        </div>
      </div>
      <div class="proxy-setting-wrap">
        <span class="icon-wrap" @mouseenter="panelVisible = true" @click="storageQuery">
          <Svg name="proxy" :disabled="!storage.btnQuery" :color="proxyApp ? '#c00' : '#0065B3'"></Svg>
        </span>
        <ButtonBox type="danger" @click="downloadScript" v-if="update" @mouseenter="tipVisible = true" @mouseleave="tipVisible = false">更新脚本</ButtonBox>
      </div>
      <div class="proxy-tool-panel" @mouseleave="panelVisible = false">
        <div class="btn-wrap-wrap">
          <ButtonBox v-for="item in btnList" :key="item.id" :type="currentBtn === item.id ? 'primary' : 'text'" @click="setCurrentBtn(item.id)">{{ item.text }}</ButtonBox>
          <ButtonBox type="danger" @click="open()">使用文档</ButtonBox>
        </div>
        <ProxyPanel :appName="appName" :proxyApp="proxyApp" v-if="currentBtn === 1"></ProxyPanel>
        <StoragePanel v-if="currentBtn === 2"></StoragePanel>
        <TermPanel v-if="currentBtn === 3"></TermPanel>
        <LogPanel v-if="currentBtn === 4"></LogPanel>
        <WindowPanel v-if="currentBtn === 5"></WindowPanel>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { provide, ref } from "vue";
import Svg from "./components/Svg.vue";
import { usePosition } from "./hooks/usePosition";
import ProxyPanel from "./views/ProxyPanel.vue";
import $ from "./gmTool";
import useMessage from "./hooks/useMessage";
import { parseUrlInfo, isLocalhost } from "./utils/tool";
import ButtonBox from "./components/Button.vue";
import StoragePanel from "./views/StoragePanel.vue";
import TermPanel from "./views/TermPanel.vue";
import LogPanel from "./views/LogPanel.vue";
import WindowPanel from "./views/WindowPanel.vue";
import { useUpdate } from "./hooks/update";

const { update } = useUpdate();

const { DB, GM_addValueChangeListener, GM_getTabs, GM_notification } = $;

const { success, warning, error } = useMessage();

const box = ref();

// 初始化工具位置
const { top, left } = usePosition(box);

const panelVisible = ref(false);

const tipVisible = ref(false);

const storage = ref(DB.storageMeta.get());

const log = ref(DB.logMeta.get());

const currentBtn = ref(DB.currentBtn.get());

const btnList = ref([
  { text: "子应用代理", id: 1 },
  { text: "Storage注入", id: 2 },
  { text: "术语配置", id: 3 },
  { text: "日志净化", id: 4 },
  { text: "window自定义属性", id: 5 }
]);

const downloadScript = () => {
  const scriptUrl = "https://gitee.com/sxshi/winnex-web-proxy/raw/master/dist/vite-monkey.user.js";
  window.open(scriptUrl);
};

const setCurrentBtn = (id: number) => {
  DB.currentBtn.set(id);
  currentBtn.value = id;
};

const storageQuery = async () => {
  if (!storage.value.btnQuery) return;
  const targetUrl = DB.targetUrlMeta.get();
  const isLocal = isLocalhost();
  const isOnTarget = targetUrl.includes(location.origin);
  if (!targetUrl) {
    warning("请先设置目标网址");
  }
  let hasTarget = false;
  // 目标网页没有打开，仅提示
  GM_getTabs((tabs) => {
    // 遍历tabs
    Object.keys(tabs).forEach((key) => {
      const tab = tabs[key];
      if (tab.target) hasTarget = true;
    });
  });
  setTimeout(() => {
    if (!hasTarget) return error("请先打开目标网址!");
    // 请求====>最新storage信息
    const time = new Date().getTime().toString();
    DB.storageUpdateKeyMeta.set(time);
    if (isLocal) {
      // ====>获取到最新storage信息
      GM_addValueChangeListener(DB.sessionCookieValueMeta.name, () => {
        success("storage获取成功,更新页面");
        window.location.reload();
      });
    } else if (isOnTarget) {
      GM_notification({
        text: "Storage信息已经获取,请刷新本地开发页面🚀🚀🚀",
        title: "winnex-web-proxy",
        image: "https://p3-passport.byteacctimg.com/img/user-avatar/bd431f07728d36167f9c857480f0420b~90x90.awebp"
      });
    }
  }, 100);
};

const localAppName = isLocalhost() ? parseUrlInfo(location.href).appName : "";

const proxyAppName = DB.proxyAPPNameMeta.get()?.split?.("$")?.[0] || "";

const proxyApp = isLocalhost() ? localAppName && localAppName === proxyAppName : !!proxyAppName;

const appName = isLocalhost() ? parseUrlInfo(location.href).appName : proxyAppName;

const open = () => {
  window.open("https://www.yuque.com/persagy/aeg25i/pd7lgdvqn41bzp8i?singleDoc# 《Winnex-web-proxy前端开发工具使用说明》");
};

GM_addValueChangeListener(DB.proxyAPPNameMeta.name, () => {
  window.location.reload();
});

GM_addValueChangeListener(DB.logMeta.name, () => {
  log.value = DB.logMeta.get();
});

provide("storage", storage);
</script>

<style scoped lang="less">
.winnex-web-proxy {
  position: fixed;
  cursor: pointer;
  z-index: 9999999;
  user-select: none;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 8px 0 rgb(7 17 27 / 10%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  padding: 2px 5px;
  height: 32px;
  right: auto;
  .v-drag-handle {
    cursor: move;
  }
  .icon-wrap {
    width: 16px;
    height: 16px;
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 0 5px;
    z-index: 9;
  }
  .web-proxy-box {
    display: flex;
    align-items: center;
    position: relative;
    .proxy-tool-panel {
      background: #fff;
      backdrop-filter: blur(10px);
      box-shadow: 2px 2px 4px 0 rgb(7 17 27 / 10%);
      position: absolute;
      left: -5px;
      right: -5px;
      top: 25px;
      max-height: 0;
      overflow: hidden;
      transition:
        height 0.2s linear,
        border-radius 0.2s linear;
      z-index: -1;
      .btn-wrap-wrap {
        display: flex;
        margin-top: 5px;
        padding: 5px;
        flex-wrap: wrap;
        gap: 5px;
        border-bottom: 1px solid gray;
      }
    }
    .proxy-content-wrap {
      display: flex;
      height: 25px;
      align-items: center;
      border-radius: 15px;
      color: rgb(0, 101, 179);
      background-color: rgb(225, 242, 255);
      position: relative;
      .option-list-wrap {
        position: absolute;
        overflow: hidden;
        top: 4px;
        left: 0;
        right: 0;
        background-color: rgb(225, 242, 255);
        border-radius: 8px 8px 15px 15px;
        box-shadow: 2px 2px 4px 0 rgb(7 17 27 / 10%);
        padding: 5px;
        height: 0;
        opacity: 0;
        padding-top: 25px;
        transition:
          height 0.2s linear,
          opacity 0.2s linear,
          border-radius 0.2s linear;
      }
      .proxy-hover-wrap {
        display: flex;
        align-items: center;
        min-width: 140px;
        .arrow {
          width: 10px;
          height: 10px;
          display: flex;
          justify-content: center;
          align-items: center;
          transform: rotate(180deg);
          margin: 2px 10px 0 5px;
          transition: transform 0.3s;
        }
        .name {
          display: inline-block;
          margin: 5px;
          flex: 1;
          font-size: 13px;
          z-index: 8;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
      }
    }
    .proxy-setting-wrap {
      display: flex;
      align-items: center;
    }
    .monkey-tip{
      position: absolute;
      box-sizing: border-box;
      top: 28px;
      left: 0;
      right: 0;
      width: 100%;
      max-height: 200px;
      font-size: 12px;
      padding: 8px;
      color: #fff;
      border-radius: 2px;
      background-color: rgba(0, 0, 0, 0.6);
    }
  }
  &.panel-visible {
    border-radius: 8px 8px 0 0;
    background: #fff;
    box-shadow: 0 4px 8px 0 rgb(7 17 27 / 10%);
    .proxy-tool-panel {
      max-height: 470px;
      overflow-y: hidden;
      transition:
        max-height 0.2s linear,
        border-radius 0.2s linear;
      border-radius: 0 0 8px 8px;
    }
  }
  &.tool-visible .proxy-content-wrap {
    .option-list-wrap {
      height: 120px;
      opacity: 1;
    }
    .arrow {
      transform: rotate(0deg);
      transition: transform 0.3s;
    }
  }
  &.proxy {
    border: 1px solid #ffe6e6;
    .proxy-content-wrap {
      background-color: #ffe6e6;
      color: #c00;
      .option-list-wrap {
        background-color: #ffe6e6;
      }
    }
  }
}
</style>
