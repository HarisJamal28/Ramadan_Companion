import Bead from '../components/Bead.jsx';
import Rail from '../components/Rail.jsx';
import Fit from '../components/Fit.jsx';
import CounterHeader from '../components/CounterHeader.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { playChime } from '../utils/sound.js';
import subhan from '../assets/images/SubhanAllah.png';
import hamd from '../assets/images/Alhamdulillah.png';
import akbar from '../assets/images/AllahuAkbar.png';

const PHASES = [
  { name: 'SubhanAllah', img: subhan, target: 33 },
  { name: 'Alhamdulillah', img: hamd, target: 33 },
  { name: 'Allahu Akbar', img: akbar, target: 34 },
];

export default function Tasbeeh() {
  const [{ phase, n }, setState] = useLocalStorage('rc.tasbeeh', { phase: 0, n: 0 });
  const cur = PHASES[phase];

  const tap = () => {
    if (n >= cur.target) { // phase finished -> next dhikr
      playChime();
      setState({ phase: (phase + 1) % PHASES.length, n: 0 });
    } else {
      setState({ phase, n: n + 1 });
    }
  };
  const reset = () => { playChime(); setState({ phase: 0, n: 0 }); };

  // 4 fixed strings: 10 + 10 + 10 + (3 or 4)
  const chunks = [10, 10, 10, cur.target - 30];

  return (
    <Fit>
      <CounterHeader img={cur.img} imgKey={phase} value={n} onReset={reset} onTap={tap}
        resetLabel="Reset Tasbeeh" tapLabel="Count" />
      <p className="caption">{cur.name} · {n} / {cur.target}</p>
      <div className="rails">
        {chunks.map((len, r) => (
          <Rail key={`${phase}-${r}`}>
            {Array.from({ length: len }, (_, b) => {
              const i = r * 10 + b;
              return i < n
                ? <Bead key={b} pop className="static">{i + 1}</Bead>
                : <span key={b} className="bead ghost">{i + 1}</span>;
            })}
          </Rail>
        ))}
      </div>
    </Fit>
  );
}
