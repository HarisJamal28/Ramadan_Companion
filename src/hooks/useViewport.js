import { useEffect, useState } from 'react';

// Phones (and short landscape screens) get a full-screen gadget; larger screens get the pill.
const measure = () => {
  const vw = window.innerWidth, vh = window.innerHeight;
  if (vw <= 560 || vh < 560) return { mobile: true, W: vw, H: vh };
  return { mobile: false, W: Math.max(300, Math.min(400, vw - 56)), H: Math.max(520, Math.min(800, vh - 24)) };
};

export function useViewport() {
  const [size, setSize] = useState(measure);
  useEffect(() => {
    const on = () => setSize(measure());
    window.addEventListener('resize', on);
    window.addEventListener('orientationchange', on);
    return () => { window.removeEventListener('resize', on); window.removeEventListener('orientationchange', on); };
  }, []);
  return size;
}
