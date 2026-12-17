import React, { useMemo, useState } from 'react';
import { Edit3, Image as ImageIcon, Lock, LogOut, MessageCircle, Plus, Tag, Trash2, Upload } from 'lucide-react';
import { VASTU_16_ZONES, type VastuZoneId } from './astroVastuEngine';
import {
  computeDiscountedPrice,
  deleteVastuPainting,
  isVastuAdminLoggedIn,
  loadVastuPaintings,
  setVastuAdminSession,
  upsertVastuPainting,
  VASTU_PAINTING_PURPOSES,
  VASTU_STORE_CONTACT,
  verifyVastuAdminRemote,
  type VastuGalleryCategory,
  type VastuPaintingRecord,
} from './vastuGalleryStore';

export interface VastuPaintingsGalleryProps {
  isHi: boolean;
}

export const VastuPaintingsGallery: React.FC<VastuPaintingsGalleryProps> = ({ isHi }) => {
  const [paintings, setPaintings] = useState<VastuPaintingRecord[]>(() => loadVastuPaintings());
  const [isAdmin, setIsAdmin] = useState<boolean>(() => isVastuAdminLoggedIn());
  const [showLogin, setShowLogin] = useState<boolean>(false);
  const [loginUserId, setLoginUserId] = useState<string>('');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');

  const [categoryFilter, setCategoryFilter] = useState<'ALL' | VastuGalleryCategory>('ALL');
  const [purposeFilter, setPurposeFilter] = useState<string>('ALL');
  const [showUploadForm, setShowUploadForm] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState<string>('');
  const [purpose, setPurpose] = useState<string>(VASTU_PAINTING_PURPOSES[0]);
  const [vastuZone, setVastuZone] = useState<VastuZoneId | 'Brahmasthan' | 'All'>('NE');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [rateInr, setRateInr] = useState<string>('5100');
  const [discountPercent, setDiscountPercent] = useState<string>('15');
  const [dimensions, setDimensions] = useState<string>('24 x 36 inches');
  const [description, setDescription] = useState<string>('');

  const filteredPaintings = useMemo(() => {
    return paintings.filter((p) => {
      const cat = p.category ?? 'painting';
      const catMatch = categoryFilter === 'ALL' || cat === categoryFilter;
      const purpMatch = purposeFilter === 'ALL' || p.purpose === purposeFilter;
      return catMatch && purpMatch;
    });
  }, [paintings, categoryFilter, purposeFilter]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await verifyVastuAdminRemote(loginUserId, loginPassword);
    if (result.authorized) {
      setVastuAdminSession(true);
      setIsAdmin(true);
      setShowLogin(false);
      setLoginError('');
      setLoginPassword('');
    } else {
      setLoginError(result.error || (isHi ? 'अमान्य एडमिन यूज़र आईडी या पासवर्ड।' : 'Invalid Admin User ID or Password.'));
    }
  };

  const handleLogout = () => {
    setVastuAdminSession(false);
    setIsAdmin(false);
    setShowUploadForm(false);
    setEditingId(null);
  };

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const openNewForm = () => {
    setEditingId(null);
    setTitle('');
    setPurpose(VASTU_PAINTING_PURPOSES[0]);
    setVastuZone('NE');
    setImageUrl('');
    setRateInr('5100');
    setDiscountPercent('15');
    setDimensions('24 x 36 inches');
    setDescription('');
    setShowUploadForm(true);
  };

  const openEditForm = (p: VastuPaintingRecord) => {
    setEditingId(p.id);
    setTitle(p.title);
    setPurpose(p.purpose);
    setVastuZone(p.vastuZone);
    setImageUrl(p.imageUrl);
    setRateInr(String(p.rateInr));
    setDiscountPercent(String(p.discountPercent));
    setDimensions(p.dimensions);
    setDescription(p.description);
    setShowUploadForm(true);
  };

  const handleSavePainting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin || !title.trim() || !imageUrl.trim()) return;
    const rate = Math.max(0, Number(rateInr) || 0);
    const disc = Math.min(95, Math.max(0, Number(discountPercent) || 0));
    const next = upsertVastuPainting(
      {
        id: editingId || `vastu-art-${Date.now()}`,
        title: title.trim(),
        purpose: purpose.trim() || VASTU_PAINTING_PURPOSES[0],
        vastuZone,
        imageUrl: imageUrl.trim(),
        rateInr: rate,
        discountPercent: disc,
        dimensions: dimensions.trim() || 'Standard Canvas',
        description: description.trim(),
        uploadedBy: 'astroashu',
      },
      isAdmin,
    );
    setPaintings(next);
    setShowUploadForm(false);
    setEditingId(null);
  };

  const handleDelete = (id: string) => {
    if (!isAdmin) return;
    setPaintings(deleteVastuPainting(id, isAdmin));
  };

  const liveFinalPrice = computeDiscountedPrice(Number(rateInr) || 0, Number(discountPercent) || 0);

  return (
    <div className="av-medini-stack">
      <section className="av-medini-card">
        <div className="av-medini-card-head">
          <div>
            <h2 style={{ margin: 0 }}>
              <ImageIcon size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} />
              {isHi ? 'वास्तु शांति पेंटिंग्स, यन्त्र व क्रिस्टल गैलरी' : 'Vastu Paintings, Yantras & Remedies Gallery'}
            </h2>
            <p className="av-medini-muted">
              {isHi
                ? '7 घोड़े, बुद्ध, राधा-कृष्ण पेंटिंग्स, वास्तु यन्त्र व ऊर्जा क्रिस्टल — दिशा नियम, दर व छूट सहित। अपलोड केवल एडमिन के पास है।'
                : 'Curated 7 Horses, Buddha, Radha-Krishna paintings, Vastu Yantras & energized crystals with placement rules & pricing.'}
            </p>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <a
              href={`https://wa.me/${VASTU_STORE_CONTACT.whatsappNumber}?text=${encodeURIComponent('Namaste! I want to enquire about Vastu Paintings / Remedies from AV Astro Vibe.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="av-medini-pill"
              style={{ textDecoration: 'none', background: '#16a34a', color: '#fff', fontWeight: 600 }}
            >
              <MessageCircle size={13} /> WhatsApp: {VASTU_STORE_CONTACT.whatsappDisplay} · {VASTU_STORE_CONTACT.instagramHandle}
            </a>
            <select
              aria-label={isHi ? 'उद्देश्य फ़िल्टर' : 'Filter by Purpose'}
              className="av-medini-input"
              value={purposeFilter}
              onChange={(e) => setPurposeFilter(e.target.value)}
            >
              <option value="ALL">{isHi ? 'सभी उद्देश्य' : 'All Purposes'}</option>
              {VASTU_PAINTING_PURPOSES.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            {isAdmin ? (
              <>
                <button type="button" className="av-medini-btn-primary" onClick={openNewForm}>
                  <Plus size={14} /> {isHi ? 'पेंटिंग अपलोड करें' : 'Upload Painting'}
                </button>
                <button type="button" className="av-medini-pill" onClick={handleLogout}>
                  <LogOut size={13} /> {isHi ? 'एडमिन लॉगआउट' : 'Admin Logout'}
                </button>
              </>
            ) : (
              <button type="button" className="av-medini-pill" onClick={() => setShowLogin((v) => !v)}>
                <Lock size={13} /> {isHi ? 'एडमिन लॉगिन (अपलोड हेतु)' : 'Admin Login (Upload)'}
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
          {([
            { id: 'ALL', label: isHi ? `सभी (${paintings.length})` : `All (${paintings.length})` },
            { id: 'painting', label: isHi ? 'वास्तु पेंटिंग्स (7 घोड़े, बुद्ध, राधा-कृष्ण)' : 'Vastu Paintings (7 Horses, Buddha, Radha-Krishna)' },
            { id: 'yantra', label: isHi ? 'वास्तु यन्त्र' : 'Sacred Yantras' },
            { id: 'crystal', label: isHi ? 'क्रिस्टल व रुद्राक्ष' : 'Crystals & Rudraksha' },
          ] as const).map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={categoryFilter === cat.id ? 'av-medini-btn-primary' : 'av-medini-pill'}
              onClick={() => setCategoryFilter(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Strict Admin Login Form */}
        {!isAdmin && showLogin && (
          <form
            onSubmit={handleAdminLogin}
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 10,
              border: '1px solid var(--border, #cbd5e1)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
              alignItems: 'flex-end',
            }}
          >
            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>{isHi ? 'एडमिन यूज़र आईडी' : 'Admin User ID'}</span>
              <input
                type="text"
                className="av-medini-input"
                value={loginUserId}
                onChange={(e) => setLoginUserId(e.target.value)}
                required
              />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>{isHi ? 'पासवर्ड' : 'Password'}</span>
              <input
                type="password"
                className="av-medini-input"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
              />
            </label>
            <button type="submit" className="av-medini-btn-primary">
              <Lock size={13} /> {isHi ? 'सत्यापित करें' : 'Verify Admin'}
            </button>
            {loginError && <span style={{ color: '#dc2626', fontSize: 12, fontWeight: 600 }}>{loginError}</span>}
          </form>
        )}

        {/* Admin-Only Upload / Edit Painting Form */}
        {isAdmin && showUploadForm && (
          <form
            onSubmit={handleSavePainting}
            style={{
              marginTop: 12,
              padding: 12,
              borderRadius: 10,
              border: '1px solid var(--border, #cbd5e1)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 10,
            }}
          >
            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>{isHi ? 'पेंटिंग का शीर्षक *' : 'Painting Title *'}</span>
              <input
                type="text"
                className="av-medini-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Seven Running Horses / Kubera Yantra Art"
                required
              />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>{isHi ? 'उद्देश्य (For Which Purpose) *' : 'Purpose *'}</span>
              <select className="av-medini-input" value={purpose} onChange={(e) => setPurpose(e.target.value)}>
                {VASTU_PAINTING_PURPOSES.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>{isHi ? 'वास्तु दिशा (Zone)' : 'Vastu Zone'}</span>
              <select
                className="av-medini-input"
                value={vastuZone}
                onChange={(e) => setVastuZone(e.target.value as VastuZoneId | 'Brahmasthan' | 'All')}
              >
                <option value="All">All Zones</option>
                <option value="Brahmasthan">Brahmasthan (Center)</option>
                {VASTU_16_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>{z.nameEn}</option>
                ))}
              </select>
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>{isHi ? 'मूल्य / दर (Rate ₹) *' : 'Original Rate (₹) *'}</span>
              <input
                type="number"
                min={0}
                className="av-medini-input"
                value={rateInr}
                onChange={(e) => setRateInr(e.target.value)}
                required
              />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>{isHi ? 'छूट (Discount %)' : 'Discount (%)'}</span>
              <input
                type="number"
                min={0}
                max={95}
                className="av-medini-input"
                value={discountPercent}
                onChange={(e) => setDiscountPercent(e.target.value)}
              />
            </label>
            <div style={{ display: 'grid', gap: 4, fontSize: 12, alignContent: 'center' }}>
              <span>{isHi ? 'अंतिम बिक्री मूल्य:' : 'Final Selling Price:'}</span>
              <strong style={{ fontSize: 15, color: '#9D174D' }}>₹{liveFinalPrice.toLocaleString('en-IN')}</strong>
            </div>
            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>{isHi ? 'आकार (Dimensions)' : 'Dimensions'}</span>
              <input
                type="text"
                className="av-medini-input"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
              />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>{isHi ? 'चित्र अपलोड (Image File) *' : 'Upload Image File *'}</span>
              <input type="file" accept="image/*" onChange={handleImageFileChange} />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12 }}>
              <span>{isHi ? 'या चित्र URL' : 'Or Image URL'}</span>
              <input
                type="url"
                className="av-medini-input"
                value={imageUrl.startsWith('data:') ? '' : imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://..."
              />
            </label>
            <label style={{ display: 'grid', gap: 4, fontSize: 12, gridColumn: '1 / -1' }}>
              <span>{isHi ? 'विवरण (Description & Placement Tip)' : 'Description & Placement Guidance'}</span>
              <textarea
                rows={2}
                className="av-medini-input"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
              <button type="submit" className="av-medini-btn-primary">
                <Upload size={14} /> {editingId ? (isHi ? 'अपडेट करें' : 'Update Painting') : isHi ? 'गैलरी में जोड़ें' : 'Publish Painting'}
              </button>
              <button type="button" className="av-medini-pill" onClick={() => setShowUploadForm(false)}>
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Paintings Grid */}
      {filteredPaintings.length === 0 ? (
        <div className="av-medini-card" style={{ textAlign: 'center', padding: 28 }}>
          <ImageIcon size={28} style={{ opacity: 0.45, marginBottom: 8 }} />
          <div style={{ fontWeight: 700 }}>
            {isHi ? 'अभी कोई वास्तु शांति पेंटिंग अपलोड नहीं की गई है।' : 'No Vastu Shanti Paintings uploaded yet.'}
          </div>
          <p className="av-medini-muted" style={{ fontSize: 12.5, marginTop: 4 }}>
            {isHi
              ? 'केवल अधिकृत एडमिन ही दर, छूट व उद्देश्य के साथ पेंटिंग अपलोड कर सकते हैं।'
              : 'Authorized admin can log in above to upload paintings with title, purpose, rate, and discount.'}
          </p>
        </div>
      ) : (
        <div className="av-medini-status-grid">
          {filteredPaintings.map((p) => (
            <article key={p.id} className="av-medini-card" style={{ margin: 0, display: 'grid', gap: 8 }}>
              <img
                src={p.imageUrl}
                alt={p.title}
                style={{
                  width: '100%',
                  height: 210,
                  objectFit: p.category === 'crystal' || p.category === 'yantra' ? 'contain' : 'cover',
                  background: p.category === 'crystal' || p.category === 'yantra' ? 'rgba(15, 23, 42, 0.05)' : undefined,
                  borderRadius: 8,
                }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 }}>
                <h3 style={{ margin: 0, fontSize: 15 }}>{p.title}</h3>
                <span className="av-medini-pill" style={{ fontSize: 10.5 }}>{p.vastuZone}</span>
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#9D174D' }}>
                <Tag size={12} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                {p.purpose}
              </div>
              {p.placementRule && (
                <div style={{ fontSize: 11.5, padding: '6px 8px', borderRadius: 6, background: 'rgba(59, 130, 246, 0.08)' }}>
                  <strong>{isHi ? 'वास्तु स्थापना नियम:' : 'Vastu Placement:'}</strong> {p.placementRule}
                </div>
              )}
              {p.description && <p style={{ margin: 0, fontSize: 12, opacity: 0.85 }}>{p.description}</p>}
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                <strong style={{ fontSize: 16 }}>₹{p.finalPriceInr.toLocaleString('en-IN')}</strong>
                {p.discountPercent > 0 && (
                  <>
                    <span style={{ textDecoration: 'line-through', opacity: 0.6, fontSize: 12.5 }}>
                      ₹{p.rateInr.toLocaleString('en-IN')}
                    </span>
                    <span className="av-medini-pill" style={{ fontSize: 11, background: '#FCE7F3', color: '#9D174D', border: '1px solid #F9A8D4' }}>
                      {p.discountPercent}% OFF
                    </span>
                  </>
                )}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 11, opacity: 0.7 }}>{p.dimensions}</span>
                <a
                  href={`https://wa.me/${VASTU_STORE_CONTACT.whatsappNumber}?text=${encodeURIComponent(`Namaste ${VASTU_STORE_CONTACT.consultantName}, I want to order "${p.title}" (₹${p.finalPriceInr}) from AV Astro Vibe.`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="av-medini-pill"
                  style={{ textDecoration: 'none', fontSize: 11.5, background: '#16a34a', color: '#fff', fontWeight: 600 }}
                >
                  <MessageCircle size={12} /> {isHi ? 'ऑर्डर / पूछताछ' : 'Order on WhatsApp'}
                </a>
              </div>

              {isAdmin && (
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  <button type="button" className="av-medini-pill" onClick={() => openEditForm(p)}>
                    <Edit3 size={12} /> {isHi ? 'संपादित' : 'Edit'}
                  </button>
                  <button type="button" className="av-medini-pill" onClick={() => handleDelete(p.id)}>
                    <Trash2 size={12} /> {isHi ? 'हटाएँ' : 'Delete'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
