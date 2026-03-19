import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { translations, Language, TranslationCategory, TranslationKey } from "./translations";

type Translator = <C extends TranslationCategory>(category: C, key: TranslationKey<C>) => string;
type TranslationMap = typeof translations.en;

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: Translator;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [language, setLanguageState] = useState<Language>("en");

    useEffect(() => {
        const storedLang = localStorage.getItem("lang");
        if (storedLang && storedLang in translations) {
            setLanguageState(storedLang as Language);
        }
    }, []);

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
        localStorage.setItem("lang", lang);
    };

    const t: Translator = (category, key) => {
        const translationCatalog = translations[language] as TranslationMap;
        const categoryTranslations = translationCatalog?.[category];
        const translated = categoryTranslations?.[key];

        if (typeof translated === "string") {
            return translated;
        }

        const fallback = translations.en?.[category]?.[key];
        if (typeof fallback === "string") {
            return fallback;
        }

        return String(key);
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
};
