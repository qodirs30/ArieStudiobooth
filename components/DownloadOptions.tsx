import React, { useState } from 'react';
import { Download, Share2, FileImage, FileText, FileArchive, Film } from 'lucide-react';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import jsPDF from 'jspdf';
import GIF from 'gif.js';

interface Props {
  finalImageUrl: string | null;
  rawPhotos: string[][]; // Array of poses, each pose is an array of frames
  layoutWidth: number;
  layoutHeight: number;
  onGenerateGifFrames: () => Promise<string[]>;
}

export const DownloadOptions: React.FC<Props> = ({ finalImageUrl, rawPhotos, layoutWidth, layoutHeight, onGenerateGifFrames }) => {
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadJPG = () => {
    if (finalImageUrl) {
      saveAs(finalImageUrl, 'ArieSTudiobooth-Photo.jpg');
    }
  };

  const handleDownloadPDF = () => {
    if (!finalImageUrl) return;
    setIsExporting(true);
    try {
      const orientation = layoutWidth > layoutHeight ? 'l' : 'p';
      const pdf = new jsPDF({
        orientation,
        unit: 'in',
        format: [layoutWidth, layoutHeight]
      });
      pdf.addImage(finalImageUrl, 'JPEG', 0, 0, layoutWidth, layoutHeight);
      pdf.save('ArieSTudiobooth-Print.pdf');
    } catch (e) {
      console.error(e);
    }
    setIsExporting(false);
  };

  const handleDownloadGIF = async () => {
    if (rawPhotos.length === 0) return;
    setIsExporting(true);
    try {
      const frames = await onGenerateGifFrames();
      if (frames.length === 0) {
        setIsExporting(false);
        return;
      }

      const gif = new GIF({
        workers: 2,
        quality: 10,
        workerScript: '/gif.worker.js'
      });

      for (const src of frames) {
        const img = new Image();
        img.src = src;
        await new Promise((resolve) => {
          img.onload = () => {
            gif.addFrame(img, { delay: 200 });
            resolve(null);
          };
        });
      }

      gif.on('finished', (blob: Blob) => {
        saveAs(blob, 'ArieSTudiobooth-Animated.gif');
        setIsExporting(false);
      });

      gif.render();
    } catch (e) {
      console.error("GIF generation failed:", e);
      setIsExporting(false);
    }
  };

  const handleDownloadZIP = async () => {
    if (!finalImageUrl) return;
    setIsExporting(true);
    try {
      const zip = new JSZip();
      
      const finalRes = await fetch(finalImageUrl);
      const finalBlob = await finalRes.blob();
      zip.file("final_composite.jpg", finalBlob);
      
      const rawFolder = zip.folder("raw_photos");
      if (rawFolder) {
        for (let i = 0; i < rawPhotos.length; i++) {
          // Just save the first frame of each pose to avoid huge zip sizes
          const res = await fetch(rawPhotos[i][0]);
          const blob = await res.blob();
          rawFolder.file(`pose_${i + 1}.jpg`, blob);
        }
      }

      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "ArieSTudiobooth_Archive.zip");
    } catch (e) {
      console.error(e);
    }
    setIsExporting(false);
  };

  const handleShare = async () => {
    if (!finalImageUrl) return;
    
    try {
      const res = await fetch(finalImageUrl);
      const blob = await res.blob();
      const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });
      
      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: 'My ArieSTudiobooth Photo',
          text: 'Check out my photobooth picture!',
          files: [file]
        });
      } else {
        alert("Web Share API not supported on this browser/device, or can't share files.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-100 flex flex-col items-center mt-8 max-w-4xl mx-auto w-full">
      <h3 className="text-xl font-bold text-slate-800 mb-6">Export & Share</h3>
      
      {isExporting && <div className="mb-4 text-purple-600 font-medium animate-pulse">Processing... Please wait.</div>}

      <div className="flex flex-wrap justify-center gap-4">
        <button onClick={handleDownloadJPG} disabled={!finalImageUrl || isExporting} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-semibold transition">
          <FileImage size={20} className="text-blue-500" /> JPG
        </button>
        <button onClick={handleDownloadPDF} disabled={!finalImageUrl || isExporting} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-semibold transition">
          <FileText size={20} className="text-red-500" /> PDF (Print)
        </button>
        <button onClick={handleDownloadGIF} disabled={rawPhotos.length === 0 || isExporting} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-semibold transition">
          <Film size={20} className="text-purple-500" /> GIF
        </button>
        <button onClick={handleDownloadZIP} disabled={!finalImageUrl || isExporting} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-semibold transition">
          <FileArchive size={20} className="text-yellow-500" /> ZIP All
        </button>
        
        <div className="w-px h-12 bg-slate-200 hidden md:block mx-2"></div>
        
        <button onClick={handleShare} disabled={!finalImageUrl || isExporting} className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-lg font-bold shadow-md transition">
          <Share2 size={20} /> Share
        </button>
      </div>
    </div>
  );
};
