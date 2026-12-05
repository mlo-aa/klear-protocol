// TxCard, StatusBadge, FieldRow, AuthTree.  DESIGN: Emilio
import type { AuthView, CardView, Line, OperationView, ScreenView, TreeView } from "../../view/model";
import { CopyLabel, T, Value } from "./Atoms";

export function FieldRow({ line, featured }: { line: Line; featured?: boolean }) {
  return (
    <div className={featured ? "row amount" : "row"}>
      <dt>
        <T atom={line.label} />
      </dt>
      <dd>
        {line.value.map((atom, i) => (
          <Value key={i} atom={atom} />
        ))}
      </dd>
    </div>
  );
}

// DESIGN: Emilio — the big amount of the mockups. Only when it is the first line and the only
// amount: with two (pay / receive) enlarging one would rank them for the reader.
const isAmount = (line: Line) => line.value.length > 1 && /^-?\d[\d\s.,]*$/.test(line.value[0].text);
const featuredAmount = (card: CardView) =>
  card.state === "described" && card.lines.length > 0 && isAmount(card.lines[0]) && card.lines.filter(isAmount).length === 1;

const Rows = ({ lines, featured }: { lines: Line[]; featured?: boolean }) => (
  <dl>
    {lines.map((line, i) => (
      <FieldRow key={i} line={line} featured={featured && i === 0} />
    ))}
  </dl>
);

// DESIGN: Emilio — a document or </>. Never a shield or a check: nothing is certified.
const BADGE_ICON = {
  described: "M4 1.5h5.5L13 5v9.5H4zM9.5 1.5V5H13M6 8h5M6 11h5",
  raw: "M5 4 1.5 8 5 12M11 4l3.5 4L11 12M9.5 2.5l-3 11",
};

export function StatusBadge({ card }: { card: CardView }) {
  return (
    <p className={`badge badge-${card.state}`}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3333" aria-hidden="true">
        <path d={BADGE_ICON[card.state]} />
      </svg>
      <T atom={card.badge} />
    </p>
  );
}

export function TxCard({ card }: { card: CardView }) {
  return (
    <article className={`card card-${card.state}`} lang={card.lang}>
      {card.untranslated && (
        <p className="notice">
          <T atom={card.untranslated} />
        </p>
      )}
      {card.intent && (
        <h3 className="intent">
          <T atom={card.intent} />
        </h3>
      )}
      <StatusBadge card={card} />
      {card.warnings.map((w, i) => (
        <p className="warning" key={i}>
          <T atom={w} />
        </p>
      ))}
      {card.reason && (
        <div className="reason">
          <strong>
            <T atom={card.reason.title} />
          </strong>
          <p>
            <T atom={card.reason.text} />
          </p>
          <details>
            <summary>
              <T atom={card.reason.detailTitle} />
            </summary>
            <T atom={card.reason.detail} className="code" />
          </details>
        </div>
      )}
      <Rows lines={card.lines} featured={featuredAmount(card)} />
      {card.omitted && (
        <p className="muted">
          <T atom={card.omitted} />
        </p>
      )}
      <details className="raw" open={card.rawOpen}>
        <summary>
          <T atom={card.rawTitle} />
        </summary>
        <Rows lines={card.raw} />
      </details>
      {(card.origin || card.hint) && (
        <footer>
          {card.hint && (
            <p>
              <T atom={card.hint} />
            </p>
          )}
          {card.origin && (
            <p>
              <T atom={card.origin} />
            </p>
          )}
        </footer>
      )}
    </article>
  );
}

export function AuthTree({ node }: { node: TreeView }) {
  return (
    <div className="node">
      <TxCard card={node.card} />
      {node.inside && (
        <>
          <p className="inside">
            <T atom={node.inside} />
          </p>
          <ul className="tree">
            {node.children.map((child, i) => (
              <li key={i}>
                <AuthTree node={child} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function AuthEntry({ auth }: { auth: AuthView }) {
  const body = <AuthTree node={auth.tree} />;
  return (
    <section className="auth">
      <h3>
        <T atom={auth.title} />
      </h3>
      <Rows lines={auth.lines} />
      {auth.warnings.map((w, i) => (
        <p className="warning" key={i}>
          <T atom={w} />
        </p>
      ))}
      {auth.sameAsCall ? (
        <details>
          <summary>
            <T atom={auth.sameAsCall} />
          </summary>
          {body}
        </details>
      ) : (
        body
      )}
    </section>
  );
}

function Operation({ op }: { op: OperationView }) {
  return (
    <section className="operation">
      <h2>
        <T atom={op.title} />
      </h2>
      {op.warning && (
        <p className="warning">
          <T atom={op.warning} />
        </p>
      )}
      {op.json && (
        <pre>
          <T atom={op.json} />
        </pre>
      )}
      {op.invocation && (
        <>
          <h3>
            <T atom={op.invocationTitle!} />
          </h3>
          <TxCard card={op.invocation} />
        </>
      )}
      {op.auth.map((a, i) => (
        <AuthEntry key={i} auth={a} />
      ))}
      {op.noAuth && (
        <p className="muted">
          <T atom={op.noAuth} />
        </p>
      )}
    </section>
  );
}

export function Screen({ view }: { view: ScreenView }) {
  return (
    <CopyLabel value={view.copy.text}>
      <div className="screen">
        {view.example && (
          <p className="warning">
            <T atom={view.example} />
          </p>
        )}
        {view.warnings.map((w, i) => (
          <p className="warning" key={i}>
            <T atom={w} />
          </p>
        ))}
        {view.title && (
          <section className="tx">
            <h2>
              <T atom={view.title} />
            </h2>
            <Rows lines={view.lines} />
          </section>
        )}
        {view.operations.map((op, i) => (
          <Operation key={i} op={op} />
        ))}
        {view.auth.map((a, i) => (
          <AuthEntry key={i} auth={a} />
        ))}
      </div>
    </CopyLabel>
  );
}
