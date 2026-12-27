"use client";

import { useId, useState, type ReactNode } from "react";

type Entry = { title: string; body: ReactNode };

export function SmoothDetails({
  items,
  firstOpen = false,
}: {
  items: Entry[];
  firstOpen?: boolean;
}) {
  const [active, setActive] = useState(firstOpen ? 0 : -1);
  const prefix = useId();
  return (
    <div className="accordion">
      {items.map(({ title, body }, i) => {
        const open = i === active;
        const id = prefix + i;
        return (
          <div className="fold" key={title}>
            <button
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setActive((current) => (current === i ? -1 : i))}
            >
              {title}
            </button>
            <div className="fold-body" id={id} inert={!open}>
              <div>{body}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
