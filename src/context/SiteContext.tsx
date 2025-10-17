import React, { createContext, useContext } from 'react';

type SiteContextType = {
  title: string;
  apiUrl: string;
};

const SiteContext = createContext<SiteContextType>({ title: 'KAG Tiles', apiUrl: (import.meta.env.VITE_API_URL as string) || 'http://localhost:4000' });

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const value: SiteContextType = { title: (import.meta.env.VITE_SITE_TITLE as string) || 'KAG Tiles', apiUrl: (import.meta.env.VITE_API_URL as string) || 'http://localhost:4000' };
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
};

export const useSite = () => useContext(SiteContext);
