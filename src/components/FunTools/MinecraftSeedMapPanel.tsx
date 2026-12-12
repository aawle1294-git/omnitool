import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  Dices,
  ZoomIn,
  ZoomOut,
  Compass,
  Download,
  Copy,
  Check,
  MapPin,
  Search,
  Layers,
} from 'lucide-react';
import { saveAs } from 'file-saver';
import { useLanguage } from '../../contexts/LanguageContext';
import { copyToClipboard } from '../../utils/formatters';

interface BiomeDef {
  id: string;
  nameKo: string;
  nameEn: string;
  color: string;
}

const BIOMES: Record<string, BiomeDef> = {
  deep_ocean: { id: 'deep_ocean', nameKo: '깊은 바다', nameEn: 'Deep Ocean', color: '#0f2d5e' },
  ocean: { id: 'ocean', nameKo: '바다', nameEn: 'Ocean', color: '#1b4f9c' },
  beach: { id: 'beach', nameKo: '해변', nameEn: 'Beach', color: '#f2e29b' },
  snowy_plains: { id: 'snowy_plains', nameKo: '눈 덮인 평원', nameEn: 'Snowy Plains', color: '#e6f0f5' },
  taiga: { id: 'taiga', nameKo: '타이가', nameEn: 'Taiga', color: '#2b5e43' },
  plains: { id: 'plains', nameKo: '평원', nameEn: 'Plains', color: '#8db360' },
  forest: { id: 'forest', nameKo: '숲', nameEn: 'Forest', color: '#3b7a38' },
  birch_forest: { id: 'birch_forest', nameKo: '자작나무 숲', nameEn: 'Birch Forest', color: '#6ca156' },
  dark_forest: { id: 'dark_forest', nameKo: '어두운 숲', nameEn: 'Dark Forest', color: '#28451e' },
  cherry_grove: { id: 'cherry_grove', nameKo: '벚꽃 숲', nameEn: 'Cherry Grove', color: '#f5a9cb' },
  swamp: { id: 'swamp', nameKo: '늪지', nameEn: 'Swamp', color: '#4a5c32' },
  desert: { id: 'desert', nameKo: '사막', nameEn: 'Desert', color: '#e6cc7a' },
  savanna: { id: 'savanna', nameKo: '사바나', nameEn: 'Savanna', color: '#b5a642' },
  jungle: { id: 'jungle', nameKo: '정글', nameEn: 'Jungle', color: '#2d8f24' },
  badlands: { id: 'badlands', nameKo: '악지 (메사)', nameEn: 'Badlands', color: '#c45d31' },
  peaks: { id: 'peaks', nameKo: '험준한 봉우리', nameEn: 'Jagged Peaks', color: '#a3a8b0' },
};

interface StructureType {
  id: string;
  icon: string;
  nameKo: string;
  nameEn: string;
  spacing: number; // in blocks
  salt: number;
  color: string;
}

const STRUCTURE_TYPES: StructureType[] = [
  { id: 'village', icon: '🏘️', nameKo: '마을', nameEn: 'Village', spacing: 480, salt: 10387312, color: '#f59e0b' },
  { id: 'portal', icon: '🟣', nameKo: '무너진 차원문', nameEn: 'Ruined Portal', spacing: 560, salt: 34222645, color: '#a855f7' },
  { id: 'outpost', icon: '🏴', nameKo: '약탈자 전초기지', nameEn: 'Pillager Outpost', spacing: 720, salt: 165745296, color: '#ef4444' },
  { id: 'temple', icon: '🏛️', nameKo: '사원 / 피라미드', nameEn: 'Temple', spacing: 640, salt: 14357617, color: '#eab308' },
  { id: 'ancient_city', icon: '🧿', nameKo: '고대 도시', nameEn: 'Ancient City', spacing: 960, salt: 20083232, color: '#06b6d4' },
];

