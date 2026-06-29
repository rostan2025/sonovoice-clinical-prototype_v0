import { useRef, useState } from "react";
import { X } from "lucide-react";
import { Button } from "./ui";

export function FloatingWindow({
  title,
  children,
  footer,
  onClose,
  wide = false
}: {
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);

  const move = (event: React.PointerEvent) => {
    if (!drag.current) return;
    setPosition({ x: event.clientX - drag.current.x, y: event.clientY - drag.current.y });
  };

  return (
    <div className="modal-scrim">
      <section className={`floating-window ${wide ? "wide" : ""}`} style={{ transform: `translate(${position.x}px, ${position.y}px)` }}>
        <div
          className="floating-title"
          onPointerDown={(event) => {
            drag.current = { x: event.clientX - position.x, y: event.clientY - position.y };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={move}
          onPointerUp={() => {
            drag.current = null;
          }}
        >
          <strong>{title}</strong>
          <button className="icon-button" onClick={onClose} aria-label={`Close ${title}`}>
            <X size={18} />
          </button>
        </div>
        <div className="floating-body">{children}</div>
        {footer && <div className="floating-footer">{footer}</div>}
      </section>
    </div>
  );
}

export function WindowFooter({ onClose }: { onClose: () => void }) {
  return (
    <>
      <Button onClick={onClose}>Cancel</Button>
      <Button variant="primary" onClick={onClose}>Save</Button>
    </>
  );
}
