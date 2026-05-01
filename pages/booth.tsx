import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { LayoutSelector } from '@/components/LayoutSelector';
import { CameraCapture } from '@/components/CameraCapture';
import { useBoothContext } from '@/lib/BoothContext';
import { LayoutType } from '@/lib/layoutData';
import { motion } from 'framer-motion';

export default function BoothPage() {
  const router = useRouter();
  const { selectedLayout, setSelectedLayout, capturedPhotos, addCapturedPhoto, removePhotoAtIndex, clearPhotos } = useBoothContext();
  const [step, setStep] = useState<'layout' | 'capture'>('layout');

  // Reset state when mounting if we're on step 'layout'
  useEffect(() => {
    if (step === 'layout') {
      setSelectedLayout(null);
      clearPhotos();
    }
  }, [step]);

  const handleLayoutSelect = (layout: LayoutType) => {
    setSelectedLayout(layout);
    setStep('capture');
  };

  const handleCapture = (photoDataUrls: string[]) => {
    addCapturedPhoto(photoDataUrls);
  };

  const handleFinish = () => {
    router.push('/edit');
  };

  return (
    <>
      <Head>
        <title>Capture | ArieSTudiobooth</title>
      </Head>
      <div className="min-h-screen bg-slate-50 py-10 px-4">
        {step === 'layout' && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <LayoutSelector onSelect={handleLayoutSelect} />
          </motion.div>
        )}

        {step === 'capture' && selectedLayout && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center">
            <div className="w-full max-w-4xl mb-6 flex justify-between items-center">
              <button 
                onClick={() => setStep('layout')}
                className="text-slate-500 hover:text-slate-800 transition font-medium"
              >
                &larr; Back to Layouts
              </button>
              <div className="text-right">
                <span className="text-sm text-slate-500 block">Selected Layout</span>
                <span className="font-semibold text-slate-800">{selectedLayout.name}</span>
              </div>
            </div>

            <CameraCapture
              totalPoses={selectedLayout.poses}
              currentPhotos={capturedPhotos}
              onCapture={handleCapture}
              onRemovePhoto={removePhotoAtIndex}
              onFinish={handleFinish}
            />
          </motion.div>
        )}
      </div>
    </>
  );
}
