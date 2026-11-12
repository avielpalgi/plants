'use client';

import './globals.css';
import { useState, useEffect, useMemo } from 'react';
import PlantForm from './components/PlantForm';
import PlantCard from './components/PlantCard';
import NotificationButton from './components/NotificationButton';

export default function Home() {
  const [plants, setPlants] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [name, setName] = useState('');
  const [wateringFrequency, setWateringFrequency] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [editingPlantId, setEditingPlantId] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const fetchPlants = async () => {
    try {
      const res = await fetch('/api/plants');
      const result = await res.json();
      if (result.success) setPlants(result.data);
    } catch (error) {
      console.error('Failed to fetch plants:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPlants();
  }, []);

  const formatDriveUrl = (url) => {
    if (!url) return '';
    if (url.includes('drive.google.com')) {
      const match = url.match(/\/d\/([^/]+)/);
      if (match && match[1]) {
        return `https://drive.google.com/uc?export=view&id=${match[1]}`;
      }
    }
    return url;
  };

  // פונקציית עזר לטובת המיון בלבד ברמת המאסטר
  const getDays = (history, frequency) => {
    if (!frequency) return 999;
    const last = history && history.length > 0 ? history[0] : null;
    if (!last) return -999;
    return Math.ceil((new Date(last).getTime() + frequency * 24 * 60 * 60 * 1000 - new Date().getTime()) / (1000 * 60 * 60 * 24));
  };

  const sortedPlants = useMemo(() => {
    return [...plants].sort((a, b) => getDays(a.wateringHistory, a.wateringFrequency) - getDays(b.wateringHistory, b.wateringFrequency));
  }, [plants]);

  const handleEditClick = (plant) => {
    setEditingPlantId(plant._id);
    setName(plant.name);
    setWateringFrequency(plant.wateringFrequency);
    setImageUrl(plant.imageUrl || '');
    setIsFormOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingPlantId(null);
    setName('');
    setWateringFrequency('');
    setImageUrl('');
    setIsFormOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !wateringFrequency) return;

    const payload = {
      name,
      wateringFrequency: Number(wateringFrequency),
      imageUrl: formatDriveUrl(imageUrl)
    };

    try {
      let res;
      if (editingPlantId) {
        res = await fetch(`/api/plants?id=${editingPlantId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/plants', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      const result = await res.json();
      if (result.success) {
        handleCancelEdit();
        fetchPlants();
      }
    } catch (error) {
      console.error('Failed to save plant:', error);
    }
  };

  const handleWaterPlant = async (id) => {
    try {
      const res = await fetch(`/api/plants?id=${id}`, { method: 'PATCH' });
      const result = await res.json();
      if (result.success) fetchPlants();
    } catch (error) {
      console.error('Failed to water plant:', error);
    }
  };

  const handleDeletePlant = async (id) => {
    if (!confirm('האם אתה בטוח שברצונך למחוק צמח זה?')) return;
    try {
      const res = await fetch(`/api/plants?id=${id}`, { method: 'DELETE' });
      const result = await res.json();
      if (result.success) {
        if (editingPlantId === id) handleCancelEdit();
        fetchPlants();
      }
    } catch (error) {
      console.error('Failed to delete plant:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <main className="main-content">

        <header className="main-header">
          <h1>🌱 Happy Plants</h1>
          <p>לוח בקרה חכם למעקב השקיה</p>
        </header>

        <NotificationButton />

        {!isFormOpen && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
            <button onClick={() => setIsFormOpen(true)} className="toggle-form-btn">
              ➕ הוסף צמח חדש לקולקציה
            </button>
          </div>
        )}

        {isFormOpen && (
          <PlantForm
            onSubmit={handleSubmit}
            name={name}
            setName={setName}
            wateringFrequency={wateringFrequency}
            setWateringFrequency={setWateringFrequency}
            imageUrl={imageUrl}
            setImageUrl={setImageUrl}
            editingPlantId={editingPlantId}
            onCancel={handleCancelEdit}
          />
        )}

        <div>
          {isLoading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>טוען את הצמחים שלך... 🌱</p>
            </div>
          ) : plants.length === 0 ? (
            <div className="empty-state">
              <p>הגינה ריקה לחלוטין. הגיע הזמן להוסיף כמה חברים ירוקים! 🌱</p>
            </div>
          ) : (
            <div className="plants-grid">
              {sortedPlants.map((plant) => (
                <PlantCard
                  key={plant._id}
                  plant={plant}
                  onWater={handleWaterPlant}
                  onEdit={handleEditClick}
                  onDelete={handleDeletePlant}
                />
              ))}
            </div>
          )}
        </div>

      </main>
    </div>
  );
}