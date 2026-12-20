import { Fragment, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FaArrowLeft, FaMosque, FaHouse, FaChevronLeft, FaChevronRight } from 'react-icons/fa6';
import { PRAYERS } from '../utils/prayers.js';
import { addDays, fmtShort, fromKey, startOfWeek, toKey } from '../utils/dates.js';

const spring = { type: 'spring', stiffness: 380, damping: 26 };
const count = (rec) => Object.keys(rec || {}).length;

function WeekCard({ start, log, i }) {
  const days = Array.from({ length: 7 }, (_, k) => addDays(start, k));
  const done = days.reduce((s, d) => s + count(log[toKey(d)]), 0);
  return (
    <motion.div className="hcard" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, delay: Math.min(i, 6) * 0.05 }}>
      <div className="hcard-head"><span>{fmtShort(start)} – {fmtShort(days[6])}</span><b>{done}/35</b></div>
      <div className="matrix">
        <span />
        {'MTWTFSS'.split('').map((l, k) => <span key={k} className="dl">{l}</span>)}
        {PRAYERS.map(({ id, Icon }) => (
          <Fragment key={id}>
            <span className="pi"><Icon /></span>
            {days.map((d) => {
              const v = (log[toKey(d)] || {})[id];
              return (
                <span key={toKey(d)} className={`cell ${v ? 'on' : ''}`}>
                  {v === 'mosque' ? <FaMosque /> : v === 'home' ? <FaHouse /> : null}
                </span>
              );
            })}
          </Fragment>
        ))}
      </div>
    </motion.div>
  );
}

function MonthCard({ first, log, today, earliest, i }) {
  const y = first.getFullYear(), m = first.getMonth();
  const dim = new Date(y, m + 1, 0).getDate();
  const current = y === today.getFullYear() && m === today.getMonth();
  const last = current ? today.getDate() : dim;
  const startDay = earliest.getFullYear() === y && earliest.getMonth() === m ? earliest.getDate() : 1;
  let done = 0, mosque = 0, home = 0;
  for (let d = 1; d <= dim; d++) {
    const rec = log[toKey(new Date(y, m, d))] || {};
    done += count(rec);
    Object.values(rec).forEach((v) => (v === 'mosque' ? mosque++ : home++));
  }
  const lead = (first.getDay() + 6) % 7;
  return (
    <motion.div className="hcard" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, delay: Math.min(i, 6) * 0.05 }}>
      <div className="hcard-head">
        <span>{first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span>
        <b>{done}/{(last - startDay + 1) * 5}</b>
      </div>
      <div className="mstats"><span><FaMosque /> {mosque}</span><span><FaHouse /> {home}</span></div>
      <div className="cal">
        {'MTWTFSS'.split('').map((l, k) => <span key={k} className="dl">{l}</span>)}
        {Array.from({ length: lead }, (_, k) => <span key={`b${k}`} />)}
        {Array.from({ length: dim }, (_, k) => {
          const date = new Date(y, m, k + 1);
          const rec = log[toKey(date)] || {};
          return (
            <div key={k} className={`day-cell ${date > today ? 'future' : ''}`}>
              <small>{k + 1}</small>
              <div className="dots">
                {PRAYERS.map((p) => <i key={p.id} className={rec[p.id] ? 'on' : ''} />)}
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function YearView({ log, today }) {
  const cy = today.getFullYear();
  const keys = Object.keys(log).sort();
  const firstYear = keys.length ? fromKey(keys[0]).getFullYear() : cy;
  const [year, setYear] = useState(cy);
  let total = 0, mosque = 0, home = 0, perfect = 0;
  const months = Array.from({ length: 12 }, (_, m) => {
    const dim = new Date(year, m + 1, 0).getDate();
    const lead = (new Date(year, m, 1).getDay() + 6) % 7;
    const days = Array.from({ length: dim }, (_, d) => {
      const date = new Date(year, m, d + 1);
      const rec = log[toKey(date)] || {};
      const n = count(rec);
      total += n;
      Object.values(rec).forEach((v) => (v === 'mosque' ? mosque++ : home++));
      if (n === 5) perfect++;
      return { n, future: date > today };
    });
    return { m, lead, days };
  });

  return (
    <div className="year">
      <div className="yhead">
        <button disabled={year <= firstYear} onClick={() => setYear(year - 1)} aria-label="Previous year"><FaChevronLeft /></button>
        <b>{year}</b>
        <button disabled={year >= cy} onClick={() => setYear(year + 1)} aria-label="Next year"><FaChevronRight /></button>
      </div>
      <div className="ystats">
        <span><b>{total}</b> prayers</span>
        <span><FaMosque /> {mosque}</span>
        <span><FaHouse /> {home}</span>
        <span><b>{perfect}</b> full days</span>
      </div>
      <div className="ygrid">
        {months.map(({ m, lead, days }) => (
          <div key={m} className="ymonth">
            <span className="ml">{MONTHS[m]}</span>
            <div className="ycal">
              {Array.from({ length: lead }, (_, k) => <span key={`b${k}`} />)}
              {days.map((d, k) => (
                <i key={k} className={`yd ${d.n === 5 ? 'full' : d.n > 0 ? 'part' : ''} ${d.future ? 'future' : ''}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="ylegend">
        <i className="yd" /> Missed <i className="yd part" /> Some <i className="yd full" /> All five
      </div>
    </div>
  );
}

export default function History({ log, onClose }) {
  const [tab, setTab] = useState('weeks');
  const today = useMemo(() => new Date(), []);

  const { weeks, months, earliest } = useMemo(() => {
    const keys = Object.keys(log).sort();
    const earliest = keys.length ? fromKey(keys[0]) : today;
    const weeks = [];
    for (let w = startOfWeek(today); w >= startOfWeek(earliest); w = addDays(w, -7)) weeks.push(w);
    const months = [];
    for (let m = new Date(today.getFullYear(), today.getMonth(), 1);
      m >= new Date(earliest.getFullYear(), earliest.getMonth(), 1);
      m = new Date(m.getFullYear(), m.getMonth() - 1, 1)) months.push(m);
    return { weeks, months, earliest };
  }, [log, today]);

  return (
    <motion.div className="history" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}>
      <div className="history-top">
        <motion.button className="coin white" onClick={onClose} aria-label="Back" whileTap={{ scale: 0.85 }}>
          <FaArrowLeft />
        </motion.button>
        <h2 className="banner">History</h2>
      </div>
      <div className="tabs">
        {['weeks', 'months', 'year'].map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {tab === t && <motion.span layoutId="tabpill" className="tabpill" transition={spring} />}
            <span className="tablabel">{t}</span>
          </button>
        ))}
      </div>
      {tab !== 'year' && <div className="legend"><i className="dot on" /> Prayed (mosque / home) <i className="dot" /> Missed</div>}
      <div className="hscroll">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}>
            {tab === 'year' ? <YearView log={log} today={today} />
              : tab === 'weeks'
              ? weeks.map((w, i) => <WeekCard key={toKey(w)} start={w} log={log} i={i} />)
              : months.map((m, i) => <MonthCard key={toKey(m)} first={m} log={log} today={today} earliest={earliest} i={i} />)}
          </motion.div>
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
