import React, { useState, createContext, useContext } from "react";

interface PharmacyContextType {
  activeItem: string;
  setActiveItem: (item: string) => void;
}

const PharmacyContext = createContext<PharmacyContextType>({
  activeItem: "Dashboard",
  setActiveItem: () => {}
});

export const PharmacyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeItem, setActiveItem] = useState("Dashboard");

  return (
    <PharmacyContext.Provider value={{ activeItem, setActiveItem }}>
      {children}
    </PharmacyContext.Provider>
  );
};

export const usePharmacyContext = () => useContext(PharmacyContext);
