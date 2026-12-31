import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { publicApi, resolveMediaUrl } from '../services/api';

const SiteContext = createContext(null);

function upsertMetaTag(attrName, attrValue, content) {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonical(href) {
  if (!href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applySeoMetadata(seo) {
  if (!seo) return;
  if (seo.metaTitle) {
    document.title = seo.metaTitle;
  }
  if (seo.metaDescription) {
    upsertMetaTag('name', 'description', seo.metaDescription);
  }
  if (seo.metaKeywords) {
    upsertMetaTag('name', 'keywords', seo.metaKeywords);
  }
  if (seo.robots) {
    upsertMetaTag('name', 'robots', seo.robots);
  }
  upsertMetaTag('property', 'og:title', seo.ogTitle || seo.metaTitle);
  upsertMetaTag('property', 'og:description', seo.ogDescription || seo.metaDescription);
  if (seo.ogImage) {
    upsertMetaTag('property', 'og:image', resolveMediaUrl(seo.ogImage));
  }
  if (seo.canonicalUrl) {
    upsertCanonical(seo.canonicalUrl);
  }
}

export function SiteProvider({ children }) {
  const [bootstrap, setBootstrap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBootstrap = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true);
      setError('');
    }
    try {
      const res = await publicApi.getBootstrap();
      setBootstrap(res.data);
    } catch (err) {
      if (!silent) setError(err.message || 'Unable to load site configuration');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBootstrap();
  }, [loadBootstrap]);

  useEffect(() => {
    const refreshSilently = () => {
      if (document.visibilityState === 'visible') {
        loadBootstrap({ silent: true });
      }
    };
    window.addEventListener('focus', refreshSilently);
    document.addEventListener('visibilitychange', refreshSilently);
    return () => {
      window.removeEventListener('focus', refreshSilently);
      document.removeEventListener('visibilitychange', refreshSilently);
    };
  }, [loadBootstrap]);

  return (
    <SiteContext.Provider
      value={{
        bootstrap,
        settings: bootstrap?.settings || null,
        navigation: bootstrap?.navigation || null,
        socials: bootstrap?.socials || null,
        popupServices: bootstrap?.popupServices || [],
        seoMap: bootstrap?.seo || {},
        loading,
        error,
        reloadBootstrap: loadBootstrap,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used inside SiteProvider');
  }
  return ctx;
}
