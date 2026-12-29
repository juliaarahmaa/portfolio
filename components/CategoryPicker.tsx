"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { DesktopIcon, type DesktopSymbol } from "./DesktopArt";

type PickerProps<T extends string> = {
  label: string;
  value: T;
  items: readonly T[];
  select: (item: T) => void;
  title?: string;
  icon?: DesktopSymbol;
  format?: (item: T) => string;
};

export function CategoryPicker<T extends string>({
  label,
  value,
  items,
  select,
  title,
  icon,
  format = (item) => item,
}: PickerProps<T>) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const group = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const options = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!expanded) return;
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !group.current?.contains(event.target))
        setExpanded(false);
    }
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [expanded]);

  function close() {
    setExpanded(false);
    trigger.current?.focus({ preventScroll: true });
  }
  function navigate(e: KeyboardEvent) {
    if (e.key === "Escape" && expanded) {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const buttons = Array.from(options.current!.querySelectorAll("button"));
    const pos = buttons.findIndex((b) => b === document.activeElement);
    let next = pos < 0 ? items.indexOf(value) : pos + (e.key === "ArrowUp" ? -1 : 1);
    if (e.key === "Home") next = 0;
    if (e.key === "End") next = buttons.length - 1;
    setExpanded(true);
    requestAnimationFrame(() => buttons[(next + buttons.length) % buttons.length].focus());
  }

  return (
    <div
      className={"picker" + (icon ? " sort-picker" : "")}
      ref={group}
      onKeyDown={navigate}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
      }}
    >
      <button
        ref={trigger}
        aria-label={label + ", " + format(value)}
        aria-controls={id}
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        {icon && <DesktopIcon name={icon} />}
        <span>{title ?? format(value)}</span>
        {!title && <DesktopIcon name="down" />}
      </button>
      <div
        className="options"
        id={id}
        ref={options}
        inert={!expanded}
        role="group"
        aria-label={label}
      >
        {items.map((item) => (
          <button
            key={item}
            aria-pressed={item === value}
            onClick={() => {
              close();
              select(item);
            }}
          >
            <DesktopIcon name="check" />
            {format(item)}
          </button>
        ))}
      </div>
    </div>
  );
}
