import { useCallback, useEffect, useState } from 'react';
import { nriApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import NriHeroTab from './nriCms/NriHeroTab';
import NriChallengesTab from './nriCms/NriChallengesTab';
import NriServicesTab from './nriCms/NriServicesTab';
import NriWhyChooseTab from './nriCms/NriWhyChooseTab';
import NriPropertyTypesTab from './nriCms/NriPropertyTypesTab';
import NriVerificationTab from './nriCms/NriVerificationTab';
import NriFaqsTab from './nriCms/NriFaqsTab';
import NriEnquiryCtaTab from './nriCms/NriEnquiryCtaTab';

const TABS = [
  { key: 'hero', label: '1. Hero Banner' },
  { key: 'challenges', label: '2. Challenges & Solutions' },
  {
    key: 'services', label: '3. NRI services'
  },
  { key: 'why', label: '4. Why Choose & Process' },
  { key: 'types', label: '5. Property Types' },
  { key: 'verification', label: '6. Verification Checks' },
  { key: 'faqs', label: '7. Dynamic FAQs' },
  { key: 'cta', label: '8. Enquiry & Final CTA' },
];

export default function NriManagementPage() {
  const toast = useToast();
  const [tab, setTab] = useState('hero');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [sections, setSections] = useState(null);
  const [services, setServices] = useState([]);
  const [faqs, setFaqs] = useState([]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const res = await nriApi.getCms();
      setSections(res.data?.sections || null);
      setServices(res.data?.services || []);
      setFaqs(res.data?.faqs || []);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveSections = async (e) => {
    e.preventDefault();
    if (!sections) return;
    setSaving(true);
    try {
      const res = await nriApi.updateSections(sections);
      setSections(res.data);
      toast.success('NRI page section updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="gv-card">
        <p className="gv-muted">Loading NRI Page CMS...</p>
      </div>
    );
  }

  return (
    <div className="gv-card">
      <div className="gv-card-header">
        <div>
          <h3>NRI services Page Content</h3>
          <p className="gv-muted" style={{ margin: '4px 0 0', fontSize: '0.84rem' }}>
            Manage every section of /nri-services individually.
          </p>
        </div>
      </div>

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

      {tab === 'hero' && sections && (
        <NriHeroTab
          sections={sections}
          setSections={setSections}
          onSave={handleSaveSections}
          saving={saving}
        />
      )}
      {tab === 'challenges' && sections && (
        <NriChallengesTab
          sections={sections}
          setSections={setSections}
          onSave={handleSaveSections}
          saving={saving}
        />
      )}
      {tab === 'services' && sections && (
        <NriServicesTab
          sections={sections}
          setSections={setSections}
          services={services}
          onSaveSections={handleSaveSections}
          onReload={loadAll}
          saving={saving}
          setSaving={setSaving}
        />
      )}
      {tab === 'why' && sections && (
        <NriWhyChooseTab
          sections={sections}
          setSections={setSections}
          onSave={handleSaveSections}
          saving={saving}
        />
      )}
      {tab === 'types' && sections && (
        <NriPropertyTypesTab
          sections={sections}
          setSections={setSections}
          onSave={handleSaveSections}
          saving={saving}
        />
      )}
      {tab === 'verification' && sections && (
        <NriVerificationTab
          sections={sections}
          setSections={setSections}
          onSave={handleSaveSections}
          saving={saving}
        />
      )}
      {tab === 'faqs' && sections && (
        <NriFaqsTab
          sections={sections}
          setSections={setSections}
          faqs={faqs}
          onSaveSections={handleSaveSections}
          onReload={loadAll}
          saving={saving}
          setSaving={setSaving}
        />
      )}
      {tab === 'cta' && sections && (
        <NriEnquiryCtaTab
          sections={sections}
          setSections={setSections}
          onSave={handleSaveSections}
          saving={saving}
        />
      )}
    </div>
  );
}
