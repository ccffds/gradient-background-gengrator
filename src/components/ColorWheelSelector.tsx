'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import { cn } from '@/lib/utils';
import {
  hexToHsl,
  hslToHex,
  generateHarmony,
  getAllHarmonies,
  recommendBestHarmony,
  harmonyTypeNames,
  harmonyTypeDescriptions,
  HarmonyType,
} from '@/lib/colorTheory';

interface ColorWheelSelectorProps {
  color1: string;
  color2: string;
  onColor1Change: (color: string) => void;
  onColor2Change: (color: string) => void;
  mode: 'free' | 'recommended';
  onModeChange: (mode: 'free' | 'recommended') => void;
  onApplyColors: (colors: string[]) => void;
}

export default function ColorWheelSelector({
  color1,
  color2,
  onColor1Change,
  onColor2Change,
  mode,
  onModeChange,
  onApplyColors,
}: ColorWheelSelectorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDragging, setIsDragging] = useState<'color1' | 'color2' | null>(null);
  const [recommendedHarmony, setRecommendedHarmony] = useState<{
    type: HarmonyType;
    colors: string[];
    score: number;
  } | null>(null);
  const [showHarmonyList, setShowHarmonyList] = useState(false);

  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);

  const drawColorWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 1) * Math.PI / 180;
      const endAngle = (angle + 1) * Math.PI / 180;

      for (let saturation = 0; saturation <= 100; saturation += 2) {
        const r = radius * saturation / 100;
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        
        gradient.addColorStop(0, hslToHex({ h: angle, s: 0, l: 50 }));
        gradient.addColorStop(1, hslToHex({ h: angle, s: saturation, l: 50 }));

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, r, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = gradient;
        ctx.fill();
      }
    }

    const drawColorMarker = (hsl: { h: number; s: number; l: number }, color: 'color1' | 'color2') => {
      const angle = (hsl.h - 90) * Math.PI / 180;
      const distance = hsl.s / 100 * radius;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      ctx.beginPath();
      ctx.arc(x, y, color === 'color1' ? 16 : 14, 0, Math.PI * 2);
      ctx.fillStyle = 'white';
      ctx.fill();
      ctx.strokeStyle = hslToHex(hsl);
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(x, y, color === 'color1' ? 12 : 10, 0, Math.PI * 2);
      ctx.fillStyle = hslToHex(hsl);
      ctx.fill();
    };

    drawColorMarker(hsl1, 'color1');
    drawColorMarker(hsl2, 'color2');
  }, [hsl1, hsl2]);

  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  const getColorFromPosition = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const saturation = Math.min(100, (distance / radius) * 100);

    let angle = Math.atan2(dy, dx) * 180 / Math.PI + 90;
    if (angle < 0) angle += 360;

    return hslToHex({ h: Math.round(angle), s: Math.round(saturation), l: 50 });
  };

  const handleMouseDown = (e: React.MouseEvent, color: 'color1' | 'color2') => {
    e.preventDefault();
    setIsDragging(color);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const color = getColorFromPosition(e.clientX, e.clientY);
    if (color) {
      if (isDragging === 'color1') {
        onColor1Change(color);
      } else {
        onColor2Change(color);
      }
    }
  };

  const handleMouseUp = () => {
    setIsDragging(null);
  };

  const handleTouchStart = (e: React.TouchEvent, color: 'color1' | 'color2') => {
    e.preventDefault();
    const touch = e.touches[0];
    const colorValue = getColorFromPosition(touch.clientX, touch.clientY);
    if (colorValue) {
      if (color === 'color1') {
        onColor1Change(colorValue);
      } else {
        onColor2Change(colorValue);
      }
    }
    setIsDragging(color);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const touch = e.touches[0];
    const color = getColorFromPosition(touch.clientX, touch.clientY);
    if (color) {
      if (isDragging === 'color1') {
        onColor1Change(color);
      } else {
        onColor2Change(color);
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(null);
  };

  const handleColor1InputChange = (value: string) => {
    if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
      onColor1Change(value);
    }
  };

  const handleColor2InputChange = (value: string) => {
    if (/^#[0-9A-Fa-f]{6}$/.test(value)) {
      onColor2Change(value);
    }
  };

  useEffect(() => {
    if (mode === 'recommended') {
      const harmony = recommendBestHarmony(color1);
      setRecommendedHarmony(harmony);
    }
  }, [color1, mode]);

  const handleApplyRecommended = (type: HarmonyType) => {
    const colors = generateHarmony(color1, type);
    onApplyColors(colors);
  };

  const handleApplyCurrentColors = () => {
    onApplyColors([color1, color2]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-2 border-b border-border">
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a10 10 0 0 1 10 10" strokeDasharray="4 2" />
          </svg>
          <h2 className="font-display font-semibold text-lg">Color Wheel</h2>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => onModeChange('free')}
            className={cn(
              'px-3 py-1.5 text-sm rounded-lg font-medium transition-colors',
              mode === 'free'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            )}
          >
            Free
          </button>
          <button
            onClick={() => onModeChange('recommended')}
            className={cn(
              'px-3 py-1.5 text-sm rounded-lg font-medium transition-colors flex items-center gap-1.5',
              mode === 'recommended'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted hover:bg-muted/80 text-muted-foreground'
            )}
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            Recommended
          </button>
        </div>
      </div>

      <div className="relative">
        <canvas
          ref={canvasRef}
          width={300}
          height={300}
          className="w-full max-w-[300px] mx-auto rounded-full cursor-crosshair touch-none"
          onMouseDown={(e) => {
            const rect = canvasRef.current?.getBoundingClientRect();
            if (!rect) return;
            const scaleX = 300 / rect.width;
            const scaleY = 300 / rect.height;
            const x = (e.clientX - rect.left) * scaleX;
            const y = (e.clientY - rect.top) * scaleY;
            const centerX = 150;
            const centerY = 150;

            // Calculate distance from color1 marker
            const angle1 = (hsl1.h - 90) * Math.PI / 180;
            const dist1FromCenter = hsl1.s / 100 * 140;
            const marker1X = centerX + Math.cos(angle1) * dist1FromCenter;
            const marker1Y = centerY + Math.sin(angle1) * dist1FromCenter;
            const dist1 = Math.sqrt(Math.pow(x - marker1X, 2) + Math.pow(y - marker1Y, 2));

            if (dist1 < 30) {
              handleMouseDown(e, 'color1');
            } else {
              handleMouseDown(e, 'color2');
            }
          }}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={(e) => {
            const touch = e.touches[0];
            const rect = canvasRef.current?.getBoundingClientRect();
            if (!rect) return;

            const scaleX = 300 / rect.width;
            const scaleY = 300 / rect.height;
            const x = (touch.clientX - rect.left) * scaleX;
            const y = (touch.clientY - rect.top) * scaleY;
            const centerX = 150;
            const centerY = 150;

            // Calculate distance from color1 marker
            const angle1 = (hsl1.h - 90) * Math.PI / 180;
            const dist1FromCenter = hsl1.s / 100 * 140;
            const marker1X = centerX + Math.cos(angle1) * dist1FromCenter;
            const marker1Y = centerY + Math.sin(angle1) * dist1FromCenter;
            const dist1 = Math.sqrt(Math.pow(x - marker1X, 2) + Math.pow(y - marker1Y, 2));

            // Calculate distance from color2 marker
            const angle2 = (hsl2.h - 90) * Math.PI / 180;
            const dist2FromCenter = hsl2.s / 100 * 140;
            const marker2X = centerX + Math.cos(angle2) * dist2FromCenter;
            const marker2Y = centerY + Math.sin(angle2) * dist2FromCenter;
            const dist2 = Math.sqrt(Math.pow(x - marker2X, 2) + Math.pow(y - marker2Y, 2));

            if (dist1 < 30) {
              handleTouchStart(e, 'color1');
            } else if (dist2 < 30) {
              handleTouchStart(e, 'color2');
            } else {
              handleTouchStart(e, 'color1');
            }
          }}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        />

        <div className="absolute top-2 left-2 bg-white dark:bg-black/80 rounded-full px-2 py-1 text-xs font-mono shadow-md border border-border/50">
          <div
            className="inline-block w-3 h-3 rounded-full mr-1 align-middle"
            style={{ backgroundColor: color1 }}
          />
          {color1.toUpperCase()}
        </div>
        <div className="absolute bottom-2 right-2 bg-white dark:bg-black/80 rounded-full px-2 py-1 text-xs font-mono shadow-md border border-border/50">
          <div
            className="inline-block w-3 h-3 rounded-full mr-1 align-middle"
            style={{ backgroundColor: color2 }}
          />
          {color2.toUpperCase()}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Primary Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={color1}
              onChange={(e) => onColor1Change(e.target.value)}
              className="w-12 h-10 p-0.5 rounded-lg cursor-pointer border-2 border-border hover:border-primary transition-colors"
            />
            <input
              type="text"
              value={color1.toUpperCase()}
              onChange={(e) => handleColor1InputChange(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-border bg-background font-mono text-sm uppercase"
            />
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground">Secondary Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={color2}
              onChange={(e) => onColor2Change(e.target.value)}
              className="w-12 h-10 p-0.5 rounded-lg cursor-pointer border-2 border-border hover:border-primary transition-colors"
            />
            <input
              type="text"
              value={color2.toUpperCase()}
              onChange={(e) => handleColor2InputChange(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-border bg-background font-mono text-sm uppercase"
            />
          </div>
        </div>
      </div>

      {mode === 'free' ? (
        <div className="space-y-4">
          <div
            className="h-12 rounded-lg border border-border"
            style={{ background: `linear-gradient(90deg, ${color1}, ${color2})` }}
          />
          <button
            onClick={handleApplyCurrentColors}
            className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
          >
            Apply Colors
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {recommendedHarmony && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Recommended</span>
                <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">
                  {harmonyTypeNames[recommendedHarmony.type]}
                </span>
              </div>
              <div
                className="h-16 rounded-lg border border-border flex items-center justify-center gap-1 p-2"
                style={{
                  background: `linear-gradient(90deg, ${recommendedHarmony.colors.join(', ')})`
                }}
              >
                {recommendedHarmony.colors.map((color, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full border-2 border-white/50 shadow-md"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                {harmonyTypeDescriptions[recommendedHarmony.type]}
              </p>
              <button
                onClick={() => handleApplyRecommended(recommendedHarmony.type)}
                className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
              >
                Apply Recommended
              </button>
            </div>
          )}

          <div>
            <button
              onClick={() => setShowHarmonyList(!showHarmonyList)}
              className="w-full flex items-center justify-between py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              <span>All Harmony Options</span>
              <svg
                className={cn('w-4 h-4 transition-transform', showHarmonyList && 'rotate-180')}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {showHarmonyList && (
              <div className="space-y-2 mt-2">
                {Object.entries(getAllHarmonies(color1)).map(([type, colors]) => (
                  <button
                    key={type}
                    onClick={() => handleApplyRecommended(type as HarmonyType)}
                    className="w-full flex items-center gap-3 p-2 rounded-lg border border-border hover:border-primary hover:bg-muted/50 transition-colors"
                  >
                    <div
                      className="flex gap-0.5 flex-shrink-0"
                    >
                      {colors.slice(0, 3).map((color, i) => (
                        <div
                          key={i}
                          className="w-6 h-6 rounded-full border border-white/50 shadow-sm"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <div className="text-left flex-1">
                      <div className="text-sm font-medium">{harmonyTypeNames[type as HarmonyType]}</div>
                      <div className="text-xs text-muted-foreground">
                        {harmonyTypeDescriptions[type as HarmonyType]}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
