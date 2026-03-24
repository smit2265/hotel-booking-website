import { motion } from 'framer-motion';

const Skeleton = ({ 
  width = '100%', 
  height = '20px', 
  borderRadius = '8px',
  className = '' 
}) => {
  return (
    <motion.div
      className={`skeleton-wave ${className}`}
      style={{ width, height, borderRadius }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    />
  );
};

export const SkeletonCard = ({ className = '' }) => (
  <div className={`bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10 ${className}`}>
    <div className="flex items-center gap-4 mb-4">
      <Skeleton width="60px" height="60px" borderRadius="50%" />
      <div className="flex-1">
        <Skeleton width="70%" height="20px" className="mb-2" />
        <Skeleton width="50%" height="14px" />
      </div>
    </div>
    <Skeleton width="100%" height="100px" borderRadius="12px" className="mb-4" />
    <div className="flex gap-2">
      <Skeleton width="30%" height="36px" borderRadius="8px" />
      <Skeleton width="30%" height="36px" borderRadius="8px" />
    </div>
  </div>
);

export const SkeletonStats = ({ count = 4 }) => (
  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
        <Skeleton width="40px" height="40px" borderRadius="10px" className="mb-3" />
        <Skeleton width="60%" height="28px" className="mb-2" />
        <Skeleton width="40%" height="14px" />
      </div>
    ))}
  </div>
);

export const SkeletonTable = ({ rows = 5 }) => (
  <div className="bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden">
    <div className="p-4 border-b border-white/10">
      <div className="flex gap-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} width={`${15 + Math.random() * 10}%`} height="16px" />
        ))}
      </div>
    </div>
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="p-4 border-b border-white/5 flex gap-4 items-center">
        <Skeleton width="40px" height="40px" borderRadius="50%" />
        <div className="flex-1 flex gap-4">
          <Skeleton width="20%" height="16px" />
          <Skeleton width="15%" height="16px" />
          <Skeleton width="15%" height="16px" />
          <Skeleton width="15%" height="16px" />
          <Skeleton width="15%" height="16px" />
          <Skeleton width="10%" height="16px" />
        </div>
      </div>
    ))}
  </div>
);

export default Skeleton;
