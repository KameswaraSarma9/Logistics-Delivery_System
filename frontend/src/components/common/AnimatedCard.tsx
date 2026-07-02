import { motion } from 'framer-motion';
import { ReactNode } from 'react';

interface AnimatedCardProps {
  children: ReactNode;
  index?: number;
  className?: string;
  onClick?: () => void;
}

// Wraps any card content with a staggered fade+slide-in entrance and a
// subtle lift-on-hover, used across dashboard stat cards and list rows.
const AnimatedCard = ({ children, index = 0, className = '', onClick }: AnimatedCardProps) => (
  <motion.div
    className={`card ${onClick ? 'cursor-pointer' : ''} ${className}`}
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, delay: index * 0.05, ease: 'easeOut' }}
    whileHover={{ y: -3, boxShadow: '0 8px 20px rgba(0,0,0,0.06)' }}
    onClick={onClick}
  >
    {children}
  </motion.div>
);

export default AnimatedCard;
