import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../lib/api';

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState({
    shopName: 'Vega Syndicate',
    tagline: 'Industrial & Domestic Sewing Machines & Genuine Spare Parts',
    phone: '+91 98765 43210',
    whatsappNumber: '919876543210',
    email: 'enquiries@vegasyndicate.com',
    instagramUrl: 'https://instagram.com/vegasyndicate',
    facebookUrl: 'https://facebook.com/vegasyndicate',
    aboutStory: ''
  });
  const [branches, setBranches] = useState([]);
  const [loadingSite, setLoadingSite] = useState(true);

  const refreshSiteData = useCallback(async () => {
    try {
      const [settingsRes, branchesRes] = await Promise.all([
        api.get('/settings'),
        api.get('/branches')
      ]);
      if (settingsRes.data?.settings) setSettings(settingsRes.data.settings);
      if (branchesRes.data?.branches) setBranches(branchesRes.data.branches);
    } catch {
      // Keep graceful defaults if backend is starting
    } finally {
      setLoadingSite(false);
    }
  }, []);

  useEffect(() => {
    refreshSiteData();
  }, [refreshSiteData]);

  return (
    <SiteContext.Provider value={{ settings, branches, loadingSite, refreshSiteData }}>
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  return useContext(SiteContext);
}
