export interface MetaBase {
  name: string;
  defaultValue: any;
}
export interface GmMeatBase<T> {
  get: () => T;
  set: (value: T) => void;
  name: string;
}

export interface Position {
  left: number;
  top: number;
}

export interface SessionCookieValue {
  cookie?: string;
  localStorage?: Object;
  sessionStorage: Object;
  time: string;
}

export interface Storage {
  autoQuery: boolean;
  btnQuery: boolean;
}

export interface Log {
  clean: boolean;
  keyWord: string;
}

export interface TermList {
  name: string;
  id: string;
  edit: boolean;
  active: boolean;
  preset?: boolean;
  value?: string;
}
export interface WindowsMeta {
  name: string;
  id: string;
  edit: boolean;
  active: boolean;
  preset?: boolean;
  value?: string;
}

export interface GmMetaList {
  positionMeta?: GmMeatBase<Position>;
  sessionCookieValueMeta?: GmMeatBase<SessionCookieValue>;
  encounterIdMeta?: GmMeatBase<string>;
  targetUrlMeta?: GmMeatBase<string>;
  storageMeta?: GmMeatBase<Storage>;
  storageUpdateKeyMeta?: GmMeatBase<string>;
  proxyAPPNameMeta?: GmMeatBase<string>;
  proxyAPPScriptMeta?: GmMeatBase<{ js: string[]; css: string[] }>;
  logMeta?: GmMeatBase<Log>;
  enableLog?: GmMeatBase<boolean>;
  currentBtn?: GmMeatBase<number>;
  termListMeta?: GmMeatBase<TermList[]>;
  windowsMeta?: GmMeatBase<WindowsMeta[]>;
  enableProxyMeta?: GmMeatBase<boolean>;
}
