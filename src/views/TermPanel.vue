<template>
  <div class="proxy-tool-panel-wrap">
    <GrayBox v-for="(item, index) in termList" :key="index">
      <div class="item-wrap">
        <div class="top-wrap">
          <div class="title-wrap">
            <Input v-model:modelValue="item.name" :showClear="true" placeholder="请输入术语名称" v-show="item.edit" :small="true"></Input>
            <Title v-show="!item.edit">{{ item.name }}</Title>
            <Switch :open="item.active" @change="(open) => switchChange(item, open)"></Switch>
          </div>
          <div class="icon-btn-list" v-show="!item.preset">
            <Svg name="delete" size="15" @click="deleteTerm(item)"></Svg>
            <Svg name="edit" :color="'#0065B3'" size="15" @click="item.edit = true" v-show="!item.edit"></Svg>
            <Svg name="save" :color="'#0065B3'" size="15" v-show="item.edit" @click="saveTerm(item)"></Svg>
          </div>
        </div>
        <div class="bottom-wrap">
          <div class="term-id-input"><Input v-model:modelValue="item.id" :showClear="item.edit" placeholder="请输入术语id" :disabled="!item.edit" :small="true"></Input></div>
          <div class="term-switch">
            <span>值：</span>
            <span v-show="!item.edit">{{ item.value }}</span>
            <Input v-model:modelValue="item.value" :disabled="!item.edit" :small="true" v-show="item.edit"></Input>
          </div>
        </div>
      </div>
    </GrayBox>
    <div class="add-btn-wrap">
      <ButtonBox @click="addTerm">新增</ButtonBox>
    </div>
  </div>
</template>
<script lang="ts" setup>
import GrayBox from "../components/GrayBox.vue";
import Switch from "../components/Switch.vue";
import Input from "../components/Input.vue";
import Title from "../components/Title.vue";
import ButtonBox from "../components/Button.vue";
import Svg from "../components/Svg.vue";
import { ref } from "vue";
import useMessage from "../hooks/useMessage";

import $ from "../gmTool";

const { success, error } = useMessage();

const props = defineProps({
  appName: {
    type: String,
    default: ""
  }
});

const termList = ref($.DB.termListMeta.get());

const tip = (msg: string) => {
  success(msg);
  setTimeout(() => {
    window.location.reload();
  }, 600);
};
const saveTerm = (item: any) => {
  if (!item.name) {
    return error("请输入术语名称");
  }
  if (!item.id) {
    return error("请输入术语id");
  }
  if (!item.value) {
    return error("请输入术语值");
  }
  item.edit = false;
  $.DB.termListMeta.set(termList.value);
  tip("保存成功");
};

const switchChange = (item: any, open: boolean) => {
  if (!item.name) {
    item.active = !open;
    return error("请输入术语名称");
  }
  if (!item.id) {
    item.active = !open;
    return error("请输入术语id");
  }
  if (!item.value) {
    return error("请输入术语值");
  }
  item.edit = false;
  item.active = open;
  $.DB.termListMeta.set(termList.value);
  tip("保存成功");
};

const deleteTerm = (item: any) => {
  if (item.preset) {
    return error("此项不能删除");
  }
  termList.value = termList.value.filter((i: any) => i.id !== item.id);
  $.DB.termListMeta.set(termList.value);
  tip("删除成功");
};

const addTerm = () => {
  // 已有编辑的内容
  const hasEdit = termList.value.some((i: any) => i.edit);
  if (hasEdit) {
    return error("请先保存已编辑的内容");
  }
  termList.value.push({ name: "", id: "", edit: true, active: false });
  $.DB.termListMeta.set(termList.value);
};
</script>
<style lang="less" scoped>
.proxy-tool-panel-wrap {
  padding: 8px;
  max-height: 600px;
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
