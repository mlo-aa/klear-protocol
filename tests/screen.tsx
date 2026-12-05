// Renders a case the way the app does, to static HTML.
import { renderToStaticMarkup } from "react-dom/server";
import { caseInputs } from "../src/context/cases";
import { caseContext, loadCase } from "../src/context/fixtures";
import { decodeInput } from "../src/decode/input";
import { render } from "../src/engine";
import type { Locale } from "../src/i18n/format";
import { Screen } from "../src/ui/components/TxCard";
import { buildView, type CardView, type ScreenView, type TreeView, type ViewOptions } from "../src/view/model";

export function screens(id: string, locale: Locale, extra: Partial<ViewOptions> = {}) {
  const c = loadCase(id);
  const { context } = caseContext(c);
  return caseInputs(c).map((input) => {
    const decoded = decodeInput(input.xdr);
    if (!decoded.ok) throw new Error(decoded.error);
    const result = render(context, decoded.decoded);
    const view = buildView(result, { locale, context, derived: input.derived, ...extra });
    return { decoded: decoded.decoded, result, view, html: renderToStaticMarkup(<Screen view={view} />) };
  });
}

export function cards(view: ScreenView): CardView[] {
  const tree = (t: TreeView): CardView[] => [t.card, ...t.children.flatMap(tree)];
  return [
    ...view.operations.flatMap((o) => [...(o.invocation ? [o.invocation] : []), ...o.auth.flatMap((a) => tree(a.tree))]),
    ...view.auth.flatMap((a) => tree(a.tree)),
  ];
}
