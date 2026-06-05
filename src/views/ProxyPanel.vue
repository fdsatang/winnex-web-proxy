<template>
  <div class="proxy-tool-panel-wrap">
    <GrayBox>
      <div class="item-wrap">
        <Title tip="子应用代理调试地址/storage自动获取地址">主应用地址</Title>
        <Button @click="saveTargetUrl">保存</Button>
      </div>
      <Input :showClear="true" v-model:modelValue="targetUrl"></Input>
    </GrayBox>
    <GrayBox style="margin-top: 8px">
      <div class="item-wrap">
        <Title>子应用代理调试</Title>
      </div>
      <Input :modelValue="appName" :disabled="true"></Input>
      <div class="item-wrap" style="margin-top: 8px">
        <Title>开启代理</Title>
        <Switch :open="proxyActive" @change="proxyActiveChange" :danger="true"></Switch>
      </div>
    </GrayBox>
  </div>
</template>
<script lang="ts" setup>
import GrayBox from "../components/GrayBox.vue";
import Button from "../components/Button.vue";
import Input from "../components/Input.vue";
import Title from "../components/Title.vue";
import Switch from "../components/Switch.vue";
import { ref } from "vue";
import useMessage from "../hooks/useMessage";
import { extractAssetsFromHtml, isLocalhost } from "../utils/tool";

import $ from "../gmTool";

const props = defineProps({
  appName: {
    type: String,
    default: ""
  },
  proxyApp: {
    type: Boolean,
    default: false
  }
});

const { success, error, warning } = useMessage();

const { DB, GM_addValueChangeListener } = $;

const targetUrl = ref(DB.targetUrlMeta.get());

const proxyActive = ref(!!DB.proxyAPPNameMeta.get() && props.proxyApp);

// 开启关闭代理
const proxyActiveChange = (open: boolean) => {
  if (!isLocalhost() && open) {
    setTimeout(() => {
      proxyActive.value = false;
    }, 1000);
    return warning("请在子应用页面操作");
  }
  extractAssetsFromHtml(location.href)
    .then((assets) => {
      // 先清空
      DB.proxyAPPScriptMeta.set({ js: [], css: [] });
      // 再设置
      DB.proxyAPPScriptMeta.set(assets);
    })
    .finally(() => {
      success(open ? "开启代理成功" : "关闭代理成功");
      proxyActive.value = open;
      DB.proxyAPPNameMeta.set(open ? props.appName + `$${location.origin}` : "");
    });
};

const saveTargetUrl = () => {
  if (!targetUrl.value || !targetUrl.value || !targetUrl.value.startsWith("http")) {
    error("请输入一个有效网址");
    targetUrl.value = DB.targetUrlMeta.get();
  } else {
    if (isLocalhost()) {
      return warning("子应用不能作为目标地址");
    }
    DB.targetUrlMeta.set(targetUrl.value);
    success("保存成功");
    setTimeout(() => {
      window.location.reload();
    }, 600);
  }
};

GM_addValueChangeListener(DB.targetUrlMeta.name, () => {
  const value = DB.targetUrlMeta.get();
  targetUrl.value = value;
});
</script>
<style lang="less" scoped>
.proxy-tool-panel-wrap {
  padding: 5px;
  .item-wrap {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 4px;
    font-size: 10px;
    .icon-wrap {
      display: flex;
      align-items: center;
    }
  }
}
</style>
