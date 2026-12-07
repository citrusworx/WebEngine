import type { NectarineConfig } from "@citrusworx/nectarine/config";
import type { RequestContext } from "@citrusworx/seltzer";
import type { StoreHandle } from "../store/index.js";

export type AppLocals = {
  store: StoreHandle;
  nectarine: NectarineConfig;
};

export type AppContext = RequestContext<AppLocals>;
