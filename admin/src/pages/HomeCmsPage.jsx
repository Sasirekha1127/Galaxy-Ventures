import { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Quote,
  Save,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import {
  homeCmsApi,
  resolveMediaUrl,
  servicesApi,
  settingsApi,
  testimonialsApi,
} from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import StatusBadge from '../components/StatusBadge';
import { MediaField } from '../components/MediaPickerModal';
import { StringListEditor } from '../components/ArrayFieldEditors';

const TABS = [
  { key: 'hero', label: '1. Hero Banners' },
  { key: 'about', label: '2. About Section' },
  { key: 'how', label: '3. How It Works' },
  { key: 'services', label: '4. Services Slider' },
  { key: 'reveal', label: '5. Reveal Showcase' },
  { key: 'why', label: '6. Why Choose Us' },
  { key: 'testimonials', label: '7. Testimonials' },
  { key: 'cta', label: '8. Consultation CTA' },
];

const HOW_ICONS = [
  'contract',
  'audit',
  'marketing',
  'screening',
  'moveIn',
  'inspection',
  'renewal',
  'replacement',
];
const WHY_ICONS = ['document', 'search', 'clock', 'rocket', 'growth', 'payment'];

export default function HomeCmsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('hero');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [content, setContent] = useState(null);
  const [settings, setSettings] = useState(null);
  const [heroSlides, setHeroSlides] = useState([]);
  const [revealSlides, setRevealSlides] = useState([]);
  const [howSteps, setHowSteps] = useState([]);
  const [whyItems, setWhyItems] = useState([]);
  const [services, setServices] = useState([]);
  const [serviceCategories, setServiceCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  const [modal, setModal] = useState({ type: null, item: null });
  const [sectionModal, setSectionModal] = useState({ open: false, part: null, draft: null });
  const [ctaModal, setCtaModal] = useState({ open: false, draft: null });

  const loadAll = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const [cRes, hRes, rRes, howRes, wRes, svcRes, catRes, testRes, setRes] =
          await Promise.all([
            homeCmsApi.getContent(),
            homeCmsApi.listHeroSlides(),
            homeCmsApi.listRevealSlides(),
            homeCmsApi.listHowItWorks(),
            homeCmsApi.listWhyChooseUs(),
            servicesApi.list(),
            servicesApi.listCategories(),
            testimonialsApi.list(),
            settingsApi.get(),
          ]);
        setContent(cRes.data);
        setHeroSlides(hRes.data || []);
        setRevealSlides(rRes.data || []);
        setHowSteps(howRes.data || []);
        setWhyItems(wRes.data || []);
        setServices(svcRes.data || []);
        setServiceCategories(catRes.data || []);
        setTestimonials(testRes.data || []);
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
    setSectionModal({
      open: true,
      part,
      draft: {
        ...content,
        serviceCardBtnText: settings?.serviceCardBtnText || 'View service',
      },
    });
  };

  const saveSectionDraft = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await homeCmsApi.updateContent(sectionModal.draft);
      setContent(res.data);
      if (sectionModal.part === 'services' && settings) {
        const sRes = await settingsApi.update({
          ...settings,
          serviceCardBtnText: sectionModal.draft.serviceCardBtnText,
        });
        setSettings(sRes.data);
      }
      setSectionModal({ open: false, part: null, draft: null });
      toast.success('Home section updated');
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

  const updateDraftPillar = (idx, key, val) => {
    const next = [...(sectionModal.draft.aboutPillars || [])];
    next[idx] = { ...next[idx], [key]: val };
    setSectionModal((m) => ({ ...m, draft: { ...m.draft, aboutPillars: next } }));
  };

  const addDraftPillar = () => {
    const current = sectionModal.draft.aboutPillars || [];
    const nextNo = String(current.length + 1).padStart(2, '0');
    setSectionModal((m) => ({
      ...m,
      draft: {
        ...m.draft,
        aboutPillars: [...current, { no: nextNo, title: '', text: '' }],
      },
    }));
  };

  const removeDraftPillar = (idx) => {
    const current = sectionModal.draft.aboutPillars || [];
    const next = current.filter((_, i) => i !== idx);
    setSectionModal((m) => ({ ...m, draft: { ...m.draft, aboutPillars: next } }));
  };

  const handleModalSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { type, item } = modal;
    try {
      if (type === 'hero') {
        if (item.dbId) await homeCmsApi.updateHeroSlide(item.dbId, item);
        else await homeCmsApi.createHeroSlide(item);
      } else if (type === 'reveal') {
        if (item.dbId) await homeCmsApi.updateRevealSlide(item.dbId, item);
        else await homeCmsApi.createRevealSlide(item);
      } else if (type === 'how') {
        if (item.id) await homeCmsApi.updateHowItWorks(item.id, item);
        else await homeCmsApi.createHowItWorks(item);
      } else if (type === 'why') {
        if (item.dbId) await homeCmsApi.updateWhyChooseUs(item.dbId, item);
        else await homeCmsApi.createWhyChooseUs(item);
      } else if (type === 'testimonial') {
        if (item.dbId) await testimonialsApi.update(item.dbId, item);
        else await testimonialsApi.create(item);
      } else if (type === 'service') {
        const svcPayload = {
          categoryId: Number(item.categoryId || serviceCategories[0]?.id || 1),
          number: item.number,
          title: item.title,
          tagline: item.tagline || '',
          description: item.description,
          overview: item.overview || item.description,
          image: item.image,
          sortOrder: Number(item.sortOrder || 0),
          showInHomeSlider: Boolean(item.showInHomeSlider),
          showInPopup: Boolean(item.showInPopup),
          isActive: Boolean(item.isActive),
        };
        if (item.dbId) await servicesApi.update(item.dbId, svcPayload);
        else await servicesApi.create(svcPayload);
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

  const handleDelete = async (type, id, label) => {
    if (!window.confirm(`Delete "${label}"?`)) return;
    try {
      if (type === 'hero') await homeCmsApi.deleteHeroSlide(id);
      else if (type === 'reveal') await homeCmsApi.deleteRevealSlide(id);
      else if (type === 'how') await homeCmsApi.deleteHowItWorks(id);
      else if (type === 'why') await homeCmsApi.deleteWhyChooseUs(id);
      else if (type === 'testimonial') await testimonialsApi.remove(id);
      else if (type === 'service') await servicesApi.remove(id);
      toast.success('Deleted');
      await loadAll({ silent: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const toggleServiceHomeSlider = async (svc) => {
    try {
      await servicesApi.update(svc.dbId, { showInHomeSlider: !svc.showInHomeSlider });
      toast.success(
        svc.showInHomeSlider
          ? `"${svc.title}" hidden from Home Slider`
          : `"${svc.title}" added to Home Slider`,
      );
      await loadAll({ silent: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <p className="gv-muted">Loading Home CMS...</p>;

  const homeSliderServices = services.filter((s) => s.showInHomeSlider);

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

      {/* 1. HERO BANNERS */}
      {tab === 'hero' && (
        <>
          <div className="gv-toolbar">
            <div>
              <h3>Hero Banner Slides ({heroSlides.length})</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Manage Hero Banner slides, background photos, headlines, rotating accent words, and CTA links.
              </p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setModal({
                  type: 'hero',
                  item: {
                    slug: '',
                    tagLine: '',
                    titleLine1: '',
                    titleLine2: '',
                    titleAccents: ['Clarity', 'Care'],
                    description: '',
                    ctaText: 'Explore Services',
                    ctaLink: '/services',
                    background: '',
                    sortOrder: heroSlides.length + 1,
                    isActive: true,
                  },
                })
              }
            >
              <Plus size={15} /> Add Hero Banner
            </button>
          </div>

          <div className="gv-cms-grid">
            {heroSlides.map((s) => (
              <article className="gv-banner-card" key={s.dbId}>
                <div className="gv-banner-card__hero">
                  {s.background && (
                    <img
                      src={resolveMediaUrl(s.background)}
                      alt={s.titleLine1}
                      className="gv-banner-card__bg"
                    />
                  )}
                  <div className="gv-banner-card__scrim">
                    <div className="gv-banner-card__top">
                      <span className="gv-banner-card__pill">Slide #{s.sortOrder}</span>
                      <StatusBadge status={s.isActive ? 'active' : 'inactive'} />
                    </div>
                    <span className="gv-banner-card__pill" style={{ alignSelf: 'flex-start' }}>
                      <Sparkles size={12} /> {s.tagLine}
                    </span>
                    <h4 className="gv-banner-card__title">
                      {s.titleLine1} {s.titleLine2}{' '}
                      <span>{(s.titleAccents || [])[0] || ''}</span>
                    </h4>
                  </div>
                </div>

                <div className="gv-banner-card__body">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {(s.titleAccents || []).map((word, idx) => (
                      <span key={idx} className="gv-badge gv-badge--info">
                        {word}
                      </span>
                    ))}
                  </div>
                  <div className="gv-muted" style={{ fontSize: '0.8rem' }}>
                    CTA: <strong>{s.ctaText}</strong> ({s.ctaLink})
                  </div>
                </div>

                <div className="gv-banner-card__foot">
                  <button
                    type="button"
                    className="gv-btn gv-btn--primary gv-btn--sm"
                    onClick={() => setModal({ type: 'hero', item: { ...s } })}
                  >
                    <Pencil size={13} /> Edit Banner
                  </button>
                  <button
                    type="button"
                    className="gv-btn gv-btn--danger gv-btn--sm"
                    onClick={() => handleDelete('hero', s.dbId, s.titleLine1)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 2. ABOUT SECTION */}
      {tab === 'about' && content && (
        <>
          <div className="gv-section-strip">
            <div className="gv-section-strip__thumb">
              {content.aboutImage && (
                <img src={resolveMediaUrl(content.aboutImage)} alt={content.aboutTitle} />
              )}
            </div>
            <div className="gv-section-strip__body">
              <div className="gv-actions-row">
                <span className="gv-badge gv-badge--info">{content.aboutEyebrow}</span>
                <span className="gv-badge gv-badge--neutral">
                  {content.aboutBadgeCount} {content.aboutBadgeLabel} — {content.aboutBadgeSublabel}
                </span>
              </div>
              <h3>{content.aboutTitle}</h3>
              <p>{content.aboutLead}</p>
              <div className="gv-muted" style={{ fontSize: '0.8rem' }}>
                Primary: <strong>{content.aboutCtaText}</strong> ({content.aboutCtaLink || '/about'}) · Secondary:{' '}
                <strong>{content.aboutSecondaryCtaText}</strong> ({content.aboutSecondaryCtaLink || '/services'})
              </div>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() => openSectionEdit('about')}
            >
              <Pencil size={14} /> Edit About & Pillars
            </button>
          </div>

          <div className="gv-toolbar">
            <div>
              <h3>About Pillars ({(content.aboutPillars || []).length})</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Numbered pillar highlights shown inside the Home About section. Click Edit About & Pillars to add, edit, or remove pillars.
              </p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--secondary"
              onClick={() => openSectionEdit('about')}
            >
              <Plus size={15} /> Manage Pillars
            </button>
          </div>

          <div className="gv-cms-grid gv-cms-grid--compact">
            {(content.aboutPillars || []).map((pillar, idx) => (
              <article className="gv-feature-card" key={`${pillar.no}-${idx}`}>
                <div className="gv-feature-card__head">
                  <span className="gv-feature-card__num">{pillar.no}</span>
                  <span className="gv-badge gv-badge--neutral">Pillar #{idx + 1}</span>
                </div>
                <h4 className="gv-visual-card__title">{pillar.title}</h4>
                <p className="gv-visual-card__desc">{pillar.text}</p>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 3. HOW IT WORKS */}
      {tab === 'how' && content && (
        <>
          <div className="gv-section-strip">
            <div className="gv-section-strip__thumb">
              {content.howBgImage && (
                <img src={resolveMediaUrl(content.howBgImage)} alt={content.howTitle} />
              )}
            </div>
            <div className="gv-section-strip__body">
              <div className="gv-actions-row">
                <span className="gv-badge gv-badge--info">{content.howEyebrow}</span>
                <span className="gv-badge gv-badge--neutral">Section Banner & Header</span>
              </div>
              <h3>{content.howTitle}</h3>
              <p>{content.howSubtitle}</p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() => openSectionEdit('how')}
            >
              <Pencil size={14} /> Edit Section Banner
            </button>
          </div>

          <div className="gv-toolbar">
            <div>
              <h3>Process Steps ({howSteps.length})</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Step-by-step cards rendered below the How It Works heading.
              </p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setModal({
                  type: 'how',
                  item: {
                    step: String(howSteps.length + 1).padStart(2, '0'),
                    icon: 'contract',
                    title: '',
                    desc: '',
                    duration: 900,
                    sortOrder: howSteps.length + 1,
                    isActive: true,
                  },
                })
              }
            >
              <Plus size={15} /> Add Step
            </button>
          </div>

          <div className="gv-cms-grid gv-cms-grid--compact">
            {howSteps.map((s) => (
              <article className="gv-feature-card" key={s.id}>
                <div className="gv-feature-card__head">
                  <span className="gv-feature-card__num">{s.step}</span>
                  <div className="gv-actions-row">
                    <span className="gv-badge gv-badge--neutral">{s.icon}</span>
                    <StatusBadge status={s.isActive ? 'active' : 'inactive'} />
                  </div>
                </div>
                <h4 className="gv-visual-card__title">{s.title}</h4>
                <p className="gv-visual-card__desc">{s.desc}</p>
                <div className="gv-feature-card__foot">
                  <button
                    type="button"
                    className="gv-btn gv-btn--primary gv-btn--sm"
                    onClick={() => setModal({ type: 'how', item: { ...s } })}
                  >
                    <Pencil size={13} /> Edit
                  </button>
                  <button
                    type="button"
                    className="gv-icon-btn gv-icon-btn--danger"
                    onClick={() => handleDelete('how', s.id, s.title)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 4. SERVICES SLIDER */}
      {tab === 'services' && content && (
        <>
          <div className="gv-section-strip">
            <div className="gv-section-strip__thumb">
              {content.servicesBgImage && (
                <img src={resolveMediaUrl(content.servicesBgImage)} alt={content.servicesTitle} />
              )}
            </div>
            <div className="gv-section-strip__body">
              <div className="gv-actions-row">
                <span className="gv-badge gv-badge--info">{content.servicesEyebrow}</span>
                <span className="gv-badge gv-badge--neutral">Services Slider Header</span>
              </div>
              <h3>{content.servicesTitle}</h3>
              <p>
                Top CTA: <strong>{content.servicesCtaText}</strong> · Door Card Button:{' '}
                <strong>{settings?.serviceCardBtnText || 'View service'}</strong>
              </p>
            </div>
            <div className="gv-actions-row">
              <button
                type="button"
                className="gv-btn gv-btn--primary"
                onClick={() => openSectionEdit('services')}
              >
                <Pencil size={14} /> Edit Header Banner
              </button>
            </div>
          </div>

          <div className="gv-toolbar">
            <div>
              <h3>Services in Home Slider ({homeSliderServices.length} active of {services.length})</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Edit any Door Card directly here, toggle slider visibility, or add a new service.
              </p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setModal({
                  type: 'service',
                  item: {
                    categoryId: serviceCategories[0]?.id || '',
                    number: String(services.length + 1).padStart(2, '0'),
                    title: '',
                    tagline: '',
                    description: '',
                    overview: '',
                    image: '',
                    sortOrder: services.length + 1,
                    showInHomeSlider: true,
                    showInPopup: true,
                    isActive: true,
                  },
                })
              }
            >
              <Plus size={15} /> Add Service Card
            </button>
          </div>

          <div className="gv-cms-grid gv-cms-grid--compact">
            {services.map((svc) => (
              <article className="gv-banner-card" key={svc.dbId}>
                <div className="gv-banner-card__hero" style={{ height: 145 }}>
                  {svc.image && (
                    <img
                      src={resolveMediaUrl(svc.image)}
                      alt={svc.title}
                      className="gv-banner-card__bg"
                    />
                  )}
                  <div className="gv-banner-card__scrim">
                    <div className="gv-banner-card__top">
                      <span className="gv-banner-card__pill">#{svc.number}</span>
                      <span
                        className={`gv-badge ${svc.showInHomeSlider ? 'gv-badge--success' : 'gv-badge--neutral'}`}
                      >
                        {svc.showInHomeSlider ? 'In Home Slider' : 'Hidden'}
                      </span>
                    </div>
                    <h4 className="gv-banner-card__title">{svc.title}</h4>
                  </div>
                </div>
                <div className="gv-banner-card__body">
                  <p className="gv-visual-card__desc">{svc.description}</p>
                </div>
                <div className="gv-banner-card__foot">
                  <button
                    type="button"
                    className={`gv-btn gv-btn--sm ${svc.showInHomeSlider ? 'gv-btn--secondary' : 'gv-btn--primary'}`}
                    onClick={() => toggleServiceHomeSlider(svc)}
                  >
                    {svc.showInHomeSlider ? <EyeOff size={13} /> : <Eye size={13} />}
                    {svc.showInHomeSlider ? 'Hide' : 'Show'}
                  </button>
                  <div className="gv-actions-row">
                    <button
                      type="button"
                      className="gv-btn gv-btn--primary gv-btn--sm"
                      onClick={() => setModal({ type: 'service', item: { ...svc } })}
                    >
                      <Pencil size={13} /> Edit
                    </button>
                    <button
                      type="button"
                      className="gv-icon-btn gv-icon-btn--danger"
                      onClick={() => handleDelete('service', svc.dbId, svc.title)}
                      title="Delete Service"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 5. REVEAL SHOWCASE */}
      {tab === 'reveal' && (
        <>
          <div className="gv-toolbar">
            <div>
              <h3>Exterior / Property Reveal Showcase ({revealSlides.length})</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Full-screen scroll reveal banner slides shown on the Home page.
              </p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setModal({
                  type: 'reveal',
                  item: {
                    slideKey: '',
                    index: String(revealSlides.length + 1).padStart(2, '0'),
                    label: '',
                    title: '',
                    caption: '',
                    image: '',
                    sortOrder: revealSlides.length + 1,
                    isActive: true,
                  },
                })
              }
            >
              <Plus size={15} /> Add Reveal Slide
            </button>
          </div>

          <div className="gv-cms-grid">
            {revealSlides.map((r) => (
              <article className="gv-banner-card" key={r.dbId}>
                <div className="gv-banner-card__hero">
                  {r.image && (
                    <img src={resolveMediaUrl(r.image)} alt={r.title} className="gv-banner-card__bg" />
                  )}
                  <div className="gv-banner-card__scrim">
                    <div className="gv-banner-card__top">
                      <span className="gv-banner-card__pill">
                        {r.index} · {r.label}
                      </span>
                      <StatusBadge status={r.isActive ? 'active' : 'inactive'} />
                    </div>
                    <h4 className="gv-banner-card__title">{r.title}</h4>
                  </div>
                </div>
                <div className="gv-banner-card__body">
                  <p className="gv-visual-card__desc">{r.caption}</p>
                </div>
                <div className="gv-banner-card__foot">
                  <button
                    type="button"
                    className="gv-btn gv-btn--primary gv-btn--sm"
                    onClick={() => setModal({ type: 'reveal', item: { ...r } })}
                  >
                    <Pencil size={13} /> Edit Slide
                  </button>
                  <button
                    type="button"
                    className="gv-btn gv-btn--danger gv-btn--sm"
                    onClick={() => handleDelete('reveal', r.dbId, r.title)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 6. WHY CHOOSE US */}
      {tab === 'why' && content && (
        <>
          <div className="gv-section-strip gv-section-strip--no-img">
            <div className="gv-section-strip__body">
              <div className="gv-actions-row">
                <span className="gv-badge gv-badge--info">{content.whyLabel}</span>
                <span className="gv-badge gv-badge--neutral">Section Heading</span>
              </div>
              <h3>{content.whyTitle}</h3>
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
                Feature cards displayed below the Why Choose Us heading.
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
                    onClick={() => handleDelete('why', w.dbId, w.title)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 7. TESTIMONIALS */}
      {tab === 'testimonials' && content && (
        <>
          <div className="gv-section-strip gv-section-strip--no-img">
            <div className="gv-section-strip__body">
              <div className="gv-actions-row">
                <span className="gv-badge gv-badge--info">{content.testimonialLabel}</span>
                <span className="gv-badge gv-badge--neutral">Section Heading</span>
              </div>
              <h3>{content.testimonialTitle}</h3>
              <p>{content.testimonialSummary}</p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() => openSectionEdit('testimonialHeading')}
            >
              <Pencil size={14} /> Edit Section Heading
            </button>
          </div>

          <div className="gv-toolbar">
            <div>
              <h3>Testimonials & Hero Marquee Reviews ({testimonials.length})</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Reviews marked “Hero Marquee” also scroll inside the Home Hero Banner.
              </p>
            </div>
            <button
              type="button"
              className="gv-btn gv-btn--primary"
              onClick={() =>
                setModal({
                  type: 'testimonial',
                  item: {
                    name: '',
                    role: '',
                    quote: '',
                    rating: 5,
                    showInHeroMarquee: true,
                    sortOrder: testimonials.length + 1,
                    isActive: true,
                  },
                })
              }
            >
              <Plus size={15} /> Add Testimonial
            </button>
          </div>

          <div className="gv-cms-grid">
            {testimonials.map((item) => (
              <article className="gv-feature-card" key={item.dbId}>
                <div className="gv-feature-card__head">
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} size={14} fill="#F59E0B" color="#F59E0B" />
                    ))}
                  </div>
                  <div className="gv-actions-row">
                    {item.showInHeroMarquee && (
                      <span className="gv-badge gv-badge--info">Hero Marquee</span>
                    )}
                    <StatusBadge status={item.isActive ? 'active' : 'inactive'} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <Quote size={18} color="var(--gv-teal)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--gv-text)' }}>
                    “{item.quote}”
                  </p>
                </div>

                <div>
                  <div style={{ fontWeight: 700, color: 'var(--gv-navy)', fontSize: '0.92rem' }}>
                    {item.name}
                  </div>
                  {item.role && (
                    <div className="gv-muted" style={{ fontSize: '0.78rem' }}>
                      {item.role}
                    </div>
                  )}
                </div>

                <div className="gv-feature-card__foot">
                  <button
                    type="button"
                    className="gv-btn gv-btn--primary gv-btn--sm"
                    onClick={() => setModal({ type: 'testimonial', item: { ...item } })}
                  >
                    <Pencil size={13} /> Edit Review
                  </button>
                  <button
                    type="button"
                    className="gv-btn gv-btn--danger gv-btn--sm"
                    onClick={() => handleDelete('testimonial', item.dbId, item.name)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {/* 8. CONSULTATION CTA */}
      {tab === 'cta' && settings && (
        <>
          <div className="gv-toolbar">
            <div>
              <h3>Consultation CTA Banner</h3>
              <p className="gv-muted" style={{ margin: '2px 0 0' }}>
                Bottom call-to-action banner shown at the end of the Home page (shared across site pages).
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

      {/* Section Copy & Banner Modal */}
      <Modal
        open={sectionModal.open}
        title="Edit Home Section Content"
        size="lg"
        onClose={() => setSectionModal({ open: false, part: null, draft: null })}
      >
        {sectionModal.draft && (
          <form onSubmit={saveSectionDraft} className="gv-form-grid">
            {sectionModal.part === 'about' && (
              <>
                <div className="gv-field">
                  <label>About Eyebrow</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.aboutEyebrow || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, aboutEyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>About Title</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.aboutTitle || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, aboutTitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field gv-field--full">
                  <label>About Lead Paragraph</label>
                  <textarea
                    className="gv-textarea"
                    value={sectionModal.draft.aboutLead || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, aboutLead: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Badge Count & Label</label>
                  <div className="gv-actions-row">
                    <input
                      type="number"
                      className="gv-input"
                      style={{ width: 90 }}
                      value={sectionModal.draft.aboutBadgeCount ?? 9}
                      onChange={(e) =>
                        setSectionModal((m) => ({
                          ...m,
                          draft: { ...m.draft, aboutBadgeCount: Number(e.target.value) },
                        }))
                      }
                    />
                    <input
                      className="gv-input"
                      value={sectionModal.draft.aboutBadgeLabel || ''}
                      onChange={(e) =>
                        setSectionModal((m) => ({
                          ...m,
                          draft: { ...m.draft, aboutBadgeLabel: e.target.value },
                        }))
                      }
                    />
                  </div>
                </div>
                <div className="gv-field">
                  <label>Badge Sublabel</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.aboutBadgeSublabel || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, aboutBadgeSublabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Primary CTA Text</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.aboutCtaText || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, aboutCtaText: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Primary CTA Link</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.aboutCtaLink || ''}
                    placeholder="/about"
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, aboutCtaLink: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Secondary Link Text</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.aboutSecondaryCtaText || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, aboutSecondaryCtaText: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Secondary CTA Link</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.aboutSecondaryCtaLink || ''}
                    placeholder="/services"
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, aboutSecondaryCtaLink: e.target.value },
                      }))
                    }
                  />
                </div>
                <MediaField
                  label="About Photo"
                  value={sectionModal.draft.aboutImage || ''}
                  onChange={(val) =>
                    setSectionModal((m) => ({
                      ...m,
                      draft: { ...m.draft, aboutImage: val },
                    }))
                  }
                  folder="home"
                  fullWidth
                />
                <div className="gv-field gv-field--full">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}
                  >
                    <label style={{ marginBottom: 0 }}>About Pillars</label>
                    <button
                      type="button"
                      className="gv-btn gv-btn--secondary gv-btn--sm"
                      onClick={addDraftPillar}
                    >
                      <Plus size={14} /> Add Pillar
                    </button>
                  </div>
                  <div className="gv-grid-2">
                    {(sectionModal.draft.aboutPillars || []).map((pillar, idx) => (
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
                            Pillar #{idx + 1}
                          </span>
                          <button
                            type="button"
                            className="gv-btn gv-btn--danger gv-btn--sm"
                            onClick={() => removeDraftPillar(idx)}
                            title="Delete Pillar"
                          >
                            <Trash2 size={13} /> Delete
                          </button>
                        </div>
                        <div className="gv-field">
                          <label>No.</label>
                          <input
                            className="gv-input"
                            value={pillar.no || ''}
                            onChange={(e) => updateDraftPillar(idx, 'no', e.target.value)}
                          />
                        </div>
                        <div className="gv-field">
                          <label>Title</label>
                          <input
                            className="gv-input"
                            value={pillar.title || ''}
                            onChange={(e) => updateDraftPillar(idx, 'title', e.target.value)}
                          />
                        </div>
                        <div className="gv-field gv-field--full">
                          <label>Text</label>
                          <textarea
                            className="gv-textarea"
                            rows={2}
                            value={pillar.text || ''}
                            onChange={(e) => updateDraftPillar(idx, 'text', e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {sectionModal.part === 'how' && (
              <>
                <div className="gv-field">
                  <label>Eyebrow</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.howEyebrow || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, howEyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Heading</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.howTitle || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, howTitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field gv-field--full">
                  <label>Subtitle</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.howSubtitle || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, howSubtitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <MediaField
                  label="How It Works Background Image"
                  value={sectionModal.draft.howBgImage || ''}
                  onChange={(val) =>
                    setSectionModal((m) => ({
                      ...m,
                      draft: { ...m.draft, howBgImage: val },
                    }))
                  }
                  folder="home"
                  fullWidth
                />
              </>
            )}

            {sectionModal.part === 'services' && (
              <>
                <div className="gv-field">
                  <label>Eyebrow</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.servicesEyebrow || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, servicesEyebrow: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Title</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.servicesTitle || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, servicesTitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Top Button Text</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.servicesCtaText || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, servicesCtaText: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Door Card Button Label</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.serviceCardBtnText || ''}
                    placeholder="View service"
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, serviceCardBtnText: e.target.value },
                      }))
                    }
                  />
                </div>
                <MediaField
                  label="Services Slider Background Image"
                  value={sectionModal.draft.servicesBgImage || ''}
                  onChange={(val) =>
                    setSectionModal((m) => ({
                      ...m,
                      draft: { ...m.draft, servicesBgImage: val },
                    }))
                  }
                  folder="home"
                  fullWidth
                />
              </>
            )}

            {sectionModal.part === 'whyHeading' && (
              <>
                <div className="gv-field">
                  <label>Why Choose Us Label</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.whyLabel || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, whyLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Why Choose Us Title</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.whyTitle || ''}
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

            {sectionModal.part === 'testimonialHeading' && (
              <>
                <div className="gv-field">
                  <label>Testimonials Label</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.testimonialLabel || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, testimonialLabel: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field">
                  <label>Testimonials Title</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.testimonialTitle || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, testimonialTitle: e.target.value },
                      }))
                    }
                  />
                </div>
                <div className="gv-field gv-field--full">
                  <label>Testimonials Summary Text</label>
                  <input
                    className="gv-input"
                    value={sectionModal.draft.testimonialSummary || ''}
                    onChange={(e) =>
                      setSectionModal((m) => ({
                        ...m,
                        draft: { ...m.draft, testimonialSummary: e.target.value },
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

      {/* Item Modal for Hero, Service, Reveal, How, Why, Testimonial */}
      <Modal
        open={Boolean(modal.type)}
        size={modal.type === 'service' ? 'lg' : 'md'}
        title={
          modal.type === 'hero'
            ? 'Hero Banner Slide'
            : modal.type === 'service'
              ? modal.item?.dbId
                ? 'Edit Home Slider Service'
                : 'Add Service Card'
              : modal.type === 'reveal'
                ? 'Reveal Showcase Slide'
                : modal.type === 'how'
                  ? 'How It Works Step'
                  : modal.type === 'why'
                    ? 'Why Choose Us Card'
                    : 'Testimonial Review'
        }
        onClose={() => setModal({ type: null, item: null })}
      >
        {modal.type === 'service' && modal.item && (
          <form onSubmit={handleModalSave} className="gv-form-grid">
            <div className="gv-field">
              <label>Service Category*</label>
              <select
                className="gv-select"
                value={modal.item.categoryId || ''}
                onChange={(e) =>
                  setModal((m) => ({
                    ...m,
                    item: { ...m.item, categoryId: Number(e.target.value) },
                  }))
                }
                required
              >
                {serviceCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="gv-field">
              <label>Card Number*</label>
              <input
                className="gv-input"
                value={modal.item.number || ''}
                placeholder="01"
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, number: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Service Title*</label>
              <input
                className="gv-input"
                value={modal.item.title || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, title: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Short Card Description* (Shown inside Door Card)</label>
              <textarea
                className="gv-textarea"
                rows={2}
                value={modal.item.description || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, description: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Detailed Overview*</label>
              <textarea
                className="gv-textarea"
                rows={3}
                value={modal.item.overview || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, overview: e.target.value } }))
                }
                required
              />
            </div>
            <MediaField
              label="Door Card Photo"
              value={modal.item.image || ''}
              onChange={(val) => setModal((m) => ({ ...m, item: { ...m.item, image: val } }))}
              folder="services"
              fullWidth
            />
            <div className="gv-field">
              <label>Sort Order</label>
              <input
                type="number"
                className="gv-input"
                value={modal.item.sortOrder ?? 1}
                onChange={(e) =>
                  setModal((m) => ({
                    ...m,
                    item: { ...m.item, sortOrder: Number(e.target.value) },
                  }))
                }
              />
            </div>
            <div className="gv-field" style={{ justifyContent: 'flex-end' }}>
              <div className="gv-actions-row">
                <label className="gv-checkbox-row">
                  <input
                    type="checkbox"
                    checked={Boolean(modal.item.showInHomeSlider)}
                    onChange={(e) =>
                      setModal((m) => ({
                        ...m,
                        item: { ...m.item, showInHomeSlider: e.target.checked },
                      }))
                    }
                  />
                  In Home Slider
                </label>
                <label className="gv-checkbox-row">
                  <input
                    type="checkbox"
                    checked={Boolean(modal.item.showInPopup)}
                    onChange={(e) =>
                      setModal((m) => ({
                        ...m,
                        item: { ...m.item, showInPopup: e.target.checked },
                      }))
                    }
                  />
                  In Popup
                </label>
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
                {saving ? 'Saving...' : 'Save Service'}
              </button>
            </div>
          </form>
        )}
        {modal.type === 'hero' && modal.item && (
          <form onSubmit={handleModalSave} className="gv-form-grid">
            <div className="gv-field gv-field--full">
              <label>Tagline*</label>
              <input
                className="gv-input"
                value={modal.item.tagLine}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, tagLine: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Title Line 1*</label>
              <input
                className="gv-input"
                value={modal.item.titleLine1}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, titleLine1: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Title Line 2*</label>
              <input
                className="gv-input"
                value={modal.item.titleLine2}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, titleLine2: e.target.value } }))
                }
                required
              />
            </div>
            <StringListEditor
              label="Rotating Accent Words"
              items={modal.item.titleAccents || []}
              onChange={(arr) =>
                setModal((m) => ({ ...m, item: { ...m.item, titleAccents: arr } }))
              }
              addLabel="Add Accent Word"
            />
            <div className="gv-field">
              <label>CTA Button Text</label>
              <input
                className="gv-input"
                value={modal.item.ctaText || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, ctaText: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field">
              <label>CTA Link</label>
              <input
                className="gv-input"
                value={modal.item.ctaLink || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, ctaLink: e.target.value } }))
                }
              />
            </div>
            <MediaField
              label="Background Banner Image"
              value={modal.item.background || ''}
              onChange={(val) =>
                setModal((m) => ({ ...m, item: { ...m.item, background: val } }))
              }
              folder="hero"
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
                {saving ? 'Saving...' : 'Save Banner'}
              </button>
            </div>
          </form>
        )}

        {modal.type === 'reveal' && modal.item && (
          <form onSubmit={handleModalSave} className="gv-form-grid">
            <div className="gv-field">
              <label>Index Label*</label>
              <input
                className="gv-input"
                value={modal.item.index}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, index: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Category Tag*</label>
              <input
                className="gv-input"
                value={modal.item.label}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, label: e.target.value } }))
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
              <label>Caption*</label>
              <textarea
                className="gv-textarea"
                value={modal.item.caption}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, caption: e.target.value } }))
                }
                required
              />
            </div>
            <MediaField
              label="Slide Image"
              value={modal.item.image || ''}
              onChange={(val) => setModal((m) => ({ ...m, item: { ...m.item, image: val } }))}
              folder="home"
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
                {saving ? 'Saving...' : 'Save Slide'}
              </button>
            </div>
          </form>
        )}

        {modal.type === 'how' && modal.item && (
          <form onSubmit={handleModalSave} className="gv-form-grid">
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
              <label>Icon Key</label>
              <select
                className="gv-select"
                value={modal.item.icon}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, icon: e.target.value } }))
                }
              >
                {HOW_ICONS.map((ic) => (
                  <option key={ic} value={ic}>
                    {ic}
                  </option>
                ))}
              </select>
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
                value={modal.item.desc}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, desc: e.target.value } }))
                }
                required
              />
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
          <form onSubmit={handleModalSave} className="gv-form-grid">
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

        {modal.type === 'testimonial' && modal.item && (
          <form onSubmit={handleModalSave} className="gv-form-grid">
            <div className="gv-field">
              <label>Client Name*</label>
              <input
                className="gv-input"
                value={modal.item.name}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, name: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Client Role / Location</label>
              <input
                className="gv-input"
                value={modal.item.role || ''}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, role: e.target.value } }))
                }
              />
            </div>
            <div className="gv-field gv-field--full">
              <label>Testimonial Quote*</label>
              <textarea
                className="gv-textarea"
                rows={4}
                value={modal.item.quote}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, quote: e.target.value } }))
                }
                required
              />
            </div>
            <div className="gv-field">
              <label>Rating (1-5)</label>
              <input
                type="number"
                min={1}
                max={5}
                className="gv-input"
                value={modal.item.rating}
                onChange={(e) =>
                  setModal((m) => ({ ...m, item: { ...m.item, rating: Number(e.target.value) } }))
                }
              />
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
            <div className="gv-field">
              <label className="gv-checkbox-row">
                <input
                  type="checkbox"
                  checked={Boolean(modal.item.showInHeroMarquee)}
                  onChange={(e) =>
                    setModal((m) => ({
                      ...m,
                      item: { ...m.item, showInHeroMarquee: e.target.checked },
                    }))
                  }
                />
                Show in Home Hero Marquee
              </label>
            </div>
            <div className="gv-field">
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
                {saving ? 'Saving...' : 'Save Review'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
