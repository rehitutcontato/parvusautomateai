import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Search, Code2, Cpu, Globe, Box, Settings, Shield, Sparkles, 
  Download, Play, Terminal, Layers, RefreshCw, X, ChevronRight,
  Sun, Moon, Palette, ArrowRight, Zap, HelpCircle
} from 'lucide-react';

export interface CommandItem {
  id: string;
  title: string;
  subtitle?: string;
  category: 'Navegação' | 'Ações' | 'Temas' | 'Sistema';
  icon: React.ComponentType<{ size?: number; className?: string }>;
  shortcut?: string;
  action: () => void;
}

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  commands: CommandItem[];
}

export function CommandPalette({ isOpen, onClose, commands }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Filter commands by query
  const filteredCommands = useMemo(() => {
    if (!query.trim()) return commands;
    const q = query.toLowerCase();
    return commands.filter(cmd => 
      cmd.title.toLowerCase().includes(q) ||
      (cmd.subtitle && cmd.subtitle.toLowerCase().includes(q)) ||
      cmd.category.toLowerCase().includes(q)
    );
  }, [commands, query]);

  // Reset selected index if list length changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [filteredCommands]);

  // Keyboard navigation inside palette
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % Math.max(filteredCommands.length, 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % Math.max(filteredCommands.length, 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action();
          onClose();
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredCommands, selectedIndex, onClose]);

  // Scroll active item into view
  useEffect(() => {
    if (listRef.current) {
      const activeElement = listRef.current.children[selectedIndex] as HTMLElement;
      if (activeElement) {
        activeElement.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [selectedIndex]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[9999] bg-[var(--overlay)] backdrop-blur-md flex items-start justify-center pt-16 sm:pt-24 px-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div 
        className="w-full max-w-2xl liquid-glass-elevated rounded-lg overflow-hidden shadow-[0_25px_70px_rgba(0,0,0,0.8)] border border-[var(--line-2)] flex flex-col max-h-[520px]"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[var(--line-1)] bg-[var(--bg-2)]">
          <Search size={18} className="text-[var(--fg-2)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Digite um comando, módulo ou ação... (ex: 'iot', 'tema', 'novo')"
            className="flex-1 bg-transparent text-[var(--fg-1)] placeholder-gray-500 text-sm focus:outline-none font-sans"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <kbd className="px-2 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] text-xs font-mono border border-[var(--line-1)]">
              ESC
            </kbd>
          </div>
        </div>

        {/* Results List */}
        <div 
          ref={listRef}
          className="flex-1 overflow-y-auto p-2 divide-y divide-white/[0.03] no-scrollbar"
        >
          {filteredCommands.length === 0 ? (
            <div className="py-12 text-center text-[var(--fg-3)] text-xs">
              Nenhum comando encontrado para "{query}"
            </div>
          ) : (
            filteredCommands.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              const Icon = cmd.icon;
              return (
                <button
                  key={cmd.id}
                  onClick={() => {
                    cmd.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--ok-bg)] text-[var(--fg-1)] border border-[var(--ok-line)]'
                      : 'text-[var(--fg-2)] hover:bg-[var(--bg-2)] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`p-2 rounded-lg shrink-0 ${
                      isSelected ? 'bg-[var(--ok-bg)] text-[var(--ok)]' : 'bg-[var(--bg-2)] text-[var(--fg-2)]'
                    }`}>
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold truncate text-[var(--fg-1)]">{cmd.title}</span>
                        <span className="text-xs px-1.5 py-0.2 rounded-full font-mono bg-[var(--bg-2)] text-[var(--fg-2)] border border-[var(--line-1)]">
                          {cmd.category}
                        </span>
                      </div>
                      {cmd.subtitle && (
                        <p className="text-[11px] text-[var(--fg-2)] truncate mt-0.5">{cmd.subtitle}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {cmd.shortcut && (
                      <kbd className="px-1.5 py-0.5 rounded bg-[var(--bg-3)] text-[var(--fg-2)] text-xs font-mono border border-[var(--line-1)]">
                        {cmd.shortcut}
                      </kbd>
                    )}
                    {isSelected && (
                      <kbd className="px-1.5 py-0.5 rounded bg-[var(--ok-bg)] text-[var(--ok)] border border-[var(--ok-line)] text-xs font-mono">
                        ↵
                      </kbd>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Footer shortcuts hint */}
        <div className="px-4 py-2.5 bg-[var(--overlay)] border-t border-[var(--line-1)] flex items-center justify-between text-xs text-[var(--fg-3)] font-mono">
          <div className="flex items-center gap-3">
            <span><strong className="text-[var(--fg-2)]">↑↓</strong> Navegar</span>
            <span><strong className="text-[var(--fg-2)]">↵</strong> Executar</span>
            <span><strong className="text-[var(--fg-2)]">ESC</strong> Fechar</span>
          </div>
          <div className="flex items-center gap-1 text-[var(--ok)] font-bold">
            <Sparkles size={11} />
            <span>Parvus Command v4</span>
          </div>
        </div>
      </div>
    </div>
  );
}
