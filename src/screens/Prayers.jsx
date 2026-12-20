import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaGear, FaMosque, FaHouse, FaClockRotateLeft, FaLock } from 'react-icons/fa6';
import Rail from '../components/Rail.jsx';
import Fit from '../components/Fit.jsx';
import History from './History.jsx';
import { useLocalStorage } from '../hooks/useLocalStorage.js';
import { PRAYERS } from '../utils/prayers.js';
import { addDays, fmtDay, fmtShort, startOfWeek, toKey } from '../utils/dates.js';

const spring = { type: 'spring', stiffness: 420, damping: 15 };
const PLACE = {
  mosque: { Icon: FaMosque, label: 'At Mosque' },
  home: { Icon: FaHouse, label: 'At Home' },
};

export default function Prayers() {
  // log shape: { "2026-12-20": { fajr: "home", zuhr: "mosque", ... } }
  const [log, setLog] = useLocalStorage('rc.prayers', {});
  const [mode, setMode] = useLocalStorage('rc.prayerPlace', 'mosque');
  const [flips, setFlips] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const [today, setToday] = useState(() => new Date());

  // keep "today" correct if the app stays open past midnight
  useEffect(() => {
    const tick = () => setToday(new Date());
    const t = setInterval(tick, 60000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', tick); };
  }, []);

  const todayKey = toKey(today);
  const yesterday = addDays(today, -1);
  const yesterdayKey = toKey(yesterday);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startOfWeek(today), i));
  // On Mondays, yesterday (last Sunday) belongs to the previous week, so show it on top.
  const rows = today.getDay() === 1 ? [yesterday, ...weekDays] : weekDays;
  const weekDone = weekDays.reduce((s, d) => s + Object.keys(log[toKey(d)] || {}).length, 0);

  const toggleMode = () => { setMode(mode === 'mosque' ? 'home' : 'mosque'); setFlips((f) => f + 1); };

  // Only today and yesterday can be logged.
  // empty -> mark with current place | same place -> clear | other place -> switch place
  const press = (key, id) => {
    if (key !== todayKey && key !== yesterdayKey) return;
    setLog((prev) => {
      const day = { ...(prev[key] || {}) };
      if (day[id] === mode) delete day[id]; else day[id] = mode;
      const next = { ...prev };
      if (Object.keys(day).length) next[key] = day; else delete next[key];
      return next;
    });
  };

  const Place = PLACE[mode];

  return (
    <div className="prayers">
      <Fit>
        <div className="toolbar">
          <motion.button className="coin green" onClick={toggleMode} aria-label="Switch between mosque and home"
            whileTap={{ scale: 0.85 }} transition={spring}>
            <motion.span style={{ display: 'grid' }} animate={{ rotate: flips * 180 }}
              transition={{ type: 'spring', stiffness: 160, damping: 11 }}>
              <FaGear />
            </motion.span>
          </motion.button>
          <div className="place">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={mode} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
                exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.18 }}>
                <Place.Icon /> {Place.label}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="weektotal">{weekDone}/35</div>
        </div>

        <div className="phead">
          <span className="gutter" />
          <div className="pcols">
            {PRAYERS.map(({ id, label, Icon }) => (
              <div key={id} className="pcol"><Icon /><span>{label}</span></div>
            ))}
          </div>
        </div>

        {rows.map((d, di) => {
          const key = toKey(d);
          const rec = log[key] || {};
          const state = key > todayKey ? 'future' : key === todayKey || key === yesterdayKey ? 'open' : 'locked';
          return (
            <motion.section key={key} className={`day ${state}`}
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * di }}>
              <div className={`day-tag ${key === todayKey ? 'today' : ''}`} title={fmtDay(d)}>
                <span className="dn">{d.toLocaleDateString('en-GB', { weekday: 'short' })}{state === 'locked' && <FaLock />}</span>
                <small>{fmtShort(d)}</small>
              </div>
              <Rail horizontal>
                {PRAYERS.map(({ id, label, Icon }) => {
                  const where = rec[id];
                  const Badge = where === 'home' ? FaHouse : FaMosque;
                  return (
                    <motion.button key={id} className={`pbead ${where ? 'on' : ''}`} disabled={state !== 'open'}
                      onClick={() => press(key, id)} aria-label={`${label} on ${fmtDay(d)}`}
                      whileTap={state === 'open' ? { scale: 0.8 } : undefined} transition={spring}>
                      <motion.span key={where || 'none'} className="pi" initial={{ scale: 0.4, rotate: -25 }}
                        animate={{ scale: 1, rotate: 0 }} transition={spring}>
                        <Icon />
                      </motion.span>
                      {where && (
                        <motion.i className="badge" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={spring}>
                          <Badge />
                        </motion.i>
                      )}
                    </motion.button>
                  );
                })}
              </Rail>
            </motion.section>
          );
        })}

        <div className="footer">
          <motion.button className="history-btn" onClick={() => setShowHistory(true)}
            whileTap={{ scale: 0.92 }} transition={spring}>
            <FaClockRotateLeft /> History
          </motion.button>
        </div>
      </Fit>

      <AnimatePresence>
        {showHistory && <History log={log} onClose={() => setShowHistory(false)} />}
      </AnimatePresence>
    </div>
  );
}
