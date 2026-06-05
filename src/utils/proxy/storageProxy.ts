import $ from "../../gmTool/index";

const { unsafeWindow } = $;

type StorageListener = (key: string, value: string, rawSetItem: (key: string, value: string) => void) => boolean | void;

// 创建 Storage 的发布订阅代理（内部使用）
function createStorageBus(storage: Storage, name: "session" | "local") {
  const listeners = new Set<StorageListener>();

  // 如果已经 patch 过，直接复用
  const current = storage.setItem as any;
  if (current.__storageBus) {
    return current.__storageBus;
  }

  const rawSetItem = storage.setItem.bind(storage);

  const proxySetItem = function (key: string, value: string) {
    for (const listener of listeners) {
      const result = listener(key, value, rawSetItem);
      if (result === false) {
        console.warn(`[winnex-web-proxy:${name}Storage] blocked😭😭😭😭`, key);
        return;
      }
    }
    return rawSetItem(key, value);
  };

  proxySetItem.__storageBus = {
    on(fn: StorageListener) {
      listeners.add(fn);
      const off = () => listeners.delete(fn);
      return off;
    }
  };

  storage.setItem = proxySetItem as typeof storage.setItem;

  return proxySetItem.__storageBus;
}

export function onSessionStorage(listener: StorageListener): () => void {
  const bus = createStorageBus(unsafeWindow.sessionStorage, "session");
  return bus.on(listener);
}

export function onLocalStorage(listener: StorageListener): () => void {
  const bus = createStorageBus(unsafeWindow.localStorage, "local");
  return bus.on(listener);
}
