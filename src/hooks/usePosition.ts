import { Ref, reactive, ref, toRefs, watchEffect } from "vue";
import $ from "../gmTool/index";

const { DB } = $;

export const usePosition = (boxRef: Ref<any>) => {
	const positionMeta = ref(DB.positionMeta.get());

	$.GM_addValueChangeListener(DB.positionMeta.name, () => {
		positionMeta.value = DB.positionMeta.get();
	});

	const position = reactive({
		top: "20px",
		left: "20px"
	});

	const initPosition = async () => {
		let realWidth = boxRef.value.clientWidth;
		// body可见区域宽度
		const bodyWidth: number = document?.body?.clientWidth ?? 0;
		const bodyHight = document.documentElement.clientHeight;
		let { top, left } = positionMeta.value;
		// 某些异常脱离屏幕后恢复初始位置
		if (top < 0 || top > bodyWidth || top > bodyHight || top < 0) {
			position.top = "20px";
			position.left = "20px";
		} else if (realWidth && realWidth + left - bodyWidth > 0) {
			position.top = top + "px";
			position.left = bodyWidth - realWidth + "px";
		} else {
			position.top = top + "px";
			position.left = left + "px";
		}
	};

	watchEffect(initPosition, { flush: "post" });

	return toRefs(position);
};
