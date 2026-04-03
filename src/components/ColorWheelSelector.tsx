'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Palette, Wand2, Check } from 'lucide-react';
import {
  hexToHsl,
  hslToHex,
  getAllHarmonies,
  recommendBestHarmony,
  type HarmonyType,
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

const harmonyLabels: Record<HarmonyType, string> = {
  complementary: '互补色',
  analogous: '类似色',
  triadic: '三色搭配',
  splitComplementary: '分裂互补色',
  tetradic: '四色搭配',
  monochromatic: '单色搭配',
};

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
  const [dragging, setDragging] = useState<'color1' | 'color2' | null>(null);
  const [selectedHarmony, setSelectedHarmony] = useState<HarmonyType>('complementary');
  const [harmonies, setHarmonies] = useState<Record<HarmonyType, string[]>>({
    complementary: [],
    analogous: [],
    triadic: [],
    splitComplementary: [],
    tetradic: [],
    monochromatic: [],
  });

  const hsl1 = hexToHsl(color1);
  const hsl2 = hexToHsl(color2);

  useEffect(() => {
    if (mode === 'recommended') {
      setHarmonies(getAllHarmonies(color1));
      const best = recommendBestHarmony(color1);
      setSelectedHarmony(best.type);
      if (best.colors.length >= 2) {
        onColor2Change(best.colors[1]);
      }
    }
  }, [color1, mode]);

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

    const drawColorMarker = (hsl: { h: number; s: number; l: number }, label: string) => {
      const angle = (hsl.h - 90) * Math.PI / 180;
      const distance = radius * hsl.s / 100;
      const x = centerX + Math.cos(angle) * distance;
      const y = centerY + Math.sin(angle) * distance;

      ctx.beginPath();
      ctx.arc(x, y, 18, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(x, y, 14, 0, 2 * Math.PI);
      ctx.fillStyle = hslToHex(hsl);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, x, y);
    };

    drawColorMarker(hsl1, '1');
    drawColorMarker(hsl2, '2');
  }, [hsl1, hsl2]);

  useEffect(() => {
    drawColorWheel();
  }, [drawColorWheel]);

  const getColorFromPosition = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);

    let angle = Math.atan2(y - centerY, x - centerX) * 180 / Math.PI + 90;
    if (angle < 0) angle += 360;

    const distance = Math.sqrt(Math.pow(x - centerX, 2) + Math.pow(y - centerY, 2));
    const radius = Math.min(centerX, centerY) - 10;
    const saturation = Math.min(100, Math.max(0, (distance / radius) * 100));

    return { h: Math.round(angle), s: Math.round(saturation), l: 50 };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (mode === 'recommended') {
      const color = getColorFromPosition(e);
      if (color) {
        onColor1Change(hslToHex(color));
      }
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);

    const getDistance = (hsl: { h: number; s: number; l: number }) => {
      const angle = (hsl.h - 90) * Math.PI / 180;
      const radius = Math.min(centerX, centerY) - 10;
      const distance = radius * hsl.s / 100;
      const hslX = centerX + Math.cos(angle) * distance;
      const hslY = centerY + Math.sin(angle) * distance;
      return Math.sqrt(Math.pow(x - hslX, 2) + Math.pow(y - hslY, 2));
    };

    const dist1 = getDistance(hsl1);
    const dist2 = getDistance(hsl2);

    if (dist1 < 20) {
      setDragging('color1');
    } else if (dist2 < 20) {
      setDragging('color2');
    } else {
      setDragging('color1');
      const color = getColorFromPosition(e);
      if (color) {
        onColor1Change(hslToHex(color));
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!dragging && mode === 'free') return;

    if (mode === 'recommended') {
      const color = getColorFromPosition(e);
      if (color) {
        onColor1Change(hslToHex(color));
      }
      return;
    }

    const color = getColorFromPosition(e);
    if (color) {
      if (dragging === 'color1') {
        onColor1Change(hslToHex(color));
      } else if (dragging === 'color2') {
        onColor2Change(hslToHex(color));
      }
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  const handleHarmonySelect = (type: HarmonyType) => {
    setSelectedHarmony(type);
    const colors = harmonies[type];
    if (colors.length >= 2) {
      onColor2Change(colors[1]);
    }
  };

  const handleApply = () => {
    if (mode === 'recommended') {
      const colors = harmonies[selectedHarmony];
      onApplyColors(colors.slice(0, Math.min(colors.length, 4)));
    } else {
      onApplyColors([color1, color2]);
    }
  };

  return (
    <Card className="bg-card border border-border">
      <CardContent className="p-6 space-y-6">
        <div className="flex items-center gap-2 pb-2 border-b border-border">
          <Palette className="w-5 h-5 text-primary" />
          <h2 className="font-display font-semibold text-lg">Color Wheel Selector</h2>
        </div>

        <div className="flex gap-2">
          <Button
            variant={mode === 'free' ? 'default' : 'outline'}
            onClick={() => onModeChange('free')}
            className="flex-1 flex items-center gap-2"
          >
            <Palette className="w-4 h-4" />
            Free
          </Button>
          <Button
            variant={mode === 'recommended' ? 'default' : 'outline'}
            onClick={() => onModeChange('recommended')}
            className="flex-1 flex items-center gap-2"
          >
            <Wand2 className="w-4 h-4" />
            Recommended
          </Button>
        </div>

        <div className="flex justify-center">
          <canvas
            ref={canvasRef}
            width={300}
            height={300}
            className="rounded-full cursor-crosshair touch-none"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleMouseDown}
            onTouchMove={handleMouseMove}
            onTouchEnd={handleMouseUp}
          />
        </div>

        {mode === 'free' ? (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Color 1</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color1}
                  onChange={(e) => onColor1Change(e.target.value)}
                  className="w-12 h-10 p-1"
                />
                <Input
                  type="text"
                  value={color1.toUpperCase()}
                  onChange={(e) => onColor1Change(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Color 2</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color2}
                  onChange={(e) => onColor2Change(e.target.value)}
                  className="w-12 h-10 p-1"
                />
                <Input
                  type="text"
                  value={color2.toUpperCase()}
                  onChange={(e) => onColor2Change(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Base Color</label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={color1}
                  onChange={(e) => onColor1Change(e.target.value)}
                  className="w-12 h-10 p-1"
                />
                <Input
                  type="text"
                  value={color1.toUpperCase()}
                  onChange={(e) => onColor1Change(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-muted-foreground">Color Harmonies</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(harmonyLabels).map(([type, label]) => (
                  <button
                    key={type}
                    onClick={() => handleHarmonySelect(type as HarmonyType)}
                    className={`flex items-center gap-2 p-2 rounded-lg border transition-all ${
                      selectedHarmony === type
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <div className="flex -space-x-2">
                      {harmonies[type as HarmonyType]?.slice(0, 3).map((color, i) => (
                        <div
                          key={i}
                          className="w-6 h-6 rounded-full border-2 border-white"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-medium">{label}</span>
                    {selectedHarmony === type && <Check className="w-3 h-3 ml-auto text-primary" />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <Button onClick={handleApply} className="w-full h-12 text-base font-medium">
          Apply Colors
        </Button>
      </CardContent>
    </Card>
  );
}
