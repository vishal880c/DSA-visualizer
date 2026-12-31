import React from 'react';
import type { AppTheme } from '../../types/dsa';
import spiderBackdropImg from '../../assets/images/spider_hanging_backdrop_1798650772285.jpg';
import auroraBackdropImg from '../../assets/images/aurora_theme_backdrop_1798650469616.jpg';
import ironBackdropImg from '../../assets/images/iron_theme_backdrop_1798650470342.jpg';
import cyberBackdropImg from '../../assets/images/cyber_theme_backdrop_1798650470371.jpg';
import forestBackdropImg from '../../assets/images/forest_theme_backdrop_1798650470587.jpg';
import sunsetBackdropImg from '../../assets/images/sunset_theme_backdrop_1798650469995.jpg';
import oceanBackdropImg from '../../assets/images/ocean_theme_backdrop_1798650471500.jpg';

interface BackdropConfig {
  src: string;
  imgClassName: string;
  scrimClassName: string;
}

/**
 * Atmospheric subtle backdrop for every colored theme.
 * Pure Studio (`light`) and Pure Black (`dark`) intentionally have no photo.
 */
const THEME_BACKDROPS: Partial<Record<AppTheme, BackdropConfig>> = {
  spider: {
    src: spiderBackdropImg,
    imgClassName: 'opacity-58 object-[82%_center]',
    scrimClassName: 'bg-gradient-to-br from-[#060c1a]/78 via-[#0c1124]/60 to-[#240a18]/56',
  },
  aurora: {
    src: auroraBackdropImg,
    imgClassName: 'opacity-65',
    scrimClassName: 'bg-gradient-to-br from-[#0b0f1c]/78 via-[#121629]/66 to-[#211b33]/72',
  },
  iron: {
    src: ironBackdropImg,
    imgClassName: 'opacity-70',
    scrimClassName: 'bg-gradient-to-br from-[#120808]/78 via-[#1c0d0d]/64 to-[#2e1608]/64',
  },
  cyber: {
    src: cyberBackdropImg,
    imgClassName: 'opacity-70',
    scrimClassName: 'bg-gradient-to-br from-[#090616]/76 via-[#150c2b]/64 to-[#0a1c2e]/68',
  },
  forest: {
    src: forestBackdropImg,
    imgClassName: 'opacity-68',
    scrimClassName: 'bg-gradient-to-br from-[#05100c]/76 via-[#081b14]/64 to-[#0b261d]/68',
  },
  sunset: {
    src: sunsetBackdropImg,
    imgClassName: 'opacity-68',
    scrimClassName: 'bg-gradient-to-br from-[#120b07]/76 via-[#1e120b]/62 to-[#2e1608]/64',
  },
  rose: {
    src: sunsetBackdropImg,
    imgClassName: 'opacity-65 hue-rotate-[-48deg] saturate-150 brightness-90 blur-[1px] scale-105',
    scrimClassName: 'bg-gradient-to-br from-[#160610]/80 via-[#2a0c1d]/66 to-[#1a0714]/76',
  },
  ocean: {
    src: oceanBackdropImg,
    imgClassName: 'opacity-68',
    scrimClassName: 'bg-gradient-to-br from-[#041016]/76 via-[#071c24]/64 to-[#072630]/66',
  },
  sand: {
    src: sunsetBackdropImg,
    imgClassName: 'opacity-45 brightness-[1.32] contrast-[0.78] saturate-[0.65]',
    scrimClassName: 'bg-gradient-to-br from-[#faf7f2]/80 via-[#f8f1e6]/70 to-[#f2e4cf]/76',
  },
  arctic: {
    src: oceanBackdropImg,
    imgClassName: 'opacity-42 brightness-[1.35] contrast-[0.74] saturate-[0.78]',
    scrimClassName: 'bg-gradient-to-br from-[#f3f9f9]/82 via-[#eaf6f6]/72 to-[#d8ecec]/78',
  },
  'fresh-cream': {
    src: sunsetBackdropImg,
    imgClassName: 'opacity-36 brightness-[1.42] contrast-[0.72] saturate-[0.55]',
    scrimClassName: 'bg-gradient-to-br from-[#faf9f5]/84 via-[#f6f3ea]/74 to-[#eef5ef]/78',
  },
  'mint-studio': {
    src: oceanBackdropImg,
    imgClassName: 'opacity-38 brightness-[1.38] contrast-[0.72] saturate-[0.72]',
    scrimClassName: 'bg-gradient-to-br from-[#f2fbf8]/84 via-[#e7f7f2]/72 to-[#d7f1ea]/78',
  },
  'paper-editorial': {
    src: sunsetBackdropImg,
    imgClassName: 'opacity-42 brightness-[1.34] contrast-[0.76] saturate-[0.62]',
    scrimClassName: 'bg-gradient-to-br from-[#fbf7f0]/82 via-[#f5ecdf]/72 to-[#efe0cb]/76',
  },
  'sky-cloud': {
    src: auroraBackdropImg,
    imgClassName: 'opacity-34 brightness-[1.46] contrast-[0.68] saturate-[0.72]',
    scrimClassName: 'bg-gradient-to-br from-[#f2f7fe]/84 via-[#e8f1fd]/74 to-[#dde9fb]/78',
  },
  'rose-quartz': {
    src: sunsetBackdropImg,
    imgClassName: 'opacity-36 hue-rotate-[-45deg] brightness-[1.38] contrast-[0.72] saturate-[0.65]',
    scrimClassName: 'bg-gradient-to-br from-[#fdf4f7]/84 via-[#f8eaf0]/74 to-[#f2e2ec]/78',
  },
  'midnight-neon': {
    src: cyberBackdropImg,
    imgClassName: 'opacity-65 hue-rotate-[-18deg] saturate-115',
    scrimClassName: 'bg-gradient-to-br from-[#050b18]/78 via-[#09162e]/66 to-[#071e36]/66',
  },
  'crimson-glass': {
    src: auroraBackdropImg,
    imgClassName: 'opacity-62 hue-rotate-[70deg] saturate-125 brightness-[0.88]',
    scrimClassName: 'bg-gradient-to-br from-[#120814]/76 via-[#231024]/64 to-[#161233]/68',
  },
  'obsidian-emerald': {
    src: forestBackdropImg,
    imgClassName: 'opacity-62 saturate-125',
    scrimClassName: 'bg-gradient-to-br from-[#050b09]/80 via-[#081511]/66 to-[#0a2119]/70',
  },
  'aurora-violet': {
    src: auroraBackdropImg,
    imgClassName: 'opacity-68 hue-rotate-[32deg] saturate-135',
    scrimClassName: 'bg-gradient-to-br from-[#0c0716]/76 via-[#1a0d2e]/64 to-[#260d2d]/68',
  },
  'sunset-ember': {
    src: sunsetBackdropImg,
    imgClassName: 'opacity-66 saturate-120 brightness-[0.9]',
    scrimClassName: 'bg-gradient-to-br from-[#140c09]/78 via-[#24130d]/62 to-[#2e1416]/66',
  },
  'ocean-abyss': {
    src: oceanBackdropImg,
    imgClassName: 'opacity-68 saturate-115 brightness-[0.92]',
    scrimClassName: 'bg-gradient-to-br from-[#030c12]/78 via-[#061a22]/64 to-[#062430]/66',
  },
  'graphite-pro': {
    src: ironBackdropImg,
    imgClassName: 'opacity-38 grayscale-[0.8] brightness-[0.75]',
    scrimClassName: 'bg-gradient-to-br from-[#0a0b0f]/86 via-[#11131b]/76 to-[#131726]/80',
  },
};

interface ThemeBackdropProps {
  theme: AppTheme;
}

export const ThemeBackdrop: React.FC<ThemeBackdropProps> = ({ theme }) => {
  const config = THEME_BACKDROPS[theme];
  if (!config) return null;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
      <img
        src={config.src}
        alt=""
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover anim-backdrop-drift transition-opacity duration-500 ${config.imgClassName.includes('object-') ? '' : 'object-center '}${config.imgClassName}`}
      />
      <div className={`absolute inset-0 ${config.scrimClassName}`} />
    </div>
  );
};
