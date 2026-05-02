'use client';

import { ThaiTooltip } from '@/components/shared/ThaiTooltip';
import type { TrafficLightRules } from '@/types/finance.types';

interface TrafficLightPanelProps {
  metrics: Record<string, number>;
  rules: TrafficLightRules;
}

type Color = 'green' | 'yellow' | 'red';

function getColor(value: number, rule: TrafficLightRules[string]): Color {
  if (value >= rule.green[0] && value <= rule.green[1]) return 'green';
  if (value >= rule.yellow[0] && value <= rule.yellow[1]) return 'yellow';
  return 'red';
}

const THAI_INTERPRETATIONS: Record<string, Record<Color, string>> = {
  'P/E Ratio': {
    green: 'ราคาถูก น่าซื้อ',
    yellow: 'ราคาพอสมควร ระวัง',
    red: 'ราคาแพง ความเสี่ยงสูง',
  },
  'P/B Ratio': {
    green: 'ราคาถูกเมื่อเทียบกับสินทรัพย์',
    yellow: 'ราคาเริ่มแพง',
    red: 'ราคาแพงมาก',
  },
  'P/S Ratio': {
    green: 'ราคาถูกเมื่อเทียบกับยอดขาย',
    yellow: 'ราคาเริ่มตึงตัว',
    red: 'ราคาแพงเกินยอดขาย',
  },
  'P/FCF Ratio': {
    green: 'ถูกเมื่อเทียบกับกระแสเงินสด',
    yellow: 'มูลค่าปานกลาง',
    red: 'แพงเมื่อเทียบกับเงินสดที่ทำได้',
  },
  'PEG Ratio': {
    green: 'ถูกเมื่อเทียบกับการเติบโต',
    yellow: 'พอรับได้',
    red: 'แพงเกินการเติบโต',
  },
  'Debt/Equity': {
    green: 'หนี้น้อย แข็งแกร่ง',
    yellow: 'หนี้ปานกลาง ระวัง',
    red: 'หนี้สูง ความเสี่ยงสูงมาก',
  },
  'ROE': {
    green: 'ทำกำไรจากทุนได้ดีมาก',
    yellow: 'ผลตอบแทนพอสมควร',
    red: 'ผลตอบแทนต่ำ น่าเป็นห่วง',
  },
  'ROA': {
    green: 'บริหารสินทรัพย์ได้ดีเยี่ยม',
    yellow: 'ประสิทธิภาพปานกลาง',
    red: 'ประสิทธิภาพต่ำ',
  },
  'Current Ratio': {
    green: 'สภาพคล่องดี จ่ายหนี้ได้สบาย',
    yellow: 'สภาพคล่องพอได้',
    red: 'เสี่ยงปัญหาจ่ายหนี้ระยะสั้น',
  },
  'Dividend Yield': {
    green: 'เงินปันผลสูงสม่ำเสมอ',
    yellow: 'ปันผลปานกลาง',
    red: 'ปันผลน้อยหรือไม่ปันผล',
  },
  'Earnings Yield': {
    green: 'ผลกำไรตอบแทนสูงมาก',
    yellow: 'ผลกำไรระดับทั่วไป',
    red: 'ผลกำไรต่ำเกินไป',
  },
  'Technical RSI': {
    green: 'ขายมากเกินไป (Oversold) - น่าซื้อ',
    yellow: 'ภาวะปกติ',
    red: 'ซื้อมากเกินไป (Overbought) - ระวัง',
  },
};

const COLOR_STYLES: Record<Color, { dot: string; bar: string; text: string }> = {
  green: { dot: '🟢', bar: 'bar-green', text: 'text-green' },
  yellow: { dot: '🟡', bar: 'bar-yellow', text: 'text-yellow' },
  red: { dot: '🔴', bar: 'bar-red', text: 'text-red' },
};

function formatValue(metric: string, value: number): string {
  if (metric === 'Technical RSI') return value.toFixed(1);
  if (['ROE', 'ROA', 'Dividend Yield', 'Earnings Yield'].includes(metric)) return `${(value * 100).toFixed(1)}%`;
  return value.toFixed(2);
}

export function TrafficLightPanel({ metrics, rules }: TrafficLightPanelProps) {
  return (
    <div className="traffic-light-panel">
      <h3 className="panel-title">🚦 ตรวจสอบสุขภาพหุ้น</h3>
      <div className="tl-rows">
        {Object.entries(rules).map(([metric, rule]) => {
          const value = metrics[metric] ?? 0;
          const color = getColor(value, rule);
          const style = COLOR_STYLES[color];
          const interpretation = THAI_INTERPRETATIONS[metric]?.[color] ?? '';

          return (
            <div key={metric} className="tl-row">
              <div className="tl-dot">{style.dot}</div>
              <div className="tl-metric">
                <ThaiTooltip term={metric} />
              </div>
              <div className="tl-bar-wrapper">
                <div
                  className={`tl-bar ${style.bar}`}
                  style={{
                    width: `${Math.min(100, (value / (rule.red[1] === Infinity ? value * 1.5 : rule.red[1])) * 100)}%`,
                  }}
                />
              </div>
              <div className={`tl-value ${style.text}`}>
                {formatValue(metric, value)}
              </div>
              <div className="tl-label">{interpretation}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
