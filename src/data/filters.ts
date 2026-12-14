import { PhotoFilter } from '../types/booth';

export const PHOTO_FILTERS: PhotoFilter[] = [
  {
    id: 'original',
    name: 'Original',
    nameVi: 'Gốc',
    cssFilter: 'none',
    swatch: 'linear-gradient(135deg, #ffffff, #e5e7eb)',
  },
  {
    id: 'soft-pastel',
    name: 'Seoul Glow',
    nameVi: 'Seoul Glow',
    cssFilter: 'brightness(1.08) contrast(0.94) saturate(1.12) sepia(0.06)',
    swatch: 'linear-gradient(135deg, #ffe4ec, #fff1d6)',
  },
  {
    id: 'bw-noir',
    name: 'B&W Film',
    nameVi: 'Đen Trắng',
    cssFilter: 'grayscale(1) contrast(1.22) brightness(1.04)',
    swatch: 'linear-gradient(135deg, #18181b, #d4d4d8)',
  },
  {
    id: 'kodak-warm',
    name: 'Kodak Warm',
    nameVi: 'Phim Ấm',
    cssFilter: 'sepia(0.24) saturate(1.25) contrast(1.06) brightness(1.03)',
    swatch: 'linear-gradient(135deg, #f59e0b, #fef3c7)',
  },
  {
    id: 'tokyo-cool',
    name: 'Tokyo Cool',
    nameVi: 'Tokyo Lạnh',
    cssFilter: 'hue-rotate(-10deg) saturate(1.12) contrast(1.08) brightness(1.02)',
    swatch: 'linear-gradient(135deg, #38bdf8, #e0f2fe)',
  },
  {
    id: 'rose-blush',
    name: 'Rose Blush',
    nameVi: 'Hồng Phấn',
    cssFilter: 'sepia(0.14) hue-rotate(-24deg) saturate(1.28) brightness(1.05)',
    swatch: 'linear-gradient(135deg, #fb7185, #ffe4e6)',
  },
  {
    id: 'vintage-90s',
    name: 'Retro 90s',
    nameVi: 'Retro 90s',
    cssFilter: 'sepia(0.35) contrast(0.92) brightness(1.06) saturate(0.88)',
    swatch: 'linear-gradient(135deg, #a16207, #fde68a)',
  },
  {
    id: 'vivid-pop',
    name: 'Vivid Pop',
    nameVi: 'Rực Rỡ',
    cssFilter: 'contrast(1.14) saturate(1.38) brightness(1.03)',
    swatch: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
  },
];

export function getFilterById(id: string): PhotoFilter {
  return PHOTO_FILTERS.find((f) => f.id === id) ?? PHOTO_FILTERS[0];
}
