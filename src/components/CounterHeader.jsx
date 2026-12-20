import { AnimatePresence, motion } from 'framer-motion';
import { FaRotate } from 'react-icons/fa6';

const spring = { type: 'spring', stiffness: 450, damping: 16 };

// Reset coin | calligraphy | tap coin  (shared by Taraweeh + Tasbeeh)
export default function CounterHeader({ img, imgKey, onReset, onTap, value, resetLabel, tapLabel }) {
  return (
    <div className="counter-head">
      <motion.button className="coin white" onClick={onReset} aria-label={resetLabel}
        whileTap={{ scale: 0.85, rotate: -200 }} transition={spring}>
        <FaRotate />
      </motion.button>
      <div className="hero">
        <AnimatePresence mode="wait">
          <motion.img key={imgKey} src={img} alt=""
            initial={{ scale: 0.4, opacity: 0, y: 8 }} animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.6, opacity: 0 }} transition={{ type: 'spring', stiffness: 300, damping: 14 }} />
        </AnimatePresence>
      </div>
      <motion.button className="coin green" onClick={onTap} aria-label={tapLabel}
        whileTap={{ scale: 0.8 }} transition={spring}>
        <motion.span key={value} initial={{ scale: 1.7 }} animate={{ scale: 1 }} transition={spring}>
          {value}
        </motion.span>
      </motion.button>
    </div>
  );
}
