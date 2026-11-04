import React, { useState, useMemo, useRef } from 'react';
import { 
  Download, ZoomIn, ZoomOut, RotateCcw, Search, Filter, 
  Cpu, Layers, Sparkles, Check, FileText, ArrowRightLeft
} from 'lucide-react';
import { renderCyberSchematicSvg } from '../../lib/schematicSvgHelper';
import { ensureSimulationContract, generatePinoutCsv, PinoutMapping } from '../../lib/iotRepairHelper';

export interface SchematicRendererSVGProps {
  project?: any;
  className?: string;
}

const SIGNAL_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  POWER: { bg: 'bg-[var(--err-bg)]', text: 'text-[var(--err)]', border: 'border-[var(--err-line)]' },
  GROUND: { bg: 'bg-[var(--bg-2)]', text: 'text-[var(--fg-1)]', border: 'border-[var(--line-2)]' },
  I2C: { bg: 'bg-[var(--ok-bg)]', text: 'text-[var(--ok)]', border: 'border-[var(--ok-line)]' },
  SPI: { bg: 'bg-[var(--info-bg)]', text: 'text-[var(--info)]', border: 'border-[var(--info-line)]' },
  DIGITAL: { bg: 'bg-[var(--warn-bg)]', text: 'text-[var(--warn)]', border: 'border-[var(--warn-line)]' },
  ANALOG: { bg: 'bg-[var(--bg-2)]', text: 'text-[var(--fg-1)]', border: 'border-[var(--line-2)]' },
  PWM: { bg: 'bg-[var(--line-2)]', text: 'text-[var(--fg-1)]', border: 'border-[var(--line-3)]' }
};

