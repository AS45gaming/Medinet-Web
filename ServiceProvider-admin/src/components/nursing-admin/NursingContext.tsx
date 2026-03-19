import React, { useState, createContext, useContext } from "react";

interface NursingContextType {
  activeItem: string;
  setActiveItem: (item: string) => void;
}

const NursingContext = createContext<NursingContextType>({
  activeItem: "Dashboard",
  setActiveItem: () => {}
});

export const NursingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeItem, setActiveItem] = useState("Dashboard");

  return (
    <NursingContext.Provider value={{ activeItem, setActiveItem }}>
      {children}
    </NursingContext.Provider>
  );
};

export const useNursingContext = () => useContext(NursingContext);
