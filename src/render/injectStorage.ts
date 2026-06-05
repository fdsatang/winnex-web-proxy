import $ from "../gmTool";
import { onSessionStorage } from "../utils/proxy/storageProxy";
import { debounce, isLocalhost, parseJson } from "../utils/tool";

const { GM_addValueChangeListener, DB } = $;

const targetUrl = $.DB.targetUrlMeta.get();
const isLocal = isLocalhost();
const isOnTarget = targetUrl.includes(location.origin);

/* ------------------ 工具函数 ------------------ */
const cloneStorage = (storage: Storage) => {
	const data = {};
	for (let i = 0; i < storage.length; i++) {
		const key = storage.key(i);
		data[key] = storage.getItem(key);
	}
	return data;
};

const cloneCookie = () => {
	const cookie = document.cookie;
	return cookie;
};

const getStorage = async () => {
	const handleBannerChange = debounce((value: string, setItem: (key: string, value: string) => void) => {
		/* ------------------ 线上站点：自动采集 ------------------ */
		const sessionData = parseJson(value);
		const encounterId = sessionData?.encounter?.patientBanner?.encounterInfo?.encounterId || "";
		setItem("encounterId", encounterId);
		const monkeyEncounterId = $.DB.encounterIdMeta.get();
		if (monkeyEncounterId && encounterId === monkeyEncounterId) return;
		$.DB.encounterIdMeta.set(encounterId);
		const payload = {
			cookie: cloneCookie(),
			localStorage: cloneStorage(localStorage),
			sessionStorage: cloneStorage(sessionStorage),
			time: new Date().getTime().toString()
		};
		$.DB.sessionCookieValueMeta.set(payload);
	}, 1500);

	const handleSessionChange = debounce(() => {
		/* ------------------ 线上站点：自动采集 ------------------ */
		const payload = {
			cookie: cloneCookie(),
			localStorage: cloneStorage(localStorage),
			sessionStorage: cloneStorage(sessionStorage),
			time: new Date().getTime().toString()
		};
		$.DB.sessionCookieValueMeta.set(payload);
	}, 1500);

	onSessionStorage((key, value, setItem) => {
		if (key === "webui-patient-banner") {
			handleBannerChange(value, setItem);
		}
		if (key === "win-currentVisited-systemInfo" || "userInfo") {
			sessionStorage.removeItem("encounterId");
			handleSessionChange(value);
		}
	});
};

export const copyStorageToLocal = async () => {
	/* ------------------ 本地站点：获取 ------------------ */
	const payload = $.DB.sessionCookieValueMeta.get();
	if (payload.sessionStorage) {
		// 先删除原有的
		localStorage.clear();
		sessionStorage.clear();
		Object.entries(payload?.localStorage || {}).forEach(([k, v]) => {
			localStorage.setItem(k, v);
		});
		Object.entries(payload?.sessionStorage || {}).forEach(([k, v]) => {
			sessionStorage.setItem(k, v);
		});
		document.cookie = payload?.cookie || "";
	}
};

export default () => {
	// 没有主应用url，直接返回
	if (!targetUrl) return;

	// 手动更新Storage信息
	GM_addValueChangeListener(DB.storageUpdateKeyMeta.name, () => {
		// 主应用采集数据
		if (isOnTarget) {
			const payload = {
				cookie: cloneCookie(),
				localStorage: cloneStorage(localStorage),
				sessionStorage: cloneStorage(sessionStorage),
				time: new Date().getTime().toString()
			};
			$.DB.sessionCookieValueMeta.set(payload);
		}
	});

	const storage = $.DB.storageMeta.get();
	// 自动更新Storage信息
	if (isOnTarget) {
		// 目标主应用自动采集Storage信息
		if (storage.autoQuery) {
			getStorage();
		}
	} else if (isLocal) {
		// 本地引用自动注入
		if (storage.autoQuery || storage.btnQuery) {
			copyStorageToLocal();
		}
	}
};
