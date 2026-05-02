'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2, Sparkles, MessageSquare, Maximize2, Minimize2, X, Edit2 } from 'lucide-react';
import { format } from 'date-fns';
import { th } from 'date-fns/locale';
import { useUIStore } from '@/stores/uiStore';


interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIChatPanelProps {
  ticker: string;
  stockData: any;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
  onClose?: () => void;
  isLoadingData?: boolean;
}

export function AIChatPanel({ ticker, stockData, isFullScreen, onToggleFullScreen, onClose, isLoadingData }: AIChatPanelProps) {
  const { setChatTicker, pendingMessage, setPendingMessage } = useUIStore();
  const [isEditingTicker, setIsEditingTicker] = useState(false);
  const [tempTicker, setTempTicker] = useState(ticker);
  const isMarket = ticker.toUpperCase() === 'MARKET';
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  // Initialize greeting on mount to avoid hydration mismatch
  useEffect(() => {
    if (messages.length === 0) {
      const initialGreeting = isMarket 
        ? `สวัสดีครับ! ผมคือผู้ช่วยวิเคราะห์หุ้น AI ส่วนตัวของคุณ 🤖\n\nวันนี้คุณสนใจให้ผมช่วยวิเคราะห์หรือหาข้อมูลหุ้นตัวไหนเป็นพิเศษไหมครับ? **กรุณาพิมพ์ชื่อหุ้น (Ticker)** ที่คุณต้องการทราบได้เลยครับ`
        : `สวัสดีครับ! ผมคือผู้ช่วยวิเคราะห์หุ้น AI ส่วนตัวของคุณ 🤖\n\nขณะนี้ผมพร้อมเจาะลึกข้อมูลหุ้น **${ticker}** ให้คุณแบบครบวงจรแล้วครับ! ไม่ว่าจะเป็นกราฟเทคนิค งบการเงิน หรือข่าวล่าสุดของ ${ticker} ผมสรุปให้ได้ทันทีครับ\n\nวันนี้คุณอยากเริ่มจากจุดไหนดีครับ?`;
      
      setMessages([
        {
          role: 'assistant',
          content: initialGreeting,
          timestamp: new Date(),
        }
      ]);
    }
  }, [ticker, isMarket]); // Re-run if ticker changes

  // Sync tempTicker with prop
  useEffect(() => {
    setTempTicker(ticker);
  }, [ticker]);

  // Handle ticker change notification
  const prevTicker = useRef(ticker);
  useEffect(() => {
    if (prevTicker.current !== ticker) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: `🔄 เปลี่ยนโหมดการวิเคราะห์เป็น **${ticker}** เรียบร้อยครับ คุณสามารถสอบถามข้อมูลของ ${ticker} ได้เลย`,
        timestamp: new Date()
      }]);
      prevTicker.current = ticker;
    }
  }, [ticker]);

  const scrollToBottom = (smooth = true) => {
    messagesEndRef.current?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto' });
  };

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    scrollToBottom();
  }, [messages]);

  const lastProcessedRef = useRef<string | null>(null);

  // Handle pending messages from other components
  useEffect(() => {
    if (pendingMessage && !isLoading && pendingMessage !== lastProcessedRef.current) {
      const msg = pendingMessage;
      lastProcessedRef.current = msg; // Mark as processed
      setPendingMessage(null); 
      
      // If it's a "Summarize" request (starts with 🔍), send it immediately
      // Otherwise, just fill the input (per user's previous request to edit before sending)
      if (msg.startsWith('🔍')) {
        // Small delay to ensure the initial greeting and state are ready
        setTimeout(() => handleSend(msg), 100);
      } else {
        setInput(msg);
      }
    }
  }, [pendingMessage, isLoading]);

  const suggestions = isMarket ? [
    { label: '🔎 ค้นหาหุ้นแนะนำ', prompt: 'ช่วยแนะนำหุ้นกลุ่มเทคโนโลยีที่มีแนวโน้มเติบโตดีในไตรมาสนี้หน่อยครับ' },
    { label: '🌍 สรุปภาพรวมตลาด', prompt: 'สรุปภาพรวมตลาดหุ้นวันนี้หน่อยครับ มีปัจจัยอะไรที่ต้องระวังเป็นพิเศษไหม?' },
  ] : [
    { label: '📊 สรุปพาดหัวข่าวล่าสุด', prompt: `จับประเด็นพาดหัวข่าวล่าสุดของหุ้น ${ticker} กรุณาให้ข้อมูลดังนี้:
- สรุปเหตุการณ์สำคัญ ข่าวประชาสัมพันธ์ล่าสุด และพัฒนาการที่มีผลกระทบต่อราคาหุ้น
- วันที่ ตัวเลขที่เกี่ยวข้อง หรือผลกระทบจากการซื้อขายนอกเวลาทำการ (after-hours trading)
- ความคิดเห็นของนักวิเคราะห์หรือข้อมูลบริบทที่อธิบายถึงประสิทธิภาพปัจจุบัน` },
    { label: '📈 แนวรับแนวต้าน', prompt: `วิเคราะห์แนวรับแนวต้านและจุดเข้าซื้อที่เหมาะสมของ ${ticker} โดยใช้สัญญาณทางเทคนิคปัจจุบัน` },
  ];

  const handleSend = async (textOverride?: string) => {
    const messageText = textOverride || input;
    if (!messageText.trim() || isLoading) return;

    // Auto-detect ticker if in Market mode
    if (isMarket) {
      const tickerMatch = messageText.match(/\b[A-Z]{1,5}\b/);
      if (tickerMatch) {
        const detected = tickerMatch[0];
        // Only switch if it's a "clean" ticker mention or a short message
        if (messageText.trim().length <= 10 || messageText.toUpperCase().includes('หุ้น')) {
          setChatTicker(detected);
          return;
        }
      }
    }

    const userMessage: Message = {
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textOverride) setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/stock/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticker,
          message: messageText,
          history: messages,
          stockData: {
            price: stockData.currentPrice,
            metrics: stockData.keyMetrics,
            news: stockData.news.slice(0, 10),
            technicals: stockData.technicals,
          },
        }),
      });

      if (!response.ok) throw new Error('Chat failed');

      const data = await response.json();
      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'ขออภัยครับ ระบบแชทขัดข้องชั่วคราว กรุณาลองใหม่อีกครั้งในภายหลัง',
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderContent = (content: string) => {
    return content.split('\n').map((line, i) => {
      const formattedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong class="font-extrabold text-[var(--accent-blue)]">$1</strong>')
                                .replace(/^- (.*)/g, '<li class="ml-4 list-disc opacity-90 font-medium">$1</li>');
      
      return (
        <div key={i} dangerouslySetInnerHTML={{ __html: formattedLine }} className={`${line.startsWith('- ') ? 'mb-1' : 'mb-2'} font-body`} />
      );
    });
  };

  const containerClasses = isFullScreen 
    ? (onClose ? "fixed inset-0 z-[100] bg-[var(--bg-primary)] flex flex-col animate-in fade-in zoom-in-95 duration-300" : "flex flex-col h-full bg-[var(--bg-secondary)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden")
    : "card flex flex-col h-full w-full overflow-hidden border-[var(--border)] bg-[var(--bg-secondary)] shadow-lg relative";

  return (
    <div className={containerClasses}>
      {/* Header */}
      <div className="px-4 py-3 md:px-6 md:py-4 border-b border-[var(--border)] bg-[var(--bg-secondary)] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Bot size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[var(--text-primary)] leading-tight">AI Market Assistant</h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />

              {isEditingTicker ? (
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={tempTicker}
                    onChange={(e) => setTempTicker(e.target.value.toUpperCase())}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        setChatTicker(tempTicker || null);
                        setIsEditingTicker(false);
                      } else if (e.key === 'Escape') {
                        setTempTicker(ticker);
                        setIsEditingTicker(false);
                      }
                    }}
                    className="text-[10px] font-medium bg-[var(--bg-tertiary)] border border-[var(--accent-blue)] rounded px-1 w-20 outline-none uppercase"
                    autoFocus
                  />
                  <button 
                    onClick={() => {
                      setChatTicker(tempTicker || null);
                      setIsEditingTicker(false);
                    }}
                    className="text-[10px] text-[var(--accent-blue)] font-bold"
                  >
                    OK
                  </button>
                </div>
              ) : (
                <button 
                  onClick={() => {
                    setTempTicker(ticker === 'Market' ? '' : ticker);
                    setIsEditingTicker(true);
                  }}
                  className="group flex items-center gap-1.5 px-1.5 py-0.5 -ml-1.5 rounded hover:bg-[var(--bg-tertiary)] transition-all border border-transparent hover:border-[var(--border)]"
                  title="คลิกเพื่อระบุหุ้นที่ต้องการวิเคราะห์"
                >
                  <span className="text-[10px] font-medium text-[var(--text-muted)] uppercase tracking-tight">
                    Active Analysis: <span className="text-[var(--accent-blue)] font-bold">{ticker}</span>
                  </span>
                  <Edit2 size={10} className="text-[var(--accent-blue)] opacity-40 group-hover:opacity-100 transition-opacity" />
                </button>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {onToggleFullScreen && (
            <button 
              onClick={onToggleFullScreen}
              className="p-2 hover:bg-[var(--bg-tertiary)] rounded-lg text-[var(--text-muted)] transition-colors"
              title={isFullScreen ? "Exit Full Screen" : "Full Screen"}
            >
              {isFullScreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
            </button>
          )}
          {onClose && (
            <button 
              onClick={onClose}
              className="p-2 hover:bg-red-500/10 hover:text-red-500 rounded-lg text-[var(--text-muted)] transition-colors"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className={`flex-1 overflow-y-auto custom-scrollbar ${isFullScreen ? 'p-4 md:p-8 md:px-[20%]' : 'p-4 md:p-6'} space-y-4`}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2`}>
            <div className={`flex gap-3 max-w-[95%] md:max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center mt-1 ${msg.role === 'user' ? 'bg-[var(--accent-blue)] text-white' : 'bg-[var(--bg-tertiary)] border border-[var(--border)] text-[var(--text-primary)]'}`}>
                {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
              </div>
              <div className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} min-w-0`}>
                <div className={`px-4 py-2.5 rounded-2xl text-[13px] md:text-[14px] leading-relaxed break-words w-full ${msg.role === 'user' ? 'bg-[var(--accent-blue)] text-white rounded-tr-none shadow-sm' : 'bg-[var(--bg-tertiary)] text-[var(--text-primary)] border border-[var(--border)] rounded-tl-none shadow-sm'}`}>
                  {renderContent(msg.content)}
                </div>
                <span suppressHydrationWarning className="text-[9px] text-[var(--text-muted)] mt-1 px-1 font-medium">
                  {format(msg.timestamp, 'HH:mm น.', { locale: th })}
                </span>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start animate-in fade-in">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border)] flex items-center justify-center">
                <Loader2 size={16} className="animate-spin text-[var(--accent-blue)]" />
              </div>
              <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] italic">
                AI กำลังประมวลผล...
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} className="h-4" />
      </div>

      {/* Input */}
      <div className={`p-4 md:p-6 bg-[var(--bg-secondary)] border-t border-[var(--border)] ${isFullScreen ? 'md:px-[20%]' : ''}`}>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {suggestions.map((s, i) => (
            <button
              key={i}
              onClick={() => setInput(s.prompt)}
              disabled={isLoading}
              className="text-[10px] font-bold px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:border-[var(--accent-blue)] hover:text-[var(--accent-blue)] transition-all disabled:opacity-50"
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="relative flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isLoadingData ? "กำลังโหลด..." : (isMarket ? "ชื่อหุ้น (เช่น PTT)..." : "พิมพ์คำถาม...")}
            disabled={isLoadingData}
            className="flex-1 bg-[var(--bg-tertiary)] border border-[var(--border)] rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--accent-blue)] transition-all disabled:opacity-50"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading || isLoadingData}
            className="w-10 h-10 bg-[var(--accent-blue)] text-white rounded-xl flex items-center justify-center hover:brightness-105 active:scale-95 disabled:opacity-50 transition-all shrink-0 shadow-md shadow-blue-500/10"
          >
            {isLoading || isLoadingData ? <Loader2 size={18} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}

