'use client';

import { useState } from 'react';

export default function PlantCard({ plant, onWater, onEdit, onDelete }) {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // חישוב ימים שנותרו
  const calculateDaysRemaining = (history, frequency) => {
    if (!frequency || isNaN(frequency)) return 999;
    const lastWatered = history && history.length > 0 ? history[0] : null;
    if (!lastWatered) return -999; 

    const lastDate = new Date(lastWatered);
    if (isNaN(lastDate.getTime())) return -999;

    const nextDate = new Date(lastDate.getTime() + frequency * 24 * 60 * 60 * 1000);
    const today = new Date();
    
    today.setHours(0, 0, 0, 0);
    nextDate.setHours(0, 0, 0, 0);

    const timeDiff = nextDate.getTime() - today.getTime();
    return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  };

  // עיצוב תג הסטטוס
  const getBadgeStyle = (daysRemaining) => {
    if (daysRemaining === 999 || daysRemaining === -999) {
      return { text: 'נתוני השקיה חסרים ⚙️', bg: '#f1f5f9', color: '#475569' };
    }
    if (daysRemaining < 0) {
      return { text: `באיחור של ${Math.abs(daysRemaining)} ימים! ⚠️`, bg: '#ffebee', color: '#c62828' };
    } else if (daysRemaining === 0) {
      return { text: 'להשקות היום! 💧', bg: '#fff3e0', color: '#e65100' };
    } else {
      return { text: `להשקות בעוד ${daysRemaining} ימים`, bg: '#e8f5e9', color: '#1b5e20' };
    }
  };

  // פורמט תאריך קריא
  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'תאריך לא תקין';
    return date.toLocaleDateString('he-IL', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const daysRemaining = calculateDaysRemaining(plant.wateringHistory, plant.wateringFrequency);
  const badge = getBadgeStyle(daysRemaining);

  return (
    <div className="plant-card">
      <div className="image-container">
        {plant.imageUrl ? (
          <img 
            src={plant.imageUrl} 
            alt={plant.name} 
            className="plant-image"
            onError={(e) => { e.target.style.display = 'none'; }} 
          />
        ) : (
          <div className="placeholder-image">🌿</div>
        )}
        
        <span className="status-badge" style={{ backgroundColor: badge.bg, color: badge.color }}>
          {badge.text}
        </span>
      </div>

      <div className="card-content">
        <div className="plant-info">
          <h4>{plant.name}</h4>
          <p>סבב השקיה: כל {plant.wateringFrequency} ימים</p>
        </div>

        {isHistoryOpen && (
          <div className="history-section">
            <p className="history-title">🕒 3 השקיות אחרונות:</p>
            <ul className="history-list">
              {plant.wateringHistory && plant.wateringHistory.length > 0 ? (
                plant.wateringHistory.slice(0, 3).map((time, idx) => (
                  <li key={idx} className="history-item">🔹 {formatDate(time)}</li>
                ))
              ) : (
                <li className="history-item">אין תיעוד השקיות</li>
              )}
            </ul>
          </div>
        )}

        <div className="card-actions">
          <button onClick={() => onWater(plant._id)} className="water-btn">💧 השקיתי</button>
          <button onClick={() => setIsHistoryOpen(!isHistoryOpen)} className="action-icon-btn history" title="היסטוריית השקיות">
            {isHistoryOpen ? '📋' : '🕒'}
          </button>
          <button onClick={() => onEdit(plant)} className="action-icon-btn edit" title="ערוך">✏️</button>
          <button onClick={() => onDelete(plant._id)} className="action-icon-btn delete" title="מחק">🗑️</button>
        </div>
      </div>
    </div>
  );
}