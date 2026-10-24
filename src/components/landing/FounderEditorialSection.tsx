import React from 'react';
import { Globe2, GraduationCap, Award, Compass, MessageCircle, ArrowUpRight, BookOpen, Sparkles } from 'lucide-react';

export const FounderEditorialSection: React.FC = () => {
  return (
    <section id="fundador" className="py-24 bg-[#070A0F] text-white relative border-t border-white/[0.08] overflow-hidden">
      {/* Background radial accent */}
      <div className="absolute top-1/2 right-10 w-[600px] h-[500px] bg-gradient-to-l from-sky-500/10 via-slate-800/10 to-transparent blur-[160px] pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        
        {/* Editorial Eyebrow */}
        <div className="mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-sky-400/10 text-sky-300 border border-sky-400/20 mb-4">
            <Compass size={14} className="text-sky-400" />
            PERFIL EDITORIAL // LEADERSHIP &amp; VISION
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight font-display text-white max-w-4xl">
            O Fundador ("O Parvo") &amp; A Rota da Engenharia Global
          </h2>
          <p className="text-slate-400 font-mono text-xs uppercase tracking-widest mt-2">
            PABLO PEREIRA • BORN 2009 • FOUNDER &amp; CHIEF ARCHITECT
          </p>
        </div>

        {/* Grid: Left Column Narrative / Right Column Strategic Credential Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Left Narrative Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6 text-slate-300 font-sans leading-relaxed text-base sm:text-lg">
            <p className="text-white font-medium text-lg sm:text-xl leading-relaxed">
              Investidores e mentes analíticas não investem apenas em software — eles apostam em <strong>fundadores implacáveis</strong> que dominam os fundamentos da computação e recusam a mediocridade.
            </p>

            <p>
              Nascido em <strong>2009 no interior de São Paulo</strong>, Pablo Pereira (conhecido no ecossistema como <em>"O Parvo"</em>) construiu a Parvus Intelligence a partir de uma ambição visceral: trazer um padrão de engenharia de software e síntese mecatrônica de classe mundial para o Brasil, sem intermediários, sem atalhos preguiçosos e sem a estética genérica das IAs comerciais descartáveis.
            </p>

            <p>
              Dotado de alta disciplina intelectual e visão macroeconômica, é <strong>poliglota capaz de se comunicar em cinco idiomas</strong> (Português, Inglês, Espanhol, Francês e Italiano — mantendo três deles em constante aperfeiçoamento ativo). Essa amplitude linguística reflete sua filosofia de engenharia: a capacidade de navegar fluidamente entre a semântica humana e os dialetos das máquinas.
            </p>

            <p>
              A consolidação da Parvus Intelligence anda de mãos dadas com a escalada agressiva da <strong>Parvus Space</strong> (<a href="https://parvuspace.com" target="_blank" rel="noopener noreferrer" className="text-sky-400 underline hover:text-sky-300 font-mono font-semibold">parvuspace.com</a>), empresa de tecnologia focada em landing pages de altíssima conversão, vitrines virtuais e arquitetura de sistemas com bancos de dados relacionais e em tempo real.
            </p>

            <div className="p-6 rounded-2xl bg-[#0E131D]/80 border border-white/[0.08] backdrop-blur-xl mt-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-sky-400/10 border border-sky-400/20 flex items-center justify-center text-sky-400 shrink-0">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h4 className="text-white font-bold font-display text-base mb-1">
                    Da FHO ao Berço do Método Científico: Università di Padova (1222)
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    A trajetória acadêmica traçada por Pablo une a robustez técnica da computação com a ciência econômica na FHO, tendo como destino mapeado o Mestrado em Economia na prestigiada <strong>Universidade de Pádua (Itália)</strong> — uma das universidades mais antigas do planeta, fundada em 1222, onde <strong>Galileu Galilei</strong> lecionou e revolucionou a física por duas décadas. É a convergência entre o rigor empírico renascentista e a velocidade das Deep Techs modernas.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Strategic Credential Card (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#0E131D]/80 border border-white/[0.08] hover:border-sky-400/30 rounded-3xl p-6 sm:p-8 backdrop-blur-2xl shadow-2xl transition-all">
            <div>
              {/* Header Badge */}
              <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-6">
                <span className="text-xs font-mono font-bold text-sky-400">
                  BIO MATRIX // 2026
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                  PARVUS SPACE
                </span>
              </div>

              {/* Founder Monogram & Title */}
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-white text-[#070A0F] flex items-center justify-center font-extrabold text-2xl font-mono shadow-lg shadow-white/10 shrink-0">
                  PP
                </div>
                <div>
                  <div className="text-xl font-extrabold font-display text-white">Pablo Pereira</div>
                  <div className="text-xs font-mono text-sky-400">"O Parvo" • Founder &amp; Chief Architect</div>
                  <div className="text-[11px] font-mono text-slate-400 mt-0.5">Parvus Space &amp; Parvus Intelligence</div>
                </div>
              </div>

              {/* Language Matrix */}
              <div className="mb-6">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block mb-2">
                  DOMÍNIO MULTILINGUE (5 IDIOMAS)
                </span>
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2 rounded-lg bg-black/40 border border-white/[0.05] text-slate-300 flex items-center justify-between">
                    <span>Português</span>
                    <span className="text-emerald-400 text-[10px]">Nativo</span>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40 border border-white/[0.05] text-slate-300 flex items-center justify-between">
                    <span>Inglês</span>
                    <span className="text-cyan-400 text-[10px]">Avançado</span>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40 border border-white/[0.05] text-slate-300 flex items-center justify-between">
                    <span>Espanhol</span>
                    <span className="text-slate-200 text-[10px]">Fluente</span>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40 border border-white/[0.05] text-slate-300 flex items-center justify-between">
                    <span>Italiano</span>
                    <span className="text-emerald-400 text-[10px]">Acadêmico</span>
                  </div>
                  <div className="p-2 rounded-lg bg-black/40 border border-white/[0.05] text-slate-300 flex items-center justify-between col-span-2">
                    <span>Francês</span>
                    <span className="text-slate-400 text-[10px]">Aperfeiçoamento Ativo</span>
                  </div>
                </div>
              </div>

              {/* Strategic Pillars */}
              <div className="space-y-2 mb-6 text-xs font-mono text-slate-300">
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.04] flex items-center gap-2.5">
                  <Globe2 size={14} className="text-cyan-400 shrink-0" />
                  <span>Escalabilidade Global • parvuspace.com</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.04] flex items-center gap-2.5">
                  <BookOpen size={14} className="text-slate-300 shrink-0" />
                  <span>Economia FHO + Università di Padova (1222)</span>
                </div>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/[0.04] flex items-center gap-2.5">
                  <Sparkles size={14} className="text-sky-400 shrink-0" />
                  <span>Soberania Tecnológica &amp; Firmware ESP32 C++</span>
                </div>
              </div>
            </div>

            {/* Direct Channel with Founder Button */}
            <div className="pt-4 border-t border-white/[0.06]">
              <a
                href="https://wa.me/5519994656845?text=Ol%C3%A1%20Pablo!%20Li%20seu%20perfil%20editorial%20na%20Parvus%20e%20gostaria%20de%20conversar%20diretamente%20com%20voc%C3%AA."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-xs font-bold border border-white/20 transition-all flex items-center justify-center gap-2"
              >
                <MessageCircle size={15} className="text-[#25D366]" />
                Conversar com Pablo no WhatsApp (19 99465-6845)
                <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
