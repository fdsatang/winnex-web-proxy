import $ from "../../gmTool/index";

const { unsafeWindow } = $;

export type ScriptListenerResult =
  | false
  | void
  | {
      src?: string;
      text?: string;
      execute?: () => void;
    };

export type ScriptListener = (info: { src?: string; isInline: boolean }) => ScriptListenerResult;

interface ScriptBus {
  on(listener: ScriptListener): () => void;
}

type PatchedAppendChild = Node["appendChild"] & {
  __scriptBus?: ScriptBus;
};

function createAppendChildBus(win: Window): ScriptBus {
  const proto = win.Node.prototype;
  const currentAppend = proto.appendChild as PatchedAppendChild;

  if (currentAppend.__scriptBus) {
    return currentAppend.__scriptBus;
  }

  const listeners = new Set<ScriptListener>();
  const rawAppendChild = currentAppend;
  let isBypass = false;

  const proxyAppendChild: Node["appendChild"] = function <T extends Node>(node: T): T {
    if (isBypass) {
      return rawAppendChild.call(this, node);
    }

    if (!(node instanceof HTMLScriptElement)) {
      return rawAppendChild.call(this, node);
    }

    const script = node;

    const info = {
      src: script.src || undefined,
      isInline: !script.src
    };

    for (const listener of listeners) {
      let result: ScriptListenerResult;

      try {
        result = listener(info);
      } catch (err) {
        console.error("[scriptBus] listener error", err);
        continue;
      }

      if (result === false) {
        console.warn("[scriptBus] blocked", info.src || "[inline]");
        return script;
      }

      if (!result) continue;

      if (result.execute) {
        isBypass = true;
        try {
          result.execute();
        } finally {
          isBypass = false;
        }
        return script;
      }

      if (result.src !== undefined) script.src = result.src;
      if (result.text !== undefined) script.text = result.text;
    }

    isBypass = true;
    try {
      return rawAppendChild.call(this, script);
    } finally {
      isBypass = false;
    }
  };

  const bus: ScriptBus = {
    on(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };

  (proxyAppendChild as PatchedAppendChild).__scriptBus = bus;
  proto.appendChild = proxyAppendChild;

  return bus;
}

/* ======================== 对外 API ======================== */

export function onAppendChild(listener: ScriptListener): () => void {
  return createAppendChildBus(unsafeWindow).on(listener);
}
