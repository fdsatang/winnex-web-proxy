<template>
  <div class="proxy-tool-panel-wrap">
    <GrayBox style="margin-top: 8px">
      <Title :border="true" tip="需设置主应用url，开启后会自动将主应用的localStorage、sessionStorage及cookie同步至子应用">Storage信息同步配置</Title>
      <div class="item-wrap">
        <span>子应用自动同步主应用Storage</span>
        <Switch :open="storage.autoQuery" @change="autoQueryChange"></Switch>
      </div>
      <div class="item-wrap">
        <span class="icon-wrap">
          <Svg name="proxy" size="14" :disabled="!storage.btnQuery"></Svg>
          <span style="margin-left: 4px">按钮点击同步Storage</span>
        </span>
        <Switch :open="storage.btnQuery" @change="btnQueryChange"></Switch>
      </div>
    </GrayBox>
  </div>
</template>
<script lang="ts" setup>
import GrayBox from "../components/GrayBox.vue";
import Title from "../components/Title.vue";
import Switch from "../components/Switch.vue";
import Svg from "../components/Svg.vue";
import { inject, Ref } from "vue";
import useMessage from "../hooks/useMessage";

import $ from "../gmTool";

interface StorageMeta {
  autoQuery: boolean;
  btnQuery: boolean;
}

const props = defineProps({
  appName: {
    type: String,
    default: ""
  }
});

const { success } = useMessage();

const { DB, GM_addValueChangeListener } = $;

const storage: Ref<StorageMeta> = inject("storage");

const autoQueryChange = (open: boolean) => {
  success("保存成功");
  storage.value.autoQuery = open;
  DB.storageMeta.set(storage.value);
};

const btnQueryChange = (open: boolean) => {
  success("保存成功");
  storage.value.btnQuery = open;
  DB.storageMeta.set(storage.value);
};

GM_addValueChangeListener(DB.storageMeta.name, () => {
  const value = DB.storageMeta.get();
  storage.value = value;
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
