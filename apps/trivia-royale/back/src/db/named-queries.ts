import { CCompiler } from "@citrusworx/nectarine/compiler";
import type { NectarineConfig } from "@citrusworx/nectarine/config";

export type PlaytestQueries = {
  joinWaitlist: string;
  listWaitlist: string;
};

/** Compile the named waitlist queries once for the server process. */
export function compilePlaytestQueries(nectarine: NectarineConfig): PlaytestQueries {
  const compiler = new CCompiler();
  const resource = nectarine.getResource("playtestSignup");
  const create = compiler.clean_parse(resource.queries, "playtestSignup", "create");
  const read = compiler.clean_parse(resource.queries, "playtestSignup", "read");

  return {
    joinWaitlist: compiler.buildQuery(create, "JoinWaitlist"),
    listWaitlist: compiler.buildQuery(read, "ListWaitlist")
  };
}
