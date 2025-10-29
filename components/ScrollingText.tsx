import React from 'react';

interface ScrollingTextProps {
  text: string;
  speed?: number; // Milli secondi per carattere
  className?: string;
}

const ScrollingText: React.FC<ScrollingTextProps> = ({ 
  text, 
  speed = 100,
  className = '' 
}) => {
  const [displayedText, setDisplayedText] = React.useState('');
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [showCursor, setShowCursor] = React.useState(true);

  React.useEffect(() => {
    if (currentIndex < text.length) {
      const timer = setTimeout(() => {
        setDisplayedText(prev => prev + text[currentIndex]);
        setCurrentIndex(prev => prev + 1);
      }, speed);
      
      return () => clearTimeout(timer);
    } else {
      // Cursor animation after text is complete
      const cursorInterval = setInterval(() => {
        setShowCursor(prev => !prev);
      }, 530);
      
      return () => clearInterval(cursorInterval);
    }
  }, [currentIndex, text, speed]);

  return (
    <div className={`inline-block ${className}`}>
      <span>{displayedText}</span>
      {showCursor && <span className="animate-pulse">|</span>}
    </div>
  );
};

export default ScrollingText;

