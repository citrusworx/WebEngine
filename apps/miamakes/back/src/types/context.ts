import type { NectarineConfig } from "@citrusworx/nectarine/config";
import type { RequestContext } from "@citrusworx/seltzer";
import type { MediaStore } from "../media/index.js";
import type { StoreHandle } from "../store/index.js";

export type AppLocals = {
  store: StoreHandle;
  media: MediaStore;
  nectarine: NectarineConfig;
  /** null in development means registration is open. */
  inviteCode: string | null;
};

export type AppContext = RequestContext<AppLocals>;
