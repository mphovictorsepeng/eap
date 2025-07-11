// context/FitnessContext.js
import React, { createContext, useState } from 'react';

export const FitnessContext = createContext();

export const FitnessProvider = ({ children }) => {
  const [refreshCount, setRefreshCount] = useState(0);

  return (
    <FitnessContext.Provider value={{ refreshCount, setRefreshCount }}>
      {children}
    </FitnessContext.Provider>
  );
};
