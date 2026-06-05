<template>
  <div class="switch-wrap" @click="switchChange()" :class="[{ select: open }, { danger: props.danger }]">
    <span></span>
  </div>
</template>
<script lang="ts" setup>
const props = defineProps({
  open: {
    type: Boolean,
    default: false
  },
  danger: {
    type: Boolean,
    default: false
  }
});
const emit = defineEmits(["change"]);

const switchChange = () => {
  emit("change", !props.open);
};
</script>
<style lang="less" scoped>
.switch-wrap {
  width: 30px;
  height: 15px;
  background: rgb(220 223 230);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0 2px;
  box-sizing: border-box;
  cursor: pointer;
  span {
    height: 12px;
    width: 12px;
    background: #fff;
    display: block;
    border-radius: 50%;
  }
}
.select {
  justify-content: flex-end;
  background: rgb(64 158 255);
  transition: all 0.2s linear;
}

&.danger {
  background-color: #ffe6e6;
  border: 1px solid #c00;
  span {
    color: #c00;
  }
  &.select {
    background: #c00;
  }
}
</style>
