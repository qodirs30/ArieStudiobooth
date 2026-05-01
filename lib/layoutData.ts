export type LayoutType = {
  id: string;
  name: string;
  width: number; // in logical units (e.g., inches multiplied by a factor, or aspect ratio)
  height: number;
  poses: number;
  layoutStyle: 'strip' | 'grid' | 'custom';
  bgImage?: string;
};

export const layouts: LayoutType[] = [
  { id: 'layout-a', name: 'Layout A', width: 2, height: 6, poses: 3, layoutStyle: 'strip', bgImage: '/assets/frames/abstract-bg.jpg' },
  { id: 'layout-b', name: 'Layout B', width: 2, height: 6, poses: 4, layoutStyle: 'strip', bgImage: '/assets/frames/leaves-bg.jpg' },
  { id: 'hearts-filter', name: 'Hearts Filter Layout', width: 2, height: 6, poses: 4, layoutStyle: 'strip', bgImage: '/assets/frames/hearts-bg.jpg' },
  { id: 'vintage', name: 'Vintage Layout', width: 2, height: 6, poses: 4, layoutStyle: 'strip', bgImage: '/assets/frames/vintage-bg.jpg' },
  { id: 'solace', name: 'Solace Layout', width: 2, height: 6, poses: 4, layoutStyle: 'strip', bgImage: '/assets/frames/solace-bg.jpg' },
  { id: 'classic', name: 'Classic Layout', width: 2, height: 6, poses: 4, layoutStyle: 'strip', bgImage: '/assets/frames/classic-bg.jpg' },
  { id: 'with-love', name: 'With Love Layout', width: 2, height: 6, poses: 4, layoutStyle: 'strip' },
  { id: 'holidays', name: 'Holidays Layout', width: 2, height: 6, poses: 4, layoutStyle: 'strip' },
  { id: 'layout-c', name: 'Layout C', width: 2, height: 6, poses: 2, layoutStyle: 'strip' },
  { id: 'layout-d', name: 'Layout D', width: 2, height: 6, poses: 6, layoutStyle: 'grid' },
  { id: 'layout-e', name: 'Layout E', width: 4, height: 6, poses: 4, layoutStyle: 'grid' },
  { id: 'studio-mode', name: 'Studio Mode (Custom)', width: 5, height: 8, poses: 4, layoutStyle: 'grid' },
];