// Java String.hashCode() compatible seed parser
function parseSeed(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return 0;
  if (/^-?\d+$/.test(trimmed)) {
    // Fold 64-bit integer string cleanly into 32-bit signed hash
    let h = 0;
    for (let i = 0; i < trimmed.length; i++) {
      h = (Math.imul(31, h) + trimmed.charCodeAt(i)) | 0;
    }
    return h;
  }
  let hash = 0;
  for (let i = 0; i < trimmed.length; i++) {
    hash = (Math.imul(31, hash) + trimmed.charCodeAt(i)) | 0;
  }
  return hash;
}

function hash2D(x: number, z: number, seed: number): number {
  let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1442695041);
  h = (h ^ (h >>> 13)) | 0;
  h = Math.imul(h, 1274126177);
  h = (h ^ (h >>> 16)) >>> 0;
  return h / 4294967295;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

function valueNoise2D(x: number, z: number, seed: number): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const xf = smoothstep(x - xi);
  const zf = smoothstep(z - zi);

  const v00 = hash2D(xi, zi, seed);
  const v10 = hash2D(xi + 1, zi, seed);
  const v01 = hash2D(xi, zi + 1, seed);
  const v11 = hash2D(xi + 1, zi + 1, seed);

  const a = v00 + (v10 - v00) * xf;
  const b = v01 + (v11 - v01) * xf;
  return a + (b - a) * zf;
}

function fbm2D(x: number, z: number, seed: number, octaves = 3): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += amp * valueNoise2D(x * freq, z * freq, seed + i * 1013);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return sum / norm;
}

function getBiomeAt(bx: number, bz: number, seedNum: number): BiomeDef {
  // Continentalness (land vs ocean)
  const cont = fbm2D(bx * 0.0014, bz * 0.0014, seedNum + 17, 3);
  if (cont < 0.34) return BIOMES.deep_ocean;
  if (cont < 0.43) return BIOMES.ocean;
  if (cont < 0.455) return BIOMES.beach;

  const temp = fbm2D(bx * 0.0018, bz * 0.0018, seedNum + 4099, 3);
  const humid = fbm2D(bx * 0.0018, bz * 0.0018, seedNum + 9187, 3);
  const weird = fbm2D(bx * 0.0026, bz * 0.0026, seedNum + 15013, 2);

  if (cont > 0.77 && weird > 0.58) return BIOMES.peaks;
  if (temp < 0.31) {
    return humid > 0.52 ? BIOMES.taiga : BIOMES.snowy_plains;
  }
  if (temp > 0.68) {
    if (humid < 0.36) return BIOMES.desert;
    if (humid < 0.54) return weird > 0.62 ? BIOMES.badlands : BIOMES.savanna;
    return BIOMES.jungle;
  }
  // Temperate zone
  if (weird > 0.69 && humid > 0.46) return BIOMES.cherry_grove;
  if (humid < 0.36) return BIOMES.plains;
  if (humid < 0.52) return BIOMES.birch_forest;
  if (humid < 0.67) return BIOMES.forest;
  return weird > 0.54 ? BIOMES.dark_forest : BIOMES.swamp;
}

interface StructureMarker {
  type: StructureType;
  x: number;
  z: number;
}

