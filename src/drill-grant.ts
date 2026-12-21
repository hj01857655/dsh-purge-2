/**
 * 演练台授权文件的清理。演练台已下线，读写接口随之删除，只留清理能力：
 * 老版本用户磁盘上可能还留着 drill-grant.json，卸载时要一并删掉。
 *
 * 文件位置：$DSH_HOME/dsh-purge/drill-grant.json（不进插件包，也不进用户共享目录）。
 */
import { existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";

export function drillGrantPath(dshHome) {
  return join(dshHome, "dsh-purge", "drill-grant.json");
}

/** 只删当前安装的授权文件。失败向上抛，不删整个目录。 */
export function clearDrillGrant(dshHome) {
  const file = drillGrantPath(dshHome);
  if (!existsSync(file)) return false;
  unlinkSync(file);
  return true;
}
