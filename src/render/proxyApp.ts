import { onFetch } from "../utils/proxy/fetchProxy";
import { onScriptSrc } from "../utils/proxy/scriptProxy";
import { onStylesheetHref } from "../utils/proxy/stylesheetProxy";
import { onAppendChild } from "../utils/proxy/appendChildProxy";
import $ from "../gmTool/index";
import { loadAssets, parseUrlInfo } from "../utils/tool";

const { DB } = $;

/* ======================== 基础判断 ======================== */

const targetUrl = DB.targetUrlMeta.get();
const isOnTarget = !!targetUrl && targetUrl.includes(location.origin);

function rewriteUrl(rawUrl: string, options: { appName: string; origin: string; targetOrigin: string }): string | null {
  const { appName, origin, targetOrigin } = options;
  if (!rawUrl || !rawUrl.includes(appName)) return null;
  if (rawUrl.startsWith(origin)) return null;
  if (rawUrl.startsWith(targetOrigin)) return rawUrl.replace(targetOrigin, origin);
  if (rawUrl.startsWith("/")) return origin + rawUrl;

  try {
    const u = new URL(rawUrl, targetOrigin);
    if (u.pathname.includes(appName)) return origin + u.pathname + u.search + u.hash;
  } catch {}
  return null;
}
/* ======================== fetch input 处理 ======================== */

function rewriteFetchInput(input: RequestInfo | URL, rewrite: (url: string) => string | null): RequestInfo | URL | null {
  if (typeof input === "string") return rewrite(input) || null;
  if (input instanceof URL) return rewrite(input.toString()) ? new URL(rewrite(input.toString())!) : null;
  if (input instanceof Request) return rewrite(input.url) ? new Request(rewrite(input.url)!, input) : null;
  return null;
}

/* ======================== 代理核心 ======================== */

const proxyApp = (appName: string, origin: string) => {
  const { origin: targetOrigin } = parseUrlInfo(targetUrl);

  const rewrite = (url: string) => rewriteUrl(url, { appName, origin, targetOrigin });

  /* ---------- fetch ---------- */
  onFetch((url, options) => {
    const proxyUrl = rewriteFetchInput(url, rewrite);
    if (proxyUrl) {
      // console.log(`[winnex-web-proxy] fetch 拦截🚀🚀===============================> ${url} ===> ${proxyUrl}`);
      return [proxyUrl, options];
    }
  });

  /* ---------- script.src ---------- */
  // fileList的脚本会在此处被捕获到;
  onScriptSrc((src) => {
    // 需要拦截的src
    if (src.includes(appName)) {
      if (src.includes(origin)) return src;
      if (src.includes("filelist")) {
        const jsAndCssAssets = DB.proxyAPPScriptMeta.get();
        // console.log(`[winnex-web-proxy] ${src} filelist 拦截🚀🚀🚀===============================>准备替换为本地资源`, jsAndCssAssets);
        loadAssets(jsAndCssAssets.js, jsAndCssAssets.css);
        return false;
      } else {
        const newSrc = rewrite(src);
        // console.log(`[winnex-web-proxy] script.src 拦截🚀🚀🚀===============================> ${src} === ${newSrc}`);
        return newSrc;
      }
    }
  });

  /* ---------- link.href (stylesheet) ---------- */
  onStylesheetHref((href) => {
    if (href.includes(appName)) {
      if (href.includes(origin)) return href;
      const newHref = rewrite(href);
      // console.log(`[winnex-web-proxy] link.href 拦截🚀🚀🚀===============================> ${href} === ${newHref}`);
      return newHref;
    }
  });

  /* ---------- appendChild(script) ---------- */
  // onAppendChild(({ src }) => {});
};

/* ======================== 入口 ======================== */

export default function startProxy() {
  const appInfo = DB.proxyAPPNameMeta.get();
  if (!appInfo || !isOnTarget) {
    return;
  }
  const [appName, origin] = appInfo.split("$");
  if (!appName || !origin) {
    return;
  }

  proxyApp(appName, origin);
}
