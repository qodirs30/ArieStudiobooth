import React, { useRef, useEffect, useState, useImperativeHandle, forwardRef } from 'react';
import { LayoutType } from '@/lib/layoutData';
import { Trash2, Move, Maximize2, Upload, Type, Square, Circle, CircleDashed } from 'lucide-react';

export interface EditorPanelRef {
  generateGifFrames: () => Promise<string[]>;
}

interface ImageOverlayType {
  id: string;
  img: HTMLImageElement;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  type: 'sticker' | 'logo';
}

interface TextOverlayType {
  text: string;
  font: string;
  color: string;
  scale: number;
  x: number;
  y: number;
}

interface Props {
  layout: LayoutType;
  photos: string[][];
  onCompositeUpdate: (dataUrl: string) => void;
}

export const EditorPanel = forwardRef<EditorPanelRef, Props>(({ layout, photos, onCompositeUpdate }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [frameColor, setFrameColor] = useState<string>('#ffffff');
  const [frameImage, setFrameImage] = useState<HTMLImageElement | null>(null);
  const [photoShape, setPhotoShape] = useState<'sharp' | 'rounded' | 'circle'>('rounded');
  
  // Custom Background (for Studio Mode)
  const [customBgImage, setCustomBgImage] = useState<HTMLImageElement | null>(null);
  const [customBgScale, setCustomBgScale] = useState<number>(1);
  const [customBgPos, setCustomBgPos] = useState({ x: 0, y: 0 });
  const isStudioMode = layout.id === 'studio-mode';
  
  const [overlays, setOverlays] = useState<ImageOverlayType[]>([]);
  const [loadedPhotosCache, setLoadedPhotosCache] = useState<HTMLImageElement[][]>([]);
  
  const CANVAS_DPI = 300;
  const CANVAS_WIDTH = layout.width * CANVAS_DPI;
  const CANVAS_HEIGHT = layout.height * CANVAS_DPI;
  const bottomTextSpace = CANVAS_HEIGHT * 0.15;

  const [textState, setTextState] = useState<TextOverlayType>({
    text: 'ArieSTudiobooth',
    font: 'Inter',
    color: '#000000',
    scale: 1,
    x: CANVAS_WIDTH / 2,
    y: CANVAS_HEIGHT - bottomTextSpace / 2
  });

  const [addDate, setAddDate] = useState(false);
  const [addTime, setAddTime] = useState(false);

  // Dragging states
  const [draggingId, setDraggingId] = useState<string | null>(null); // overlay ID, 'text', or 'background'
  const [activeOverlayId, setActiveOverlayId] = useState<string | null>(null); // For UI controls
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (layout.bgImage) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => setFrameImage(img);
      img.src = layout.bgImage;
    } else {
      setFrameImage(null);
    }
  }, [layout]);

  useEffect(() => {
    const loadAllImages = async () => {
      const loaded: HTMLImageElement[][] = [];
      for (const poseFrames of photos) {
        const poseLoaded = await Promise.all(
          poseFrames.map(src => new Promise<HTMLImageElement>(resolve => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => resolve(img);
            img.src = src;
          }))
        );
        loaded.push(poseLoaded);
      }
      setLoadedPhotosCache(loaded);
    };
    if (photos.length > 0) loadAllImages();
  }, [photos]);

  const renderFrame = (ctx: CanvasRenderingContext2D, frameIndex: number) => {
    // 1. Draw Base Frame Color (Always clear with color to prevent transparent cloning bug)
    ctx.fillStyle = frameColor;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // 2. Draw Pre-defined Frame Image if exists
    if (frameImage) {
      ctx.drawImage(frameImage, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    // 3. Draw Custom Background (Studio Mode)
    if (isStudioMode && customBgImage) {
      const bgW = customBgImage.width * customBgScale;
      const bgH = customBgImage.height * customBgScale;
      ctx.drawImage(customBgImage, customBgPos.x, customBgPos.y, bgW, bgH);
      
      // Draw dashed border if background is active
      if (activeOverlayId === 'background') {
        ctx.save();
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 4;
        ctx.setLineDash([20, 20]);
        ctx.strokeRect(customBgPos.x, customBgPos.y, bgW, bgH);
        ctx.restore();
      }
    }

    // 4. Draw Photos
    const marginX = CANVAS_WIDTH * 0.05;
    const marginY = CANVAS_HEIGHT * 0.05;
    const spacing = CANVAS_WIDTH * 0.02;
    
    let cols = 1, rows = layout.poses;
    if (layout.layoutStyle === 'grid') {
      if (layout.poses === 4 && layout.width > layout.height) { cols = 2; rows = 2; }
      else if (layout.poses === 4) { cols = 2; rows = 2; }
      else if (layout.poses === 6) { cols = 2; rows = 3; }
    }

    const totalContentWidth = CANVAS_WIDTH - (marginX * 2);
    const totalContentHeight = CANVAS_HEIGHT - (marginY * 2) - bottomTextSpace;
    const slotWidth = (totalContentWidth - (spacing * (cols - 1))) / cols;
    const slotHeight = (totalContentHeight - (spacing * (rows - 1))) / rows;

    loadedPhotosCache.forEach((poseImages, idx) => {
      const img = poseImages[frameIndex % poseImages.length];
      if (!img) return;

      const col = idx % cols;
      const row = Math.floor(idx / cols);
      
      const x = marginX + col * (slotWidth + spacing);
      const y = marginY + row * (slotHeight + spacing);

      const imgAspect = img.width / img.height;
      const slotAspect = slotWidth / slotHeight;
      
      let sourceX = 0, sourceY = 0, sourceWidth = img.width, sourceHeight = img.height;
      if (imgAspect > slotAspect) {
        sourceWidth = img.height * slotAspect;
        sourceX = (img.width - sourceWidth) / 2;
      } else {
        sourceHeight = img.width / slotAspect;
        sourceY = (img.height - sourceHeight) / 2;
      }

      ctx.save();
      ctx.beginPath();
      
      if (photoShape === 'sharp') {
        ctx.rect(x, y, slotWidth, slotHeight);
      } else if (photoShape === 'circle') {
        // Use 50% radius for pill/oval/circle shape
        ctx.roundRect(x, y, slotWidth, slotHeight, Math.min(slotWidth, slotHeight) / 2);
      } else {
        // default rounded
        ctx.roundRect(x, y, slotWidth, slotHeight, CANVAS_WIDTH * 0.01);
      }
      
      ctx.clip();
      ctx.drawImage(img, sourceX, sourceY, sourceWidth, sourceHeight, x, y, slotWidth, slotHeight);
      ctx.restore();
    });

    // 5. Draw Overlays (Stickers/Logos)
    overlays.forEach((overlay) => {
      ctx.save();
      ctx.translate(overlay.x + overlay.width/2, overlay.y + overlay.height/2);
      ctx.rotate((overlay.rotation * Math.PI) / 180);
      ctx.drawImage(overlay.img, -overlay.width/2, -overlay.height/2, overlay.width, overlay.height);
      ctx.restore();
      
      if (overlay.id === activeOverlayId) {
        ctx.save();
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 10]);
        ctx.strokeRect(overlay.x - 4, overlay.y - 4, overlay.width + 8, overlay.height + 8);
        ctx.restore();
      }
    });

    // 6. Draw Main Text
    if (textState.text) {
      ctx.fillStyle = textState.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const fontSize = CANVAS_WIDTH * 0.05 * textState.scale;
      ctx.font = `bold ${fontSize}px "${textState.font}", sans-serif`;
      ctx.fillText(textState.text, textState.x, textState.y);
      
      // Active border for text
      if (activeOverlayId === 'text') {
        const tw = ctx.measureText(textState.text).width;
        ctx.save();
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 10]);
        // Bounding box approximation
        ctx.strokeRect(textState.x - tw/2 - 10, textState.y - fontSize/2 - 10, tw + 20, fontSize + 20);
        ctx.restore();
      }
    }

    // 7. Draw Date/Time
    if (addDate || addTime) {
      ctx.fillStyle = textState.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const now = new Date();
      let dateStr = '';
      if (addDate) dateStr += now.toLocaleDateString();
      if (addDate && addTime) dateStr += ' ';
      if (addTime) dateStr += now.toLocaleTimeString();
      ctx.font = `${CANVAS_WIDTH * 0.02}px sans-serif`;
      ctx.fillText(dateStr, CANVAS_WIDTH / 2, CANVAS_HEIGHT - bottomTextSpace/2 + CANVAS_HEIGHT * 0.04);
    }
  };

  const drawCanvas = () => {
    if (!canvasRef.current || loadedPhotosCache.length === 0) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    renderFrame(ctx, 0);
    onCompositeUpdate(canvasRef.current.toDataURL('image/jpeg', 0.9));
  };

  useImperativeHandle(ref, () => ({
    generateGifFrames: async () => {
      if (!canvasRef.current || loadedPhotosCache.length === 0) return [];
      const maxFrames = Math.max(...loadedPhotosCache.map(arr => arr.length));
      
      if (maxFrames <= 1) {
        const ctx = canvasRef.current.getContext('2d');
        if (!ctx) return [];
        const tempActive = activeOverlayId;
        setActiveOverlayId(null);
        renderFrame(ctx, 0);
        setActiveOverlayId(tempActive);
        const data = canvasRef.current.toDataURL('image/jpeg', 0.8);
        return [data, data];
      }

      const frames: string[] = [];
      const hiddenCanvas = document.createElement('canvas');
      hiddenCanvas.width = CANVAS_WIDTH;
      hiddenCanvas.height = CANVAS_HEIGHT;
      const ctx = hiddenCanvas.getContext('2d');
      if (ctx) {
        const tempActive = activeOverlayId;
        setActiveOverlayId(null);
        for (let i = 0; i < maxFrames; i++) {
          renderFrame(ctx, i);
          frames.push(hiddenCanvas.toDataURL('image/jpeg', 0.8));
        }
        setActiveOverlayId(tempActive);
      }
      return frames;
    }
  }));

  useEffect(() => {
    drawCanvas();
  }, [loadedPhotosCache, frameColor, frameImage, layout, overlays, textState, addDate, addTime, activeOverlayId, customBgImage, customBgScale, customBgPos, photoShape]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'sticker' | 'logo' | 'bg') => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          if (type === 'bg') {
            setCustomBgImage(img);
            // Default scale to cover width
            const scale = CANVAS_WIDTH / img.width;
            setCustomBgScale(scale);
            setCustomBgPos({ x: 0, y: (CANVAS_HEIGHT - (img.height * scale)) / 2 });
            setActiveOverlayId('background');
          } else {
            const width = type === 'logo' ? CANVAS_WIDTH * 0.3 : CANVAS_WIDTH * 0.2;
            const height = (img.height / img.width) * width;
            const newOverlay: ImageOverlayType = {
              id: Date.now().toString(),
              img,
              x: CANVAS_WIDTH / 2 - width / 2,
              y: type === 'logo' ? CANVAS_HEIGHT - CANVAS_HEIGHT * 0.15 : CANVAS_HEIGHT / 2 - height / 2,
              width,
              height,
              rotation: 0,
              type
            };
            setOverlays((prev) => [...prev, newOverlay]);
            setActiveOverlayId(newOverlay.id);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(e.target.files[0]);
    }
    e.target.value = '';
  };

  const getPointerPos = (e: React.MouseEvent | React.TouchEvent | MouseEvent | TouchEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    const scaleX = CANVAS_WIDTH / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const onPointerDown = (e: React.MouseEvent | React.TouchEvent) => {
    const pos = getPointerPos(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;

    // 1. Check text overlay (highest z-index essentially)
    ctx.font = `bold ${CANVAS_WIDTH * 0.05 * textState.scale}px "${textState.font}"`;
    const tw = ctx.measureText(textState.text).width;
    const th = CANVAS_WIDTH * 0.05 * textState.scale;
    if (
      pos.x >= textState.x - tw/2 - 10 &&
      pos.x <= textState.x + tw/2 + 10 &&
      pos.y >= textState.y - th/2 - 10 &&
      pos.y <= textState.y + th/2 + 10
    ) {
      setDraggingId('text');
      setActiveOverlayId('text');
      setDragOffset({ x: pos.x - textState.x, y: pos.y - textState.y });
      return;
    }

    // 2. Check image overlays
    for (let i = overlays.length - 1; i >= 0; i--) {
      const overlay = overlays[i];
      if (
        pos.x >= overlay.x &&
        pos.x <= overlay.x + overlay.width &&
        pos.y >= overlay.y &&
        pos.y <= overlay.y + overlay.height
      ) {
        setDraggingId(overlay.id);
        setActiveOverlayId(overlay.id);
        setDragOffset({ x: pos.x - overlay.x, y: pos.y - overlay.y });
        return;
      }
    }

    // 3. Check custom background (only if studio mode and bg exists)
    if (isStudioMode && customBgImage) {
      const bgW = customBgImage.width * customBgScale;
      const bgH = customBgImage.height * customBgScale;
      if (
        pos.x >= customBgPos.x &&
        pos.x <= customBgPos.x + bgW &&
        pos.y >= customBgPos.y &&
        pos.y <= customBgPos.y + bgH
      ) {
        setDraggingId('background');
        setActiveOverlayId('background');
        setDragOffset({ x: pos.x - customBgPos.x, y: pos.y - customBgPos.y });
        return;
      }
    }

    // Nothing clicked
    setActiveOverlayId(null);
  };

  const onPointerMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!draggingId) return;
    const pos = getPointerPos(e);
    
    if (draggingId === 'text') {
      setTextState(prev => ({ ...prev, x: pos.x - dragOffset.x, y: pos.y - dragOffset.y }));
    } else if (draggingId === 'background') {
      setCustomBgPos({ x: pos.x - dragOffset.x, y: pos.y - dragOffset.y });
    } else {
      setOverlays((prev) => prev.map((overlay) => {
        if (overlay.id === draggingId) {
          return { ...overlay, x: pos.x - dragOffset.x, y: pos.y - dragOffset.y };
        }
        return overlay;
      }));
    }
  };

  const onPointerUp = () => {
    setDraggingId(null);
  };

  useEffect(() => {
    const handleMouseUpGlobal = () => onPointerUp();
    window.addEventListener('mouseup', handleMouseUpGlobal);
    window.addEventListener('touchend', handleMouseUpGlobal);
    return () => {
      window.removeEventListener('mouseup', handleMouseUpGlobal);
      window.removeEventListener('touchend', handleMouseUpGlobal);
    };
  }, []);

  const handleScaleChange = (scaleMultiplier: number) => {
    if (!activeOverlayId) return;
    
    if (activeOverlayId === 'text') {
      setTextState(prev => ({ ...prev, scale: prev.scale * scaleMultiplier }));
    } else if (activeOverlayId === 'background') {
      setCustomBgScale(prev => prev * scaleMultiplier);
    } else {
      setOverlays((prev) => prev.map(o => {
        if (o.id === activeOverlayId) {
          const newWidth = o.width * scaleMultiplier;
          const newHeight = o.height * scaleMultiplier;
          const dx = (newWidth - o.width) / 2;
          const dy = (newHeight - o.height) / 2;
          return { ...o, width: newWidth, height: newHeight, x: o.x - dx, y: o.y - dy };
        }
        return o;
      }));
    }
  };

  const handleDeleteOverlay = () => {
    if (!activeOverlayId) return;
    if (activeOverlayId === 'text') {
      setTextState(prev => ({ ...prev, text: '' })); // just clear text
    } else if (activeOverlayId === 'background') {
      setCustomBgImage(null);
    } else {
      setOverlays((prev) => prev.filter(o => o.id !== activeOverlayId));
    }
    setActiveOverlayId(null);
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 w-full max-w-6xl mx-auto">
      <div className="flex-1 bg-slate-200 rounded-2xl p-4 flex items-center justify-center overflow-hidden border border-slate-300 shadow-inner">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="max-w-full max-h-[70vh] object-contain shadow-xl cursor-crosshair active:cursor-move"
          onMouseDown={onPointerDown}
          onMouseMove={onPointerMove}
          onTouchStart={onPointerDown}
          onTouchMove={onPointerMove}
        />
      </div>

      <div className="w-full md:w-80 bg-white rounded-2xl p-6 shadow-xl border border-slate-100 flex flex-col gap-6 max-h-[75vh] overflow-y-auto">
        <h3 className="text-xl font-bold text-slate-800 border-b pb-2 sticky top-0 bg-white z-10">Customize</h3>
        
        {/* Photo Shape Option */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Photo Shape</label>
          <div className="flex gap-2">
            <button onClick={() => setPhotoShape('sharp')} className={`flex-1 py-2 flex justify-center border rounded-md transition ${photoShape === 'sharp' ? 'bg-purple-100 border-purple-400 text-purple-700' : 'bg-white border-slate-200 text-slate-500'}`} title="Sharp">
              <Square size={18} />
            </button>
            <button onClick={() => setPhotoShape('rounded')} className={`flex-1 py-2 flex justify-center border rounded-md transition ${photoShape === 'rounded' ? 'bg-purple-100 border-purple-400 text-purple-700' : 'bg-white border-slate-200 text-slate-500'}`} title="Rounded">
              <div className="w-4 h-4 border-2 border-current rounded" />
            </button>
            <button onClick={() => setPhotoShape('circle')} className={`flex-1 py-2 flex justify-center border rounded-md transition ${photoShape === 'circle' ? 'bg-purple-100 border-purple-400 text-purple-700' : 'bg-white border-slate-200 text-slate-500'}`} title="Circle/Oval">
              <Circle size={18} />
            </button>
          </div>
        </div>

        {/* Studio Mode Background Input */}
        {isStudioMode && (
          <div className="bg-purple-50 p-4 rounded-xl border border-purple-100">
            <label className="block text-sm font-bold text-purple-800 mb-2 flex items-center gap-2"><Upload size={16}/> Custom Background</label>
            <input 
              type="file" 
              accept="image/jpeg, image/png" 
              onChange={(e) => handleFileUpload(e, 'bg')}
              className="block w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
            />
          </div>
        )}

        {/* Global Frame Color (applied to base canvas) */}
        {(!layout.bgImage) && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Background Color</label>
            <div className="flex gap-2 items-center">
              <input 
                type="color" 
                value={frameColor} 
                onChange={(e) => setFrameColor(e.target.value)}
                className="h-10 w-full cursor-pointer rounded-md border border-slate-300 p-1"
              />
            </div>
          </div>
        )}

        {/* Text Configuration */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
          <label className="block text-sm font-bold text-slate-700 mb-2 flex items-center gap-2"><Type size={16}/> Custom Text</label>
          <input 
            type="text" 
            value={textState.text} 
            onChange={(e) => setTextState(prev => ({ ...prev, text: e.target.value }))}
            className="w-full border border-slate-300 rounded-md px-3 py-2 outline-none focus:ring-2 focus:ring-purple-400 text-sm mb-3"
            placeholder="Enter custom text..."
          />
          <div className="flex gap-2 mb-3">
            <select 
              value={textState.font} 
              onChange={(e) => setTextState(prev => ({ ...prev, font: e.target.value }))}
              className="flex-1 border border-slate-300 rounded-md px-2 py-1.5 text-sm outline-none"
              style={{ fontFamily: textState.font }}
            >
              <option value="Inter" style={{ fontFamily: 'Inter' }}>Inter</option>
              <option value="Playfair Display" style={{ fontFamily: 'Playfair Display' }}>Playfair Display</option>
              <option value="Pacifico" style={{ fontFamily: 'Pacifico' }}>Pacifico</option>
              <option value="Caveat" style={{ fontFamily: 'Caveat' }}>Caveat</option>
              <option value="sans-serif">Sans-Serif</option>
              <option value="serif">Serif</option>
            </select>
            <input 
              type="color" 
              value={textState.color} 
              onChange={(e) => setTextState(prev => ({ ...prev, color: e.target.value }))}
              className="h-8 w-12 cursor-pointer rounded-md border border-slate-300 p-0"
            />
          </div>
          <button 
            onClick={() => setActiveOverlayId('text')}
            className="w-full text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 py-1.5 rounded font-semibold transition"
          >
            Select Text to Move/Resize
          </button>
        </div>

        {/* Date/Time */}
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={addDate} onChange={(e) => setAddDate(e.target.checked)} className="rounded text-purple-600 focus:ring-purple-500" />
            Add Date
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={addTime} onChange={(e) => setAddTime(e.target.checked)} className="rounded text-purple-600 focus:ring-purple-500" />
            Add Time
          </label>
        </div>

        {/* Sticker Uploads */}
        <div className="border-t border-slate-100 pt-4 flex gap-4">
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-600 mb-1">Add Logo</label>
            <input 
              type="file" 
              accept="image/png" 
              onChange={(e) => handleFileUpload(e, 'logo')}
              className="block w-full text-[10px] text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-600 mb-1">Add Sticker</label>
            <input 
              type="file" 
              accept="image/png" 
              onChange={(e) => handleFileUpload(e, 'sticker')}
              className="block w-full text-[10px] text-slate-500 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
            />
          </div>
        </div>
        
        {/* Active Overlay Controls */}
        <div className={`p-4 rounded-xl border transition-all ${activeOverlayId ? 'bg-purple-50 border-purple-200' : 'bg-slate-50 border-slate-100 opacity-50 pointer-events-none'}`}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-bold text-slate-700 flex items-center gap-1">
              <Move size={14}/> 
              {activeOverlayId === 'text' ? 'Editing Text' : activeOverlayId === 'background' ? 'Editing Custom Bg' : 'Editing Sticker'}
            </span>
            <button 
              onClick={handleDeleteOverlay}
              className="text-red-500 hover:bg-red-100 p-1.5 rounded transition shadow-sm"
              title="Delete Item"
            >
              <Trash2 size={16} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => handleScaleChange(0.9)} className="bg-white border border-slate-300 rounded px-3 py-1 hover:bg-slate-100 text-slate-600 font-bold">-</button>
            <span className="text-xs text-slate-500 flex-1 text-center"><Maximize2 size={12} className="inline mr-1"/> Size (Scale)</span>
            <button onClick={() => handleScaleChange(1.1)} className="bg-white border border-slate-300 rounded px-3 py-1 hover:bg-slate-100 text-slate-600 font-bold">+</button>
          </div>
          <p className="text-[10px] text-slate-400 mt-3 text-center">* You can also drag the item directly on the canvas.</p>
        </div>
        
      </div>
    </div>
  );
});

EditorPanel.displayName = 'EditorPanel';
