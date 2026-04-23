import React, { useState, useEffect } from 'react';
import { formatTimeLeft } from '../utils/date';

interface CountdownTimerProps {
  nextRefreshAt: number | null;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({ nextRefreshAt }) => {
  const [timeLeft, setTimeLeft] = useState(() => formatTimeLeft(nextRefreshAt));

  useEffect(() => {
    if (!nextRefreshAt || nextRefreshAt < Date.now()) {
      setTimeLeft('Ready now');
      return;
    }

    const interval = setInterval(() => {
      const remaining = nextRefreshAt - Date.now();
      if (remaining <= 0) {
        setTimeLeft('Ready now');
        clearInterval(interval);
      } else {
        setTimeLeft(formatTimeLeft(nextRefreshAt));
      }
    }, 60000); // Update every minute to save performance

    return () => clearInterval(interval);
  }, [nextRefreshAt]);

  return <span className="text-sm font-medium">{timeLeft}</span>;
};
