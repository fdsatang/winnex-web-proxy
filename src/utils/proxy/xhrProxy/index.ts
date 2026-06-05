import { unsafeWindow } from "$";
import { proxy } from "./ajaxHook/";
import $ from "../../../gmTool/index";
import { fixSockJsUrl, fixHotUpdate, log } from "../../tool";

const appInfo = $.DB.proxyAPPNameMeta.get();

const [appName, appOrigin] = appInfo.split("$");

// 是否开启表格化开立
const proxyTerm = (response: any) => {
  const termList = $.DB.termListMeta.get();
  // 收集所有需要匹配的 ID（去重）
  const targetIds = termList.map((item) => item.id);

  const targetUrlList = [
    "/api/v1/encounter_cis/param/query/by_param_ids",
    "/api/v2/stomatology/base_mdm_param/query/by_param_id",
    "/api/v1/app_record_cis_outpatient_diagnosis/param_config/get/batch"
  ];

  const responseUrl = response.config.url;

  try {
    targetUrlList.forEach((url) => {
      // 主应用配置接口
      if (responseUrl && responseUrl.includes(url)) {
        if (response.config.body && targetIds.some((id) => response.config.body.includes(id))) {
          let resData = JSON.parse(response.response);
          if (Array.isArray(resData.data)) {
            resData.data.forEach((item: any) => {
              // 找到当前项对应的配置
              const termItem = termList.find((term) => term.id === item.paramId);
              // 严格判断条件
              if (
                termItem &&
                termItem.active === true && // 必须启用
                termItem.value !== undefined && // 不能是 undefined
                termItem.value !== null && // 不能是 null
                termItem.value !== "" // 不能是空字符串
              ) {
                if (item.paramContent && typeof item.paramContent === "string") {
                  item.paramContent = termItem.value;
                  log("winnex-web-proxy&术语配置", `${termItem.name}配置已生效🔥🔥🔥参数${item.paramId}已设置为${termItem.value}`);
                }
                if (item.paramConfigs && Array.isArray(item.paramConfigs)) {
                  (item.paramConfigs || []).forEach((config) => {
                    config.value = termItem.value;
                    log("winnex-web-proxy&术语配置", `${termItem.name}配置已生效🔥🔥🔥参数${item.paramId}已设置为${termItem.value}`);
                  });
                }
              }
            });
          }
          response.response = JSON.stringify(resData);
        }
      }
    });
  } catch (error) {
    console.error("enableTable error========>", error);
  }
};

const fixHotUpdateUrl = (config: any) => {
  if (config.url.includes("sockjs-node") && appOrigin) {
    config.url = fixSockJsUrl(config.url, appOrigin);
  }
  if (config.url.includes(appName) && config.url.includes("hot-update")) {
    config.url = fixHotUpdate(config.url, appName, appOrigin);
  }
};

export const xhrProxy = (enable: boolean) => {
  if (!enable) return;
  // xhr拦截
  proxy(
    {
      //请求发起前进入
      onRequest: (config, handler) => {
        fixHotUpdateUrl(config);
        if (config.url.includes("copilot.winning.com.cn")) {
          return false;
        }
        handler.next(config);
      },
      //请求发生错误时进入，比如超时；注意，不包括http状态码错误，如404仍然会认为请求成功
      onError: (err, handler) => {
        handler.next(err);
      },
      //请求成功后进入
      onResponse: (response, handler) => {
        // 术语拦截修改
        proxyTerm(response);
        handler.next(response);
      }
    },
    unsafeWindow
  );
};
