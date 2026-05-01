import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Camera, Image as ImageIcon, RotateCcw, Check, RefreshCw, X, Palette } from 'lucide-react';

interface Props {
  totalPoses: number;
  currentPhotos: string[][];
  onCapture: (photoDataUrls: string[]) => void;
  onRemovePhoto: (index: number) => void;
  onFinish: () => void;
}

const FILTERS = [
  { name: 'Normal', value: 'none' },
  { name: 'B&W', value: 'grayscale(100%)' },
  { name: 'Sepia', value: 'sepia(100%)' },
  { name: 'Bright', value: 'contrast(120%) brightness(110%)' },
  { name: 'Invert', value: 'invert(100%)' },
];

export const CameraCapture: React.FC<Props> = ({ totalPoses, currentPhotos, onCapture, onRemovePhoto, onFinish }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [mode, setMode] = useState<'camera' | 'upload'>('camera');
  const [timer, setTimer] = useState<number | null>(null);
  const [timerDuration, setTimerDuration] = useState<number>(3);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [hasCameraError, setHasCameraError] = useState(false);
  const [isCapturingBurst, setIsCapturingBurst] = useState(false);
  const [activeFilter, setActiveFilter] = useState('none');

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } }
      });
      setStream(newStream);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
      setHasCameraError(false);
    } catch (err) {
      console.error("Camera access error:", err);
      setHasCameraError(true);
    }
  }, [facingMode]);

  useEffect(() => {
    if (mode === 'camera') {
      startCamera();
    } else {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
        setStream(null);
      }
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [mode, startCamera]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer !== null && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev! - 1);
      }, 1000);
    } else if (timer === 0) {
      handleCaptureBurst();
      setTimer(null);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const captureSingleFrame = (): string | null => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        if (facingMode === 'user') {
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
        }
        
        // Apply filter to canvas context before drawing
        ctx.filter = activeFilter;
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        return canvas.toDataURL('image/jpeg', 0.8);
      }
    }
    return null;
  };

  const handleCaptureBurst = async () => {
    setIsCapturingBurst(true);
    const burstFrames: string[] = [];
    const NUM_FRAMES = 5;
    const DELAY_MS = 200;

    for (let i = 0; i < NUM_FRAMES; i++) {
      const frame = captureSingleFrame();
      if (frame) burstFrames.push(frame);
      await new Promise(r => setTimeout(r, DELAY_MS));
    }
    
    if (burstFrames.length > 0) {
      onCapture(burstFrames);
    }
    setIsCapturingBurst(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      let processed = 0;
      files.forEach((file) => {
        if (currentPhotos.length + processed < totalPoses) {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              // Create an offscreen canvas to apply the currently selected filter to the uploaded image
              const img = new Image();
              img.onload = () => {
                const canvas = document.createElement('canvas');
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  ctx.filter = activeFilter;
                  ctx.drawImage(img, 0, 0);
                  onCapture([canvas.toDataURL('image/jpeg', 0.9)]);
                }
              };
              img.src = event.target?.result as string;
            }
          };
          reader.readAsDataURL(file);
          processed++;
        }
      });
    }
  };

  const posesLeft = totalPoses - currentPhotos.length;

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
          Capture Photo ({currentPhotos.length}/{totalPoses})
        </h2>
        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setMode('camera')}
            className={`px-4 py-2 rounded-md flex items-center gap-2 ${mode === 'camera' ? 'bg-white shadow-sm text-purple-600 font-semibold' : 'text-slate-500'}`}
          >
            <Camera size={18} /> Camera
          </button>
          <button
            onClick={() => setMode('upload')}
            className={`px-4 py-2 rounded-md flex items-center gap-2 ${mode === 'upload' ? 'bg-white shadow-sm text-purple-600 font-semibold' : 'text-slate-500'}`}
          >
            <ImageIcon size={18} /> Upload
          </button>
        </div>
      </div>

      {mode === 'camera' && (
        <div className="flex flex-col gap-4">
          <div className="relative aspect-[4/3] bg-black rounded-xl overflow-hidden flex items-center justify-center border-[6px] border-purple-100 shadow-[0_0_15px_rgba(168,85,247,0.4)]">
            {hasCameraError ? (
              <div className="text-white text-center p-6">
                <p className="mb-4">Failed to access camera. Please allow camera permissions.</p>
              </div>
            ) : (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ filter: activeFilter }}
                className={`w-full h-full object-cover ${facingMode === 'user' ? '-scale-x-100' : ''}`}
              />
            )}

            {timer !== null && timer > 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                <span className="text-white text-9xl font-bold animate-pulse drop-shadow-lg">{timer}</span>
              </div>
            )}
            
            {isCapturingBurst && (
              <div className="absolute inset-0 border-[10px] border-red-500 flex items-center justify-center bg-white/10 transition-colors">
                <span className="text-red-500 text-5xl font-extrabold animate-pulse drop-shadow-md">● REC</span>
              </div>
            )}
            
            <canvas ref={canvasRef} className="hidden" />

            <button 
              onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')}
              className="absolute top-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition"
            >
              <RefreshCw size={24} />
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2 px-1">
            <Palette size={20} className="text-slate-400 mr-2 shrink-0" />
            {FILTERS.map((f) => (
              <button
                key={f.name}
                onClick={() => setActiveFilter(f.value)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition ${
                  activeFilter === f.value 
                    ? 'bg-purple-600 text-white shadow-md' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {mode === 'upload' && (
        <div className="border-4 border-dashed border-purple-200 rounded-xl p-12 flex flex-col items-center justify-center text-slate-500 mb-6 bg-slate-50 transition-colors hover:bg-purple-50">
          <ImageIcon size={48} className="mb-4 text-purple-400" />
          <p className="mb-4 text-center">Upload images from your gallery</p>
          <label className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-full cursor-pointer transition font-semibold shadow-md">
            Choose Images
            <input 
              type="file" 
              accept="image/jpeg, image/png" 
              multiple 
              className="hidden" 
              onChange={handleFileUpload} 
              disabled={posesLeft === 0}
            />
          </label>
        </div>
      )}

      <div className="flex justify-between items-center mt-6">
        <div className="flex gap-2">
           <select 
              value={timerDuration} 
              onChange={(e) => setTimerDuration(Number(e.target.value))}
              className="border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-700 outline-none focus:ring-2 focus:ring-purple-400 font-medium shadow-sm"
              disabled={mode === 'upload' || timer !== null || isCapturingBurst || posesLeft === 0}
            >
              <option value={3}>3s Timer</option>
              <option value={5}>5s Timer</option>
              <option value={8}>8s Timer</option>
           </select>
        </div>

        <div className="flex justify-center">
          {mode === 'camera' && posesLeft > 0 && (
            <button
              onClick={() => setTimer(timerDuration)}
              disabled={timer !== null || isCapturingBurst}
              className={`w-16 h-16 rounded-full border-4 border-purple-200 flex items-center justify-center bg-purple-600 hover:bg-purple-700 transition shadow-lg ${(timer !== null || isCapturingBurst) ? 'opacity-50 cursor-not-allowed transform scale-95' : 'hover:scale-105 active:scale-95'}`}
            >
              <div className="w-12 h-12 bg-white rounded-full"></div>
            </button>
          )}
        </div>

        <div className="flex gap-2">
          {posesLeft === 0 && (
            <button
              onClick={onFinish}
              disabled={isCapturingBurst}
              className="px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg flex items-center gap-2 font-bold shadow-md transition hover:shadow-lg hover:-translate-y-0.5"
            >
              Finish <Check size={20} />
            </button>
          )}
        </div>
      </div>

      {/* Thumbnails */}
      {currentPhotos.length > 0 && (
        <div className="mt-8 bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="flex justify-between items-center mb-3">
            <p className="text-sm text-slate-600 font-semibold">Captured Photos</p>
            <button
              onClick={() => onRemovePhoto(currentPhotos.length - 1)}
              disabled={timer !== null}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded-md text-slate-600 hover:bg-slate-100 flex items-center gap-1.5 text-xs font-medium transition shadow-sm"
            >
              <RotateCcw size={14} /> Retake Last
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {currentPhotos.map((poseFrames, idx) => (
              <div key={idx} className="relative group shrink-0">
                <img src={poseFrames[0]} alt={`Pose ${idx + 1}`} className="w-24 h-24 object-cover rounded-lg border-2 border-slate-200 shadow-sm transition group-hover:border-purple-300" />
                <button 
                  onClick={() => onRemovePhoto(idx)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 shadow-md hover:bg-red-600 hover:scale-110 transition z-10 opacity-0 group-hover:opacity-100"
                  title="Remove this photo"
                >
                  <X size={14} strokeWidth={3} />
                </button>
                {poseFrames.length > 1 && (
                  <span className="absolute bottom-1.5 left-1.5 bg-black/70 backdrop-blur-sm text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">LIVE</span>
                )}
              </div>
            ))}
            {Array.from({ length: posesLeft }).map((_, idx) => (
              <div key={`empty-${idx}`} className="w-24 h-24 bg-white rounded-lg border-2 border-slate-200 border-dashed flex items-center justify-center text-slate-300 text-lg font-bold shrink-0">
                {currentPhotos.length + idx + 1}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
