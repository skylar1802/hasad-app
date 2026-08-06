import { useEffect } from 'react';

export default function Toast({ message, onClose, duration = 3000 }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [message, onClose, duration]);

  if (!message) return null;

  return (
    <div className="fixed top-4 left-4 right-4 z-50 flex justify-center animate-fade-in">
      <div className="bg-green-600 text-white px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-center max-w-sm">
        {message}
      </div>
    </div>
  );
}
