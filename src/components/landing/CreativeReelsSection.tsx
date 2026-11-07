import React, { useState, useRef, useEffect } from 'react';
import { 
  Play, Pause, Maximize2, X, ChevronLeft, ChevronRight, 
  Film, ArrowUpRight
} from 'lucide-react';

export interface CreativeReel {
  id: string;
  index: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  videoSrc: string;
  posterSrc: string;
  duration: string;
  category: string;
  highlight: string;
}

export const CREATIVE_REELS: CreativeReel[] = [
  {
    id: 'ideia-ao-circuito',
    index: '01',
    tag: 'FLUXO INTEGRADO',
    title: 'Da Ideia ao Circuito Validado',
    subtitle: 'Síntese em segundos',
    description: 'Crie e teste firmwares para ESP32 em instantes sem queimar componentes. Da especificação técnica ao circuito funcional em um fluxo direto.',
    videoSrc: '/videos/creative-01-ideia-ao-circuito.mp4',
    posterSrc: '/videos/poster-01.jpg',
    duration: '0:08',
    category: 'Fluxo Ágil',
    highlight: 'Sem queima de portas'
  },
  {
    id: 'zero-risco-hardware',
    index: '02',
    tag: 'AUDITORIA ELÉTRICA',
    title: 'Zero Risco de Danos no Hardware',
    subtitle: 'Proteção matemática de pinagem',
    description: 'Validação preventiva de conexões e portas GPIO antes de aplicar alimentação física. Blindagem contra strapping acidental e curto-circuito.',
    videoSrc: '/videos/creative-02-zero-risco-hardware.mp4',
    posterSrc: '/videos/poster-02.jpg',
    duration: '0:08',
    category: 'Segurança',
    highlight: 'Auditoria 3.3V vs 5V'
  },
  {
    id: 'engenharia-firmware',
    index: '03',
    tag: 'ENGENHARIA DETERMINÍSTICA',
    title: 'Desenvolvimento de Alta Fidelidade',
    subtitle: 'Firmware C++ compilável',
    description: 'Ambiente de engenharia com código compilável para PlatformIO e ESP-IDF, integrado ao Wokwi e calibrado com telemetria serial determinística.',
    videoSrc: '/videos/creative-03-engenharia-firmware.mp4',
    posterSrc: '/videos/poster-03.jpg',
    duration: '0:08',
    category: 'Código Real',
    highlight: 'ESP-IDF & PlatformIO'
  },
  {
    id: 'bancada-maker',
    index: '04',
    tag: 'EXECUÇÃO FÍSICA',
    title: 'Do Virtual para a Bancada de Testes',
    subtitle: 'Da simulação à bancada real',
    description: 'Transição imediata do modelo computacional para a protoboard física. Conexão real com periféricos, jumpers, sensores e osciloscópios.',
    videoSrc: '/videos/creative-04-bancada-maker.mp4',
    posterSrc: '/videos/poster-04.jpg',
    duration: '0:08',
    category: 'Bancada Real',
    highlight: 'Validação em bancada'
  }
];

interface CreativeReelsSectionProps {
  onStartProject?: () => void;
}

