import React from 'react';
import { LayoutType, layouts } from '@/lib/layoutData';
import { motion } from 'framer-motion';

interface Props {
  onSelect: (layout: LayoutType) => void;
}

export const LayoutSelector: React.FC<Props> = ({ onSelect }) => {
  return (
    <div className="w-full max-w-5xl mx-auto">
      <h2 className="text-3xl font-bold text-center mb-8 text-slate-800">Select Your Layout</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {layouts.map((layout) => (
          <motion.div
            key={layout.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(layout)}
            className="cursor-pointer bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-shadow border-2 border-transparent hover:border-purple-400 flex flex-col"
          >
            <div className="bg-slate-100 aspect-[3/4] flex items-center justify-center p-4">
              <div 
                className="shadow-sm border border-slate-200"
                style={{
                  width: `${layout.width * 20}px`,
                  height: `${layout.height * 20}px`,
                  display: 'flex',
                  flexDirection: layout.layoutStyle === 'strip' ? 'column' : 'row',
                  flexWrap: layout.layoutStyle === 'grid' ? 'wrap' : 'nowrap',
                  gap: '4px',
                  padding: '4px',
                  backgroundColor: layout.bgImage ? 'transparent' : '#ffffff',
                  backgroundImage: layout.bgImage ? `url(${layout.bgImage})` : 'none',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                {Array.from({ length: layout.poses }).map((_, i) => (
                  <div key={i} className="bg-slate-300 flex-1 w-full min-h-[20px]" />
                ))}
              </div>
            </div>
            <div className="p-4 text-center">
              <h3 className="font-semibold text-slate-800">{layout.name}</h3>
              <p className="text-sm text-slate-500">{layout.poses} Poses</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
