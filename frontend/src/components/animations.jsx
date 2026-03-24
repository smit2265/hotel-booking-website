import { motion } from 'framer-motion';

export const PageTransition = ({ children, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -20 }}
    transition={{ duration: 0.5, delay, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
);

export const StaggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3,
    },
  },
};

export const StaggerItem = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 12,
    },
  },
};

export const ScaleIn = ({ children, className = '' }) => (
  <motion.div
    initial={{ scale: 0.8, opacity: 0 }}
    animate={{ scale: 1, opacity: 1 }}
    transition={{ duration: 0.4, type: 'spring' }}
    className={className}
  >
    {children}
  </motion.div>
);

export const FadeIn = ({ children, className = '', direction = 'up' }) => {
  const directions = {
    up: { y: 40 },
    down: { y: -40 },
    left: { x: 40 },
    right: { x: -40 },
  };

  return (
    <motion.div
      initial={{ opacity: 0, ...directions[direction] }}
      animate={{ opacity: 1, ...directions[direction] }}
      transition={{ duration: 0.6, type: 'spring' }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const RotateIn = ({ children, className = '' }) => (
  <motion.div
    initial={{ rotate: -10, scale: 0.9, opacity: 0 }}
    animate={{ rotate: 0, scale: 1, opacity: 1 }}
    transition={{ duration: 0.5, type: 'spring' }}
    className={className}
  >
    {children}
  </motion.div>
);
