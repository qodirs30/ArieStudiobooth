import React, { createContext, useContext, useState, ReactNode } from 'react';
import { LayoutType, layouts } from './layoutData';

interface BoothContextType {
  selectedLayout: LayoutType | null;
  setSelectedLayout: (layout: LayoutType | null) => void;
  capturedPhotos: string[];
  setCapturedPhotos: (photos: string[]) => void;
  addCapturedPhoto: (photo: string) => void;
  removeLastPhoto: () => void;
  clearPhotos: () => void;
}

const BoothContext = createContext<BoothContextType | undefined>(undefined);

export const BoothProvider = ({ children }: { children: ReactNode }) => {
  const [selectedLayout, setSelectedLayout] = useState<LayoutType | null>(null);
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);

  const addCapturedPhoto = (photo: string) => {
    setCapturedPhotos((prev) => [...prev, photo]);
  };

  const removeLastPhoto = () => {
    setCapturedPhotos((prev) => prev.slice(0, -1));
  };

  const clearPhotos = () => {
    setCapturedPhotos([]);
  };

  return (
    <BoothContext.Provider
      value={{
        selectedLayout,
        setSelectedLayout,
        capturedPhotos,
        setCapturedPhotos,
        addCapturedPhoto,
        removeLastPhoto,
        clearPhotos,
      }}
    >
      {children}
    </BoothContext.Provider>
  );
};

export const useBoothContext = () => {
  const context = useContext(BoothContext);
  if (context === undefined) {
    throw new Error('useBoothContext must be used within a BoothProvider');
  }
  return context;
};