export const MinecraftSeedMapPanel: React.FC = () => {
  const { lang } = useLanguage();
  const isEn = lang === 'en';
  const L = (ko: string, en: string) => (isEn ? en : ko);

  const [seedInput, setSeedInput] = useState<string>('-4172144997902289642');
  const [edition, setEdition] = useState<'java21' | 'java18' | 'bedrock21'>('java21');
  const [centerX, setCenterX] = useState<number>(0);
  const [centerZ, setCenterZ] = useState<number>(0);
  const [blocksPerPixel, setBlocksPerPixel] = useState<number>(4); // 1, 2, 4, 8, 16
  const [jumpX, setJumpX] = useState<string>('0');
  const [jumpZ, setJumpZ] = useState<string>('0');

  const [enabledStructures, setEnabledStructures] = useState<Record<string, boolean>>({
    village: true,
    portal: true,
    outpost: true,
    temple: true,
    ancient_city: false,
  });

  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    z: number;
    biome: BiomeDef;
  } | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<StructureMarker | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const seedNum = useMemo(() => {
    const base = parseSeed(seedInput);
    const edOffset = edition === 'bedrock21' ? 777 : edition === 'java18' ? 313 : 0;
    return (base + edOffset) | 0;
  }, [seedInput, edition]);

  const visibleStructures = useMemo(() => {
    const canvasW = 720;
    const canvasH = 440;
    const halfWBlocks = (canvasW / 2) * blocksPerPixel;
    const halfHBlocks = (canvasH / 2) * blocksPerPixel;
    const minX = centerX - halfWBlocks;
    const maxX = centerX + halfWBlocks;
    const minZ = centerZ - halfHBlocks;
    const maxZ = centerZ + halfHBlocks;

    const list: StructureMarker[] = [];
    for (const st of STRUCTURE_TYPES) {
      if (!enabledStructures[st.id]) continue;
      const gx0 = Math.floor(minX / st.spacing);
      const gx1 = Math.floor(maxX / st.spacing);
      const gz0 = Math.floor(minZ / st.spacing);
      const gz1 = Math.floor(maxZ / st.spacing);

      for (let gx = gx0; gx <= gx1; gx++) {
        for (let gz = gz0; gz <= gz1; gz++) {
          const rx = hash2D(gx, gz, seedNum ^ st.salt);
          const rz = hash2D(gz, gx, (seedNum + 99) ^ st.salt);
          // Not every grid cell spawns a structure
          if (rx > 0.72) continue;
          const wx = Math.round(gx * st.spacing + (0.15 + rx * 0.7) * st.spacing);
          const wz = Math.round(gz * st.spacing + (0.15 + rz * 0.7) * st.spacing);
          const b = getBiomeAt(wx, wz, seedNum);
          if (b.id === 'ocean' || b.id === 'deep_ocean') continue;
          list.push({ type: st, x: wx, z: wz });
        }
      }
    }
    return list;
  }, [centerX, centerZ, blocksPerPixel, seedNum, enabledStructures]);

  const drawMap = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const step = 3; // Render 3x3 pixel blocks for crisp 60fps pan/zoom

    for (let py = 0; py < height; py += step) {
      const wz = Math.round(centerZ + (py - height / 2) * blocksPerPixel);
      for (let px = 0; px < width; px += step) {
        const wx = Math.round(centerX + (px - width / 2) * blocksPerPixel);
        const biome = getBiomeAt(wx, wz, seedNum);
        ctx.fillStyle = biome.color;
        ctx.fillRect(px, py, step, step);
      }
    }

    // Subtle chunk / 256-block grid lines
    const gridSpacingBlocks = blocksPerPixel <= 2 ? 64 : blocksPerPixel <= 4 ? 128 : 256;
    const leftBlock = centerX - (width / 2) * blocksPerPixel;
    const topBlock = centerZ - (height / 2) * blocksPerPixel;
    const firstGX = Math.ceil(leftBlock / gridSpacingBlocks) * gridSpacingBlocks;
    const firstGZ = Math.ceil(topBlock / gridSpacingBlocks) * gridSpacingBlocks;

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1;
    for (let gx = firstGX; gx < leftBlock + width * blocksPerPixel; gx += gridSpacingBlocks) {
      const sx = (gx - leftBlock) / blocksPerPixel;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, height);
      ctx.stroke();
    }
    for (let gz = firstGZ; gz < topBlock + height * blocksPerPixel; gz += gridSpacingBlocks) {
      const sy = (gz - topBlock) / blocksPerPixel;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(width, sy);
      ctx.stroke();
    }

    // Origin (0,0) Spawn Crosshair
    const spawnX = (0 - leftBlock) / blocksPerPixel;
    const spawnY = (0 - topBlock) / blocksPerPixel;
    if (spawnX >= -20 && spawnX <= width + 20 && spawnY >= -20 && spawnY <= height + 20) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(spawnX, spawnY, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw Structure Icons
    ctx.font = '15px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const st of visibleStructures) {
      const sx = (st.x - leftBlock) / blocksPerPixel;
      const sy = (st.z - topBlock) / blocksPerPixel;
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.beginPath();
      ctx.arc(sx, sy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = st.type.color;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillText(st.type.icon, sx, sy + 1);
    }
  }, [centerX, centerZ, blocksPerPixel, seedNum, visibleStructures]);

  useEffect(() => {
    drawMap();
  }, [drawMap]);

  const handleRandomSeed = () => {
    const hi = Math.floor(Math.random() * 900000000) + 100000000;
    const lo = Math.floor(Math.random() * 900000000) + 100000000;
    const sign = Math.random() > 0.5 ? '-' : '';
    setSeedInput(`${sign}${hi}${lo}`);
    setSelectedMarker(null);
  };

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const nx = Number(jumpX) || 0;
    const nz = Number(jumpZ) || 0;
    setCenterX(nx);
    setCenterZ(nz);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      setCenterX((prev) => Math.round(prev - dx * blocksPerPixel));
      setCenterZ((prev) => Math.round(prev - dy * blocksPerPixel));
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const px = (e.clientX - rect.left) * scaleX;
    const py = (e.clientY - rect.top) * scaleY;
    const wx = Math.round(centerX + (px - canvas.width / 2) * blocksPerPixel);
    const wz = Math.round(centerZ + (py - canvas.height / 2) * blocksPerPixel);
    setHoverInfo({ x: wx, z: wz, biome: getBiomeAt(wx, wz, seedNum) });
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const wasDragging = dragRef.current.active;
    dragRef.current.active = false;
    if (!wasDragging) return;

    // Detect click on a structure marker
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) * canvas.width) / rect.width;
    const py = ((e.clientY - rect.top) * canvas.height) / rect.height;
    const leftBlock = centerX - (canvas.width / 2) * blocksPerPixel;
    const topBlock = centerZ - (canvas.height / 2) * blocksPerPixel;

    const hit = visibleStructures.find((st) => {
      const sx = (st.x - leftBlock) / blocksPerPixel;
      const sy = (st.z - topBlock) / blocksPerPixel;
      return Math.hypot(sx - px, sy - py) < 15;
    });
    if (hit) setSelectedMarker(hit);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const levels = [1, 2, 4, 8, 16];
    const idx = levels.indexOf(blocksPerPixel);
    if (e.deltaY < 0 && idx > 0) setBlocksPerPixel(levels[idx - 1]);
    if (e.deltaY > 0 && idx < levels.length - 1) setBlocksPerPixel(levels[idx + 1]);
  };

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1500);
    }
  };

  const handleDownloadMap = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) saveAs(blob, `mc-seed-${seedInput.trim() || 'map'}.png`);
    });
  };

  return (
    <div className="space-y-5">
      {/* Top Seed & Coordinate Controls */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Seed Input */}
          <div className="md:col-span-6 space-y-1.5">
            <label className="text-[11px] font-bold text-[#787774] block">
              {L('마인크래프트 시드 (숫자 또는 텍스트)', 'Minecraft Seed (Number or Text)')}
            </label>
            <div className="flex gap-1.5">
              <input
                type="text"
                value={seedInput}
                onChange={(e) => {
                  setSeedInput(e.target.value);
                  setSelectedMarker(null);
                }}
                placeholder={L('예: -4172144997902289642 또는 cherry', 'e.g. -4172144997902289642 or cherry')}
                className="flex-1 px-3 py-2 rounded-xl bg-[#f7f6f3] dark:bg-[#252525] border border-[#e9e9e7] dark:border-[#333] text-xs font-mono outline-none focus:border-black dark:focus:border-white"
              />
              <button
                type="button"
                onClick={handleRandomSeed}
                className="px-3 py-2 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold flex items-center gap-1.5 hover:opacity-90 transition shrink-0"
                title={L('랜덤 시드 뽑기', 'Random Seed')}
              >
                <Dices className="w-3.5 h-3.5" />
                <span>{L('랜덤', 'Random')}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopy('seed', seedInput)}
                className="p-2 rounded-xl bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333] text-[#37352f] dark:text-white hover:bg-[#efefed] dark:hover:bg-[#333] transition"
                title={L('시드 복사', 'Copy Seed')}
              >
                {copiedKey === 'seed' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Edition Selector */}
          <div className="md:col-span-3 space-y-1.5">
            <label className="text-[11px] font-bold text-[#787774] block">
              {L('에디션 / 버전', 'Edition / Version')}
            </label>
            <select
              value={edition}
              onChange={(e) => setEdition(e.target.value as any)}
              className="w-full px-3 py-2 rounded-xl bg-[#f7f6f3] dark:bg-[#252525] border border-[#e9e9e7] dark:border-[#333] text-xs font-semibold outline-none"
            >
              <option value="java21">Java Edition 1.21+</option>
              <option value="java18">Java Edition 1.18 – 1.20</option>
              <option value="bedrock21">Bedrock Edition 1.21+</option>
            </select>
          </div>

          {/* Coordinate Jump */}
          <form onSubmit={handleJump} className="md:col-span-3 space-y-1.5">
            <label className="text-[11px] font-bold text-[#787774] block">
              {L('좌표 이동 (X / Z)', 'Jump to (X / Z)')}
            </label>
            <div className="flex gap-1.5">
              <input
                type="number"
                value={jumpX}
                onChange={(e) => setJumpX(e.target.value)}
                placeholder="X"
                className="w-full px-2 py-2 rounded-xl bg-[#f7f6f3] dark:bg-[#252525] border border-[#e9e9e7] dark:border-[#333] text-xs font-mono outline-none"
              />
              <input
                type="number"
                value={jumpZ}
                onChange={(e) => setJumpZ(e.target.value)}
                placeholder="Z"
                className="w-full px-2 py-2 rounded-xl bg-[#f7f6f3] dark:bg-[#252525] border border-[#e9e9e7] dark:border-[#333] text-xs font-mono outline-none"
              />
              <button
                type="submit"
                className="px-2.5 py-2 rounded-xl bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333] hover:bg-[#efefed] dark:hover:bg-[#333] transition"
                title={L('이동', 'Go')}
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>

        {/* Structure Toggles & Zoom */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#f0f0ee] dark:border-[#2a2a2a]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-[#787774] flex items-center gap-1 mr-1">
              <Layers className="w-3.5 h-3.5" />
              <span>{L('구조물 표시:', 'Structures:')}</span>
            </span>
            {STRUCTURE_TYPES.map((st) => {
              const active = enabledStructures[st.id];
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    setEnabledStructures((prev) => ({ ...prev, [st.id]: !prev[st.id] }))
                  }
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition flex items-center gap-1 ${
                    active
                      ? 'bg-black dark:bg-white text-white dark:text-black border-transparent'
                      : 'bg-[#f7f6f3] dark:bg-[#282828] text-[#787774] border-[#e9e9e7] dark:border-[#333]'
                  }`}
                >
                  <span>{st.icon}</span>
                  <span>{L(st.nameKo, st.nameEn)}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCenterX(0);
                setCenterZ(0);
                setJumpX('0');
                setJumpZ('0');
              }}
              className="px-2.5 py-1 rounded-lg bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333] text-[11px] font-semibold flex items-center gap-1 hover:bg-[#efefed] dark:hover:bg-[#333] transition"
            >
              <Compass className="w-3 h-3 text-rose-500" />
              <span>{L('원점 (0,0)', 'Origin')}</span>
            </button>

            <button
              type="button"
              onClick={() => setBlocksPerPixel((b) => Math.max(1, b / 2))}
              disabled={blocksPerPixel <= 1}
              className="p-1.5 rounded-lg bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333] disabled:opacity-40"
              title={L('확대', 'Zoom In')}
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono text-[#787774] px-1">
              1:{blocksPerPixel}
            </span>
            <button
              type="button"
              onClick={() => setBlocksPerPixel((b) => Math.min(16, b * 2))}
              disabled={blocksPerPixel >= 16}
              className="p-1.5 rounded-lg bg-[#f7f6f3] dark:bg-[#282828] border border-[#e9e9e7] dark:border-[#333] disabled:opacity-40"
              title={L('축소', 'Zoom Out')}
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={handleDownloadMap}
              className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold flex items-center gap-1 hover:bg-emerald-700 transition"
            >
              <Download className="w-3 h-3" />
              <span>PNG</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Seed Map Canvas */}
      <div className="rounded-2xl bg-white dark:bg-[#1f1f1f] border border-[#e9e9e7] dark:border-[#2f2f2f] overflow-hidden shadow-xs">
        <div className="relative bg-[#0f172a]">
          <canvas
            ref={canvasRef}
            width={720}
            height={440}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => {
              dragRef.current.active = false;
              setHoverInfo(null);
            }}
            onWheel={handleWheel}
            className="w-full h-auto block cursor-grab active:cursor-grabbing"
          />

          {/* Live Cursor Telemetry Overlay */}
          <div className="absolute bottom-3 left-3 px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-xs text-white text-[11px] font-mono flex items-center gap-3 pointer-events-none">
            {hoverInfo ? (
              <>
                <span>X: {hoverInfo.x}, Z: {hoverInfo.z}</span>
                <span className="text-white/50">|</span>
                <span className="flex items-center gap-1.5 font-sans font-semibold">
                  <span
                    className="w-2.5 h-2.5 rounded-xs inline-block border border-white/40"
                    style={{ backgroundColor: hoverInfo.biome.color }}
                  />
                  {L(hoverInfo.biome.nameKo, hoverInfo.biome.nameEn)}
                </span>
              </>
            ) : (
              <span>
                {L('지도를 드래그해 이동 · 휠로 확대/축소 · 아이콘 클릭 시 좌표 복사', 'Drag to pan · Scroll to zoom · Click icon for coordinates')}
              </span>
            )}
          </div>
        </div>

        {/* Selected Structure Banner */}
        {selectedMarker && (
          <div className="px-4 py-2.5 bg-violet-50 dark:bg-violet-950/40 border-t border-violet-200 dark:border-violet-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-violet-600 dark:text-violet-400" />
              <span className="font-bold text-[#37352f] dark:text-white">
                {selectedMarker.type.icon} {L(selectedMarker.type.nameKo, selectedMarker.type.nameEn)}
              </span>
              <span className="font-mono text-[#787774]">
                X: {selectedMarker.x}, Z: {selectedMarker.z}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleCopy('tp', `/tp @s ${selectedMarker.x} ~ ${selectedMarker.z}`)}
              className="px-3 py-1 rounded-lg bg-violet-600 text-white font-mono text-[11px] font-bold flex items-center gap-1.5 hover:bg-violet-700 transition"
            >
              {copiedKey === 'tp' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              <span>/tp @s {selectedMarker.x} ~ {selectedMarker.z}</span>
            </button>
          </div>
        )}

        {/* Biome Legend */}
        <div className="p-4 border-t border-[#e9e9e7] dark:border-[#2f2f2f] flex flex-wrap gap-2">
          {Object.values(BIOMES).map((b) => (
            <span
              key={b.id}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#f7f6f3] dark:bg-[#262626] text-[10px] font-medium text-[#37352f] dark:text-[#ccc]"
            >
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0 border border-black/10"
                style={{ backgroundColor: b.color }}
              />
              {L(b.nameKo, b.nameEn)}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
