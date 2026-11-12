'use client';

import { useState, useEffect } from 'react';

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map((c) => c.charCodeAt(0)));
}

export default function NotificationButton() {
  // loading | unsupported | denied | idle | subscribed | working
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const check = async () => {
      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        setStatus('unsupported');
        return;
      }
      if (Notification.permission === 'denied') {
        setStatus('denied');
        return;
      }
      try {
        const reg = await navigator.serviceWorker.getRegistration('/sw.js');
        const sub = reg ? await reg.pushManager.getSubscription() : null;
        setStatus(sub ? 'subscribed' : 'idle');
      } catch (e) {
        setStatus('idle');
      }
    };
    check();
  }, []);

  const enable = async () => {
    setStatus('working');
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setStatus(permission === 'denied' ? 'denied' : 'idle');
        return;
      }

      const reg = await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY),
      });

      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub),
      });
      const result = await res.json();
      setStatus(result.success ? 'subscribed' : 'idle');
    } catch (error) {
      console.error('Failed to enable notifications:', error);
      setStatus('idle');
    }
  };

  if (status === 'loading' || status === 'unsupported') return null;

  const style = { display: 'flex', justifyContent: 'center', marginBottom: '16px' };

  if (status === 'subscribed') {
    return (
      <div style={style}>
        <span style={{ fontSize: '14px', color: '#1b5e20' }}>🔔 התראות השקיה פעילות במכשיר הזה</span>
      </div>
    );
  }

  if (status === 'denied') {
    return (
      <div style={style}>
        <span style={{ fontSize: '14px', color: '#c62828' }}>
          ההתראות חסומות בדפדפן. כדי לאפשר: לחץ על סמל המנעול ליד כתובת האתר ← התראות ← אפשר
        </span>
      </div>
    );
  }

  return (
    <div style={style}>
      <button onClick={enable} disabled={status === 'working'} className="toggle-form-btn">
        {status === 'working' ? 'מפעיל...' : '🔔 הפעל התראות השקיה'}
      </button>
    </div>
  );
}