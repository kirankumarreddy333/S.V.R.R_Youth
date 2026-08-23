import React, { createContext, useContext, useState, useEffect } from 'react';

interface ThemeContextType {
  isGaneshMode: boolean;
  toggleGaneshMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isGaneshMode, setIsGaneshMode] = useState(() => {
    const saved = localStorage.getItem('ganeshMode');
    return saved !== null ? JSON.parse(saved) : true;
  });

  useEffect(() => {
    localStorage.setItem('ganeshMode', JSON.stringify(isGaneshMode));
    if (isGaneshMode) {
      document.body.classList.add('ganesh-mode');
    } else {
      document.body.classList.remove('ganesh-mode');
    }
  }, [isGaneshMode]);

  const toggleGaneshMode = () => setIsGaneshMode(!isGaneshMode);

  return (
    <ThemeContext.Provider value={{ isGaneshMode, toggleGaneshMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
