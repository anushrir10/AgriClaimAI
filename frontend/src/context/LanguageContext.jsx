import React, { createContext, useContext, useState, useEffect } from 'react';
import translations from '../translations';

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem('agriclaim_lang') || null; // null = not chosen yet
  });

  const changeLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem('agriclaim_lang', newLang);
  };

  const t = (key) => {
    if (!lang) return translations['en'][key] || key;
    return translations[lang]?.[key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ lang, changeLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLang = () => useContext(LanguageContext);
