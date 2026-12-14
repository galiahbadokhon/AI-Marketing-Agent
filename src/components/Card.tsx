import type { FormEvent, ReactNode } from "react";

/**
 * Card — Design System §04 (owner: Galiah).
 * White, 1px border, radius-lg, shadow-card, 20px padding, optional title and action.
 */
export function Card({ title, sub, action, footer, children, flush, className, onSubmit }: {
  title?: ReactNode; sub?: ReactNode; action?: ReactNode; footer?: ReactNode; children?: ReactNode;
  /** no inner padding (tables, custom layouts) */
  flush?: boolean;
  className?: string;
  /** render the card as a <form> */
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
}) {
  const inner = (
    <>
      {(title || action) && (
        <div className="card-head">
          <div>
            {title && <h2 className="h2">{title}</h2>}
            {sub && <p className="body muted">{sub}</p>}
          </div>
          {action}
        </div>
      )}
      {flush ? children : <div className={title || action ? "card-body" : "card-pad"}>{children}</div>}
      {footer && <div className="card-foot">{footer}</div>}
    </>
  );
  if (onSubmit) return <form className={`card ${className ?? ""}`} onSubmit={(e) => { e.preventDefault(); onSubmit(e); }} noValidate>{inner}</form>;
  return <div className={`card ${className ?? ""}`}>{inner}</div>;
}
