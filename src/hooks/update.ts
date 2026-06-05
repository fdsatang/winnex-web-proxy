import GM from "../gmTool/index";
import packageJson from "../../package.json";
import { ref } from "vue";

export const useUpdate = () => {
  const update = ref(false);

  const currentVersion = packageJson.version;

  const initUpdate = async () => {
    const scriptUrl = "https://raw.giteeusercontent.com/sxshi/winnex-web-proxy/raw/master/dist/winnex-web-proxy.meta.js";
    try {
      const response: any = await GM.GM_xmlhttpRequestGet(scriptUrl);
      const str = response.responseText.slice(0, 300);
      const reg = /@version\s+(\d+\.\d+\.\d+)/;
      const latestVersion = str.match(reg)?.[1];
      if (latestVersion && latestVersion > currentVersion) {
        update.value = true;
      }
    } catch (error) {
      return currentVersion;
    }
  };

  initUpdate();

  return {
    update
  };
};
