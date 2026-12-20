import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { FaBookQuran, FaHandsPraying, FaPersonPraying, FaMosque } from 'react-icons/fa6';
import Siparah from './screens/Siparah.jsx';
import Taraweeh from './screens/Taraweeh.jsx';
import Tasbeeh from './screens/Tasbeeh.jsx';
import Prayers from './screens/Prayers.jsx';
import { useViewport } from './hooks/useViewport.js';
import { Ribbon, SubRibbon } from './components/Ribbon.jsx';

const SCREENS = [
  { id: 'siparah', title: 'Siparah Tracker', label: 'Siparah tracker', Icon: FaBookQuran, Comp: Siparah },
  { id: 'taraweeh', title: 'Taraweeh Counter', label: 'Taraweeh counter', Icon: FaHandsPraying, Comp: Taraweeh },
  { id: 'tasbeeh', title: 'Tasbeeh Counter', label: 'Tasbeeh counter', Icon: FaPersonPraying, Comp: Tasbeeh },
  { id: 'prayers', title: 'Prayers', label: 'Prayers', Icon: FaMosque, Comp: Prayers },
];
const pop = { type: 'spring', stiffness: 380, damping: 12 };

export default function App() {
  const { W, H, mobile } = useViewport();
  const OUT = mobile ? 0 : 18; // ribbon overhang (pill only)
  const R = mobile ? 0 : 64;   // corner radius: full screen on phones
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [grown, setGrown] = useState(reduced);
  const [active, setActive] = useState(0);
  const [angle, setAngle] = useState(0);
  const [sw, setSw] = useState(W - 44);
  const stageRef = useRef(null);

  // measure the real stage width so the cube faces always line up
  useEffect(() => {
    const el = stageRef.current;
    if (!grown || !el) return;
    const ro = new ResizeObserver(() => setSw(el.clientWidth));
    ro.observe(el);
    setSw(el.clientWidth);
    return () => ro.disconnect();
  }, [grown]);

  const goTo = (i) => {
    if (i === active) return;
    const base = -i * 90;
    setAngle(base + 360 * Math.round((angle - base) / 360)); // shortest way round the cube
    setActive(i);
  };

  // dot -> anticipation squash -> stretch up -> wide overshoot -> settle
  const intro = {
    width: [64, 64, 86, 50, W * 1.05, W * 0.985, W],
    height: [64, 64, 44, H * 1.04, H * 0.97, H * 1.01, H],
    scale: [0, 1.15, 1, 1, 1, 1, 1],
    borderRadius: mobile ? [64, 64, 64, 64, 56, 28, 0] : [64, 64, 64, 64, 64, 64, 64],
  };
  const introT = {
    duration: 1.9,
    times: [0, 0.14, 0.3, 0.46, 0.7, 0.86, 1],
    ease: ['easeOut', 'easeInOut', 'circIn', 'easeOut', 'easeInOut', 'easeOut'],
  };
  const final = { width: W, height: H, scale: 1, borderRadius: R };

  return (
    <motion.div
      className={`pill ${mobile ? 'full' : ''}`}
      initial={grown ? final : { width: 64, height: 64, scale: 0, borderRadius: 64 }}
      animate={grown ? final : intro}
      transition={grown ? { duration: 0 } : introT}
      onAnimationComplete={() => setGrown(true)}
    >
      {grown && (
        <div className="pill-inner" style={{ '--rw': `${W + OUT * 2}px`, '--out': `${OUT}px` }}>
          {H >= 560 && (
            <Ribbon className="title" initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 11 }}>
              Your Ramadan Companion
            </Ribbon>
          )}

          <nav>
            {SCREENS.map(({ id, label, Icon }, i) => (
              <motion.button key={id} className={`nav-btn ${i === active ? 'on' : ''}`} onClick={() => goTo(i)}
                aria-label={label} title={label}
                initial={{ scale: 0, y: 20 }} animate={{ scale: 1, y: 0 }}
                transition={{ ...pop, delay: 0.3 + i * 0.1 }} whileHover={{ scale: 1.12 }} whileTap={{ scale: 0.8 }}>
                <Icon />
              </motion.button>
            ))}
          </nav>

          <SubRibbon title={SCREENS[active].title} initial={{ scaleX: 0, opacity: 0 }} animate={{ scaleX: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 12, delay: 0.65 }} />

          <motion.div ref={stageRef} className="stage" style={{ '--sw': `${sw}px` }}
            initial={{ opacity: 0, y: 30, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...pop, delay: 0.9 }}>
            <motion.div className="cube" style={{ z: -sw / 2 }} animate={{ rotateY: angle }}
              transition={{ type: 'spring', stiffness: 120, damping: 17 }}>
              {SCREENS.map(({ id, Comp }, i) => (
                <div key={id} className="face" aria-hidden={i !== active}
                  inert={i === active ? undefined : ''}
                  style={{ transform: `rotateY(${i * 90}deg) translateZ(${sw / 2}px)` }}>
                  <Comp />
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
