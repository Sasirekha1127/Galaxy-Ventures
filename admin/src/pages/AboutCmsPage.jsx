import { useCallback, useEffect, useState } from 'react';
import { Check, Pencil, Plus, Save, Trash2 } from 'lucide-react';
import { aboutCmsApi, homeCmsApi, resolveMediaUrl, settingsApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { MediaField } from '../components/MediaPickerModal';
import { StringListEditor } from '../components/ArrayFieldEditors';

const TABS = [
  { key: 'hero', label: '1. Hero Banner' },
  { key: 'story', label: '2. Company Story' },
  { key: 'pillars', label: '3. Vision & Mission' },
  { key: 'steps', label: '4. Work Process' },
  { key: 'dedicated', label: '5. Dedicated Care' },
  { key: 'why', label: '6. Why Choose Us' },
  { key: 'cta', label: '7. Consultation CTA' },
];

const WHY_ICONS = ['document', 'search', 'clock', 'rocket', 'growth', 'payment'];

export default function AboutCmsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('hero');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [content, setContent] = useState(null);
  const [settings, setSettings] = useState(null);
  const [pillars, setPillars] = useState([]);
  const [workSteps, setWorkSteps] = useState([]);
  const [whyItems, setWhyItems] = useState([]);

  const [modal, setModal] = useState({ type: null, item: null });
  const [sectionModal, setSectionModal] = useState({ open: false, part: null, draft: null });
  const [ctaModal, setCtaModal] = useState({ open: false, draft: null });

  const loadAll = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const [cRes, pRes, wRes, whyRes, setRes] = await Promise.all([
          aboutCmsApi.getContent(),
          aboutCmsApi.listMissionPillars(),
          aboutCmsApi.listWorkSteps(),
          homeCmsApi.listWhyChooseUs(),
          settingsApi.get(),
        ]);
        setContent(cRes.data);
        setPillars(pRes.data || []);
        setWorkSteps(wRes.data || []);
        setWhyItems(whyRes.data || []);
        setSettings(setRes.data);
      } catch (err) {
        toast.error(err.message);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openSectionEdit = (part) => {
    setSectionModal({ open: true, part, draft: { ...content } });
  };

  const saveSectionDraft = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await aboutCmsApi.updateContent(sectionModal.draft);
      setContent(res.data);
      setSectionModal({ open: false, part: null, draft: null });
      toast.success('About section updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveCtaDraft = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await settingsApi.update(ctaModal.draft);
      setSettings(res.data);
      setCtaModal({ open: false, draft: null });
      toast.success('Consultation CTA updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateDraftHighlight = (idx, key, val) => {
    const next = [...(sectionModal.draft.storyHighlights || [])];
    next[idx] = { ...next[idx], [key]: val };
    setSectionModal((m) => ({ ...m, draft: { ...m.draft, storyHighlights: next } }));
  };

  const addDraftHighlight = () => {
    const next = [...(sectionModal.draft.storyHighlights || []), { title: '', text: '' }];
    setSectionModal((m) => ({ ...m, draft: { ...m.draft, storyHighlights: next } }));
  };

  const removeDraftHighlight = (idx) => {
    const next = (sectionModal.draft.storyHighlights || []).filter((_, i) => i !== idx);
    setSectionModal((m) => ({ ...m, draft: { ...m.draft, storyHighlights: next } }));
  };

  const saveModal = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { type, item } = modal;
    try {
      if (type === 'pillar') {
        if (item.dbId) await aboutCmsApi.updateMissionPillar(item.dbId, item);
        else await aboutCmsApi.createMissionPillar(item);
      } else if (type === 'step') {
        if (item.id) await aboutCmsApi.updateWorkStep(item.id, item);
        else await aboutCmsApi.createWorkStep(item);
      } else if (type === 'why') {
        if (item.dbId) await homeCmsApi.updateWhyChooseUs(item.dbId, item);
        else await homeCmsApi.createWhyChooseUs(item);
      }
      toast.success('Saved successfully');
      setModal({ type: null, item: null });
      await loadAll({ silent: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const deleteItem = async (type, id, label) => {
    if (!window.confirm(`Delete "${label}"?`)) return;
    try {
      if (type === 'pillar') await aboutCmsApi.deleteMissionPillar(id);
      else if (type === 'step') await aboutCmsApi.deleteWorkStep(id);
      else if (type === 'why') await homeCmsApi.deleteWhyChooseUs(id);
      toast.success('Deleted');
      await loadAll({ silent: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <p className="gv-muted">Loading About CMS...</p>;

  const effectiveHeroBg = content?.heroBgImage || settings?.pageHeroBgImage || '';

  return (
    <div className="gv-card">
      <div className="gv-tabs">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`gv-tab${tab === t.key ? ' is-active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* 1. ABOUT PAGE HERO BANNER */}
      {tab === 'hero' && content && (
        <>
          <div className="gv-toolbar">
            <div>
              <h3>About Page Top Hero Banner</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Customize the Hero title, breadcrumb, or upload an About-specific banner image (falls back to Global Page Hero when blank).
              </p>
            </div>
          </div>

          <div className="gv-cms-grid">
            <article className="gv-banner-card">
              <div className="gv-banner-card__hero">
                {effectiveHeroBg && (
                  <img
                    src={resolveMediaUrl(effectiveHeroBg)}
                    alt={content.heroTitle}
                    className="gv-banner-card__bg"
                  />
                )}
                <div className="gv-banner-card__scrim">
                  <div className="gv-banner-card__top">
                    <span className="gv-banner-card__pill">
                      Home / {content.heroCrumb || 'About Us'}
                    </span>
                    <span className="gv-badge gv-badge--info">
                      {content.heroBgImage ? 'Custom About Hero' : 'Global Page Hero'}
                    </span>
                  </div>
                  <h4 className="gv-banner-card__title">{content.heroTitle || 'Know Us'}</h4>
                </div>
              </div>
              <div className="gv-banner-card__body">
                <p className="gv-visual-card__desc">
                  Breadcrumb displays <strong>Home / {content.heroCrumb || 'About Us'}</strong>.
                </p>
              </div>
              <div className="gv-banner-card__foot">
                <span className="gv-muted" style={{ fontSize: '0.78rem' }}>
                  PageHero Section
                </span>
                <button
                  type="button"
                  className="gv-btn gv-btn--primary gv-btn--sm"
                  onClick={() => openSectionEdit('hero')}
                >
                  <Pencil size={13} /> Edit Hero Banner
                </button>
              </div>
            </article>
          </div>
        </>
      )}

      {/* 2. COMPANY STORY */}
      {tab === 'story' && content && (
        <>
          <div className="gv-section-strip">
            <div className="gv-section-strip__thumb">
              {content.storyImage1 && (
                <img src={resolveMediaUrl(content.storyImage1)} alt={content.storyHeading} />
              )}
            </div>
            <div className="gv-section-strip__body">
              <div className="gv-actions-row">
                <span className="gv-badge gv-badge--info">{content.storyLabel}</span>
                <span className="gv-badge gv-badge--neutral">Caption: {content.storyCaption}</span>
              </div>
              <h3>{content.storyHeading}</h3>
              <p>{content.storyDescription}</p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() => openSectionEdit('story')}
            >
              <Pencil size={14} /> Edit Story & Highlights
            </button>
          </div>

          <div className="gv-toolbar">
            <div>
              <h3>Story Highlight Cards ({(content.storyHighlights || []).length})</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Summary cards shown below the Company Story parallax photos. Click Edit Story & Highlights to add, edit, or delete cards.
              </p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--secondary"
              onClick={() => openSectionEdit('story')}
            >
              <Plus size={15} /> Manage Highlight Cards
            </button>
          </div>

          <div className="gv-cms-grid gv-cms-grid--compact">
            {(content.storyHighlights || []).map((card, idx) => (
              <article className="gv-feature-card" key={`${card.title}-${idx}`}>
                <div className="gv-feature-card__head">
                  <span className="gv-feature-card__num">{String(idx + 1).padStart(2, '0')}</span>
                  <span className="gv-badge gv-badge--neutral">Highlight</span>
                </div>
                <h4 className="gv-visual-card__title">{card.title}</h4>
                <p className="gv-visual-card__desc">{card.text}</p>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 3. VISION & MISSION */}
      {tab === 'pillars' && content && (
        <>
          <div className="gv-section-strip gv-section-strip--no-img">
            <div className="gv-section-strip__body">
              <div className="gv-actions-row">
                <span className="gv-badge gv-badge--info">{content.visionSectionLabel}</span>
                <span className="gv-badge gv-badge--neutral">Section Heading</span>
              </div>
              <h3>{content.visionSectionTitle}</h3>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() => openSectionEdit('visionHeading')}
            >
              <Pencil size={14} /> Edit Section Heading
            </button>
          </div>

          <div className="gv-toolbar">
            <div>
              <h3>Vision, Mission & Commitment Pillars ({pillars.length})</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Interactive showcase tabs rendered in the Vision & Values section.
              </p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setModal({
                  type: 'pillar',
                  item: {
                    pillarKey: '',
                    tag: '',
                    title: '',
                    text: '',
                    points: [],
                    icon: 'fa-compass',
                    featured: false,
                    sortOrder: pillars.length + 1,
                    isActive: true,
                  },
                })
              }
            >
              <Plus size={15} /> Add Pillar
            </button>
          </div>

          <div className="gv-cms-grid">
            {pillars.map((p) => (
              <article className="gv-feature-card" key={p.dbId}>
                <div className="gv-feature-card__head">
                  <span className="gv-badge gv-badge--info">{p.tag}</span>
                  <StatusBadge status={p.isActive ? 'active' : 'inactive'} />
                </div>
                <h4 className="gv-visual-card__title">{p.title}</h4>
                {p.text && <p className="gv-visual-card__desc">{p.text}</p>}
                {p.points?.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {p.points.map((pt, idx) => (
                      <div
                        key={idx}
                        style={{ fontSize: '0.8rem', display: 'flex', gap: 6, alignItems: 'center' }}
                      >
                        <Check size={13} color="var(--gv-teal)" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="gv-feature-card__foot">
                  <button
                    type="button"
                    className="gv-btn gv-btn--primary gv-btn--sm"
                    onClick={() => setModal({ type: 'pillar', item: { ...p } })}
                  >
                    <Pencil size={13} /> Edit Pillar
                  </button>
                  <button
                    type="button"
                    className="gv-btn gv-btn--danger gv-btn--sm"
                    onClick={() => deleteItem('pillar', p.dbId, p.title)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 4. WORK PROCESS */}
      {tab === 'steps' && content && (
        <>
          <div className="gv-section-strip gv-section-strip--no-img">
            <div className="gv-section-strip__body">
              <div className="gv-actions-row">
                <span className="gv-badge gv-badge--info">{content.approachLabel}</span>
                <span className="gv-badge gv-badge--neutral">Section Heading</span>
              </div>
              <h3>{content.approachTitle}</h3>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() => openSectionEdit('approachHeading')}
            >
              <Pencil size={14} /> Edit Section Heading
            </button>
          </div>

          <div className="gv-toolbar">
            <div>
              <h3>Work Process Cards ({workSteps.length})</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Pinned scroll deck cards shown in the Our Approach section.
              </p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setModal({
                  type: 'step',
                  item: {
                    step: String(workSteps.length + 1).padStart(2, '0'),
                    eyebrow: '',
                    title: '',
                    text: '',
                    image: '',
                    duration: 1000,
                    sortOrder: workSteps.length + 1,
                    isActive: true,
                  },
                })
              }
            >
              <Plus size={15} /> Add Step Card
            </button>
          </div>

          <div className="gv-cms-grid">
            {workSteps.map((s) => (
              <article className="gv-visual-card" key={s.id}>
                <div className="gv-visual-card__media">
                  {s.image && <img src={resolveMediaUrl(s.image)} alt={s.title} />}
                  <span className="gv-visual-card__badge-tl">Step {s.step}</span>
                  <div className="gv-visual-card__badge-tr">
                    <StatusBadge status={s.isActive ? 'active' : 'inactive'} />
                  </div>
                </div>
                <div className="gv-visual-card__body">
                  <div className="gv-visual-card__eyebrow">{s.eyebrow}</div>
                  <h4 className="gv-visual-card__title">{s.title}</h4>
                  <p className="gv-visual-card__desc">{s.text}</p>
                </div>
                <div className="gv-visual-card__foot">
                  <button
                    type="button"
                    className="gv-btn gv-btn--primary gv-btn--sm"
                    onClick={() => setModal({ type: 'step', item: { ...s } })}
                  >
                    <Pencil size={13} /> Edit Step
                  </button>
                  <button
                    type="button"
                    className="gv-btn gv-btn--danger gv-btn--sm"
                    onClick={() => deleteItem('step', s.id, s.title)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 5. DEDICATED CARE */}
      {tab === 'dedicated' && content && (
        <>
          <div className="gv-toolbar">
            <div>
              <h3>Dedicated Property Care Section</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                5-tower sliced photo showcase with headline, lead text, and checklist points.
              </p>
            </div>
          </div>

          <div className="gv-cms-grid">
            <article className="gv-banner-card">
              <div className="gv-banner-card__hero">
                {content.dedicatedImage && (
                  <img
                    src={resolveMediaUrl(content.dedicatedImage)}
                    alt={content.dedicatedTitle}
                    className="gv-banner-card__bg"
                  />
                )}
                <div className="gv-banner-card__scrim">
                  <span className="gv-banner-card__pill" style={{ alignSelf: 'flex-start' }}>
                    {content.dedicatedLabel}
                  </span>
                  <h4 className="gv-banner-card__title">{content.dedicatedTitle}</h4>
                </div>
              </div>
              <div className="gv-banner-card__body">
                <p className="gv-visual-card__desc">{content.dedicatedLead}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {(content.dedicatedPoints || []).map((pt, idx) => (
                    <div
                      key={idx}
                      style={{ fontSize: '0.82rem', display: 'flex', gap: 6, alignItems: 'center' }}
                    >
                      <Check size={13} color="var(--gv-teal)" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="gv-banner-card__foot">
                <span className="gv-muted" style={{ fontSize: '0.78rem' }}>
                  5-Tower Visual Showcase
                </span>
                <button
                  type="button"
                  className="gv-btn gv-btn--primary gv-btn--sm"
                  onClick={() => openSectionEdit('dedicated')}
                >
                  <Pencil size={13} /> Edit Dedicated Care
                </button>
              </div>
            </article>
          </div>
        </>
      )}

      {/* 6. WHY CHOOSE US */}
      {tab === 'why' && content && (
        <>
          <div className="gv-section-strip gv-section-strip--no-img">
            <div className="gv-section-strip__body">
              <div className="gv-actions-row">
                <span className="gv-badge gv-badge--info">
                  {content.whyLabel || 'Why Choose Us (Inheriting Home default)'}
                </span>
                <span className="gv-badge gv-badge--neutral">About Page Heading</span>
              </div>
              <h3>{content.whyTitle || 'Why Property Owners Choose Galaxy Ventures'}</h3>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() => openSectionEdit('whyHeading')}
            >
              <Pencil size={14} /> Edit Section Heading
            </button>
          </div>

          <div className="gv-toolbar">
            <div>
              <h3>Why Choose Us Feature Cards ({whyItems.length})</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Feature cards displayed below the Dedicated Property Care section.
              </p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setModal({
                  type: 'why',
                  item: {
                    itemKey: '',
                    icon: 'document',
                    title: '',
                    description: '',
                    duration: 900,
                    sortOrder: whyItems.length + 1,
                    isActive: true,
                  },
                })
              }
            >
              <Plus size={15} /> Add Card
            </button>
          </div>

          <div className="gv-cms-grid">
            {whyItems.map((w) => (
              <article className="gv-feature-card" key={w.dbId}>
                <div className="gv-feature-card__head">
                  <span className="gv-badge gv-badge--info">Icon: {w.icon}</span>
                  <StatusBadge status={w.isActive ? 'active' : 'inactive'} />
                </div>
                <h4 className="gv-visual-card__title">{w.title}</h4>
                <p className="gv-visual-card__desc">{w.description}</p>
                <div className="gv-feature-card__foot">
                  <button
                    type="button"
                    className="gv-btn gv-btn--primary gv-btn--sm"
                    onClick={() => setModal({ type: 'why', item: { ...w } })}
                  >
                    <Pencil size={13} /> Edit Card
                  </button>
                  <button
                    type="button"
                    className="gv-btn gv-btn--danger gv-btn--sm"
                    onClick={() => deleteItem('why', w.dbId, w.title)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 7. CONSULTATION CTA */}
      {tab === 'cta' && settings && (
        <>
          <div className="gv-toolbar">
            <div>
              <h3>Consultation CTA Banner</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Bottom call-to-action banner shown at the end of the About page (shared across site pages).
              </p>
            </div>
          </div>

          <div className="gv-cms-grid">
            <article className="gv-banner-card">
              <div className="gv-banner-card__hero">
                {settings.ctaBgImage && (
                  <img
                    src={resolveMediaUrl(settings.ctaBgImage)}
                    alt={settings.ctaHeading}
                    className="gv-banner-card__bg"
                  />
                )}
                <div className="gv-banner-card__scrim">
                  <div className="gv-banner-card__top">
                    <span className="gv-banner-card__pill">Bottom CTA Banner</span>
                    <span
                      className={`gv-badge ${settings.showConsultationCta !== false ? 'gv-badge--success' : 'gv-badge--neutral'}`}
                    >
                      {settings.showConsultationCta !== false ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                  <h4 className="gv-banner-card__title">{settings.ctaHeading}</h4>
                </div>
              </div>
              <div className="gv-banner-card__body">
                <p className="gv-visual-card__desc">{settings.ctaDescription}</p>
                <div className="gv-muted" style={{ fontSize: '0.82rem' }}>
                  Button Text: <strong>{settings.ctaButtonText}</strong>
                </div>
              </div>
              <div className="gv-banner-card__foot">
                <span className="gv-muted" style={{ fontSize: '0.78rem' }}>
                  Shared bottom banner section
                </span>
                <button
                  type="button"
                  className="gv-btn gv-btn--primary gv-btn--sm"
                  onClick={() => setCtaModal({ open: true, draft: { ...settings } })}
                >
                  <Pencil size={13} /> Edit CTA Banner
                </button>
              </div>
            </article>
          </div>
        </>
      )}

      {/* Section Content Edit Modal */}
      <Modal
        open={sectionModal.open}
        title="Edit About Section"
        size="lg"
        onClose={() => setSectionModal({ open: false, part: null, draft: null })}
      >
        {sectionModal.draft && (
          <form onSubmit={saveSectionDraft} className="gv-form-grid">
            {sectionModal.part === 'hero' && (
              <>
                <div className="gv-field">
                  <label>Page Hero Title*</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.heroTitle || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, heroTitle: e.target.value },
                      }))
                    }
                    required
                  />
                </div>
                <div className="gv-field">
                  <label>Breadcrumb Label*</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.heroCrumb || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, heroCrumb: e.target.value },
                      }))
                    }
                    required
                  />
                </div>
                <MediaField
                  label="Custom About Hero Image (Optional — blank uses Global Page Hero)"
                  value={sectionModal.draft.heroBgImage || ''}
                  onChange={(val) =>
                    setSectionModal((m) => ({
                      ...m,
                      draft: { ...m.draft, heroBgImage: val },
                    }))
                  }
                  folder="about"
                  fullWidth
                />
              </>
            )}

            {sectionModal.part === 'story' && (
              <>
                <div className="gv-field">
                  <label>Story Label</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.storyLabel || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, storyLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Story Heading</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.storyHeading || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, storyHeading: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field gv-field--full">
                  <label>Story Description</label>
                  <textarea
                    className="gv-textarea"
                    value={sectionModal.draft.storyDescription || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, storyDescription: e.target.value },
                      }))
                    }
                  />
                </div>
                <MediaField
                  label="Story Main Image"
                  value={sectionModal.draft.storyImage1 || ''}
                  onChange={(val) =>
                    setSectionModal((m) => ({
                      ...m,
                      draft: { ...m.draft, storyImage1: val },
                    }))
                  }
                  folder="about"
                />
                <MediaField
                  label="Story Floating Image"
                  value={sectionModal.draft.storyImage2 || ''}
                  onChange={(val) =>
                    setSectionModal((m) => ({
                      ...m,
                      draft: { ...m.draft, storyImage2: val },
                    }))
                  }
                  folder="about"
                />
                <div className="gv-field gv-field--full">
                  <label>Floating Image Caption</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.storyCaption || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, storyCaption: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field gv-field--full">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <label style={{ marginBottom: 0 }}>Story Highlight Cards</label>
                    <button
                      type="button"
                      className="gv-btn gv-btn--secondary gv-btn--sm"
                      onClick={addDraftHighlight}
                    >
                      <Plus size={14} /> Add Card
                    </button>
                  </div>
                  <div className="gv-grid-2">
                    {(sectionModal.draft.storyHighlights || []).map((card, idx) => (
                      <div className="gv-subcard gv-form-grid" key={idx}>
                        <div
                          className="gv-field gv-field--full"
                          style={{
                            display: 'flex',
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                          }}
                        >
                          <span style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>
                            Highlight #{idx + 1}
                          </span>
                          <button
                            type="button"
                            className="gv-btn gv-btn--danger gv-btn--sm"
                            onClick={() => removeDraftHighlight(idx)}
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                        <div className="gv-field gv-field--full">
                          <label>Title</label>
                          <input
                            className="gv-input"
                            value={card.title || ''}
                            onChange={(e) => updateDraftHighlight(idx, 'title', e.target.value)}
                          />
                        </div>
                        <div className="gv-field gv-field--full">
                          <label>Text</label>
                          <textarea
                            className="gv-textarea"
                            rows={2}
                            value={card.text || ''}
                            onChange={(e) => updateDraftHighlight(idx, 'text', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {sectionModal.part === 'dedicated' && (
              <>
                <div className="gv-field">
                  <label>Label</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.dedicatedLabel || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, dedicatedLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Title</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.dedicatedTitle || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, dedicatedTitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field gv-field--full">
                  <label>Lead Paragraph</label>
                  <textarea
                    className="gv-textarea"
                    value={sectionModal.draft.dedicatedLead || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, dedicatedLead: e.target.value },
                      }))
                    }
                  />
                </div>
                <MediaField
                  label="5-Tower Feature Image"
                  value={sectionModal.draft.dedicatedImage || ''}
                  onChange={(val) =>
                    setSectionModal((m) => ({
                      ...m,
                      draft: { ...m.draft, dedicatedImage: val },
                    }))
                  }
                  folder="home"
                  fullWidth
                />
                <StringListEditor
                  label="Checklist Points"
                  items={sectionModal.draft.dedicatedPoints || []}
                  onChange={(arr) =>
                    setSectionModal((m) => ({
                      ...m,
                      draft: { ...m.draft, dedicatedPoints: arr },
                    }))
                  }
                  addLabel="Add Point"
                />
              </>
            )}

            {sectionModal.part === 'visionHeading' && (
              <>
                <div className="gv-field">
                  <label>Vision Section Label</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.visionSectionLabel || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, visionSectionLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Vision Section Title</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.visionSectionTitle || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, visionSectionTitle: e.target.value },
                      }))
                    }
                  />
                </div>
              </>
            )}

            {sectionModal.part === 'approachHeading' && (
              <>
                <div className="gv-field">
                  <label>Approach Label</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.approachLabel || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, approachLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Approach Title</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.approachTitle || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, approachTitle: e.target.value },
                      }))
                    }
                  />
                </div>
              </>
            )}

            {sectionModal.part === 'whyHeading' && (
              <>
                <div className="gv-field">
                  <label>About Why Choose Us Label (Optional override)</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.whyLabel || ''}
                    placeholder="Why Choose Us"
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, whyLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>About Why Choose Us Title (Optional override)</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.whyTitle || ''}
                    placeholder="Why Property Owners Choose Galaxy Ventures"
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, whyTitle: e.target.value },
                      }))
                    }
                  />
                </div>
              </>
            )}

            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setSectionModal({ open: false, part: null, draft: null })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                <Save size={14} /> {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Consultation CTA Edit Modal */}
      <Modal
        open={ctaModal.open}
        title="Edit Consultation CTA Banner"
        size="lg"
        onClose={() => setCtaModal({ open: false, draft: null })}
      >
        {ctaModal.draft && (
          <form onSubmit={saveCtaDraft} className="gv-form-grid">
            <div className="gv-field">
              <label>CTA Heading</label>
              <input
                className="gv-input"
                value={ctaModal.draft.ctaHeading || ''}
                onChange={(e) =>
                  setCtaModal((m) => ({ ...m, draft: { ...m.draft, ctaHeading: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>CTA Button Text</label>
              <input
                className="gv-input"
                value={ctaModal.draft.ctaButtonText || ''}
                onChange={(e) =>
                  setCtaModal((m) => ({
                    ...m,
                    draft: { ...m.draft, ctaButtonText: e.target.value },
                  }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>CTA Description</label>
              <textarea
                className="gv-textarea"
                value={ctaModal.draft.ctaDescription || ''}
                onChange={(e) =>
                  setCtaModal((m) => ({
                    ...m,
                    draft: { ...m.draft, ctaDescription: e.target.value },
                  }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={ctaModal.draft.showConsultationCta !== false}
                  onChange={(e) =>
                    setCtaModal((m) => ({
                      ...m,
                      draft: { ...m.draft, showConsultationCta: e.target.checked },
                    }))
                  }
                />
                Show Consultation CTA Banner on Website
              </label>
            </div>
            <MediaField
              label="CTA Banner Background Image"
              value={ctaModal.draft.ctaBgImage || ''}
              onChange={(val) =>
                setCtaModal((m) => ({ ...m, draft: { ...m.draft, ctaBgImage: val } }))
              }
              folder="settings"
              fullWidth
            />
            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setCtaModal({ open: false, draft: null })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                <Save size={14} /> {saving ? 'Saving...' : 'Save CTA Banner'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Pillar / Work Step / Why Choose Us Modal */}
      <Modal
        open={Boolean(modal.type)}
        title={
          modal.type === 'pillar'
            ? 'Mission / Vision Pillar'
            : modal.type === 'step'
              ? 'Work Process Step'
              : 'Why Choose Us Card'
        }
        onClose={() => setModal({ type: null, item: null })}
      >
        {modal.type === 'pillar' && modal.item && (
          <form onSubmit={saveModal} className="gv-form-grid">
            <div className="gv-field">
              <label>Tag*</label>
              <input
                className="gv-input"
                value={modal.item.tag}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, tag: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>FontAwesome Icon Class</label>
              <input
                className="gv-input"
                value={modal.item.icon || 'fa-compass'}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, icon: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Title*</label>
              <input
                className="gv-input"
                value={modal.item.title}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, title: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Description</label>
              <textarea
                className="gv-textarea"
                value={modal.item.text || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, text: e.target.value } }))
                }
              />
            </div>
            <StringListEditor
              label="Optional Bullet Points"
              items={modal.item.points || []}
              onChange={(arr) =>
                setModal((m) => ({ ...m, item: { ...m.item, points: arr } }))
              }
              addLabel="Add Bullet Point"
            />
            <div className="gv-field">
              <label>Sort Order</label>
              <input
                type="number"
                className="gv-input"
                value={modal.item.sortOrder}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, sortOrder: Number(e.target.value) } }))
                }
              />
            </div>
            <div className="gv-field" style={{ justifyContent: 'flex-end' }}>
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(modal.item.isActive)}
                  onChange={(e) =>
                    setModal((m) => ({ ...m, item: { ...m.item, isActive: e.target.checked } }))
                  }
                />
                Active
              </label>
            </div>
            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setModal({ type: null, item: null })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Pillar'}
              </button>
            </div>
          </form>
        )}

        {modal.type === 'step' && modal.item && (
          <form onSubmit={saveModal} className="gv-form-grid">
            <div className="gv-field">
              <label>Step Number*</label>
              <input
                className="gv-input"
                value={modal.item.step}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, step: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Eyebrow*</label>
              <input
                className="gv-input"
                value={modal.item.eyebrow}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, eyebrow: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Title*</label>
              <input
                className="gv-input"
                value={modal.item.title}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, title: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Description*</label>
              <textarea
                className="gv-textarea"
                value={modal.item.text}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, text: e.target.value } }))
                }
                required
              />
            </div>
            <MediaField
              label="Step Image"
              value={modal.item.image || ''}
              onChange={(val) => setModal((m) => ({ ...m, item: { ...m.item, image: val } }))}
              folder="about"
              fullWidth
            />
            <div className="gv-field">
              <label>Sort Order</label>
              <input
                type="number"
                className="gv-input"
                value={modal.item.sortOrder}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, sortOrder: Number(e.target.value) } }))
                }
              />
            </div>
            <div className="gv-field" style={{ justifyContent: 'flex-end' }}>
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(modal.item.isActive)}
                  onChange={(e) =>
                    setModal((m) => ({ ...m, item: { ...m.item, isActive: e.target.checked } }))
                  }
                />
                Active
              </label>
            </div>
            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setModal({ type: null, item: null })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Step'}
              </button>
            </div>
          </form>
        )}

        {modal.type === 'why' && modal.item && (
          <form onSubmit={saveModal} className="gv-form-grid">
            <div className="gv-field">
              <label>Icon Key</label>
              <select
                className="gv-select"
                value={modal.item.icon}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, icon: e.target.value } }))
                }
              >
                {WHY_ICONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
            </div>
            <div className="gv-field">
              <label>Sort Order</label>
              <input
                type="number"
                className="gv-input"
                value={modal.item.sortOrder}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, sortOrder: Number(e.target.value) } }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Title*</label>
              <input
                className="gv-input"
                value={modal.item.title}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, title: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Description*</label>
              <textarea
                className="gv-textarea"
                value={modal.item.description}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, description: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(modal.item.isActive)}
                  onChange={(e) =>
                    setModal((m) => ({ ...m, item: { ...m.item, isActive: e.target.checked } }))
                  }
                />
                Active
              </label>
            </div>
            <div className="gv-modal__actions">
              <button
                type="button"
                className="gv-btn gv-btn--secondary"
                onClick={() => setModal({ type: null, item: null })}
              >
                Cancel
              </button>
              <button type="submit" className="gv-btn gv-btn--primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Card'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
