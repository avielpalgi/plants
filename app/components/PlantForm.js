'use client';

import { useState } from 'react';

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

// מקטין תמונה לגודל מקסימלי (מהיר יותר להעלאה וחוסך נפח)
async function resizeImage(file, maxSize = 1200) {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
    return blob || file;
  } catch (e) {
    // אם הדפדפן לא מצליח לעבד את הקובץ, מעלים אותו כמו שהוא
    return file;
  }
}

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
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const handleFileChange = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = ''; // מאפשר לבחור שוב את אותו קובץ אם צריך
    if (!file) return;

    if (!CLOUD_NAME || !UPLOAD_PRESET) {
      setUploadError('חסרות הגדרות Cloudinary (cloud name / upload preset)');
      return;
    }

    setIsUploading(true);
    setUploadError('');

    try {
      const resized = await resizeImage(file);
      const formData = new FormData();
      formData.append('file', resized);
      formData.append('upload_preset', UPLOAD_PRESET);

      const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (data.secure_url) {
        setImageUrl(data.secure_url);
      } else {
        setUploadError(data.error?.message || 'ההעלאה נכשלה');
      }
    } catch (error) {
      console.error('Image upload failed:', error);
      setUploadError('ההעלאה נכשלה, נסה שוב');
    } finally {
      setIsUploading(false);
    }
  };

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

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <label
          className="cancel-btn"
          style={{ cursor: isUploading ? 'wait' : 'pointer', display: 'inline-block' }}
        >
          {isUploading ? '⏳ מעלה תמונה...' : '📷 העלה תמונה'}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={isUploading}
            style={{ display: 'none' }}
          />
        </label>

        {imageUrl && !isUploading && (
          <img
            src={imageUrl}
            alt="תצוגה מקדימה"
            style={{ width: '56px', height: '56px', objectFit: 'cover', borderRadius: '8px' }}
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        )}
      </div>

      {uploadError && (
        <p style={{ color: '#c62828', fontSize: '14px', margin: '8px 0 0' }}>{uploadError}</p>
      )}

      <input
        type="text"
        placeholder="או הדבק קישור לתמונה (אופציונלי)"
        value={imageUrl}
        onChange={(e) => setImageUrl(e.target.value)}
        className="form-input"
      />

      <div className="form-actions">
        <button
          type="submit"
          disabled={isUploading}
          className={`submit-btn ${editingPlantId ? 'edit' : 'add'}`}
        >
          {editingPlantId ? 'עדכן שינויים' : 'שמור צמח'}
        </button>
        <button type="button" onClick={onCancel} className="cancel-btn">
          ביטול
        </button>
      </div>
    </form>
  );
}