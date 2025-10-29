import React from 'react';

interface ReturnStatusTimelineProps {
  status: 'pending' | 'approved' | 'rejected' | 'processing' | 'completed';
  createdAt: string;
  approvedAt?: string;
  completedAt?: string;
  rejectedAt?: string;
}

export const ReturnStatusTimeline: React.FC<ReturnStatusTimelineProps> = ({
  status,
  createdAt,
  approvedAt,
  completedAt,
  rejectedAt
}) => {
  const steps = [
    { 
      key: 'pending', 
      label: 'Richiesta Inviata', 
      date: createdAt,
      icon: '📧',
      completed: true,
      current: status === 'pending'
    },
    { 
      key: 'approved', 
      label: 'Approvata', 
      date: approvedAt,
      icon: '✅',
      completed: ['approved', 'processing', 'completed'].includes(status),
      current: status === 'approved'
    },
    { 
      key: 'processing', 
      label: 'In Elaborazione', 
      date: completedAt,
      icon: '📦',
      completed: status === 'completed',
      current: status === 'processing'
    },
    { 
      key: 'completed', 
      label: 'Rimborso Completato', 
      date: completedAt,
      icon: '💰',
      completed: status === 'completed',
      current: status === 'completed'
    }
  ];

  // Filtra stessi step in base allo status
  const relevantSteps = steps.filter(step => {
    if (status === 'rejected') {
      return ['pending', 'rejected'].includes(step.key);
    }
    return true;
  });

  const rejectedStep = {
    key: 'rejected',
    label: 'Richiesta Rifiutata',
    date: rejectedAt,
    icon: '❌',
    completed: true,
    current: false,
    rejected: true
  };

  const displaySteps = status === 'rejected' 
    ? [...relevantSteps, rejectedStep]
    : relevantSteps;

  return (
    <div className="relative">
      {displaySteps.map((step, index) => {
        const isCompleted = step.completed;
        const isCurrent = step.current || (step.key === 'rejected' && status === 'rejected');
        const isRejected = 'rejected' in step && (step as any).rejected;

        return (
          <div key={step.key} className="relative flex items-start gap-4 pb-6 last:pb-0">
            {/* Timeline Line */}
            {index < displaySteps.length - 1 && (
              <div className="absolute left-[13px] top-8 h-full w-0.5 bg-gray-200" />
            )}

            {/* Icon/Circle */}
            <div className={`
              relative z-10 flex items-center justify-center w-8 h-8 rounded-full border-2 transition-colors
              ${isCompleted || isCurrent 
                ? isRejected 
                  ? 'bg-red-100 border-red-500' 
                  : 'bg-green-100 border-green-500'
                : 'bg-gray-100 border-gray-300'
              }
            `}>
              <span className={`text-sm ${isCurrent ? 'animate-pulse' : ''}`}>
                {step.icon}
              </span>
            </div>

            {/* Content */}
            <div className="flex-1 pb-1">
              <div className="flex items-center justify-between mb-1">
                <p className={`
                  font-medium
                  ${isCompleted || isCurrent ? 'text-gray-900' : 'text-gray-500'}
                  ${isRejected ? 'text-red-700' : ''}
                `}>
                  {step.label}
                </p>
                {step.date && (
                  <span className="text-sm text-gray-500">
                    {new Date(step.date).toLocaleDateString('it-IT', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                )}
              </div>
              {step.date && (
                <p className="text-sm text-gray-400">
                  {new Date(step.date).toLocaleTimeString('it-IT', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

