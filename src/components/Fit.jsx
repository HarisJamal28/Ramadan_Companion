import { useLayoutEffect, useRef, useState } from 'react';

// Scales content down (never up) so it fits the space it is given, with no scrolling.
// Safety net: if it would need to shrink below `minScale` (tiny/landscape screens),
// it stops shrinking and becomes scrollable so nothing is ever unreachable.
export default function Fit({ children, minScale = 0.66 }) {
  const outer = useRef(null);
  const inner = useRef(null);
  const [m, setM] = useState({ s: 1, h: 0 });

  useLayoutEffect(() => {
    const calc = () => {
      const o = outer.current, i = inner.current;
      if (!o || !i || !i.offsetHeight) return;
      const h = i.offsetHeight;
      const s = Math.max(minScale, Math.min(1, o.clientHeight / h, o.clientWidth / (i.scrollWidth || i.offsetWidth)));
      setM((p) => (Math.abs(p.s - s) < 0.001 && p.h === h ? p : { s, h }));
    };
    calc();
    const ro = new ResizeObserver(calc);
    ro.observe(outer.current);
    ro.observe(inner.current);
    return () => ro.disconnect();
  }, [minScale]);

  return (
    <div ref={outer} className="fit">
      <div className="fit-box" style={{ height: m.h ? m.h * m.s : 'auto' }}>
        <div ref={inner} className="fit-inner" style={{ transform: `scale(${m.s})` }}>{children}</div>
      </div>
    </div>
  );
}
