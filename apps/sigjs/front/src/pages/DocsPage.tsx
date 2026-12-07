import { DocsReader } from "../../../../../scripts/docs-site/DocsReader";
import { Render } from "../render";
import { currentPath } from "../router";

export function DocsPage() {
  return <Render>{() => <DocsReader path={currentPath.get()} />}</Render>;
}
