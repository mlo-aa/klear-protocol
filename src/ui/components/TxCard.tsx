// TxCard, StatusBadge, FieldRow, AuthTree.  DESIGN: Emilio
import type { AuthView, CardView, Line, OperationView, ScreenView, TreeView } from "../../view/model";
import { T, Value } from "./Atoms";

export function FieldRow({ line }: { line: Line }) {
  return (
    <div className="row">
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

const Rows = ({ lines }: { lines: Line[] }) => (
  <dl>
    {lines.map((line, i) => (
      <FieldRow key={i} line={line} />
    ))}
  </dl>
);

export function StatusBadge({ card }: { card: CardView }) {
  return (
    <p className={`badge badge-${card.state}`}>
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
      <StatusBadge card={card} />
      {card.intent && (
        <h3 className="intent">
          <T atom={card.intent} />
        </h3>
      )}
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
      <Rows lines={card.lines} />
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
  );
}
