import { AnimatePresence, motion } from 'framer-motion';

// Folded ribbon banner that overhangs the pill. Pass `swapKey` to animate text changes.
export function Ribbon({ children, className = '', ...rest }) {
  return <motion.h1 className={`ribbon ${className}`} {...rest}><span className="ribbon-text">{children}</span></motion.h1>;
}

export function SubRibbon({ title, ...rest }) {
  return (
    <motion.h2 className="ribbon sub" {...rest}>
      <span className="ribbon-text">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={title} style={{ display: 'block' }}
            initial={{ y: 26, opacity: 0, rotateX: -70 }} animate={{ y: 0, opacity: 1, rotateX: 0 }}
            exit={{ y: -26, opacity: 0, rotateX: 70 }} transition={{ duration: 0.2 }}>
            {title}
          </motion.span>
        </AnimatePresence>
      </span>
    </motion.h2>
  );
}
