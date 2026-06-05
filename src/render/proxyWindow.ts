import $ from "../gmTool";
import { isLocalhost } from "../utils/tool";

const proxyWindowObj = () => {
  const windowsMeta = $.DB.windowsMeta.get() || [];
  windowsMeta.forEach((item) => {
    if (!item || !item.id) return;
    const { id, active, value } = item;
    const hasProp = $.unsafeWindow.hasOwnProperty(id);
    if (active && !isLocalhost()) {
      $.unsafeWindow[id] = value;
      return;
    }
    if (hasProp) {
      delete $.unsafeWindow[id];
    }
  });
};
export default proxyWindowObj;
