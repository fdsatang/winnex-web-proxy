import GM_API from "./gmApi";
import { MetaBase } from "./types";
import { getDBData } from "./utils";

const metaBaseList: MetaBase[] = [
  { name: "positionMeta", defaultValue: { top: 20, left: 20 } },
  { name: "sessionCookieValueMeta", defaultValue: {} },
  { name: "encounterIdMeta", defaultValue: "" },
  { name: "targetUrlMeta", defaultValue: "http://172.16.7.105/" },
  { name: "storageMeta", defaultValue: { autoQuery: true, btnQuery: true } },
  { name: "storageUpdateKeyMeta", defaultValue: "" },
  { name: "proxyAPPNameMeta", defaultValue: "" },
  { name: "logMeta", defaultValue: { clean: false, keyWord: "=====" } },
  { name: "enableLog", defaultValue: false },
  { name: "proxyAPPScriptMeta", defaultValue: { js: [], css: [] } },
  { name: "currentBtn", defaultValue: 0 },
  {
    name: "termListMeta",
    defaultValue: [
      { name: "表格开立化", id: "370194612877950976", edit: false, active: false, preset: true, value: "1" },
      { name: "日程预约显示满", id: "470154842070872064", edit: false, active: false, value: "1" }
    ]
  },
  {
    name: "windowsMeta",
    defaultValue: [
      { name: "脚本标识", id: "WINNEX_WEB_PROXY", edit: false, active: true, preset: true, value: "true" },
      { name: "使用旧版诊断", id: "USE_OLD_DIAGNOSIS", edit: false, active: false, value: "true" }
    ]
  },
  {
    name: "enableProxyMeta",
    defaultValue: true
  }
];

const $ = {
  ...GM_API,
  DB: getDBData(metaBaseList)
};

export default $;
