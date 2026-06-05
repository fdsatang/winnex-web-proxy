<template>
  <div class="proxy-tool-panel-wrap">
    <GrayBox>
      <div class="item-wrap">
        <div class="top-wrap">
          <div class="title-wrap">
            <Title>开启日志过滤</Title>
            <Switch @change="switchChange" :open="logInfo.clean"></Switch>
          </div>
          <div class="icon-btn-list">
            <Svg name="edit" :color="'#0065B3'" size="15" @click="edit = true" v-show="!edit"></Svg>
            <Svg name="save" :color="'#0065B3'" size="15" @click="save" v-show="edit"></Svg>
          </div>
        </div>

        <div class="term-id-input"><Input v-model:modelValue="logInfo.keyWord" :showClear="true" placeholder="请输入过滤关键词" :disabled="!edit" :small="true"></Input></div>
        <Title>不包含以上关键词的日志将被过滤</Title>
      </div>
    </GrayBox>
  </div>
</template>
<script lang="ts" setup>
import GrayBox from "../components/GrayBox.vue";
import Switch from "../components/Switch.vue";
import Input from "../components/Input.vue";
import Title from "../components/Title.vue";
import Svg from "../components/Svg.vue";
import { ref } from "vue";
import useMessage from "../hooks/useMessage";

import $ from "../gmTool";

const { success, error } = useMessage();

const logInfo = ref($.DB.logMeta.get());

const edit = ref(false);

const tip = (msg: string) => {
  success(msg);
  setTimeout(() => {
    window.location.reload();
  }, 600);
};
const save = () => {
  if (!logInfo.value.keyWord) {
    return error("请输入过滤关键词");
  }
  edit.value = false;
  $.DB.logMeta.set(logInfo.value);
  success("保存成功");
};

const switchChange = (open: boolean) => {
  if (!logInfo.value.keyWord) {
    logInfo.value.clean = !open;
    return error("请输入过滤关键词");
  }
  logInfo.value.clean = open;
  $.DB.logMeta.set(logInfo.value);
  tip("保存成功");
};
</script>
<style lang="less" scoped>
.proxy-tool-panel-wrap {
  padding: 8px;
  max-height: 200px;
  overflow-y: auto;

  .item-wrap {
    display: flex;
    flex-direction: column;
    gap: 6px;

    .top-wrap {
      display: flex;
      align-items: center;
      justify-content: space-between;

      .title-wrap {
        display: flex;
        align-items: center;
        min-width: 0;
        flex: 1;
      }

      .icon-btn-list {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-left: 5px;
        flex-shrink: 0;
        width: 50px;
        justify-content: flex-end;
      }
    }

    .bottom-wrap {
      display: flex;
      align-items: center;
      gap: 4px;

      .term-id-input {
        flex: 1;
        min-width: 0;
      }

      .term-switch {
        flex-shrink: 0;
        display: flex;
        align-items: center;
        width: 47px;
      }
    }
  }
  .add-btn-wrap {
    display: flex;
    justify-content: flex-end;
    margin-top: 4px;
  }
}
</style>
