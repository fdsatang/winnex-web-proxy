import $ from "../gmTool/index";

const _console = ($.unsafeWindow as any).console;
const originalLog = _console.log.bind(_console); // ⚠️ 绑定原始方法

function getCallSite(skip = 2) {
  const stack = new Error().stack;
  if (!stack) return "";

  const lines = stack
    .split("\n")
    .filter((line) => !line.includes("console.log")) // 去掉自身
    .slice(skip, skip + 2);

  return lines.join("\n");
}

const proxyLog = (keyWord: string) => {
  _console.log = (...args: any[]) => {
    if (typeof args[0] === "string" && args[0].includes(keyWord)) {
      const callSite = getCallSite(2);
      if (callSite) {
        originalLog(`${args[0]}`, args[1], "\n" + callSite);
      }
    }
  };
  ($.unsafeWindow as any).console.info = () => {};
  ($.unsafeWindow as any).console.timeEnd = () => {};
};

// & 锁定log，防止某个应用console.log 被重写
const protectedLog = () => {
  const methods = ["log", "info", "timeEnd"];
  methods.forEach((method) => {
    const original = _console[method].bind(_console);
    Object.defineProperty(_console, method, {
      configurable: false,
      enumerable: true,
      get: () => original,
      set: () => true
    });
  });
};

export default (enableLog: boolean) => {
  const logMeta = $.DB.logMeta.get();
  if (logMeta.clean) {
    proxyLog(logMeta.keyWord);
    return;
  }
  if (enableLog) {
    sessionStorage.setItem("enableLog", "true");
    protectedLog();
  } else {
    sessionStorage.removeItem("enableLog");
    ($.unsafeWindow as any).console.info = () => {};
  }
};