export function SchematicRendererSVG({ project, className = '' }: SchematicRendererSVGProps) {
  const contract = useMemo(() => {
    return project?.simulation_and_telemetry_contract || ensureSimulationContract(project);
  }, [project]);

  const pinoutMapping: PinoutMapping[] = useMemo(() => {
    return (contract?.pinout_mapping && contract.pinout_mapping.length > 0)
      ? contract.pinout_mapping
      : [];
  }, [contract]);

  const [zoom, setZoom] = useState<number>(1);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedSignal, setSelectedSignal] = useState<string>('ALL');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement>(null);

  // SVG string gerado deterministicamente
  const svgContent = useMemo(() => {
    return renderCyberSchematicSvg(project);
  }, [project]);

  // Filtragem da tabela de pinagem
  const filteredPinout = useMemo(() => {
    return pinoutMapping.filter((item) => {
      const matchSearch = 
        item.component_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.component_pin.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.mcu_pin.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.notes && item.notes.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchSignal = selectedSignal === 'ALL' || item.signal_type === selectedSignal;

      return matchSearch && matchSignal;
    });
  }, [pinoutMapping, searchTerm, selectedSignal]);

  const handleZoomIn = () => setZoom((prev) => Math.min(2.2, prev + 0.15));
  const handleZoomOut = () => setZoom((prev) => Math.max(0.6, prev - 0.15));
  const handleResetZoom = () => setZoom(1);

  const handleDownloadSvg = () => {
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${contract.device_slug || 'esquema'}_esquematico_v3.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    const csv = generatePinoutCsv(project);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${contract.device_slug || 'pinout'}_tabela_pinagem.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopySvg = () => {
    navigator.clipboard.writeText(svgContent).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const signalTypes = useMemo(() => {
    const types = new Set<string>();
    pinoutMapping.forEach(p => types.add(p.signal_type));
    return ['ALL', ...Array.from(types)];
  }, [pinoutMapping]);

  return (
    <div className={`flex flex-col space-y-6 ${className}`}>
      {/* Barra Superior de Ferramentas e Exportação */}
      <div className="bg-[var(--bg-1)] border border-[var(--line-2)] rounded-md p-4 flex flex-wrap items-center justify-between gap-4 ">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-[var(--bg-2)] border border-[var(--line-2)] text-[var(--fg-1)]">
            <Cpu size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-[var(--fg-1)] font-extrabold text-sm sm:text-base tracking-tight font-display">
                Renderizador Ortogonal Determinístico // 90°
              </h2>
              <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-[var(--ok-bg)] text-[var(--ok)] border border-[var(--ok-line)]">
                PLD V3.0
              </span>
            </div>
            <p className="text-xs text-[var(--fg-2)] font-mono">
              Roteamento automático via Manhattan routing sobre o contrato de pinagem
            </p>
          </div>
        </div>

        {/* Controles de Zoom e Download */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-[var(--code-bg)] border border-[var(--line-1)] rounded-xl p-1">
            <button
              onClick={handleZoomOut}
              className="p-1.5 hover:bg-[var(--bg-3)] text-[var(--fg-2)] hover:text-[var(--fg-1)] rounded-lg transition-colors"
              title="Reduzir Zoom (-)"
            >
              <ZoomOut size={16} />
            </button>
            <span className="px-2 text-xs font-mono font-bold text-[var(--fg-1)] min-w-[50px] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-1.5 hover:bg-[var(--bg-3)] text-[var(--fg-2)] hover:text-[var(--fg-1)] rounded-lg transition-colors"
              title="Aumentar Zoom (+)"
            >
              <ZoomIn size={16} />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-1.5 hover:bg-[var(--bg-3)] text-[var(--fg-2)] hover:text-[var(--fg-1)] rounded-lg transition-colors ml-1"
              title="Resetar Zoom (100%)"
            >
              <RotateCcw size={14} />
            </button>
          </div>

          <button
            onClick={handleCopySvg}
            className="px-3 py-1.5 bg-[var(--bg-2)] hover:bg-[var(--bg-3)] text-[var(--fg-2)] border border-[var(--line-1)] rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5"
            title="Copiar código SVG para a área de transferência"
          >
            {isCopied ? <Check size={14} className="text-[var(--ok)]" /> : <FileText size={14} />}
            {isCopied ? 'Copiado!' : 'Copiar SVG'}
          </button>

          <button
            onClick={handleDownloadSvg}
            className="px-3 py-1.5 bg-[var(--bg-2)] hover:bg-[var(--bg-2)] text-[var(--fg-1)] border border-[var(--line-2)] rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 "
          >
            <Download size={14} />
            Baixar SVG
          </button>

          <button
            onClick={handleDownloadCsv}
            className="px-3 py-1.5 bg-[var(--ok-bg)] hover:opacity-90 text-[var(--ok)] border border-[var(--ok-line)] rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5 "
          >
            <Download size={14} />
            Baixar CSV Pinout
          </button>
        </div>
      </div>

      {/* Visualizador SVG Interativo com Pan & Zoom */}
      <div 
        ref={containerRef}
        className="w-full bg-[var(--bg-1)] border border-[var(--line-2)] rounded-md p-4 overflow-hidden relative shadow-[inset_0_0_40px_rgba(0,0,0,0.8)] min-h-[480px] flex items-center justify-center cursor-grab active:cursor-grabbing"
      >
        <div 
          className="transition-transform duration-150 ease-out flex items-center justify-center w-full"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
          dangerouslySetInnerHTML={{ __html: svgContent }}
        />
        
        {/* Marca d'água técnica */}
        <div className="absolute bottom-3 left-4 pointer-events-none text-xs font-mono text-[var(--fg-1)]/40">
          PARVUS CAD DETERMINÍSTICO // ORTHOGONAL MANHATTAN ROUTING
        </div>
      </div>

      {/* Tabela de Pinagem e Ligações Fio a Fio com Filtros */}
      <div className="bg-[var(--bg-1)] border border-[var(--line-1)] rounded-md p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-[var(--fg-1)] font-extrabold text-sm  tracking-wider flex items-center gap-2">
              <ArrowRightLeft size={16} className="text-[var(--fg-1)]" />
              Tabela de Pinagem e Ligações Elétricas
            </h3>
            <p className="text-xs text-[var(--fg-2)] font-mono">
              Mapeamento de condutores fio a fio entre microcontrolador e periféricos
            </p>
          </div>

          {/* Barra de Pesquisa e Filtros */}
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fg-3)]" />
              <input
                type="text"
                placeholder="Filtrar pino ou módulo..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[var(--code-bg)] border border-[var(--line-1)] rounded-xl pl-9 pr-3 py-1.5 text-xs text-[var(--fg-1)] placeholder-[var(--fg-3)] focus:outline-none focus:border-[var(--line-3)] font-mono"
              />
            </div>

            {/* Chips de Filtro por Tipo de Sinal */}
            <div className="flex flex-wrap items-center gap-1">
              {signalTypes.map((sig) => (
                <button
                  key={sig}
                  onClick={() => setSelectedSignal(sig)}
                  className={`px-2 py-1 rounded-lg text-xs font-mono font-bold transition-colors ${
                    selectedSignal === sig
                      ? 'bg-[var(--inverse-bg)] text-[var(--inverse-fg)]'
                      : 'bg-[var(--bg-2)] text-[var(--fg-2)] hover:text-[var(--fg-1)] hover:bg-[var(--bg-3)]'
                  }`}
                >
                  {sig}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grid / Tabela */}
        <div className="overflow-x-auto rounded-xl border border-[var(--line-1)]">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[var(--bg-2)] text-[var(--fg-2)]  text-xs tracking-wider border-b border-[var(--line-1)]">
              <tr>
                <th className="px-4 py-3">Componente</th>
                <th className="px-4 py-3">Pino Periférico</th>
                <th className="px-4 py-3">Pino Placa / MCU</th>
                <th className="px-4 py-3">Sinal</th>
                <th className="px-4 py-3">Cor Fio</th>
                <th className="px-4 py-3">Observações Técnicas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-1)] bg-[var(--code-bg)]/60">
              {filteredPinout.length > 0 ? (
                filteredPinout.map((row, idx) => {
                  const colorBadge = SIGNAL_COLORS[row.signal_type] || { bg: 'bg-[var(--bg-2)]', text: 'text-[var(--fg-2)]', border: 'border-[var(--line-1)]' };
                  return (
                    <tr key={idx} className="hover:bg-[var(--bg-2)] transition-colors">
                      <td className="px-4 py-3 font-bold text-[var(--fg-1)] flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--bg-3)]" />
                        {row.component_name}
                      </td>
                      <td className="px-4 py-3 text-[var(--fg-1)] font-bold">{row.component_pin}</td>
                      <td className="px-4 py-3 text-[var(--ok)] font-bold">{row.mcu_pin}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold border ${colorBadge.bg} ${colorBadge.text} ${colorBadge.border}`}>
                          {row.signal_type}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span 
                            className="w-3.5 h-3.5 rounded-full border border-black/40 shadow-sm shrink-0" 
                            style={{ backgroundColor: row.wire_color_hex || 'var(--fg-1)' }} 
                          />
                          <span className="text-[var(--fg-2)] text-xs">{row.wire_color_hex || 'var(--fg-1)'}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[var(--fg-2)]">{row.notes || 'Conexão direta de bancada'}</td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[var(--fg-3)]">
                    Nenhuma conexão encontrada para o filtro selecionado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
