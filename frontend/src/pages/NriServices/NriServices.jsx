import { useCallback, useEffect, useState } from 'react';
import { PageErrorState, PageSkeleton } from '../../components/common/PageState/PageState';
import {
  PHONE_COUNTRIES,
  formatPhoneWithCountry,
  isValidEmail,
  isValidPhoneDigits,
} from '../../components/common/PhoneInputField/PhoneInputField';
import { useSite } from '../../context/SiteContext';
import { notifyContentReady } from '../../hooks/usePageAnimations';
import { publicApi } from '../../services/api';
import { RESIDENCE_COUNTRY_MAP } from './sections/nriShared';
import NriHeroSection from './sections/NriHeroSection/NriHeroSection';
import NriChallengesSection from './sections/NriChallengesSection/NriChallengesSection';
import NriServicesSection from './sections/NriServicesSection/NriServicesSection';
import NriWhyChooseSection from './sections/NriWhyChooseSection/NriWhyChooseSection';
import NriHowItWorksSection from './sections/NriHowItWorksSection/NriHowItWorksSection';
import NriPropertyTypesSection from './sections/NriPropertyTypesSection/NriPropertyTypesSection';
import NriVerificationSection from './sections/NriVerificationSection/NriVerificationSection';
import NriFaqSection from './sections/NriFaqSection/NriFaqSection';
import NriEnquirySection from './sections/NriEnquirySection/NriEnquirySection';
import NriFinalCtaSection from './sections/NriFinalCtaSection/NriFinalCtaSection';
import './NriServices.css';

const INITIAL_FORM = {
  fullName: '',
  email: '',
  countryOfResidence: 'United Arab Emirates',
  whatsappCountryCode: 'AE',
  whatsappNumber: '',
  propertyLocation: '',
  propertyType: '',
  propertySize: '',
  requiredService: '',
  customService: '',
  message: '',
};

export default function NriServices() {
  const { settings } = useSite();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState('');
  const [submitError, setSubmitError] = useState('');

  const loadNri = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await publicApi.getNriPage();
      const fetchedTypes = (res.data?.sections?.propertyTypes || [])
        .map((pt) => pt.title)
        .filter(Boolean);
      const fetchedServices = Array.from(
        new Set(
          (res.data?.services || [])
            .map((s) => s.enquiryCategory || s.title)
            .filter(Boolean),
        ),
      );
      setForm((prev) => ({
        ...prev,
        propertyType: prev.propertyType || fetchedTypes[0] || '',
        requiredService: prev.requiredService || fetchedServices[0] || 'Other',
      }));
      setData((prev) => {
        if (silent && prev && JSON.stringify(prev) === JSON.stringify(res.data)) {
          return prev;
        }
        return res.data;
      });
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load NRI services');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNri();
  }, [loadNri]);

  useEffect(() => {
    const refreshSilently = () => {
      if (document.visibilityState === 'visible') {
        loadNri({ silent: true });
      }
    };
    window.addEventListener('focus', refreshSilently);
    document.addEventListener('visibilitychange', refreshSilently);
    return () => {
      window.removeEventListener('focus', refreshSilently);
      document.removeEventListener('visibilitychange', refreshSilently);
    };
  }, [loadNri]);

  useEffect(() => {
    if (data) {
      notifyContentReady();
    }
  }, [data]);

  const propertyTypeOptions = (data?.sections?.propertyTypes || [])
    .map((pt) => pt.title)
    .filter(Boolean);
  const requiredServiceOptions = [
    ...Array.from(
      new Set(
        (data?.services || [])
          .map((s) => s.enquiryCategory || s.title)
          .filter(Boolean),
      ),
    ),
    'Other',
  ];

  const jumpToEnquiry = useCallback((presetService) => {
    if (presetService) {
      setForm((prev) => ({ ...prev, requiredService: presetService, customService: '' }));
    }
    const target = document.getElementById('nri-enquiry');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleResidenceChange = (countryName) => {
    const matchedCode = RESIDENCE_COUNTRY_MAP[countryName];
    setForm((prev) => ({
      ...prev,
      countryOfResidence: countryName,
      ...(matchedCode ? { whatsappCountryCode: matchedCode } : {}),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    const fullName = form.fullName.trim();
    const email = form.email.trim();
    const countryOfResidence = form.countryOfResidence.trim();
    const propertyLocation = form.propertyLocation.trim();
    const selectedCountry = PHONE_COUNTRIES.find((c) => c.code === form.whatsappCountryCode);
    const formattedWhatsapp = formatPhoneWithCountry(
      form.whatsappCountryCode,
      form.whatsappNumber,
    );

    if (fullName.length < 2) {
      setSubmitError('Please enter your full name (minimum 2 characters).');
      return;
    }
    if (!isValidEmail(email)) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    if (countryOfResidence.length < 2) {
      setSubmitError('Please enter your country of residence.');
      return;
    }
    if (!selectedCountry || !isValidPhoneDigits(form.whatsappNumber)) {
      setSubmitError('Please select a country code and enter a valid 6–15 digit WhatsApp number.');
      return;
    }
    if (propertyLocation.length < 2) {
      setSubmitError('Please enter your property location in India.');
      return;
    }
    if (!form.propertyType) {
      setSubmitError('Please select a property type.');
      return;
    }
    if (!form.requiredService) {
      setSubmitError('Please select the service you require.');
      return;
    }
    if (form.requiredService === 'Other' && form.customService.trim().length < 2) {
      setSubmitError('Please specify the service you require.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await publicApi.submitNriEnquiry({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        countryOfResidence: form.countryOfResidence.trim(),
        whatsappNumber: formattedWhatsapp,
        propertyLocation: form.propertyLocation.trim(),
        propertyType: form.propertyType,
        propertySize: form.propertySize.trim(),
        requiredService: form.requiredService,
        customService: form.requiredService === 'Other' ? form.customService.trim() : '',
        message: form.message.trim(),
      });
      setSubmitSuccess(
        res.message || 'Thank you. Your NRI property enquiry has been submitted.',
      );
      setForm({
        ...INITIAL_FORM,
        propertyType: propertyTypeOptions[0] || '',
        requiredService: requiredServiceOptions[0] || 'Other',
      });
    } catch (err) {
      setSubmitError(err.message || 'Could not submit your NRI enquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageSkeleton />;
  if (error || !data) return <PageErrorState message={error} onRetry={loadNri} />;

  const { sections, services = [], howSteps = [], faqs = [] } = data;

  return (
    <div className="nri-page">
      <NriHeroSection sections={sections} onEnquire={jumpToEnquiry} />
      <NriChallengesSection sections={sections} onEnquire={jumpToEnquiry} />
      <NriServicesSection sections={sections} services={services} onEnquire={jumpToEnquiry} />
      <NriWhyChooseSection sections={sections} onEnquire={jumpToEnquiry} />
      <NriHowItWorksSection sections={sections} howSteps={howSteps} />
      <NriPropertyTypesSection sections={sections} />
      <NriVerificationSection sections={sections} onEnquire={jumpToEnquiry} />
      <NriFaqSection sections={sections} faqs={faqs} />
      <NriEnquirySection
        sections={sections}
        settings={settings}
        propertyTypeOptions={propertyTypeOptions}
        requiredServiceOptions={requiredServiceOptions}
        form={form}
        setForm={setForm}
        onResidenceChange={handleResidenceChange}
        onSubmit={handleSubmit}
        submitting={submitting}
        submitSuccess={submitSuccess}
        onResetSuccess={() => setSubmitSuccess('')}
        submitError={submitError}
      />
      <NriFinalCtaSection sections={sections} />
    </div>
  );
}
