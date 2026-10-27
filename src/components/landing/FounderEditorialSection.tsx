import React from 'react';
import { Globe2, GraduationCap, Compass, MessageCircle, ArrowUpRight, BookOpen, Sparkles } from 'lucide-react';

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
              {/* Founder Portrait & Identity */}
              <div className="relative mb-6 rounded-2xl overflow-hidden border border-white/[0.12] bg-zinc-950/80 shadow-2xl group">
                <div className="relative aspect-[4/4.5] w-full overflow-hidden">
                  <img
                    src="/pablo-pereira.jpg"
                    alt="Pablo Pereira - Fundador da Parvus Space e Rvus Autonomous"
                    className="w-full h-full object-cover object-top filter brightness-95 contrast-[1.02] group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                    loading="lazy"
                  />
                  {/* Subtle vignette and bottom gradient for seamless text overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0C0D14] via-[#0C0D14]/30 to-transparent pointer-events-none" />

                  {/* Badges on the photo */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-amber-500/30 text-[10px] font-mono text-amber-300 font-semibold shadow-lg">
                    <Sparkles size={11} className="text-amber-400" />
                    FOUNDER &amp; CHIEF ARCHITECT
                  </div>

                  <div className="absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-emerald-500/30 text-[10px] font-mono text-emerald-400 shadow-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    ACTIVE LEAD
                  </div>

                  {/* Bottom info overlay */}
                  <div className="absolute bottom-3 left-4 right-4">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <h3 className="text-2xl font-extrabold font-display text-white tracking-tight drop-shadow-md">
                          Pablo Pereira
                        </h3>
                        <p className="text-xs font-mono text-sky-400 font-medium">
                          "O Parvo" • Founder &amp; Chief Architect
                        </p>
                        <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                          Parvus Space &amp; Parvus Intelligence
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-sky-400/10 border border-sky-400/30 flex items-center justify-center text-sky-400 font-mono font-bold text-sm shadow-inner shrink-0">
                        PP
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Header Badge */}
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] mb-5">
                <span className="text-xs font-mono font-bold text-sky-400">
                  BIO MATRIX // 2026
                </span>
                <span className="text-[10px] font-mono text-slate-400 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                  PARVUS SPACE
                </span>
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