export const CreativeReelsSection: React.FC<CreativeReelsSectionProps> = ({ onStartProject }) => {
  const [playingState, setPlayingState] = useState<Record<string, boolean>>({});
  const [lightboxReel, setLightboxReel] = useState<CreativeReel | null>(null);
  const [activeTab, setActiveTab] = useState<string>('all');
  const [allPlaying, setAllPlaying] = useState<boolean>(false);

  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const lightboxVideoRef = useRef<HTMLVideoElement | null>(null);

  // Manipular Play/Pause individual
  const togglePlay = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const vid = videoRefs.current[id];
    if (!vid) return;

    if (vid.paused) {
      vid.play().then(() => {
        setPlayingState(prev => ({ ...prev, [id]: true }));
      }).catch(() => {});
    } else {
      vid.pause();
      setPlayingState(prev => ({ ...prev, [id]: false }));
    }
  };

  // Reproduzir ou pausar todos
  const togglePlayAll = () => {
    const nextState = !allPlaying;
    setAllPlaying(nextState);

    CREATIVE_REELS.forEach(reel => {
      const vid = videoRefs.current[reel.id];
      if (vid) {
        if (nextState) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      }
    });

    setPlayingState(
      CREATIVE_REELS.reduce((acc, reel) => {
        acc[reel.id] = nextState;
        return acc;
      }, {} as Record<string, boolean>)
    );
  };

  // Abrir Lightbox
  const openLightbox = (reel: CreativeReel, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setLightboxReel(reel);
  };

  const closeLightbox = () => {
    setLightboxReel(null);
  };

  const navigateLightbox = (direction: 'next' | 'prev', e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!lightboxReel) return;
    const currentIndex = CREATIVE_REELS.findIndex(r => r.id === lightboxReel.id);
    if (currentIndex === -1) return;

    let nextIndex = direction === 'next' ? currentIndex + 1 : currentIndex - 1;
    if (nextIndex < 0) nextIndex = CREATIVE_REELS.length - 1;
    if (nextIndex >= CREATIVE_REELS.length) nextIndex = 0;

    setLightboxReel(CREATIVE_REELS[nextIndex]);
  };

  // Teclado no lightbox
  useEffect(() => {
    if (!lightboxReel) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        navigateLightbox('next');
      } else if (e.key === 'ArrowLeft') {
        navigateLightbox('prev');
      } else if (e.key === ' ') {
        e.preventDefault();
        const vid = lightboxVideoRef.current;
        if (vid) {
          if (vid.paused) vid.play();
          else vid.pause();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxReel]);

  // Autoplay ao abrir lightbox
  useEffect(() => {
    if (lightboxReel && lightboxVideoRef.current) {
      lightboxVideoRef.current.currentTime = 0;
      lightboxVideoRef.current.play().catch(() => {});
    }
  }, [lightboxReel]);

  const displayedReels = activeTab === 'all' 
    ? CREATIVE_REELS 
    : CREATIVE_REELS.filter(r => r.id === activeTab);

  return (
    <section 
      id="criativos" 
      className="py-24 sm:py-32 bg-[var(--bg-0)] text-[var(--fg-1)] border-t border-[var(--line-1)]/40 relative overflow-hidden"
    >
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6">
        
        {/* Cabeçalho da Seção no Padrão Minimalista Apple */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 sm:mb-16">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[var(--bg-1)] border border-[var(--line-1)] text-xs text-[var(--fg-2)] mb-4">
              <Film size={12} className="text-[var(--fg-3)]" />
              <span className="font-mono uppercase tracking-wider text-[11px]">Criativos em Movimento</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--ok)]" />
            </div>

            <h2 className="text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--fg-1)] mb-4">
              A engenharia em detalhe.
            </h2>
            <p className="text-base sm:text-lg text-[var(--fg-2)] leading-relaxed font-sans">
              Filmes curtos de alta precisão ilustrando cada etapa do fluxo: da ideia inicial e auditoria elétrica à execução física na bancada. Assista no seu próprio ritmo.
            </p>
          </div>

          {/* Controle Global Play/Pause */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={togglePlayAll}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--bg-1)] hover:bg-[var(--bg-2)] border border-[var(--line-1)] hover:border-[var(--line-2)] text-xs font-medium text-[var(--fg-1)] transition-all cursor-pointer shadow-xs"
              title={allPlaying ? 'Pausar todos os criativos' : 'Reproduzir todos os criativos'}
            >
              {allPlaying ? (
                <>
                  <Pause size={13} className="text-[var(--fg-2)]" />
                  <span>Pausar Todos</span>
                </>
              ) : (
                <>
                  <Play size={13} fill="currentColor" className="text-[var(--fg-1)]" />
                  <span>Reproduzir Todos</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Seletor Rápido Mobile */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 scrollbar-none sm:hidden">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors shrink-0 ${
              activeTab === 'all'
                ? 'bg-[var(--fg-1)] text-[var(--bg-0)] font-medium'
                : 'bg-[var(--bg-1)] text-[var(--fg-3)] border border-[var(--line-1)]'
            }`}
          >
            Todos (4)
          </button>
          {CREATIVE_REELS.map(reel => (
            <button
              key={reel.id}
              onClick={() => setActiveTab(reel.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-mono transition-colors shrink-0 ${
                activeTab === reel.id
                  ? 'bg-[var(--fg-1)] text-[var(--bg-0)] font-medium'
                  : 'bg-[var(--bg-1)] text-[var(--fg-3)] border border-[var(--line-1)]'
              }`}
            >
              {reel.index} · {reel.category}
            </button>
          ))}
        </div>

        {/* Grid de Vídeos: 4 Colunas Desktop, 2 Tablet, 1 Mobile com Proporção 9:16 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {displayedReels.map((reel) => {
            const isPlaying = !!playingState[reel.id];

            return (
              <div
                key={reel.id}
                id={`reel-${reel.id}`}
                className="group relative flex flex-col bg-[var(--bg-1)] border border-[var(--line-1)]/70 hover:border-[var(--line-2)] rounded-[26px] overflow-hidden transition-all duration-300 shadow-sm hover:shadow-md"
              >
                {/* Frame de Vídeo Vertical 9:16 */}
                <div 
                  className="relative w-full aspect-[9/16] bg-black overflow-hidden cursor-pointer"
                  onClick={() => togglePlay(reel.id)}
                >
                  <video
                    ref={el => { videoRefs.current[reel.id] = el; }}
                    src={reel.videoSrc}
                    poster={reel.posterSrc}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover select-none transition-transform duration-700 group-hover:scale-[1.02]"
                    onPlay={() => setPlayingState(prev => ({ ...prev, [reel.id]: true }))}
                    onPause={() => setPlayingState(prev => ({ ...prev, [reel.id]: false }))}
                  />

                  {/* Gradientes Suaves Superior e Inferior */}
                  <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 via-black/30 to-transparent pointer-events-none z-10" />
                  <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none z-10" />

                  {/* Badges Superiores */}
                  <div className="absolute top-3.5 inset-x-3.5 flex items-center justify-between z-20 pointer-events-none">
                    <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white/90 font-medium">
                      {reel.index} // {reel.tag}
                    </span>

                    <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white/80">
                      {reel.duration}
                    </span>
                  </div>

                  {/* Botão Central Play / Pause */}
                  <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
                    <div 
                      className={`w-14 h-14 rounded-full flex items-center justify-center backdrop-blur-md border border-white/20 transition-all duration-300 ${
                        isPlaying 
                          ? 'bg-black/30 opacity-0 group-hover:opacity-90 scale-90' 
                          : 'bg-black/60 opacity-90 group-hover:opacity-100 group-hover:scale-110 shadow-lg'
                      }`}
                    >
                      {isPlaying ? (
                        <Pause size={20} className="text-white" />
                      ) : (
                        <Play size={20} fill="white" className="text-white ml-0.5" />
                      )}
                    </div>
                  </div>

                  {/* Botão Expandir para Lightbox */}
                  <button
                    onClick={(e) => openLightbox(reel, e)}
                    className="absolute bottom-3.5 right-3.5 z-20 p-2 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md border border-white/15 text-white/80 hover:text-white transition-all cursor-pointer opacity-90 hover:opacity-100"
                    title="Assistir em tela cheia (Modo Cinema)"
                    aria-label={`Expandir criativo ${reel.title}`}
                  >
                    <Maximize2 size={13} />
                  </button>

                  {/* Indicador de Status */}
                  <div className="absolute bottom-3.5 left-3.5 z-20 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-mono text-white/80 pointer-events-none">
                    <span 
                      className={`w-1.5 h-1.5 rounded-full transition-colors ${
                        isPlaying ? 'bg-[var(--ok)] animate-pulse' : 'bg-white/40'
                      }`} 
                    />
                    <span>{isPlaying ? 'Em reprodução' : 'Toque p/ ver'}</span>
                  </div>
                </div>

                {/* Conteúdo Textual */}
                <div className="p-5 flex flex-col flex-1 justify-between">
                  <div>
                    <div className="text-[11px] font-mono text-[var(--fg-3)] mb-1 flex items-center justify-between">
                      <span>{reel.subtitle}</span>
                      <span className="text-[10px] text-[var(--ok)] font-medium">
                        {reel.highlight}
                      </span>
                    </div>

                    <h3 className="text-base font-semibold text-[var(--fg-1)] tracking-tight mb-2 leading-snug">
                      {reel.title}
                    </h3>

                    <p className="text-xs text-[var(--fg-2)] leading-relaxed font-sans line-clamp-3">
                      {reel.description}
                    </p>
                  </div>

                  {/* Ações Inferiores */}
                  <div className="pt-4 mt-4 border-t border-[var(--line-1)]/40 flex items-center justify-between">
                    <button
                      onClick={() => togglePlay(reel.id)}
                      className="text-xs font-medium text-[var(--fg-1)] hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {isPlaying ? (
                        <>
                          <Pause size={12} className="text-[var(--fg-3)]" />
                          <span>Pausar</span>
                        </>
                      ) : (
                        <>
                          <Play size={12} fill="currentColor" className="text-[var(--fg-1)]" />
                          <span>Assistir ({reel.duration})</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={(e) => openLightbox(reel, e)}
                      className="text-[11px] font-mono text-[var(--fg-3)] hover:text-[var(--fg-1)] flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <span>Expandir</span>
                      <ArrowUpRight size={11} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Rodapé Minimalista da Seção */}
        <div className="mt-12 text-center">
          <p className="text-xs font-mono text-[var(--fg-3)] max-w-xl mx-auto">
            Renderizados em alta fidelidade demonstrando a esteira determinística do Parvus Intelligence.
          </p>
        </div>

      </div>

      {/* Modal Lightbox / Teatro Imersivo */}
      {lightboxReel && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-xl animate-fade-in"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
        >
          <div 
            className="relative w-full max-w-sm sm:max-w-md bg-[var(--bg-1)] border border-[var(--line-2)] rounded-[32px] overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Topbar */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--line-1)] bg-[var(--bg-1)]/90 backdrop-blur-md">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-medium text-[var(--fg-3)]">
                  {lightboxReel.index} / {CREATIVE_REELS.length}
                </span>
                <span className="text-xs font-medium text-[var(--fg-1)] truncate max-w-[200px]">
                  {lightboxReel.title}
                </span>
              </div>

              <button
                onClick={closeLightbox}
                className="p-1.5 rounded-full hover:bg-[var(--bg-2)] text-[var(--fg-2)] hover:text-[var(--fg-1)] transition-colors cursor-pointer"
                title="Fechar (Esc)"
                aria-label="Fechar modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Video Player */}
            <div className="relative aspect-[9/16] w-full bg-black flex items-center justify-center overflow-hidden">
              <video
                ref={lightboxVideoRef}
                src={lightboxReel.videoSrc}
                poster={lightboxReel.posterSrc}
                loop
                playsInline
                autoPlay
                className="w-full h-full object-cover"
              />

              {/* Botões de Navegação */}
              <button
                onClick={(e) => navigateLightbox('prev', e)}
                className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/10 text-white/80 hover:text-white transition-all cursor-pointer shadow-lg"
                title="Criativo anterior (Seta esquerda)"
                aria-label="Criativo anterior"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                onClick={(e) => navigateLightbox('next', e)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/10 text-white/80 hover:text-white transition-all cursor-pointer shadow-lg"
                title="Próximo criativo (Seta direita)"
                aria-label="Próximo criativo"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Rodapé Informativo */}
            <div className="p-5 bg-[var(--bg-1)] border-t border-[var(--line-1)] flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-mono text-[var(--fg-3)]">
                <span>{lightboxReel.subtitle}</span>
                <span className="text-[var(--ok)] font-medium">{lightboxReel.highlight}</span>
              </div>
              <p className="text-xs text-[var(--fg-2)] leading-relaxed font-sans">
                {lightboxReel.description}
              </p>
              <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-[var(--fg-4)]">
                <span>Use as setas ← → ou Espaço para controlar</span>
                <span>ESC para sair</span>
              </div>
            </div>

          </div>
        </div>
      )}

    </section>
  );
};
