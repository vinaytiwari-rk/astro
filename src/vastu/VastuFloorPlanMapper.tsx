import React, { useState } from 'react';
import { evaluateHouseFacing, type VastuZoneId } from './astroVastuEngine';

export interface FloorPlanRoomMarker {
  id: string;
  roomName: string;
  xNorm: number; // 0..1
  yNorm: number; // 0..1
  bearingDeg: number;
  zoneId: VastuZoneId;
}

const STORAGE_FLOORPLAN_KEY = 'av_vastu_floorplan_v1';

export function mapFloorPlanPointToZone(
  xNorm: number,
  yNorm: number,
  northOffsetDeg: number,
): { bearingDeg: number; zoneId: VastuZoneId } {
  // Plan center is (0.5, 0.5). Top of image is 0° before northOffsetDeg rotation.
  const dx = xNorm - 0.5;
  const dy = 0.5 - yNorm; // positive upward
  if (Math.hypot(dx, dy) < 0.04) {
    return { bearingDeg: 0, zoneId: 'NE' };
  }
  const rawAngle = (Math.atan2(dx, dy) * 180) / Math.PI;
  const bearingDeg = ((rawAngle - northOffsetDeg) % 360 + 360) % 360;
  const evalFacing = evaluateHouseFacing(bearingDeg);
  return { bearingDeg: Math.round(bearingDeg), zoneId: evalFacing.subZone16.id };
}

export const VastuFloorPlanMapper: React.FC<{ isHi: boolean }> = ({ isHi }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FLOORPLAN_KEY);
      if (saved) return (JSON.parse(saved) as { imageUrl?: string }).imageUrl ?? null;
    } catch {
      // ignore
    }
    return null;
  });
  const [northDeg, setNorthDeg] = useState<number>(0);
  const [roomLabel, setRoomLabel] = useState<string>('Main Entrance');
  const [markers, setMarkers] = useState<FloorPlanRoomMarker[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FLOORPLAN_KEY);
      if (saved) return (JSON.parse(saved) as { markers?: FloorPlanRoomMarker[] }).markers ?? [];
    } catch {
      // ignore
    }
    return [];
  });
  const [uploadError, setUploadError] = useState<string | null>(null);

  const persist = (nextImg: string | null, nextMarkers: FloorPlanRoomMarker[]) => {
    try {
      localStorage.setItem(STORAGE_FLOORPLAN_KEY, JSON.stringify({ imageUrl: nextImg, markers: nextMarkers }));
    } catch {
      // ignore quota
    }
  };

  const handlePlanUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setImageUrl(url);
      persist(url, markers);
    };
    reader.onerror = () => {
      setUploadError(isHi ? 'नक्शा लोड नहीं हो सका।' : 'Could not load floor plan image.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePlanClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xNorm = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const yNorm = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    const mapped = mapFloorPlanPointToZone(xNorm, yNorm, northDeg);
    const next: FloorPlanRoomMarker[] = [
      ...markers,
      {
        id: `rm_${Date.now()}`,
        roomName: roomLabel.trim() || 'Room',
        xNorm,
        yNorm,
        bearingDeg: mapped.bearingDeg,
        zoneId: mapped.zoneId,
      },
    ];
    setMarkers(next);
    persist(imageUrl, next);
  };

  return (
    <section className="av-medini-card">
      <h3 style={{ marginTop: 0 }}>
        {isHi ? 'वैकल्पिक फ्लोर-प्लान ज़ोन मैपर (मैन्युअल निर्देशांक)' : 'Optional Floor-Plan Zone Mapper (Manual Coordinates)'}
      </h3>
      <p className="av-medini-muted" style={{ fontSize: 12 }}>
        {isHi
          ? 'अपना नक्शा अपलोड करें, उत्तर दिशा (North°) सेट करें और नक्शे पर क्लिक कर कमरों के वास्तु ज़ोन जानें (स्वचालित रूम-डिटेक्शन नहीं)।'
          : 'Upload your floor plan, set North orientation (0°–359°), and click on rooms to map coordinates to 16 Vastu zones (manual coordinate mapping; no automatic room recognition).'}
      </p>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 10 }}>
        <input type="file" accept="image/*" onChange={handlePlanUpload} style={{ fontSize: 12 }} />
        <label style={{ fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <span>{isHi ? 'उत्तर दिशा (North°):' : 'North°:'}</span>
          <input
            type="number"
            min={0}
            max={359}
            value={northDeg}
            onChange={(e) => setNorthDeg(Number(e.target.value) || 0)}
            className="av-medini-input"
            style={{ width: 72 }}
          />
        </label>
        <select
          value={roomLabel}
          onChange={(e) => setRoomLabel(e.target.value)}
          className="av-medini-input"
          style={{ minHeight: 38 }}
        >
          <option value="Main Entrance">Main Entrance</option>
          <option value="Kitchen">Kitchen</option>
          <option value="Master Bedroom">Master Bedroom</option>
          <option value="Pooja Room">Pooja Room</option>
          <option value="Toilet">Toilet</option>
          <option value="Study / Desk">Study / Desk</option>
          <option value="Cash Safe">Cash Safe</option>
        </select>
        {markers.length > 0 && (
          <button
            type="button"
            className="av-medini-pill"
            onClick={() => {
              setMarkers([]);
              persist(imageUrl, []);
            }}
          >
            {isHi ? 'मार्कर साफ़ करें' : 'Clear Markers'}
          </button>
        )}
      </div>

      {uploadError && <div style={{ color: '#dc2626', fontSize: 12, marginBottom: 8 }}>{uploadError}</div>}

      {imageUrl && (
        <div
          onClick={handlePlanClick}
          style={{
            position: 'relative',
            maxWidth: 460,
            margin: '0 auto 10px',
            border: '1.5px solid #d97706',
            borderRadius: 8,
            overflow: 'hidden',
            cursor: 'crosshair',
          }}
        >
          <img src={imageUrl} alt="Uploaded floor plan" style={{ width: '100%', display: 'block' }} />
          {markers.map((m) => (
            <div
              key={m.id}
              style={{
                position: 'absolute',
                left: `${m.xNorm * 100}%`,
                top: `${m.yNorm * 100}%`,
                transform: 'translate(-50%, -50%)',
                background: 'rgba(180, 83, 9, 0.92)',
                color: '#fff',
                fontSize: 10,
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: 999,
                whiteSpace: 'nowrap',
              }}
            >
              {m.roomName}: {m.zoneId}
            </div>
          ))}
        </div>
      )}

      {markers.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {markers.map((m) => (
            <span
              key={m.id}
              className="av-medini-pill"
              style={{ fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 6 }}
            >
              <strong>{m.roomName}</strong> → {m.zoneId} ({m.bearingDeg}°)
              <button
                type="button"
                aria-label={`Remove ${m.roomName}`}
                onClick={() => {
                  const next = markers.filter((x) => x.id !== m.id);
                  setMarkers(next);
                  persist(imageUrl, next);
                }}
                style={{
                  border: 'none',
                  background: 'transparent',
                  color: '#991b1b',
                  fontWeight: 800,
                  cursor: 'pointer',
                  padding: '0 2px',
                }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </section>
  );
};
