import $ from "../../gmTool/index";

const { unsafeWindow } = $;

/**
 * Stylesheet href 拦截器类型
 * @param href - 原始样式表 URL
 * @returns
 *   - string: 替换后的 URL
 *   - void: 不处理，使用原 URL
 *   - false: 阻止加载
 */
export type StylesheetHrefInterceptor = (href: string) => string | void | false;

/**
 * 拦截 <link> 标签的 href 属性（仅处理 rel="stylesheet"）
 * 通过重写 HTMLLinkElement.prototype.href 的 setter 和 setAttribute 方法实现
 * @param interceptor - 拦截器函数
 * @returns 取消拦截的函数
 */
export function onStylesheetHref(interceptor: StylesheetHrefInterceptor): () => void {
  const win = unsafeWindow as Window;
  const proto = (win as any).HTMLLinkElement.prototype;

  const hrefDesc = Object.getOwnPropertyDescriptor(proto, "href");
  const rawSetAttribute = proto.setAttribute;

  if (!hrefDesc?.set || !hrefDesc?.get) {
    throw new Error("Cannot intercept HTMLLinkElement.href");
  }

  const rawSetHref = hrefDesc.set;
  (win as any).rawSetHref = rawSetHref;

  const transform = (href: unknown): string => {
    const value = String(href).trim();
    try {
      const result = interceptor(value);
      if (result === false) {
        console.warn("[stylesheet-href] blocked:", value);
        return "data:text/css,";
      }
      return typeof result === "string" ? result : value;
    } catch (e) {
      console.error("[stylesheet-href] interceptor error:", e);
      return value;
    }
  };

  const patchedSetHref = function (this: HTMLLinkElement, value: unknown) {
    return rawSetHref.call(this, transform(value));
  };

  const patchedSetAttribute = function (this: HTMLLinkElement, name: string, value: unknown) {
    if (name.toLowerCase() === "href") {
      value = transform(value);
    }
    if (name.toLowerCase() === "rel" && String(value).toLowerCase() === "stylesheet") {
      rawSetAttribute.call(this, name, value);
      if (this.href) {
        const newHref = transform(this.href);
        if (newHref !== this.href) {
          rawSetHref.call(this, newHref);
        }
      }
      return;
    }
    return rawSetAttribute.call(this, name, value);
  };

  Object.defineProperty(proto, "href", {
    ...hrefDesc,
    set: patchedSetHref
  });

  proto.setAttribute = patchedSetAttribute;

  return () => {
    const current = Object.getOwnPropertyDescriptor(proto, "href");
    if (current?.set === patchedSetHref) {
      Object.defineProperty(proto, "href", hrefDesc);
    }
    if (proto.setAttribute === patchedSetAttribute) {
      proto.setAttribute = rawSetAttribute;
    }
  };
}
