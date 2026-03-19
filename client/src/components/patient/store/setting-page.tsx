import type { FC } from "react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "./LanguageContext";


const SettingsPage: FC = () => {
  const navigate = useNavigate();
  const { language, setLanguage, t } = useLanguage();
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value as "en" | "or" | "te";
    setLanguage(newLang);
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header with Back Button */}
      <div className="flex items-center mb-6">
        <button
          onClick={() => navigate(-1)}
          className="mr-4 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          aria-label="Go back"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-gray-600 dark:text-gray-300"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </button>
        <h2 className="text-3xl font-bold dark:text-white">{t("settings", "title")}</h2>
      </div>

      {/* Theme Setting */}
      <section className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-5 border border-gray-100 dark:border-gray-700">
        <h3 className="text-xl font-semibold mb-2 dark:text-white">{t("settings", "theme")}</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-3">
          {t("settings", "themeDesc")}
        </p>
        <button
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
        >
          {theme === "light" ? t("settings", "toggleDark") : t("settings", "toggleLight")}
        </button>
      </section>



      {/* Delete Account */}
      <section className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-5 border border-gray-100 dark:border-gray-700">
        <h3 className="text-xl font-semibold mb-2 dark:text-white">{t("settings", "danger")}</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-3">
          {t("settings", "dangerDesc")}
        </p>
        <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors">
          {t("settings", "deleteAccount")}
        </button>
      </section>

      {/* Language Setting */}
      <section className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-5 border border-gray-100 dark:border-gray-700">
        <h3 className="text-xl font-semibold mb-2 dark:text-white">{t("settings", "language")}</h3>
        <p className="text-gray-600 dark:text-gray-300 mb-3">
          {t("settings", "languageDesc")}
        </p>
        <select
          value={language}
          onChange={handleLanguageChange}
          className="w-full px-3 py-2 rounded border dark:bg-gray-700 dark:text-white dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="en">English</option>
          <option value="or">Odia (ଓଡ଼ିଆ)</option>
          <option value="te">Telugu (తెలుగు)</option>
        </select>
      </section>
    </div>
  );
};

export default SettingsPage;