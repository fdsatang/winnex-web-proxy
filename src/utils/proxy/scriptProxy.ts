import $ from "../../gmTool/index";

const { unsafeWindow } = $;

/**
 * 脚本 src 拦截器类型
 * @param src - 原始脚本 URL
 * @returns
 *   - string: 替换后的 URL
 *   - void: 不处理，使用原 URL
 *   - false: 阻止加载，返回空脚本
 */
export type ScriptSrcInterceptor = (src: string) => string | void | false;

/**
 * 拦截 <script> 标签的 src 属性
 * 通过重写 HTMLScriptElement.prototype.src 的 setter 和 setAttribute 方法实现
 * @param interceptor - 拦截器函数
 * @returns 取消拦截的函数
 */
export function onScriptSrc(interceptor: ScriptSrcInterceptor): () => void {
  const win = unsafeWindow as Window;
  const proto = (win as any).HTMLScriptElement.prototype;

  // 获取 src 属性的描述符（用于后续恢复）
  const srcDesc = Object.getOwnPropertyDescriptor(proto, "src");
  // 保存原始的 setAttribute 方法
  const rawSetAttribute = proto.setAttribute;

  // 检查是否能够拦截 src 属性
  if (!srcDesc?.set || !srcDesc.get) {
    throw new Error("Cannot intercept HTMLScriptElement.src");
  }

  // 保存原始的 src setter
  const rawSetSrc = srcDesc.set;
  (win as any).rawSetSrc = rawSetSrc;

  // 统一处理 src 转换
  const transform = (src: unknown): string => {
    // 转换为字符串并去除首尾空格
    const value = String(src).trim();
    try {
      // 调用用户的拦截器
      const result = interceptor(value);
      // 如果返回 false，阻止加载，返回空脚本
      if (result === false) {
        console.warn("[script-src] blocked:", value);
        return "data:text/javascript,";
      }
      // 如果返回字符串，替换 URL
      // 否则返回原值
      return typeof result === "string" ? result : value;
    } catch (e) {
      // 拦截器执行出错，打印错误并返回原值
      console.error("[script-src] interceptor error:", e);
      return value;
    }
  };

  // 劫持 src 属性的 setter 当直接设置 script.src = "xxx" 时触发
  const patchedSetSrc = function (this: HTMLScriptElement, value: unknown) {
    return rawSetSrc.call(this, transform(value));
  };

  // 劫持 setAttribute 方法 当调用 script.setAttribute("src", "xxx") 时触发
  const patchedSetAttribute = function (this: HTMLScriptElement, name: string, value: unknown) {
    // 只处理 src 属性（忽略大小写）
    if (name.toLowerCase() === "src") {
      value = transform(value);
    }
    return rawSetAttribute.call(this, name, value);
  };

  // 重写 src 属性的 setter
  Object.defineProperty(proto, "src", {
    ...srcDesc,
    set: patchedSetSrc
  });

  // 重写 setAttribute 方法
  proto.setAttribute = patchedSetAttribute;

  // 取消拦截，恢复原始方法
  return () => {
    // 获取当前的 src 描述符
    const current = Object.getOwnPropertyDescriptor(proto, "src");

    // 如果当前 setter 仍是我们 patched 的，恢复原始描述符
    if (current?.set === patchedSetSrc) {
      Object.defineProperty(proto, "src", srcDesc);
    }

    // 如果 setAttribute 仍是我们 patched 的，恢复原始方法
    if (proto.setAttribute === patchedSetAttribute) {
      proto.setAttribute = rawSetAttribute;
    }
  };
}
