import { motion } from 'framer-motion';

const steps = [
  { key: 'pending', label: 'Order Placed', icon: '📦' },
  { key: 'accepted', label: 'Agent Assigned', icon: '🧑‍✈️' },
  { key: 'picked_up', label: 'Picked Up', icon: '📤' },
  { key: 'in_transit', label: 'In Transit', icon: '🚴' },
  { key: 'delivered', label: 'Delivered', icon: '✅' },
];

const stepIndex = (status: string) => {
  if (status === 'rejected' || status === 'cancelled') return -1;
  return steps.findIndex((s) => s.key === status);
};

const OrderTimeline = ({ status }: { status: string }) => {
  const currentIndex = stepIndex(status);
  const isTerminated = currentIndex === -1;

  if (isTerminated) {
    return (
      <div className="flex items-center gap-2 text-sm text-red-600 font-medium">
        <span>❌</span> Order {status}
      </div>
    );
  }

  return (
    <div className="relative pl-2">
      {steps.map((step, i) => {
        const isComplete = i < currentIndex;
        const isActive = i === currentIndex;
        const isLast = i === steps.length - 1;

        return (
          <div key={step.key} className="relative flex gap-4 pb-8 last:pb-0">
            {!isLast && (
              <div className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-800 overflow-hidden">
                <motion.div
                  className="w-full bg-brand-600"
                  initial={{ height: 0 }}
                  animate={{ height: isComplete ? '100%' : '0%' }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
            )}

            <motion.div
              className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 ${
                isComplete || isActive
                  ? 'bg-brand-600 text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-400'
              }`}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: i * 0.08, type: 'spring', stiffness: 300, damping: 20 }}
            >
              {isActive ? (
                <motion.span
                  animate={{ scale: [1, 1.15, 1] }}
                  transition={{ repeat: Infinity, duration: 1.4 }}
                >
                  {step.icon}
                </motion.span>
              ) : (
                step.icon
              )}
              {isActive && (
                <motion.span
                  className="absolute inset-0 rounded-full border-2 border-brand-400"
                  animate={{ scale: [1, 1.6], opacity: [0.6, 0] }}
                  transition={{ repeat: Infinity, duration: 1.4 }}
                />
              )}
            </motion.div>

            <div className="pt-1">
              <p
                className={`text-sm font-medium ${
                  isComplete || isActive ? 'text-gray-900 dark:text-gray-100' : 'text-gray-400'
                }`}
              >
                {step.label}
              </p>
              {isActive && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-brand-600 mt-0.5"
                >
                  In progress...
                </motion.p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default OrderTimeline;
