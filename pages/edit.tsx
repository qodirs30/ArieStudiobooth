import React, { useState, useEffect, useRef } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useBoothContext } from '@/lib/BoothContext';
import { EditorPanel, EditorPanelRef } from '@/components/EditorPanel';
import { DownloadOptions } from '@/components/DownloadOptions';
import { RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function EditPage() {
  const router = useRouter();
  const { selectedLayout, capturedPhotos, clearPhotos } = useBoothContext();
  const [finalImage, setFinalImage] = useState<string | null>(null);
  const editorRef = useRef<EditorPanelRef>(null);

  useEffect(() => {
    if (!selectedLayout || capturedPhotos.length === 0) {
      router.push('/');
    }
  }, [selectedLayout, capturedPhotos, router]);

  const handleRetake = () => {
    clearPhotos();
    router.push('/booth');
  };

  const handleGenerateGifFrames = async () => {
    if (editorRef.current) {
      return await editorRef.current.generateGifFrames();
    }
    return [];
  };

  if (!selectedLayout || capturedPhotos.length === 0) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Edit Photo | ArieSTudiobooth</title>
      </Head>
      <div className="min-h-screen bg-slate-50 py-10 px-4">
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-6xl mx-auto mb-6 flex justify-between items-center">
          <button 
            onClick={handleRetake}
            className="text-slate-500 hover:text-slate-800 transition font-medium flex items-center gap-2"
          >
            <RotateCcw size={18} /> Retake All
          </button>
          <h1 className="text-2xl font-bold text-slate-800">Customize Your Photo</h1>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <EditorPanel 
            ref={editorRef}
            layout={selectedLayout} 
            photos={capturedPhotos} 
            onCompositeUpdate={setFinalImage}
          />
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <DownloadOptions 
            finalImageUrl={finalImage} 
            rawPhotos={capturedPhotos}
            layoutWidth={selectedLayout.width}
            layoutHeight={selectedLayout.height}
            onGenerateGifFrames={handleGenerateGifFrames}
          />
        </motion.div>
      </div>
    </>
  );
}
