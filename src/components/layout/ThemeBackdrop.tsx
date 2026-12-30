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
