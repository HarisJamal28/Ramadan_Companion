import { motion } from 'framer-motion';

const spring = { type: 'spring', stiffness: 500, damping: 18 };

// A single tasbeeh bead. `pop` makes it bounce in when it first mounts.
export default function Bead({ children, on, pop, onClick, className = '', ...rest }) {
  return (
    <motion.button
      className={`bead ${on ? 'on' : ''} ${className}`}
      onClick={onClick}
      initial={pop ? { scale: 0, rotate: -25 } : false}
      animate={{ scale: 1, rotate: 0 }}
      whileHover={{ scale: 1.07 }}
      whileTap={{ scale: 0.82 }}
      transition={spring}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
