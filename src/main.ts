import GM from "./gmTool/index";
import GM_Render from "./render";
const enableProxy = GM.DB.enableProxyMeta.get();

// 注册菜单命令
GM.GM_registerMenuCommand("恢复默认设置", () => {
  const list = GM.GM_listValues();
  if (list.length > 0) list.forEach((res) => GM.GM_deleteValue(res));
  location.reload();
});
GM.GM_registerMenuCommand(enableProxy ? "启用前端代理" : "禁用前端代理", () => {
  GM.DB.enableProxyMeta.set(!enableProxy);
  location.reload();
});
GM.GM_registerMenuCommand("打开使用文档", () => {
  window.open("https://www.yuque.com/persagy/aeg25i/pd7lgdvqn41bzp8i?singleDoc# 《Winnex-web-proxy前端开发工具使用说明》");
});

if (!enableProxy) {
  // 启动初始化
  GM_Render.init();
}

// ! 渲染脚本UI
GM.unsafeWindow.addEventListener("load", async () => {
  if (GM_Render.toolVisible && !enableProxy) {
    const App = (await import("./App.vue")).default;
    const directive = (await import("./directives")).default;
    const { createApp } = await import("vue");
    // 动态引入App.vue
    createApp(App)
      .use(directive)
      .mount(
        (() => {
          const el = document.createElement("div");
          document.body.append(el);
          return el;
        })()
      );
  }
});
