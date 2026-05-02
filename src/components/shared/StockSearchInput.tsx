'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Loader2 } from 'lucide-react';

interface Suggestion {
  symbol: string;
  shortname: string;
  exchange: string;
}

interface StockSearchInputProps {
  onSelect: (symbol: string) => void;
  placeholder?: string;
  className?: string;
}

export function StockSearchInput({ onSelect, placeholder = "ค้นหาหุ้น (เช่น AAPL)", className = "" }: StockSearchInputProps) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (query.length < 1) {
        setSuggestions([]);
        return;
      }

      setIsLoading(true);
      try {
        const res = await fetch(`/api/stock/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setSuggestions(data);
          setIsOpen(true);
        }
      } catch (err) {
        console.error('Search failed', err);
      } finally {
        setIsLoading(false);
      }
    };

    const timer = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="text"
          className="w-full pl-9 pr-10"
          placeholder={placeholder}
          value={query}
          onChange={(e) => setQuery(e.target.value.toUpperCase())}
          onFocus={() => query.length > 0 && setIsOpen(true)}
          autoComplete="off"
        />
        {isLoading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <Loader2 size={16} className="animate-spin text-[var(--text-muted)]" />
          </div>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-2 bg-[var(--bg-secondary)] border border-[var(--border)] rounded-xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
          <ul className="max-h-64 overflow-y-auto">
            {suggestions.map((s) => (
              <li key={s.symbol}>
                <button
                  className="w-full px-4 py-3 text-left hover:bg-[var(--bg-tertiary)] flex items-center justify-between group transition-colors"
                  onClick={() => {
                    onSelect(s.symbol);
                    setQuery('');
                    setIsOpen(false);
                  }}
                >
                  <div className="flex flex-col">
                    <span className="font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-blue)]">{s.symbol}</span>
                    <span className="text-xs text-[var(--text-muted)] truncate max-w-[200px]">{s.shortname}</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[var(--bg-tertiary)] text-[var(--text-muted)] uppercase">
                    {s.exchange}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
