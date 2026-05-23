'use client';

export default function PlantForm({ 
  onSubmit, 
  name, 
  setName, 
  wateringFrequency, 
  setWateringFrequency, 
  imageUrl, 
  setImageUrl, 
  editingPlantId, 
  onCancel 
}) {
  return (
    <form onSubmit={onSubmit} className="form-wrapper">
      <div className="form-header">
        <h3>{editingPlantId ? '✏️ עריכת פרטי צמח' : '✨ הוספת צמח חדש'}</h3>
        <button type="button" onClick={onCancel} className="close-btn">✕</button>
      </div>
      
      <div className="input-row">
        <input 
          type="text" 
          placeholder="שם הצמח (למשל: פוטוס)" 
          value={name} 
          onChange={(e) => setName(e.target.value)}
          className="form-input"
          required
        />
        <input 
          type="number" 
          placeholder="תדירות השקיה (בימים)" 
          value={wateringFrequency} 
          onChange={(e) => setWateringFrequency(e.target.value)}
          className="form-input"
          required
        />
      </div>
      <input 
        type="text" 
        placeholder="קישור לתמונה מגוגל דרייב / רשת (אופציונלי)" 
        value={imageUrl} 
        onChange={(e) => setImageUrl(e.target.value)}
        className="form-input"
      />
      
      <div className="form-actions">
        <button type="submit" className={`submit-btn ${editingPlantId ? 'edit' : 'add'}`}>
          {editingPlantId ? 'עדכן שינויים' : 'שמור צמח'}
        </button>
        <button type="button" onClick={onCancel} className="cancel-btn">
          ביטול
        </button>
      </div>
    </form>
  );
}