import React from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface PasswordStrengthMeterProps {
  password: string;
}

interface StrengthConfig {
  label: string;
  color: string;
  bgColor: string;
  icon: React.ElementType;
  requirements: {
    text: string;
    test: (pwd: string) => boolean;
  }[];
}

const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  const getPasswordStrength = (pwd: string): StrengthConfig => {
    if (!pwd) {
      return {
        label: '',
        color: 'text-white/50',
        bgColor: 'bg-white/10',
        icon: AlertCircle,
        requirements: [
          { text: 'Minimo 8 caratteri', test: (p) => p.length >= 8 },
          { text: 'Una lettera maiuscola', test: (p) => /[A-Z]/.test(p) },
          { text: 'Una lettera minuscola', test: (p) => /[a-z]/.test(p) },
          { text: 'Un numero', test: (p) => /[0-9]/.test(p) },
          { text: 'Un carattere speciale', test: (p) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
        ]
      };
    }

    const requirements = [
      { text: 'Minimo 8 caratteri', test: (p) => p.length >= 8 },
      { text: 'Una lettera maiuscola', test: (p) => /[A-Z]/.test(p) },
      { text: 'Una lettera minuscola', test: (p) => /[a-z]/.test(p) },
      { text: 'Un numero', test: (p) => /[0-9]/.test(p) },
      { text: 'Un carattere speciale', test: (p) => /[!@#$%^&*(),.?":{}|<>]/.test(p) },
    ];

    const passedRequirements = requirements.filter(req => req.test(pwd)).length;
    const totalRequirements = requirements.length;
    const strength = (passedRequirements / totalRequirements) * 100;

    if (strength < 40) {
      return {
        label: 'Troppo debole',
        color: 'text-red-400',
        bgColor: 'bg-red-500/20',
        icon: AlertCircle,
        requirements
      };
    } else if (strength < 70) {
      return {
        label: 'Debole',
        color: 'text-orange-400',
        bgColor: 'bg-orange-500/20',
        icon: AlertCircle,
        requirements
      };
    } else if (strength < 90) {
      return {
        label: 'Buona',
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-500/20',
        icon: CheckCircle,
        requirements
      };
    } else {
      return {
        label: 'Forte',
        color: 'text-green-400',
        bgColor: 'bg-green-500/20',
        icon: CheckCircle,
        requirements
      };
    }
  };

  const strengthConfig = getPasswordStrength(password);
  const IconComponent = strengthConfig.icon;

  return (
    <div className="space-y-2">
      {password && (
        <>
          {/* Strength Bar */}
          <div className="relative h-2 bg-white/10 rounded-full overflow-hidden">
            <div
              className={`absolute inset-y-0 left-0 ${strengthConfig.bgColor} transition-all duration-500`}
              style={{ width: `${(strengthConfig.requirements.filter(r => r.test(password)).length / strengthConfig.requirements.length) * 100}%` }}
            />
          </div>

          {/* Strength Label */}
          <div className="flex items-center gap-2">
            <IconComponent className={`w-4 h-4 ${strengthConfig.color}`} />
            <span className={`text-sm font-medium ${strengthConfig.color}`}>
              {strengthConfig.label}
            </span>
          </div>

          {/* Requirements */}
          <div className="space-y-1 mt-2">
            {strengthConfig.requirements.map((req, index) => {
              const passed = req.test(password);
              return (
                <div key={index} className="flex items-center gap-2 text-xs">
                  {passed ? (
                    <CheckCircle className="w-3 h-3 text-green-400" />
                  ) : (
                    <AlertCircle className="w-3 h-3 text-red-400" />
                  )}
                  <span className={passed ? 'text-green-400' : 'text-red-400'}>
                    {req.text}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default PasswordStrengthMeter;

