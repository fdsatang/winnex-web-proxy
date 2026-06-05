<template>
	<div class="gary-wrap" :class="{ hoverBlue: props.blueType }">
		<slot></slot>
	</div>
</template>
<script lang="ts" setup>
const props = defineProps({
	blueType: {
		type: Boolean,
		required: false,
		default: true
	}
});
</script>
<style lang="less" scoped>
.gary-wrap {
	margin: 5px 0;
	color: #606266;
	background: #f5f7fa;
	border: 1px solid #f5f7fa;
	border-radius: 2px;
	font-size: 12px;
	padding: 3px;
	background-color: rgb(225, 242, 255);
	color: rgb(0, 101, 179);
	box-shadow: 0 2px 4px 0 rgba(0, 145, 255, 0.4);
}
.hoverBlue {
	color: #606266;
	background: #f5f7fa;
	box-shadow: 0 2px 4px 0 gainsboro;

	&:hover {
		// border: 1px solid rgb(0, 101, 179);
		background-color: rgb(225, 242, 255);
		color: rgb(0, 101, 179);
		box-shadow: 0 2px 4px 0 rgba(0, 145, 255, 0.4);
	}
}
</style>
