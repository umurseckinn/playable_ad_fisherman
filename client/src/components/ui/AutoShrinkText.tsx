
import React, { useRef, useState, useEffect } from 'react';

interface AutoShrinkTextProps {
  children: string;
  className?: string;
  maxFontSize?: number;
  minFontSize?: number;
}

/**
 * Automatically shrinks font size if the text exceeds its container's width.
 */
export const AutoShrinkText: React.FC<AutoShrinkTextProps> = ({ 
  children, 
  className = "", 
  maxFontSize = 24, 
  minFontSize = 10 
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [fontSize, setFontSize] = useState(maxFontSize);

  useEffect(() => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) return;

    const adjustFontSize = () => {
      let currentSize = maxFontSize;
      text.style.fontSize = `${currentSize}px`;

      while (text.scrollWidth > container.clientWidth && currentSize > minFontSize) {
        currentSize -= 1;
        text.style.fontSize = `${currentSize}px`;
      }

      setFontSize(currentSize);
    };

    const frameId = window.requestAnimationFrame(adjustFontSize);
    const observer = new ResizeObserver(() => {
      window.requestAnimationFrame(adjustFontSize);
    });

    observer.observe(container);
    observer.observe(text);

    const fontSet = "fonts" in document ? document.fonts : null;
    const handleFontsReady = () => {
      window.requestAnimationFrame(adjustFontSize);
    };

    void fontSet?.ready.then(handleFontsReady);
    fontSet?.addEventListener?.("loadingdone", handleFontsReady);
    
    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
      fontSet?.removeEventListener?.("loadingdone", handleFontsReady);
    };
  }, [children, maxFontSize, minFontSize]);

  return (
    <div 
      ref={containerRef} 
      className={`w-full overflow-hidden whitespace-nowrap text-center ${className}`}
      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <span 
        ref={textRef} 
        style={{ fontSize: `${fontSize}px`, display: 'inline-block', maxWidth: '100%', textAlign: 'center' }}
      >
        {children}
      </span>
    </div>
  );
};
