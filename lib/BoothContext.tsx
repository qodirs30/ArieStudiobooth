import React, { createContext, useContext, useState, ReactNode } from 'react';
import { LayoutType, layouts } from './layoutData';

interface BoothContextType {
  selectedLayout: LayoutType | null;
  setSelectedLayout: (layout: LayoutType | null) => void;
  capturedPhotos: string[][];
  setCapturedPhotos: (photos: string[][]) => void;
  addCapturedPhoto: (photo: string[]) => void;
  removePhotoAtIndex: (index: number) => void;
  clearPhotos: () => void;
}

const BoothContext = createContext<BoothContextType | undefined>(undefined);

export const BoothProvider = ({ children }: { children: ReactNode }) => {
  const [selectedLayout, setSelectedLayout] = useState<LayoutType | null>(null);
  const [capturedPhotos, setCapturedPhotos] = useState<string[][]>([]);

  const addCapturedPhoto = (photo: string[]) => {
    setCapturedPhotos((prev) => [...prev, photo]);
  };

  const removePhotoAtIndex = (index: number) => {
    setCapturedPhotos((prev) => prev.filter((_, i) => i !== index));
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
        removePhotoAtIndex,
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
