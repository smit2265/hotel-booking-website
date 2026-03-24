import { motion } from 'framer-motion';
import { useState } from 'react';

const AnimatedCard = ({ 
  children, 
  className = '',
  delay = 0,
  hoverScale = 1.02,
  hoverY = -8,
  glowColor = 'rgba(99,102,241,0.15)'
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ 
        duration: 0.6, 
        delay,
        ease: [0.22, 1, 0.36, 1]
      }}
      whileHover={{ 
        scale: hoverScale, 
        y: hoverY,
        transition: { duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      style={{
        boxShadow: isHovered 
          ? `0 25px 50px -12px ${glowColor}, 0 12px 24px -8px rgba(0,0,0,0.1)`
          : '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.05)'
      }}
    >
      {/* Shine effect overlay */}
      <motion.div
        className="absolute inset-0 rounded-inherit pointer-events-none overflow-hidden"
        style={{ borderRadius: 'inherit' }}
      >
        <motion.div
          className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          initial={{ x: '-100%' }}
          animate={{ x: isHovered ? '100%' : '-100%' }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        />
      </motion.div>
      
      {children}
    </motion.div>
  );
};

export default AnimatedCard;
