import { useEffect, useRef, useState } from 'react';
import type { PolygonCandle } from '@/types/api.types';
import { Ruler, Trash2 } from 'lucide-react';

function calculateEMA(data: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const ema = new Array(data.length).fill(0);
  if (data.length === 0) return ema;
  ema[0] = data[0];
  for (let i = 1; i < data.length; i++) {
    ema[i] = data[i] * k + ema[i - 1] * (1 - k);
  }
  return ema;
}

interface CandlestickChartProps {
  candles: PolygonCandle[];
  sma50?: number[];
  sma200?: number[];
  rsiData?: { time: number; value: number }[];
  showVolume?: boolean;
  showCDC?: boolean;
  showRSI?: boolean;
  height?: number;
  theme?: 'dark' | 'light';
}

export function CandlestickChart({
  candles,
  sma50 = [],
  sma200 = [],
  rsiData = [],
  showVolume = true,
  showCDC = true,
  showRSI = true,
  height = 500,
  theme = 'dark',
}: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<any>(null);
  const [isFibMode, setIsFibMode] = useState(false);
  const [fibPoints, setFibPoints] = useState<any[]>([]);

  useEffect(() => {
    if (!containerRef.current || candles.length === 0) return;

    let cleanup: (() => void) | undefined;

    import('lightweight-charts').then(({ createChart, CrosshairMode, ColorType, CandlestickSeries, LineSeries, HistogramSeries, createSeriesMarkers }) => {
      if (!containerRef.current) return;
      
      if (chartRef.current) {
        try { chartRef.current.remove(); } catch (e) {}
        chartRef.current = null;
      }

      const chart = createChart(containerRef.current, {
        layout: {
          background: { type: ColorType.Solid, color: theme === 'dark' ? '#111118' : '#ffffff' },
          textColor: theme === 'dark' ? '#6b6b8a' : '#4b5563',
          fontFamily: "'JetBrains Mono', monospace",
        },
        grid: {
          vertLines: { color: theme === 'dark' ? '#1a1a24' : '#f3f4f6' },
          horzLines: { color: theme === 'dark' ? '#1a1a24' : '#f3f4f6' },
        },
        crosshair: { mode: CrosshairMode.Normal },
        rightPriceScale: { borderColor: theme === 'dark' ? '#2a2a38' : '#e5e7eb' },
        timeScale: {
          borderColor: theme === 'dark' ? '#2a2a38' : '#e5e7eb',
          timeVisible: true,
          secondsVisible: false,
          lockVisibleTimeRangeOnResize: true,
          shiftVisibleRangeOnNewBar: true,
          rightOffset: 12,
          barSpacing: 10,
        },
        width: containerRef.current!.clientWidth,
        height,
      });

      chartRef.current = chart;

      const candleSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#10b981',
        downColor: '#ef4444',
        borderUpColor: '#10b981',
        borderDownColor: '#ef4444',
        wickUpColor: '#10b981',
        wickDownColor: '#ef4444',
      });

      const closes = candles.map(c => c.c);
      const ema12 = calculateEMA(closes, 12);
      const ema26 = calculateEMA(closes, 26);

      const formattedCandles = candles.map((c, i) => {
        let colorObj = {};
        if (showCDC) {
          const trendUp = ema12[i] > ema26[i];
          let cdcColor = '';
          if (trendUp) {
            cdcColor = c.c > ema12[i] ? '#10b981' : '#f59e0b';
          } else {
            cdcColor = c.c < ema12[i] ? '#ef4444' : '#3b82f6';
          }
          colorObj = { color: cdcColor, wickColor: cdcColor, borderColor: cdcColor };
        }

        return {
          time: Math.floor(c.t / 1000),
          open: c.o,
          high: c.h,
          low: c.l,
          close: c.c,
          ...colorObj
        };
      });

      candleSeries.setData(formattedCandles as any);

      if (showCDC) {
        const markers: any[] = [];
        for (let i = 1; i < candles.length; i++) {
          const prevTrendUp = ema12[i - 1] > ema26[i - 1];
          const currTrendUp = ema12[i] > ema26[i];
          if (!prevTrendUp && currTrendUp) {
            markers.push({ time: Math.floor(candles[i].t / 1000), position: 'belowBar', color: '#10b981', shape: 'arrowUp', text: 'BUY', size: 2 });
          } else if (prevTrendUp && !currTrendUp) {
            markers.push({ time: Math.floor(candles[i].t / 1000), position: 'aboveBar', color: '#ef4444', shape: 'arrowDown', text: 'SELL', size: 2 });
          }
        }
        
        if (markers.length > 0) {
          if (typeof createSeriesMarkers === 'function') {
            createSeriesMarkers(candleSeries, markers);
          } else if ((candleSeries as any).setMarkers) {
            (candleSeries as any).setMarkers(markers);
          }
        }

        const ema12Series = chart.addSeries(LineSeries, { color: '#ef4444', lineWidth: 1, title: 'EMA12', priceLineVisible: false, lastValueVisible: false });
        ema12Series.setData(ema12.map((val, i) => ({ time: Math.floor(candles[i].t / 1000), value: val })) as any);

        const ema26Series = chart.addSeries(LineSeries, { color: '#3b82f6', lineWidth: 1, title: 'EMA26', priceLineVisible: false, lastValueVisible: false });
        ema26Series.setData(ema26.map((val, i) => ({ time: Math.floor(candles[i].t / 1000), value: val })) as any);
      }

      if (sma50.length > 0) {
        const sma50Series = chart.addSeries(LineSeries, { color: '#3b82f6', lineWidth: 1, title: 'SMA50' });
        sma50Series.setData(candles.slice(-sma50.length).map((c, i) => ({ time: Math.floor(c.t / 1000), value: sma50[i] })) as any);
      }

      if (sma200.length > 0) {
        const sma200Series = chart.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 1, title: 'SMA200' });
        sma200Series.setData(candles.slice(-sma200.length).map((c, i) => ({ time: Math.floor(c.t / 1000), value: sma200[i] })) as any);
      }

      if (showVolume) {
        const volumeSeries = chart.addSeries(HistogramSeries, { priceFormat: { type: 'volume' }, priceScaleId: 'volume' });
        chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
        volumeSeries.setData(candles.map(c => ({ time: Math.floor(c.t / 1000), value: c.v, color: c.c >= c.o ? '#10b98130' : '#ef444430' })) as any);
      }

      if (showRSI && rsiData.length > 0) {
        const rsiSeries = chart.addSeries(LineSeries, { color: '#a855f7', lineWidth: 2, title: 'RSI', priceScaleId: 'rsi' });
        chart.priceScale('rsi').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 }, visible: true, borderColor: '#2a2a38' });
        chart.priceScale('right').applyOptions({ scaleMargins: { top: 0.1, bottom: 0.25 } });
        if (showVolume) chart.priceScale('volume').applyOptions({ scaleMargins: { top: 0.7, bottom: 0.25 } });
        rsiSeries.setData(rsiData.map(d => ({ time: d.time, value: d.value })) as any);
      }

      // Draw Fibonacci Levels
      if (fibPoints.length === 2) {
        const [p1, p2] = fibPoints;
        const diff = p2.price - p1.price;
        const levels = [
          { l: 0, color: '#94a3b8' },
          { l: 0.236, color: '#ef4444' },
          { l: 0.382, color: '#f59e0b' },
          { l: 0.5, color: '#10b981' },
          { l: 0.618, color: '#3b82f6' },
          { l: 0.786, color: '#a855f7' },
          { l: 1, color: '#94a3b8' }
        ];

        levels.forEach(lvl => {
          const price = p1.price + diff * lvl.l;
          const fibLine = chart.addSeries(LineSeries, {
            color: lvl.color,
            lineWidth: 1,
            lineStyle: lvl.l === 0 || lvl.l === 1 ? 0 : 2,
            title: `Fib ${lvl.l}`,
            priceLineVisible: false,
            lastValueVisible: false,
            crosshairMarkerVisible: false,
          });
          fibLine.setData(candles.map(c => ({ time: Math.floor(c.t / 1000), value: price })) as any);
        });
      }

      // Click Handler for Fibonacci
      chart.subscribeClick((param: any) => {
        if (!isFibMode || !param.point || !param.time) return;
        
        const price = candleSeries.coordinateToPrice(param.point.y);
        if (price === null) return;

        setFibPoints(prev => {
          if (prev.length >= 2) return [{ time: param.time, price }];
          const next = [...prev, { time: param.time, price }];
          if (next.length === 2) setIsFibMode(false); // Auto exit mode after 2nd click
          return next;
        });
      });

      chart.timeScale().fitContent();

      const ro = new ResizeObserver(() => {
        if (containerRef.current) chart.applyOptions({ width: containerRef.current.clientWidth });
      });
      ro.observe(containerRef.current);

      cleanup = () => {
        ro.disconnect();
        try { chart.remove(); } catch (e) {}
        chartRef.current = null;
      };
    });

    return () => cleanup?.();
  }, [candles, sma50, sma200, rsiData, showVolume, showCDC, showRSI, height, theme, isFibMode, fibPoints]);

  return (
    <div className="relative w-full" style={{ height }}>
      {/* Chart Toolbar */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <button 
          onClick={() => setIsFibMode(!isFibMode)}
          className={`p-2 rounded-lg border transition-all ${
            isFibMode 
            ? 'bg-[var(--accent-blue)] text-white border-[var(--accent-blue)]' 
            : 'bg-[var(--bg-secondary)] text-[var(--text-primary)] border-[var(--border)] hover:border-[var(--accent-blue)]'
          }`}
          title="วาด Fibonacci Retracement"
        >
          <Ruler size={18} />
          {isFibMode && <span className="absolute -top-8 left-0 bg-black/80 text-[10px] px-2 py-1 rounded whitespace-nowrap">คลิก 2 จุดบนกราฟ</span>}
        </button>

        {fibPoints.length > 0 && (
          <button 
            onClick={() => setFibPoints([])}
            className="p-2 rounded-lg bg-[var(--bg-secondary)] text-[var(--accent-red)] border border-[var(--border)] hover:border-[var(--accent-red)] transition-all"
            title="ลบ Fibonacci"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>

      <div ref={containerRef} className="w-full h-full candlestick-chart rounded-xl overflow-hidden" />
    </div>
  );
}
