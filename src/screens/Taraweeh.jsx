import Bead from '../components/Bead.jsx';
import Rail from '../components/Rail.jsx';
import Fit from '../components/Fit.jsx';
import CounterHeader from '../components/CounterHeader.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { playChime } from '../utils/sound.js';
import laillah from '../assets/images/Laillah.png';

// Fixed slots: the layout never changes, beads just fill in.
const GROUPS = [
  { name: 'Isha', steps: [4, 2] },
  { name: 'Taraweeh', steps: Array(10).fill(2) },
  { name: 'Witr', steps: [3] },
];
const STEPS = GROUPS.flatMap((g) => g.steps.map((n) => ({ n, group: g.name })));

export default function Taraweeh() {
  const [count, setCount] = useLocalStorage('rc.taraweeh', 0);
  const finished = count >= STEPS.length;
  const rakats = Math.max(0, (Math.min(count, 12) - 2) * 2);

  const tap = () => {
    if (finished) return setCount(0);
    setCount(count + 1);
    if (count + 1 === STEPS.length) playChime();
  };

  let idx = 0;
  return (
    <Fit>
      <CounterHeader img={laillah} imgKey="laillah" value={rakats} onReset={() => setCount(0)} onTap={tap}
        resetLabel="Reset Taraweeh" tapLabel="Count next set of rakats" />
      <p className="caption">
        {finished ? 'Complete! Tap to start again' : `Next: ${STEPS[count].n} rakats (${STEPS[count].group})`}
      </p>
      <div className="rails">
        {GROUPS.map((g) => (
          <div key={g.name} className="col">
            <span className="tag">{g.name}</span>
            <Rail>
              {g.steps.map((n) => {
                const i = idx++;
                return i < count
                  ? <Bead key={i} pop className="static">{n}</Bead>
                  : <span key={i} className="bead ghost">{n}</span>;
              })}
            </Rail>
          </div>
        ))}
      </div>
    </Fit>
  );
}
