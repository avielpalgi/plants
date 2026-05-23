'use client';

import { useEffect } from 'react';

export default function DevCleaner() {
  useEffect(() => {
    // פונקציה שמחפשת ומסירה אלמנטים של Next.js
    const removeIndicators = () => {
      const selectors = [
        '[id*="nextjs-dev-indicator"]', 
        '[class*="nextjs-dev-indicator"]',
        '.turbopack-dev-indicator'
      ];
      
      selectors.forEach(selector => {
        document.querySelectorAll(selector).forEach(el => el.remove());
      });
    };

    // הרצה ראשונית וטיימר שמוודא שזה לא חוזר
    removeIndicators();
    const interval = setInterval(removeIndicators, 500);
    
    return () => clearInterval(interval);
  }, []);

  return null; // הרכיב לא מרנדר כלום, רק מנקה
}