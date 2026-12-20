import { useEffect, useState } from 'react';
import Bead from '../components/Bead.jsx';
import Rail from '../components/Rail.jsx';
import Fit from '../components/Fit.jsx';
import bismillah from '../assets/images/bismillah.png';

// Same keys as the original app, so existing progress carries over.
const KEY = (n) => `button-${n}-color`;
const load = () => Array.from({ length: 30 }, (_, i) => {
  try { return localStorage.getItem(KEY(i + 1)) === 'green'; } catch { return false; }
});

export default function Siparah() {
  const [done, setDone] = useState(load);

  useEffect(() => {
    try { done.forEach((d, i) => localStorage.setItem(KEY(i + 1), d ? 'green' : 'white')); } catch { /* ignore */ }
  }, [done]);

  const toggle = (i) => setDone((p) => p.map((v, idx) => (idx === i ? !v : v)));

  return (
    <Fit>
      <img className="bismillah" src={bismillah} alt="Bismillah" />
      <p className="caption">{done.filter(Boolean).length} / 30 completed</p>
      <div className="rails">
        {[0, 1, 2].map((c) => (
          <Rail key={c}>
            {Array.from({ length: 10 }, (_, r) => {
              const i = c * 10 + r;
              return <Bead key={i} on={done[i]} onClick={() => toggle(i)}>{i + 1}</Bead>;
            })}
          </Rail>
        ))}
      </div>
    </Fit>
  );
}
