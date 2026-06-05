<template>
  <div class="proxy-title-box" :title="props.tip ? props.tip : ''" :class="{ border: props.border }">
    <span>
      <slot>{{ props.title }}</slot>
    </span>
    <svg v-if="props.tip" t="1770171519324" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="8602" width="200" height="200">
      <path d="M472.615385 265.373538h78.76923v333.942154h-78.76923zM472.615385 663.709538h78.76923v94.916924h-78.76923z" fill="#8a8a8a" p-id="8603"></path>
      <path
        d="M512 88.654769C278.567385 88.654769 88.694154 278.567385 88.694154 512c0 233.393231 189.873231 423.345231 423.305846 423.345231S935.305846 745.393231 935.305846 512c0-233.432615-189.873231-423.345231-423.305846-423.345231z m0 767.881846c-189.952 0-344.536615-154.624-344.536615-344.576S322.048 167.424 512 167.424 856.536615 322.008615 856.536615 512c0 189.912615-154.584615 344.536615-344.536615 344.536615z"
        fill="#8a8a8a"
        p-id="8604"
      ></path>
    </svg>
  </div>
</template>
<script lang="ts" setup>
const props = defineProps(["tip", "title", "border"]);
</script>
<style lang="less" scoped>
.proxy-title-box {
  display: flex;
  align-items: center;
  border: none;
  > span {
    margin-right: 3px;
    font-size: 12px;
    font-weight: 400;
  }
  > svg {
    width: 16px;
    height: 16px;
  }
  &.border {
    border-bottom: 1px solid gainsboro;
    padding-bottom: 5px;
    margin-bottom: 5px;
  }
}
</style>
