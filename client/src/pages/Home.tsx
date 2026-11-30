import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Check, X, ShieldCheck, Lock, ArrowRight, Phone, Mail, Instagram,
  ChevronDown, FileText, Clock, Users, MapPin, BookOpen, TrendingUp,
  Layers, MessageSquare, DollarSign, AlertCircle, Star,
  GraduationCap, Briefcase, HardHat, RefreshCw, Gift,
} from "lucide-react";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";

/* ─── Asset imports ─── */
/* Logotipo com fundo transparente (pedido do Samuel em 2026-11-20): tinta escura para fundo claro, tinta clara para fundo escuro */
import imgLogo            from "@/assets/mentoria/logo-transparente.png";
import imgLogoClaro       from "@/assets/mentoria/logo-claro.png";
import imgHeroPhoto       from "@/assets/mentoria/hero-photo.png";
import imgAbout           from "@/assets/mentoria/about.png";
import imgNovaImgMentoras from "@/assets/mentoria/foto-hero-sem-fundo.png";
import imgHeroBlack       from "@/assets/mentoria/hero-black-friday.webp";
import imgHeroBlack720    from "@/assets/mentoria/hero-black-friday-720.webp";
import imgBannerBonus      from "@/assets/mentoria/banner-black-bonus.webp";
import imgBannerBonus1280  from "@/assets/mentoria/banner-black-bonus-1280.webp";
import imgBannerBonus800   from "@/assets/mentoria/banner-black-bonus-800.webp";
import imgLogoGarantia    from "@/assets/mentoria/logo-garantia.png";
import { VideoTestimonialCard } from "@/components/ui/video-testimonial-card";

/* ═══════════════════════════════════════
   DESIGN TOKENS
   ═══════════════════════════════════════ */
const C_NORMAL = {
  cream:     "#FAF8F4",
  white:     "#FFFFFF",
  ink:       "#1C1C1A",
  inkLight:  "#3A3A38",
  muted:     "#7A7A77",
  border:    "#E8E4DC",
  gold:      "#C9A257",
  goldLight: "#F0E6CC",
  goldDim:   "rgba(201,162,87,0.12)",
  green:     "#2E7D32",
  greenDark: "#256829",
  dark:      "#1A1510",
  darkMid:   "#252018",
  sage:      "#B2BEB5",
  /* Derivados. Na página normal valem o mesmo que os valores acima; só mudam na paleta da Black. */
  goldText:  "#C9A257",
  goldRgb:   "201,162,87",
  deep:      "#111110",
};
type Paleta = typeof C_NORMAL;

/* Paleta da campanha Black Arquiteta na Obra: preto, marfim e rosa, as cores da arte da cliente
   e da LP da aula gratuita. goldText é o rosa escuro, usado quando o rosa vira texto sobre fundo claro. */
const C_BLACK: Paleta = {
  cream:     "#FDF4EC",
  white:     "#FCEEE1",
  ink:       "#0A0908",
  inkLight:  "#4B4042",
  muted:     "#6B5E60",
  border:    "#F1D3CB",
  gold:      "#E8818E",
  goldLight: "#F9DDD7",
  goldDim:   "rgba(232,129,142,0.12)",
  green:     "#147838",   // um tom abaixo do verde da LP: o texto marfim do botão passa de 4,5:1
  greenDark: "#166534",
  dark:      "#0A0908",
  darkMid:   "#1C1313",
  sage:      "#B2BEB5",
  goldText:  "#A3434F",
  goldRgb:   "232,129,142",
  deep:      "#0A0908",
};

const PaletaCtx = React.createContext<Paleta>(C_NORMAL);
const usePaleta = () => React.useContext(PaletaCtx);

/* ═══════════════════════════════════════
   CAMPANHA BLACK ARQUITETA NA OBRA (novembro de 2026)
   Enquanto o relógio do visitante estiver antes de BLACK_FIM, a página mostra a oferta,
   a copy e a paleta da Black. Passou do prazo, ela volta sozinha a ser a página normal:
   nada da Black é renderizado e a paleta volta a ser a C_NORMAL.
   ?black=0 na URL mostra a página normal antes do prazo, para conferência.
   Tudo que é da Black passa pela variável `black`.
   ═══════════════════════════════════════ */
const BLACK_FIM = new Date("2026-11-30T23:59:59-03:00");

/* Checkout da Hotmart. Desde 30/11 os botões de compra abrem direto aqui (pedido do Samuel), na mesma aba,
   levando as UTMs e o src/sck da visita para a Hotmart atribuir a venda à campanha certa. */
const CHECKOUT_BASE = "https://pay.hotmart.com/Y93975016X?off=m6qyf6ov&checkoutMode=10";
const PARAMS_DO_ANUNCIO = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "src", "sck"];
function urlCheckout() {
  if (typeof window === "undefined") return CHECKOUT_BASE;
  const url = new URL(CHECKOUT_BASE);
  const daVisita = new URLSearchParams(window.location.search);
  for (const p of PARAMS_DO_ANUNCIO) {
    const v = daVisita.get(p);
    if (v) url.searchParams.set(p, v);
  }
  return url.toString();
}
const BLACK = {
  parcelas:   "12x de R$ 186,16",
  avista:     "R$ 1.800,00",
  de:         "R$ 3.000,00",
  prazoCurto: "30/11",
  prazoLongo: "30/11, às 23h59",
};

/* Bônus exclusivos da Black, tirados do banner enviado pela cliente em 25/11 */
const BONUS_BLACK = [
  "Acesso à lista secreta de fornecedores",
  "Um dia com a gente, visitando nossas obras em São Paulo",
  "Grupo de estudos de IA na obra",
  "Ingresso para a Imersão Rotinas na Obra, nossa nova imersão",
];

function blackNoAr() {
  if (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("black") === "0") return false;
  return Date.now() < BLACK_FIM.getTime();
}

function useBlackAtiva() {
  const [ativa, setAtiva] = useState(blackNoAr);
  useEffect(() => {
    if (!ativa) return;
    const id = setInterval(() => { if (!blackNoAr()) setAtiva(false); }, 1000);
    return () => clearInterval(id);
  }, [ativa]);
  return ativa;
}

/* ─── Grid background helper ─── */
const gridBg = (color = "rgba(201,162,87,0.07)", size = "60px 60px") => ({
  backgroundImage: `linear-gradient(to right, ${color} 1px, transparent 1px), linear-gradient(to bottom, ${color} 1px, transparent 1px)`,
  backgroundSize: size,
});

/* ═══════════════════════════════════════
   ANIMATION WRAPPER
   ═══════════════════════════════════════ */
function Reveal({
  children, className = "", delay = 0, style,
}: {
  children: React.ReactNode; className?: string; delay?: number;
  style?: React.CSSProperties; [key: string]: unknown;
}) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.65, ease: [0.25, 0.1, 0.25, 1], delay }}
      className={className} style={style}
    >
      {children}
    </motion.div>
  );
}

/* ═══════════════════════════════════════
   SECTION LABEL
   ═══════════════════════════════════════ */
function Label({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  const C = usePaleta();
  /* regra da casa na versão Black: sem rótulo acima de título */
  if (C === C_BLACK) return null;
  const col = light ? `rgba(${C.goldRgb},0.8)` : C.goldText;
  return (
    <div className="flex items-center gap-3 justify-center mb-4">
      <div className="w-8 h-px" style={{ backgroundColor: col }} />
      <span className="text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: col }}>
        {children}
      </span>
      <div className="w-8 h-px" style={{ backgroundColor: col }} />
    </div>
  );
}

/* ═══════════════════════════════════════
   GOLD HIGHLIGHT WORD
   ═══════════════════════════════════════ */
function Highlight({ children }: { children: React.ReactNode }) {
  const C = usePaleta();
  return (
    <span className="relative inline-block">
      <span className="absolute inset-0 -skew-x-3"
        style={{ backgroundColor: C.gold, top: "8%", bottom: "8%", left: "-3px", right: "-3px", zIndex: 0 }}
      />
      <span className="relative z-10" style={{ color: C.dark }}>{children}</span>
    </span>
  );
}

/* ═══════════════════════════════════════
   DATA
   ═══════════════════════════════════════ */
const STATS = [
  { value: "+250", label: "Obras entregues" },
  { value: "+100", label: "Alunas transformadas" },
  { value: "15+",  label: "Anos de experiência" },
];

const PROBLEMS = [
  "Aprende errando",
  "Cobra barato por insegurança",
  "Tem retrabalho",
  "Não sabe custo estimado",
  "Pega muitos clientes para compensar",
  "Vive no caos",
  "Improvisa",
  "Demora anos para ganhar experiência",
];

const SOLUTIONS = [
  "Entende a prática da obra",
  "Cobra com mais clareza",
  "Evita retrabalho",
  "Faz projetos executáveis",
  "Amplia serviços",
  "Cresce com mais estratégia",
  "Acelera a valorização profissional",
];

const AUDIENCE = [
  {
    icon: GraduationCap,
    desc: "Acabou de se formar e não sabe nem por onde começar",
  },
  {
    icon: Briefcase,
    desc: "Trabalha para um escritório e quer se diferenciar",
  },
  {
    icon: HardHat,
    desc: "Tem um escritório e já fez algumas obras, mas sente falta de um método",
  },
  {
    icon: Users,
    desc: "Tem uma equipe e já faz algumas obras ao mesmo tempo. Precisa de uma metodologia para ser mais eficiente",
  },
];

const SKILLS = [
  { icon: Layers,       title: "Gestão de Obra",       desc: "Planejamento, cronograma e controle de etapas com precisão do início ao fim." },
  { icon: FileText,     title: "Documentação",          desc: "Contratos, memoriais descritivos e checklists que protegem você e seu cliente." },
  { icon: MessageSquare,title: "Comunicação",           desc: "Como conduzir reuniões, alinhar expectativas e criar uma experiência inesquecível." },
  { icon: DollarSign,   title: "Controle Financeiro",   desc: "Orçamentos, planilhas e como garantir sua margem de lucro em cada projeto." },
  { icon: AlertCircle,  title: "Gestão de Imprevistos", desc: "Como agir com segurança diante de problemas na obra sem perder o cliente." },
  { icon: TrendingUp,   title: "Posicionamento",        desc: "Diferencie-se, cobre o que vale e construa uma carteira sólida de clientes." },
];

const HOW_IT_WORKS = [
  { n: "01", title: "Acesso Imediato",      desc: "Assim que você confirmar o pagamento, recebe o acesso à plataforma Hotmart com todos os 4 módulos disponíveis." },
  { n: "02", title: "Aprenda no Seu Ritmo", desc: "16h de conteúdo gravado + plantões ao vivo. Você assiste quando e onde quiser durante 12 meses de acesso." },
  { n: "03", title: "Aplique no Dia Seguinte", desc: "Cada módulo foi desenhado para aplicação imediata. Você termina uma aula e já consegue usar o que aprendeu na próxima obra." },
];

const MODULES = [
  {
    number: "01", tag: "Módulo 01", title: "Primeiros Passos",
    desc: "Fundamentos do gerenciamento de interiores: organização do início do projeto, onboarding do cliente e estruturação do escritório para crescer com consistência.",
    items: ["Diagnóstico e alinhamento com o cliente", "Estrutura do contrato de gerenciamento", "Checklist de início de obra", "Organização do escritório e fluxo de trabalho"],
  },
  {
    number: "02", tag: "Módulo 02", title: "Projeto Executável",
    desc: "Como criar um projeto de interiores que realmente funciona na obra: compatibilização, memoriais e comunicação com fornecedores e equipe.",
    items: ["Memorial descritivo completo", "Compatibilização de projetos", "Seleção e gestão de fornecedores", "Comunicação técnica com pedreiros e instaladores"],
  },
  {
    number: "03", tag: "Módulo 03", title: "Gerenciamento de Obra",
    desc: "Gestão de cronograma, visitas técnicas, controle de execução e resolução de imprevistos em tempo real com segurança e clareza.",
    items: ["Cronograma detalhado por etapas", "Relatórios de visita técnica", "Controle de qualidade em campo", "Protocolo para imprevistos e retrabalhos"],
  },
  {
    number: "04", tag: "Módulo 04", title: "Finalização e Fidelização",
    desc: "Entrega impecável, vistoria final, satisfação do cliente e estratégias para transformar cada projeto em indicações e novos contratos.",
    items: ["Protocolo de vistoria e entrega", "Gestão do pós-obra", "Como gerar indicações orgânicas", "Fidelização e recorrência de clientes"],
  },
  {
    number: "05", tag: "Pack de Documentos", title: "Pack de Documentos",
    desc: "Biblioteca completa de ferramentas práticas para aplicar imediatamente em cada etapa do seu projeto e da sua obra.",
    items: [
      "Formulário de qualificação do cliente",
      "Planilha de precificação",
      "Modelo de proposta irresistível",
      "Mapa de compatibilização de projetos",
      "Trello com checklists detalhados de todas as etapas da obra",
      "Modelo de cronograma de obra",
      "Fluxograma da obra e do método de gerenciamento",
      "Contratos, briefing, modelos de reunião, planilhas de custos e ferramentas para finalizar projetos com excelência",
    ],
  },
  {
    number: "06", tag: "Bônus Exclusivo", title: "Aulas com Especialistas ao Vivo",
    desc: "Aulas bônus exclusivas com especialistas de mercado para ampliar sua visão técnica e comercial além dos módulos.",
    items: [
      "Aula com técnico de ar condicionado",
      "Aula com Juliana Puppim: como faturar em dólar",
      "Aula com Juliana Campelo: gestão e comercial para arquitetos",
      "Aula com técnico de impermeabilização",
    ],
  },
  {
    number: "07", tag: "Dinâmica", title: "Dinâmicas em Grupo",
    desc: "Práticas em grupo para exercitar e receber feedback real sobre suas habilidades comerciais e técnicas com outras alunas.",
    items: [
      "Apresente sua proposta comercial",
      "Apresente sua precificação",
      "Imersão: ritmos da obra",
    ],
  },
  {
    number: "08", tag: "Ao Vivo", title: "Plantões de Dúvidas ao Vivo",
    desc: "Sessões ao vivo com as mentoras para tirar dúvidas em tempo real, consolidar o aprendizado e avançar com mais segurança em cada etapa.",
    items: [
      "Atendimento direto com as mentoras",
      "Resolução de casos reais do seu projeto",
      "Gravações disponíveis para rever a qualquer momento",
      "Calendário fixo durante todo o período da mentoria",
    ],
  },
  {
    number: "09", tag: "Comunidade", title: "Grupo de Suporte e Networking",
    desc: "Comunidade exclusiva de arquitetas, designers e engenheiras para troca de experiências, parcerias e suporte contínuo ao longo de toda a jornada.",
    items: [
      "Grupo exclusivo de alunas ativas",
      "Troca de experiências e cases reais",
      "Oportunidades de parcerias e indicações",
      "Suporte contínuo das mentoras durante o programa",
    ],
  },
];

const BONUS = [
  {
    icon: FileText, title: "Pack Completo de Documentos",
    subtitle: "Biblioteca de ferramentas prontas para usar amanhã",
    items: ["Modelo de contrato de gerenciamento", "Planilha de orçamento e controle financeiro", "Checklist completo de visita técnica", "Modelos de e-mail e comunicação profissional"],
  },
  {
    icon: BookOpen, title: "Aulas Bônus Exclusivas",
    subtitle: "Conteúdo extra para acelerar seus resultados",
    items: ["Precificação e como cobrar o que você vale", "Posicionamento digital para arquitetas", "Como construir uma carteira de clientes sólida", "Plantões de dúvidas ao vivo com as mentoras"],
  },
];

const INCLUDES = [
  { icon: BookOpen,      text: "4 módulos gravados de gerenciamento de obra" },
  { icon: FileText,      text: "Pack completo de documentos e ferramentas prontas" },
  { icon: Star,          text: "Aulas ao vivo com especialistas do mercado" },
  { icon: Users,         text: "Dinâmicas em grupo com feedback real" },
  { icon: Clock,         text: "Plantões de dúvidas ao vivo com as mentoras" },
  { icon: MessageSquare, text: "Grupo exclusivo de suporte e networking" },
  { icon: Lock,          text: "12 meses de acesso completo à plataforma" },
];

const FAQS = [
  { q: "As aulas são gravadas ou ao vivo?", a: "Todo o conteúdo já está gravado e organizado por temas na plataforma. Assim que você comprar, terá acesso imediato aos 4 módulos. As aulas bônus e os plantões de dúvidas serão ao vivo pelo Zoom, com gravações disponíveis na Hotmart." },
  { q: "Em quanto tempo eu termino a mentoria?", a: "Aproximadamente 3 meses. O conteúdo gravado tem 16h, o equivalente a 1h33 por semana ao longo de 12 semanas." },
  { q: "Por quanto tempo eu tenho acesso ao conteúdo?", a: "1 ano de acesso completo à plataforma e a todos os materiais." },
  { q: "Consigo conciliar a mentoria com meu dia a dia?", a: "Sim. As aulas foram planejadas para se ajustar à rotina de quem trabalha em obra. Conteúdo prático e direto, em módulos concisos, para você aprender no seu ritmo e aplicar no dia seguinte." },
  { q: "Não sou arquiteta formada, posso fazer a mentoria?", a: "A mentoria foi desenhada para arquitetas, designers de interiores e engenheiras que atuam com projetos de interiores. Se você se encaixa nesse perfil, o conteúdo é para você." },
  { q: "Não encontrei a resposta para minha dúvida, como faço?", a: "Entre em contato pelo WhatsApp ou e-mail. Nossa equipe está pronta para te ajudar antes, durante e após a compra." },
];

/* ═══════════════════════════════════════
   DEADLINE — fechamento do carrinho em 12/06/2026
   ═══════════════════════════════════════ */
const DEADLINE = new Date("2026-06-12T23:59:59-03:00");

/* ═══════════════════════════════════════
   COUNTDOWN TIMER
   ═══════════════════════════════════════ */
function useCountdown(target: Date) {
  const calc = () => {
    const diff = Math.max(0, target.getTime() - Date.now());
    return {
      days:    Math.floor(diff / 86_400_000),
      hours:   Math.floor((diff % 86_400_000) / 3_600_000),
      minutes: Math.floor((diff % 3_600_000)  / 60_000),
      seconds: Math.floor((diff % 60_000)     / 1_000),
      expired: diff === 0,
    };
  };
  const [t, setT] = useState(calc);
  useEffect(() => {
    const id = setInterval(() => setT(calc()), 1000);
    return () => clearInterval(id);
  }, []);
  return t;
}

function CountdownTimer({ label = "Vagas fecham em:", dark = false, target = DEADLINE }: { label?: string; dark?: boolean; target?: Date }) {
  const C = usePaleta();
  const { days, hours, minutes, seconds, expired } = useCountdown(target);
  if (expired) return null;
  const textMain = dark ? C.white : C.ink;
  const textSub  = dark ? (C === C_BLACK ? "rgba(252,238,225,0.68)" : "rgba(255,255,255,0.45)") : C.muted;
  const bg       = dark ? "rgba(255,255,255,0.06)" : C.cream;
  const border   = dark ? "rgba(255,255,255,0.1)"  : C.border;
  const pad = (n: number) => String(n).padStart(2, "0");
  const units = [
    { v: pad(days),    l: "dias" },
    { v: pad(hours),   l: "horas" },
    { v: pad(minutes), l: "min" },
    { v: pad(seconds), l: "seg" },
  ];
  return (
    <div className="flex flex-col items-center gap-2">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em]" style={{ color: dark ? C.gold : C.goldText }}>
        {label}
      </p>
      <div className="flex items-center gap-2">
        {units.map(({ v, l }, i) => (
          <React.Fragment key={l}>
            <div className="flex flex-col items-center gap-0.5">
              <div className="min-w-[2.4rem] px-2 py-1.5 text-center font-black text-lg leading-none"
                style={{ fontFamily: "Montserrat, sans-serif", backgroundColor: bg, border: `1px solid ${border}`, color: textMain }}
              >
                {v}
              </div>
              <span className="text-[9px] uppercase tracking-wider" style={{ color: textSub }}>{l}</span>
            </div>
            {i < 3 && <span className="font-black text-lg mb-3" style={{ color: dark ? C.gold : C.goldText }}>:</span>}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   HOME PAGE
   ═══════════════════════════════════════ */
/* Relógio do cabeçalho: leva para a seção de investimento */
function BlackChip({ onClick }: { onClick: () => void }) {
  const { days, hours, minutes, seconds, expired } = useCountdown(BLACK_FIM);
  if (expired) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <button onClick={onClick}
      className="relative flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] cursor-pointer transition-colors after:absolute after:-inset-2 after:content-['']"
      style={{ border: `1px solid rgba(${C_BLACK.goldRgb},0.55)`, backgroundColor: "rgba(10,9,8,0.72)", color: C_BLACK.white }}
      aria-label="Última turma da mentoria. As inscrições fecham em 30 de novembro, às 23h59. Ver a condição."
    >
      <span className="hidden sm:inline" style={{ color: C_BLACK.gold }}>Última turma</span>
      <span className="hidden sm:inline" style={{ color: "rgba(252,238,225,0.6)" }}>fecha em</span>
      <span className="sm:hidden" style={{ color: C_BLACK.gold }}>Fecha em</span>
      <span style={{ fontVariantNumeric: "tabular-nums" }} aria-hidden="true">
        {pad(days)}d {pad(hours)}h {pad(minutes)}m<span className="hidden sm:inline"> {pad(seconds)}s</span>
      </span>
    </button>
  );
}

export default function Home() {
  const black = useBlackAtiva();
  const [checkout] = useState(urlCheckout);
  const C = black ? C_BLACK : C_NORMAL;
  const [stickyNav,    setStickyNav]    = useState(false);
  const [showMobileCTA,setShowMobileCTA] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setStickyNav(window.scrollY > 60);
      setShowMobileCTA(window.scrollY > 800);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const jsonLd = {
      "@context": "https://schema.org", "@type": "Product",
      name: "Mentoria Inovando na Sua Obra",
      description: "Mentoria completa de gerenciamento de obras de interiores para arquitetas, designers e engenheiras.",
      brand: { "@type": "Organization", name: "Inovando na Sua Obra" },
      offers: { "@type": "Offer", price: black ? "1800.00" : "2700.00", priceCurrency: "BRL", ...(black ? { priceValidUntil: "2026-11-30" } : {}), availability: "https://schema.org/InStock", url: "https://www.inovandonasuaobra.com.br/" },
      aggregateRating: { "@type": "AggregateRating", ratingValue: "5", reviewCount: "100" },
    };
    const s = document.createElement("script");
    s.type = "application/ld+json"; s.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(s);
    return () => { document.head.removeChild(s); };
  }, [black]);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  /* Black (oferta de 24/11): o acesso é o mesmo da versão normal, 12 meses. A Black muda preço, prazo e duas perguntas do FAQ. */
  const inclusos = INCLUDES;
  const faqs = black
    ? [
        { q: "Esta é mesmo a última turma?", a: `Sim. Esta é a última turma da Mentoria Inovando na Sua Obra. As inscrições fecham em ${BLACK.prazoLongo} (horário de Brasília), e as vagas são limitadas.` },
        { q: "O que muda na Black Arquiteta na Obra?", a: `Até ${BLACK.prazoCurto}, a mentoria sai por ${BLACK.parcelas} no cartão ou ${BLACK.avista} à vista, com 4 bônus exclusivos: a lista secreta de fornecedores, um dia com a gente visitando nossas obras em São Paulo, o grupo de estudos de IA na obra e o ingresso para a Imersão Rotinas na Obra. Depois dessa data, as inscrições fecham.` },
        ...FAQS,
      ]
    : FAQS;

  const provaSocial = (cor: string) => (
    <div className="flex flex-col gap-1">
      <div className="flex">
        {[1,2,3,4,5].map(i => (
          <Star key={i} className="w-3.5 h-3.5 fill-current" style={{ color: C.gold }} />
        ))}
      </div>
      <span className="text-xs" style={{ color: cor }}>+1000 arquitetas impactadas</span>
    </div>
  );

  return (
    <PaletaCtx.Provider value={C}>
    <div className={black ? "min-h-screen overflow-x-hidden tema-black" : "min-h-screen overflow-x-hidden"} style={{ backgroundColor: C.cream, fontFamily: "Inter, sans-serif" }}>

      {/* ══════════════════════════════════════════
          NAV
      ══════════════════════════════════════════ */}
      <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          backgroundColor: stickyNav ? (black ? "rgba(10,9,8,0.96)" : "rgba(250,248,244,0.96)") : "transparent",
          backdropFilter: stickyNav ? "blur(14px)" : "none",
          borderBottom: stickyNav ? `1px solid ${black ? `rgba(${C.goldRgb},0.3)` : C.border}` : "none",
        }}
      >
        <div className="container mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
          <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="focus:outline-none">
            <img src={black ? imgLogoClaro : imgLogo} alt="Inovando na Sua Obra" className={black ? "h-9 min-[360px]:h-10 sm:h-12 object-contain" : "h-[46px] object-contain"} />
          </button>
          {black && <BlackChip onClick={() => scrollTo("pricing")} />}
          <a href={checkout}
            className="text-center hidden md:flex items-center gap-2 px-6 py-2.5 text-xs font-bold tracking-[0.15em] uppercase transition-colors"
            style={{ backgroundColor: C.green, color: C.white }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
          >
            {black ? "Garantir minha vaga" : "Quero me inscrever"}
          </a>
        </div>
      </header>

      {/* ══════════════════════════════════════════
          HERO
      ══════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center overflow-hidden"
        style={{ backgroundColor: black ? C.dark : C.cream, ...gridBg(`rgba(${C.goldRgb},${black ? "0.05" : "0.07"})`) }}
      >
        {/* Vignette corners */}
        <div className="absolute inset-0 pointer-events-none"
          style={{ background: black
            ? "radial-gradient(ellipse at center, transparent 40%, rgba(10,9,8,0.85) 100%)"
            : "radial-gradient(ellipse at center, transparent 40%, rgba(250,248,244,0.7) 100%)" }}
        />

        <div className="container mx-auto px-4 md:px-8 pt-20 pb-8 md:pt-24 md:pb-12 relative z-10">
          <div className="grid lg:grid-cols-2 gap-6 lg:gap-10 items-center">

            {/* Left — copy + form */}
            <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, ease: [0.25, 0.1, 0.25, 1] }}
              className="space-y-4"
            >
              {/* Headline */}
              <div className="space-y-3">
                <h1 className={black ? "font-display font-black uppercase max-[400px]:text-[1.625rem]!" : "font-display font-black uppercase"}
                  style={{ fontFamily: "Montserrat, sans-serif", fontSize: "clamp(1.875rem, 3.5vw, 3rem)", color: black ? C.white : C.ink, lineHeight: "1.15" }}
                >
                  {black ? (
                    <>
                      <span className="block" style={{ textWrap: "balance" }}><Highlight>Última turma</Highlight> da mentoria</span>
                      <span className="block" style={{ fontSize: "0.66em", lineHeight: 1.22, marginTop: "0.5em" }}>Domine a obra de interiores com mais lucro, organização e segurança.</span>
                    </>
                  ) : (
                    <>Domine a obra de interiores com mais <Highlight>lucro</Highlight>,{" "}
                    organização e segurança.</>
                  )}
                </h1>
                {black ? (
                  <p className="text-base md:text-lg leading-relaxed" style={{ color: "rgba(252,238,225,0.82)", maxWidth: "44ch" }}>
                    Preparamos 4 bônus exclusivos para esta Black, por tempo limitado.<span className="hidden sm:inline"> As inscrições da última turma fecham em {BLACK.prazoCurto}.</span>
                  </p>
                ) : (
                  <p className="text-base md:text-lg leading-relaxed" style={{ color: C.inkLight, maxWidth: "42ch" }}>
                    Tenha acesso à experiência prática, técnica e comportamental
                    {" "}que leva anos para ser construída, e aprenda a cobrar
                    {" "}melhor, evitar erros e crescer sem transformar
                    {" "}seu escritório em um caos. Do primeiro atendimento à entrega final.
                  </p>
                )}
              </div>

              {/* Social proof mini. Na Black ela desce para depois do cartão, para o botão caber na primeira dobra do celular. */}
              {!black && provaSocial(C.muted)}

              {/* Hero CTAs */}
              <div className="shadow-xl overflow-hidden"
                style={{ border: `1px solid ${C.border}` }}
              >
                <div className="px-5 py-3 flex items-center"
                  style={{ backgroundColor: black ? C.gold : C.dark }}
                >
                  <div>
                    <p className={black ? "text-xs font-black uppercase tracking-wider" : "text-xs font-black uppercase tracking-wider text-white"}
                      style={black ? { color: C.dark } : undefined}
                    >
                      {black ? "Black Arquiteta na Obra" : "Garanta sua vaga agora"}
                    </p>
                    <p className="text-[10px] mt-0.5" style={{ color: black ? "rgba(10,9,8,0.82)" : "rgba(255,255,255,0.45)" }}>
                      {black ? `Última turma. Vagas limitadas. Encerra em ${BLACK.prazoLongo}.` : "Valor exclusivo nova turma Junho 2026"}
                    </p>
                  </div>
                </div>
                <div className="p-4 md:p-5 space-y-3" style={{ backgroundColor: C.white }}>
                  {black && (
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <p className="text-xs" style={{ color: C.muted }}>
                          <span className="line-through">De {BLACK.de}</span> por
                        </p>
                        <p className="font-black leading-none mt-1"
                          style={{ fontFamily: "Montserrat, sans-serif", fontSize: "clamp(1.5rem, 2.6vw, 1.875rem)", color: C.ink }}
                        >
                          {BLACK.parcelas}
                        </p>
                        <p className="text-xs mt-1.5" style={{ color: C.inkLight }}>
                          ou {BLACK.avista} à vista
                        </p>
                      </div>
                    </div>
                  )}
                  <div className="flex flex-col gap-2.5">
                    <a href={checkout}
                      className="text-center w-full flex items-center justify-center gap-2.5 px-6 py-3.5 font-bold text-sm tracking-widest uppercase transition-all hover:gap-4 cursor-pointer"
                      style={{ backgroundColor: C.green, color: C.white }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
                    >
                      {black ? "Garantir minha vaga na última turma" : "Quero meu acesso agora"} <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                  <p className="flex items-center justify-center gap-1.5 text-xs" style={{ color: C.muted }}>
                    <Lock className="w-3.5 h-3.5" /> Pagamento 100% Seguro pela Hotmart
                  </p>
                  {black
                    ? <CountdownTimer key="black" label="As inscrições fecham em:" target={BLACK_FIM} />
                    : <CountdownTimer key="normal" label="Vagas fecham em:" />}
                </div>
              </div>
              {black && provaSocial("rgba(252,238,225,0.72)")}
            </motion.div>

            {/* Right — photo editorial */}
            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1, ease: [0.25, 0.1, 0.25, 1], delay: 0.15 }}
              className="relative flex justify-center lg:justify-end"
            >
              <div className="relative">
                {/* Moldura da foto: só na versão normal. Na Black a foto fica sem o traço (pedido do Samuel em 20/11). */}
                {!black && (
                  <>
                    {/* Gold accent frame — desktop: estende para fora; mobile: fica dentro */}
                    <div className="absolute top-0 -right-2 w-full h-full lg:-top-4 lg:-right-4"
                      style={{ border: `2px solid ${C.gold}`, zIndex: 0 }}
                    />
                    {/* Secondary corner accent */}
                    <div className="absolute -bottom-2 -left-2 w-14 h-14 lg:-bottom-4 lg:-left-4 lg:w-24 lg:h-24"
                      style={{ border: `2px solid ${C.gold}`, opacity: 0.3, zIndex: 0 }}
                    />
                  </>
                )}
                {/* Black (24/11): a arte "Black Friday" enviada pela cliente entra no lugar da foto recortada.
                    Ela já traz o fundo escuro e o letreiro, por isso não leva cartão de fundo nem selo por cima. */}
                {black ? (
                  <img src={imgHeroBlack}
                    srcSet={`${imgHeroBlack720} 720w, ${imgHeroBlack} 1086w`}
                    sizes="(min-width: 1024px) 480px, (min-width: 480px) 420px, 92vw"
                    width={1086} height={1448}
                    alt="Ingrid Zarza e Fernanda Bradaschia na Black Friday da Mentoria Inovando na Sua Obra"
                    className="relative z-10 block h-auto w-full max-w-[420px] lg:max-w-none lg:w-[min(54vh,480px,42vw)]"
                    loading="eager"
                    fetchPriority="high"
                  />
                ) : (
                  <img src={imgNovaImgMentoras}
                    alt="Ingrid Zarza e Fernanda Bradaschia, da Mentoria Inovando na Sua Obra"
                    className="relative z-10 w-full h-auto mix-blend-multiply"
                    loading="eager"
                    fetchPriority="high"
                  />
                )}
                {/* Floating stat card — topo-direito no mobile, inferior-esquerdo no desktop */}
                <div className="absolute top-2 right-2 lg:top-auto lg:right-auto lg:-bottom-6 lg:-left-6 z-20 px-2.5 py-1.5 lg:px-5 lg:py-4 shadow-xl"
                  style={black ? { backgroundColor: C.dark, border: "1px solid rgba(252,238,225,0.2)" } : { backgroundColor: C.dark }}
                >
                  <p className="font-display font-black text-sm lg:text-2xl" style={{ fontFamily: "Montserrat, sans-serif", color: C.gold }}>
                    +250
                  </p>
                  <p className="text-[7px] lg:text-[10px] uppercase tracking-widest mt-0.5" style={{ color: "rgba(255,255,255,0.55)" }}>
                    Obras entregues
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div className={black ? "absolute bottom-8 left-1/2 -translate-x-1/2 hidden lg:block" : "absolute bottom-8 left-1/2 -translate-x-1/2"}
          animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronDown className="w-5 h-5" style={{ color: black ? "rgba(252,238,225,0.5)" : C.muted }} />
        </motion.div>
      </section>

      {/* ══════════════════════════════════════════
          DEPOIMENTOS
      ══════════════════════════════════════════ */}
      <section className="py-24 md:py-32" style={{ backgroundColor: C.white }}>
        <div className="container mx-auto px-4 md:px-8">
          <Reveal className="text-center mb-16">
            <Label>Resultados Reais</Label>
            <h2 className="font-display font-black text-3xl md:text-5xl uppercase leading-[1.0]"
              style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
            >
              O que nossas<br className="hidden md:block" /> alunas dizem
            </h2>
          </Reveal>

          {/* Video testimonials — carrossel mobile, grid desktop */}
          <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-5 max-w-5xl mx-auto overflow-x-auto sm:overflow-visible snap-x snap-mandatory sm:snap-none px-4 sm:px-0 pb-2 sm:pb-0 -mx-4 sm:mx-auto scrollbar-hide">
            {[
              { name: "Beatriz Francini", thumbnail: "/thumbnails/depoimento-beatriz.webp", video: "/videos/depoimento-beatriz-v2.mp4" },
              { name: "Laura Almeida",    thumbnail: "/thumbnails/depoimento-laura.webp",   video: "/videos/depoimento-laura-v2.mp4"   },
              { name: "Ligia",            thumbnail: "/thumbnails/depoimento-ligia.webp",   video: "/videos/depoimento-ligia-v2.mp4"   },
              { name: "Luísa",            thumbnail: "/thumbnails/depoimento-luisa.webp",   video: "/videos/depoimento-luisa-v2.mp4"   },
            ].map((t) => (
              <div key={t.name} className="snap-center flex-shrink-0 w-[72vw] sm:w-auto">
                <VideoTestimonialCard
                  name={t.name}
                  thumbnailSrc={t.thumbnail}
                  videoSrc={t.video}
                  accent={C.gold}
                />
              </div>
            ))}
          </div>

          <Reveal className="text-center mt-14">
            <button onClick={() => scrollTo("pricing")}
              className="inline-flex items-center gap-2.5 px-8 py-4 font-bold text-sm tracking-widest uppercase transition-all hover:gap-4"
              style={{ backgroundColor: C.green, color: C.white }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
            >
              Quero ser a próxima
              <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          HABILIDADES — 2×2 GRID
      ══════════════════════════════════════════ */}
      <section className="py-16 md:py-24" style={{ backgroundColor: C.cream }}>
        <div className="container mx-auto px-4 md:px-8">
          <Reveal className="text-center mb-3">
            <Label>Habilidades</Label>
            <h2 className="font-display font-black text-3xl md:text-5xl uppercase leading-[1.0] mt-2"
              style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
            >
              O que você vai dominar
            </h2>
          </Reveal>
          <Reveal delay={0.08} className="text-center mb-10 max-w-xl mx-auto space-y-2">
            <p className="font-semibold text-lg md:text-xl" style={{ color: C.inkLight }}>
              A faculdade ensina teoria. O mercado exige muito mais.
            </p>
            <p className="text-base md:text-lg leading-relaxed" style={{ color: C.muted }}>
              Você vai aprender o que a graduação não ensina: como conduzir uma obra do início ao fim, se posicionar com autoridade, lidar com clientes e imprevistos, e transformar seu conhecimento em um negócio lucrativo.
            </p>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-4">

            {/* Card 01 — Prática Técnica (goldLight) */}
            <Reveal delay={0}
              className="relative overflow-hidden flex flex-col p-6 md:p-8"
              style={{ backgroundColor: C.goldLight, border: `1px solid ${C.border}` }}
            >
              <div className="absolute bottom-0 right-0 font-display font-black select-none pointer-events-none"
                style={{ fontFamily: "Montserrat, sans-serif", fontSize: "9rem", color: C.gold, opacity: 0.08, lineHeight: 1 }}
              >
                01
              </div>
              <div className="relative z-10 flex flex-col gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: C.goldText }}>01</span>
                  <div className="w-7 h-px mt-2 mb-3" style={{ backgroundColor: C.gold }} />
                  <h3 className="font-display font-black text-lg md:text-xl uppercase leading-tight"
                    style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
                  >
                    Prática Técnica
                  </h3>
                </div>
                <ul className="space-y-2">
                  {["Passo a passo da obra", "Leitura prática da execução", "Compatibilização", "Todas as etapas da obra", "Cronograma", "Custo estimado"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-base md:text-lg" style={{ color: C.inkLight }}>
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: C.gold }} />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="text-sm italic leading-relaxed border-t pt-3" style={{ color: C.muted, borderColor: C.border }}>
                  "Pare de projetar sem entender como a obra realmente funciona."
                </p>
              </div>
            </Reveal>

            {/* Card 02 — Comunicação e Posicionamento (white) */}
            <Reveal delay={0.1}
              className="relative overflow-hidden flex flex-col p-6 md:p-8"
              style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}
            >
              <div className="absolute bottom-0 right-0 font-display font-black select-none pointer-events-none"
                style={{ fontFamily: "Montserrat, sans-serif", fontSize: "9rem", color: C.gold, opacity: 0.04, lineHeight: 1 }}
              >
                02
              </div>
              <div className="relative z-10 flex flex-col gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: C.goldText }}>02</span>
                  <div className="w-7 h-px mt-2 mb-3" style={{ backgroundColor: C.gold }} />
                  <h3 className="font-display font-black text-lg md:text-xl uppercase leading-tight"
                    style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
                  >
                    Comunicação e Posicionamento
                  </h3>
                </div>
                <ul className="space-y-2">
                  {["Apresentação de projeto", "Condução do cliente", "Alinhamento", "Limites", "Comunicação com fornecedor", "Liderança"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-base md:text-lg" style={{ color: C.muted }}>
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: C.gold }} />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="text-sm italic leading-relaxed border-t pt-3" style={{ color: C.muted, borderColor: C.border }}>
                  "A forma como você se comunica define o quanto seu trabalho é valorizado."
                </p>
              </div>
            </Reveal>

            {/* Card 03 — Mentalidade (white) */}
            <Reveal delay={0.2}
              className="relative overflow-hidden flex flex-col p-6 md:p-8"
              style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}
            >
              <div className="absolute bottom-0 right-0 font-display font-black select-none pointer-events-none"
                style={{ fontFamily: "Montserrat, sans-serif", fontSize: "9rem", color: C.gold, opacity: 0.04, lineHeight: 1 }}
              >
                03
              </div>
              <div className="relative z-10 flex flex-col gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: C.goldText }}>03</span>
                  <div className="w-7 h-px mt-2 mb-3" style={{ backgroundColor: C.gold }} />
                  <h3 className="font-display font-black text-lg md:text-xl uppercase leading-tight"
                    style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
                  >
                    Mentalidade
                  </h3>
                </div>
                <ul className="space-y-2">
                  {["Lidar com imprevistos", "Responsabilidade", "Emocional do cliente", "Tomada de decisão", "Maturidade profissional"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-base md:text-lg" style={{ color: C.muted }}>
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: C.gold }} />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="text-sm italic leading-relaxed border-t pt-3" style={{ color: C.muted, borderColor: C.border }}>
                  "Arquitetas inseguras improvisam. Arquitetas preparadas conduzem."
                </p>
              </div>
            </Reveal>

            {/* Card 04 — Visão Financeira (goldLight) */}
            <Reveal delay={0.3}
              className="relative overflow-hidden flex flex-col p-6 md:p-8"
              style={{ backgroundColor: C.goldLight, border: `1px solid ${C.border}` }}
            >
              <div className="absolute bottom-0 right-0 font-display font-black select-none pointer-events-none"
                style={{ fontFamily: "Montserrat, sans-serif", fontSize: "9rem", color: C.gold, opacity: 0.08, lineHeight: 1 }}
              >
                04
              </div>
              <div className="relative z-10 flex flex-col gap-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: C.goldText }}>04</span>
                  <div className="w-7 h-px mt-2 mb-3" style={{ backgroundColor: C.gold }} />
                  <h3 className="font-display font-black text-lg md:text-xl uppercase leading-tight"
                    style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
                  >
                    Visão Financeira
                  </h3>
                </div>
                <ul className="space-y-2">
                  {["Precificação", "Custo estimado", "Margem", "Percepção de valor", "Cobrar melhor"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-base md:text-lg" style={{ color: C.inkLight }}>
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: C.gold }} />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="text-sm italic leading-relaxed border-t pt-3" style={{ color: C.inkLight, borderColor: `rgba(${C.goldRgb},0.3)` }}>
                  "A insegurança faz arquitetas cobrarem barato."
                </p>
              </div>
            </Reveal>

          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          PROBLEMA / SOLUÇÃO
      ══════════════════════════════════════════ */}
      <section className="overflow-hidden" style={{ backgroundColor: C.ink }}>
        <Reveal className="text-center py-12 md:py-16 px-4" style={{ backgroundColor: C.deep }}>
          <h2 className="font-display font-black text-3xl md:text-5xl uppercase leading-tight"
            style={{ fontFamily: "Montserrat, sans-serif", color: C.white }}
          >
            O erro que custa caro na arquitetura
          </h2>
        </Reveal>
        <div className="grid lg:grid-cols-2">

          {/* Left — O problema */}
          <div className="px-8 md:px-16 py-20 md:py-28 relative overflow-hidden"
            style={{ backgroundColor: C.deep }}
          >
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.25em] mb-8" style={{ color: "#FF6B6B" }}>
                Sem a mentoria
              </p>
              <ul className="space-y-4">
                {PROBLEMS.map((p, i) => (
                  <motion.li key={i}
                    initial={{ opacity: 0, x: -16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-4 text-base leading-relaxed"
                    style={{ color: "rgba(255,255,255,0.55)" }}
                  >
                    <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center mt-0.5"
                      style={{ backgroundColor: "rgba(255,68,68,0.15)" }}
                    >
                      <X className="w-3 h-3" style={{ color: "#FF6B6B" }} />
                    </div>
                    {p}
                  </motion.li>
                ))}
              </ul>
            </Reveal>
          </div>

          {/* Right — A solução */}
          <div className="px-8 md:px-16 py-20 md:py-28 relative overflow-hidden"
            style={{ backgroundColor: C.darkMid }}
          >
            {/* Ghost text */}
            <div className="absolute -right-8 -bottom-8 font-display font-black leading-none select-none pointer-events-none"
              style={{ fontFamily: "Montserrat, sans-serif", fontSize: "12rem", color: C.gold, opacity: 0.04 }}
            >
              SIM
            </div>
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.25em] mb-8" style={{ color: C.gold }}>
                Com a mentoria
              </p>
              <ul className="space-y-4">
                {SOLUTIONS.map((s, i) => (
                  <motion.li key={i}
                    initial={{ opacity: 0, x: 16 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-4 text-base leading-relaxed"
                    style={{ color: "rgba(255,255,255,0.8)" }}
                  >
                    <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center mt-0.5"
                      style={{ backgroundColor: `rgba(${C.goldRgb},0.2)` }}
                    >
                      <Check className="w-3 h-3" style={{ color: C.gold }} />
                    </div>
                    {s}
                  </motion.li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          PARA QUEM É
      ══════════════════════════════════════════ */}
      <section className="py-16 md:py-24" style={{ backgroundColor: C.white }}>
        <div className="container mx-auto px-4 md:px-8">
          <Reveal className="text-center mb-12 md:mb-16 max-w-4xl mx-auto">
            <Label>Para Quem É</Label>
            <h2 className="font-display font-black text-xl md:text-2xl uppercase leading-snug mt-3"
              style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
            >
              Para arquitetas, designer de interiores, engenheiras que queiram aprender sobre obra de interiores
            </h2>
          </Reveal>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {AUDIENCE.map((a, i) => {
              const Icon = a.icon;
              return (
                <Reveal key={i} delay={i * 0.1}
                  className="group cursor-default transition-transform duration-300 hover:-translate-y-1 flex flex-col items-center text-center"
                  style={{ backgroundColor: C.cream, border: `1px solid ${C.border}` }}
                >
                  <div className="p-6 md:p-8 flex flex-col items-center gap-5">
                    <Icon className="w-12 h-12 md:w-14 md:h-14" style={{ color: C.ink }} strokeWidth={1.25} />
                    <div className="w-6 h-px" style={{ backgroundColor: C.gold }} />
                    <p className="text-base md:text-lg font-semibold leading-snug" style={{ color: C.ink }}>
                      {a.desc}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="flex justify-center mt-10">
            <a href={checkout}
              className="text-center inline-flex items-center gap-2.5 px-8 py-4 font-bold text-sm tracking-widest uppercase transition-all hover:gap-4 cursor-pointer"
              style={{ backgroundColor: C.green, color: C.white }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
            >
              {black ? "Essa sou eu. Quero entrar na última turma" : "Essa sou eu — quero garantir minha vaga"}
              <ArrowRight className="w-4 h-4" />
            </a>
          </Reveal>
        </div>
      </section>


      {/* ══════════════════════════════════════════
          O QUE ESTÁ INCLUÍDO
      ══════════════════════════════════════════ */}
      <section className="py-24 md:py-32" style={{ backgroundColor: C.white }}>
        <div className="container mx-auto px-4 md:px-8">

          <Reveal className="text-center mb-14">
            <Label>Como Funciona</Label>
            <h2 className="font-display font-black text-3xl md:text-5xl uppercase leading-[1.0] mt-3"
              style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
            >
              O que está incluído
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10 max-w-6xl mx-auto">

            {/* Coluna 1 — Metodologia Gravada */}
            <Reveal>
              <h3 className="text-base font-black uppercase tracking-[0.2em] mb-3"
                style={{ fontFamily: "Montserrat, sans-serif", color: C.goldText }}
              >
                Metodologia Gravada
              </h3>
              <div className="mb-5" style={{ width: "36px", height: "2px", backgroundColor: C.gold }} />
              <p className="text-base leading-relaxed mb-5" style={{ color: C.muted }}>
                Uma jornada prática organizada como a vida real de um escritório. As aulas são curtas, organizadas por temas e acompanham toda a jornada do cliente, do projeto à obra.
              </p>
              <div className="space-y-2">
                {[
                  { icon: BookOpen, text: "16h de conteúdo gravado em 4 módulos" },
                  { icon: Lock,     text: "12 meses de acesso à plataforma" },
                  { icon: FileText, text: "Materiais, checklists e ferramentas prontas" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3 px-4 py-3"
                    style={{ backgroundColor: C.cream, border: `1px solid ${C.border}` }}
                  >
                    <div className="w-8 h-8 flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: C.dark }}
                    >
                      <Icon className="w-4 h-4" style={{ color: C.gold }} />
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: C.inkLight }}>{text}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            {/* Coluna 2 — Aulas ao Vivo */}
            <Reveal delay={0.1}>
              <h3 className="text-base font-black uppercase tracking-[0.2em] mb-3"
                style={{ fontFamily: "Montserrat, sans-serif", color: C.goldText }}
              >
                Aulas ao Vivo
              </h3>
              <div className="mb-5" style={{ width: "36px", height: "2px", backgroundColor: C.gold }} />
              <p className="text-base leading-relaxed mb-5" style={{ color: C.muted }}>
                Aprendizado em tempo real com as fundadoras e especialistas convidadas.
              </p>
              <ul className="space-y-2 mb-5">
                {[
                  "Plantões de dúvidas mensal",
                  "Dinâmicas em grupo",
                  "Imersão: rotinas na obra",
                  "Aulas ao vivo com especialistas",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2 text-base" style={{ color: C.muted }}>
                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: C.gold }} />
                    {item}
                  </li>
                ))}
              </ul>
              <div className="flex items-center gap-3 px-4 py-3"
                style={{ backgroundColor: C.cream, border: `1px solid ${C.border}` }}
              >
                <div className="w-8 h-8 flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: C.dark }}
                >
                  <Users className="w-4 h-4" style={{ color: C.gold }} />
                </div>
                <p className="text-sm leading-relaxed" style={{ color: C.inkLight }}>
                  1h de mentoria individual com as fundadoras
                </p>
              </div>
            </Reveal>

            {/* Coluna 3 — Comunidade */}
            <Reveal delay={0.15}>
              <h3 className="text-base font-black uppercase tracking-[0.2em] mb-3"
                style={{ fontFamily: "Montserrat, sans-serif", color: C.goldText }}
              >
                Comunidade
              </h3>
              <div className="mb-5" style={{ width: "36px", height: "2px", backgroundColor: C.gold }} />
              <p className="text-sm leading-relaxed mb-4" style={{ color: C.muted }}>
                Acesso à Comunidade da Inovando na sua Obra. Grupo para troca de experiências, fornecedores, materiais, dúvidas, angústias e conquistas.
              </p>
              <p className="text-base leading-relaxed mb-5" style={{ color: C.muted }}>
                Você não vai crescer sozinha. Tenha acesso à experiência de arquitetas vivendo situações reais todos os dias.
              </p>
              <div className="space-y-2">
                {[
                  { icon: MapPin,        text: "Encontro presencial em São Paulo" },
                  { icon: MessageSquare, text: "Suporte e grupo exclusivo de networking" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3 px-4 py-3"
                    style={{ backgroundColor: C.cream, border: `1px solid ${C.border}` }}
                  >
                    <div className="w-8 h-8 flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: C.dark }}
                    >
                      <Icon className="w-4 h-4" style={{ color: C.gold }} />
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: C.inkLight }}>{text}</p>
                  </div>
                ))}
              </div>
            </Reveal>

          </div>

          {/* CTA abaixo dos 3 blocos */}
          <Reveal className="text-center mt-12">
            <a href={checkout}
              className="text-center inline-flex items-center gap-2.5 px-8 py-4 font-bold text-sm tracking-widest uppercase transition-all hover:gap-4 cursor-pointer"
              style={{ backgroundColor: C.green, color: C.white }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
            >
              {black ? "Quero garantir minha vaga" : "Quero meu acesso"}
              <ArrowRight className="w-4 h-4" />
            </a>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          MÓDULOS
      ══════════════════════════════════════════ */}
      <section className="py-24 md:py-32" style={{ backgroundColor: C.cream }}>
        <div className="container mx-auto px-4 md:px-8">
          <Reveal className="text-center mb-16">
            <Label>Conteúdo</Label>
            <h2 className="font-display font-black text-3xl md:text-5xl uppercase leading-[1.0]"
              style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
            >
              Tudo o que você<br className="hidden md:block" /> vai receber
            </h2>
          </Reveal>

          <div className="max-w-3xl mx-auto space-y-2">
            {MODULES.map((mod, i) => (
              <Reveal key={mod.number} delay={i * 0.08}>
                <details className="group" style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}>
                  <summary className="flex items-center gap-0 cursor-pointer list-none select-none overflow-hidden"
                    style={{ color: C.ink }}
                  >
                    <div className="flex-shrink-0 w-16 md:w-20 self-stretch flex items-center justify-center font-display font-black text-3xl md:text-4xl"
                      style={{ fontFamily: "Montserrat, sans-serif", color: black && i % 2 !== 0 ? C.dark : C.white, backgroundColor: i % 2 === 0 ? C.dark : C.gold }}
                    >
                      {mod.number}
                    </div>
                    <div className="flex-1 px-6 py-5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.15em] mb-1" style={{ color: C.muted }}>
                        {mod.tag}
                      </p>
                      <h3 className="font-display font-black text-base md:text-lg uppercase"
                        style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
                      >
                        {mod.title}
                      </h3>
                    </div>
                    <div className="px-5 flex-shrink-0">
                      <ChevronDown className="w-5 h-5 transition-transform group-open:rotate-180" style={{ color: C.muted }} />
                    </div>
                  </summary>
                  <div className="px-6 md:px-8 pb-8 pt-6" style={{ borderTop: `1px solid ${C.border}` }}>
                    <p className="text-base leading-relaxed mb-5" style={{ color: C.muted }}>{mod.desc}</p>
                    <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-2">
                      {mod.items.map((item) => (
                        <li key={item} className="flex items-start gap-3 text-base" style={{ color: C.inkLight }}>
                          <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: C.green }} />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </details>
              </Reveal>
            ))}
          </div>

          <Reveal className="flex flex-col items-center gap-3 mt-10 text-center">
            <p className="text-sm" style={{ color: C.muted }}>
              Tudo isso em um único acesso, pelo valor de uma só obra gerenciada.
            </p>
            <button
              onClick={() => scrollTo("pricing")}
              className="inline-flex items-center gap-2.5 px-8 py-4 font-bold text-sm tracking-widest uppercase transition-all hover:gap-4 cursor-pointer"
              style={{ backgroundColor: C.green, color: C.white }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
            >
              Quero acesso ao currículo completo
              <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          SOBRE NÓS
      ══════════════════════════════════════════ */}
      <section className="py-24 md:py-32" style={{ backgroundColor: C.cream }}>
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-5xl mx-auto">
            <Reveal>
              <div className="grid md:grid-cols-2 gap-12 lg:gap-20 items-center">
                {/* Photo */}
                <div className="relative flex justify-center md:justify-start order-2 md:order-1">
                  {/* Largura fixa no bloco da foto: sem ela o bloco mede zero até a imagem carregar,
                      a seção cresce 447 px no meio da rolagem e o botão do topo para antes do investimento. */}
                  <div className="relative w-full max-w-sm">
                    <div className="absolute -bottom-4 -left-4 w-full h-full"
                      style={{ border: `2px solid ${C.gold}`, zIndex: 0 }}
                    />
                    <img src={imgHeroPhoto} alt="Ingrid Zarza e Fernanda Bradaschia"
                      width={1080} height={1350}
                      className="relative z-10 w-full h-auto max-w-sm mix-blend-multiply" loading="lazy" />
                    {/* Stat badge */}
                    <div className="absolute -top-5 -right-5 z-20 px-4 py-3 shadow-lg"
                      style={{ backgroundColor: C.gold }}
                    >
                      <p className="font-display font-black text-xl text-white" style={black ? { fontFamily: "Montserrat, sans-serif", color: C.dark } : { fontFamily: "Montserrat, sans-serif" }}>
                        +250
                      </p>
                      <p className="text-[9px] uppercase tracking-widest text-white/80" style={black ? { color: "rgba(10,9,8,0.82)" } : undefined}>obras</p>
                    </div>
                  </div>
                </div>

                {/* Text */}
                <div className="order-1 md:order-2 space-y-7">
                  <div>
                    <Label>Quem Somos</Label>
                    <h2 className="font-display font-black text-3xl md:text-4xl uppercase text-center md:text-left leading-tight"
                      style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
                    >
                      Ingrid Zarza &{" "}
                      <br className="hidden md:block" />
                      Fernanda Bradaschia
                    </h2>
                  </div>
                  <div className="space-y-4 text-base leading-relaxed" style={{ color: C.inkLight }}>
                    <p>
                      Fundamos a <strong style={{ color: C.ink }}>INOVANDO ARQUITETURA</strong>, escritório especializado em desenvolvimento e gerenciamento de projetos residenciais e comerciais. Ao longo da nossa trajetória, já concluímos mais de 250 obras. Depois de anos vivendo obras reais, erros, retrabalhos, problemas com fornecedores, clientes difíceis e decisões caras, organizamos a experiência prática que realmente acelera a trajetória de uma arquiteta.
                    </p>
                    <p>
                      Em 2024 criamos a <strong style={{ color: C.ink }}>Mentoria Inovando na Sua Obra</strong> para compartilhar toda essa vivência de forma organizada, prática e acessível. {black ? "Já são mais de 1000 arquitetas impactadas pela nossa metodologia." : "Já são dezenas de alunas impactadas pela nossa metodologia."}
                    </p>
                    <p>
                      Tenha acesso ao repertório que normalmente só vem com o tempo. Pare de improvisar na prática.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-px" style={{ backgroundColor: C.gold }} />
                    <a href="https://www.instagram.com/inovandonasuaobra/"
                      target="_blank" rel="noopener noreferrer"
                      className="text-xs font-bold uppercase tracking-[0.2em] flex items-center gap-2 transition-opacity hover:opacity-70"
                      style={{ color: C.goldText }}
                    >
                      <Instagram className="w-3.5 h-3.5" />
                      @inovandonasuaobra
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal className="flex justify-center mt-10">
            <button
              onClick={() => scrollTo("pricing")}
              className="inline-flex items-center gap-2.5 px-8 py-4 font-bold text-sm tracking-widest uppercase transition-all hover:gap-4 cursor-pointer"
              style={{ backgroundColor: C.green, color: C.white }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
            >
              Aprender com quem vive na obra
              <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          INVESTIMENTO
      ══════════════════════════════════════════ */}
      <section id="pricing" className={black ? "py-16 md:py-24 scroll-mt-3" : "py-16 md:py-24"} style={{ backgroundColor: C.ink, ...gridBg(`rgba(${C.goldRgb},0.05)`, "50px 50px") }}>
        <div className="container mx-auto px-4 md:px-8">
          {/* Black (25/11): banner da cliente no topo do investimento, onde caem todos os botões da página.
              A arte vai inteira em todas as telas, sem recorte nem retoque (pedido do Samuel em 25/11).
              No celular ela ocupa a largura toda da tela para ganhar tamanho. Os bônus também aparecem
              em texto na lista "Tudo que você recebe", legíveis em qualquer tela. */}
          {black && (
            <Reveal className="-mx-4 sm:mx-0 mb-8 md:mb-10">
              <img src={imgBannerBonus1280}
                srcSet={`${imgBannerBonus800} 800w, ${imgBannerBonus1280} 1280w, ${imgBannerBonus} 2081w`}
                sizes="(min-width: 1536px) 1472px, (min-width: 1280px) 1216px, (min-width: 1024px) 960px, (min-width: 768px) 704px, (min-width: 640px) 608px, 100vw"
                width={2081} height={755}
                alt="Black Friday da Mentoria Inovando na Sua Obra: desconto de 40% na mentoria, última turma e 4 bônus exclusivos: lista secreta de fornecedores, um dia com Ingrid e Fernanda nas obras em São Paulo, grupo de estudos de IA na obra e ingresso para a Imersão Rotinas na Obra"
                className="block w-full h-auto sm:rounded-2xl lg:rounded-[24px]"
                loading="lazy"
                decoding="async"
              />
            </Reveal>
          )}
          <Reveal>
            <div className="flex flex-col lg:flex-row overflow-hidden shadow-2xl" style={{ borderRadius: "24px" }}>

              {/* LEFT — headline + urgência */}
              <div className="flex-1 flex flex-col p-8 md:p-12 lg:p-14 gap-6"
                style={{ backgroundColor: C.dark, backgroundImage: gridBg(`rgba(${C.goldRgb},0.06)`, "40px 40px").backgroundImage }}
              >
                <Label light>Investimento</Label>
                <h2 className="font-display font-black uppercase leading-[1.05] text-white"
                  style={{ fontFamily: "Montserrat, sans-serif", fontSize: "clamp(1.8rem, 3vw, 2.6rem)" }}
                >
                  {black ? <>Esta é a <span style={{ color: C.gold }}>última turma</span> da mentoria</> : "Condição exclusiva"}
                </h2>
                <p className="text-base leading-relaxed" style={{ color: black ? "rgba(252,238,225,0.8)" : "rgba(255,255,255,0.55)", maxWidth: black ? "40ch" : "34ch" }}>
                  {black
                    ? `Depois de ${BLACK.prazoLongo} (horário de Brasília), as inscrições fecham e não haverá outra turma. Na Black Arquiteta na Obra, você entra por ${BLACK.parcelas} no cartão ou ${BLACK.avista} à vista, com 4 bônus que só quem entra nesta Black recebe.`
                    : "Pagamento 100% Seguro pela Hotmart."}
                </p>
                <div className="px-4 py-3 text-base font-semibold"
                  style={{ backgroundColor: `rgba(${C.goldRgb},0.12)`, color: C.gold, border: `1px solid rgba(${C.goldRgb},0.25)` }}
                >
                  Uma obra com gerenciamento cobrado paga a mentoria inteira.
                </div>
                {black
                  ? <CountdownTimer key="black" label="A última turma fecha em:" dark target={BLACK_FIM} />
                  : <CountdownTimer key="normal" label="Vagas fecham em:" dark />}
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-center gap-2 text-xs text-center" style={{ color: black ? "rgba(252,238,225,0.74)" : "rgba(255,255,255,0.45)" }}>
                    <Users className="w-3.5 h-3.5 flex-shrink-0" style={{ color: C.gold }} />
                    {black ? "+1000 arquitetas já foram impactadas pela Inovando na Sua Obra" : "Milhares de arquitetas ja transformaram seus resultados com a Mentoria Inovando na Sua Obra"}
                  </div>
                  <div className="flex items-center justify-center gap-2 text-xs" style={{ color: black ? "rgba(252,238,225,0.68)" : "rgba(255,255,255,0.35)" }}>
                    <ShieldCheck className="w-3.5 h-3.5" style={{ color: C.green }} />
                    Pagamento 100% Seguro pela Hotmart · Garantia de 15 dias
                  </div>
                </div>
              </div>

              {/* RIGHT — preço + features + boleto */}
              <div className="flex-1 lg:max-w-[440px] flex flex-col p-8 md:p-12 lg:p-14"
                style={{ backgroundColor: C.white, borderLeft: `1px solid ${C.border}` }}
              >
                {/* Badge + Preço */}
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 self-start"
                    style={black
                      ? { backgroundColor: `rgba(${C.goldRgb},0.2)`, border: `1px solid rgba(${C.goldRgb},0.7)` }
                      : { backgroundColor: "rgba(255,68,68,0.08)", border: "1px solid rgba(255,68,68,0.22)" }}
                  >
                    <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: black ? C.goldText : "#FF4444" }} />
                    <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: black ? C.goldText : "#FF6B6B" }}>
                      {black ? "Última turma · Black Arquiteta na Obra" : "Valor de lançamento"}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-widest" style={{ color: C.muted }}>
                      Seu investimento
                    </p>
                    {black ? (
                      <p className="text-sm" style={{ color: C.muted }}>
                        <span className="line-through">De {BLACK.de}</span> por
                      </p>
                    ) : (
                      <p className="text-sm line-through" style={{ color: C.muted }}>
                        De R$ 3.000,00
                      </p>
                    )}
                    <p className="font-black leading-none"
                      style={{ fontFamily: "Montserrat, sans-serif", fontSize: black ? "clamp(1.5rem, 7.5vw, 2.25rem)" : "clamp(1.8rem, 3.5vw, 2.4rem)", color: C.ink }}
                    >
                      {black ? `${BLACK.parcelas}*` : "10x de R$ 270,00"}
                    </p>
                    <p className="text-sm" style={{ color: black ? C.inkLight : C.muted }}>
                      {black ? `ou ${BLACK.avista} à vista` : "ou R$ 2.700,00 à vista"}
                    </p>
                    {black && (
                      <p className="text-sm font-semibold" style={{ color: C.ink }}>
                        40% de desconto no pagamento à vista.
                      </p>
                    )}
                    <p className="text-xs font-bold uppercase tracking-wide" style={{ color: black ? C.goldText : "#FF6B6B" }}>
                      {black ? `Vagas limitadas · até ${BLACK.prazoLongo}` : "Vagas se esgotando"}
                    </p>
                  </div>
                </div>

                {/* Divider */}
                <div className="my-7 h-px" style={{ backgroundColor: C.border }} />

                {/* Features */}
                <div className="flex-1 space-y-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: C.muted }}>
                    Tudo que você recebe
                  </p>
                  <ul className="space-y-3.5">
                    {inclusos.map((item) => (
                      <li key={item.text} className="flex items-start gap-3 text-base leading-snug" style={{ color: C.inkLight }}>
                        <Check className="w-4 h-4 shrink-0 mt-0.5" style={{ color: C.green }} />
                        {item.text}
                      </li>
                    ))}
                  </ul>
                  {black && (
                    <div className="pt-3 space-y-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: C.goldText }}>
                        Bônus exclusivos desta Black
                      </p>
                      <ul className="space-y-3.5">
                        {BONUS_BLACK.map((b) => (
                          <li key={b} className="flex items-start gap-3 text-base leading-snug" style={{ color: C.inkLight }}>
                            <Gift className="w-4 h-4 shrink-0 mt-0.5" style={{ color: C.goldText }} />
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Divider + CTAs */}
                <div className="mt-7 pt-6 space-y-3" style={{ borderTop: `1px solid ${C.border}` }}>
                  <a href={checkout}
                    className={black
                      ? "flex items-center justify-center gap-2.5 w-full py-4 px-4 text-center font-bold text-sm tracking-widest uppercase transition-all hover:gap-4"
                      : "flex items-center justify-center gap-2.5 w-full py-4 font-bold text-sm tracking-widest uppercase transition-all hover:gap-4"}
                    style={{ backgroundColor: C.green, color: C.white }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
                  >
                    {black ? "Garantir minha vaga na última turma" : "Quero meu acesso agora"}
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  {black ? (
                    <p className="text-xs text-center leading-relaxed" style={{ color: C.inkLight }}>
                      Cartão em até 12x, Pix ou PayPal. *Parcelamento no cartão com acréscimo.
                    </p>
                  ) : (
                    <a href="https://pay.hotmart.com/Y93975016X?off=azkbpgud&bid=1786136104312"
                      target="_blank" rel="noopener noreferrer"
                      className="flex items-center justify-center w-full py-3 text-xs font-bold uppercase tracking-wider transition-colors"
                      style={{ backgroundColor: "rgba(0,0,0,0.05)", color: C.muted, border: `1px solid ${C.border}` }}
                      onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(0,0,0,0.09)")}
                      onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "rgba(0,0,0,0.05)")}
                    >
                      Parcelar no PIX
                    </a>
                  )}
                  <div className="flex items-center justify-center gap-2 text-xs" style={{ color: C.muted }}>
                    <ShieldCheck className="w-3.5 h-3.5" style={{ color: C.green }} />
                    Pagamento 100% Seguro pela Hotmart · Garantia de 15 dias
                  </div>
                </div>
              </div>

            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          WHATSAPP CTA
      ══════════════════════════════════════════ */}
      <section className="py-10 md:py-12" style={{ backgroundColor: C.white }}>
        <div className="container mx-auto px-4 md:px-8">
          <Reveal className="flex flex-col items-center gap-4 text-center">
            <p className="text-base" style={{ color: C.muted }}>
              Ainda tem dúvidas? Fale com a nossa equipe pelo WhatsApp.
            </p>
            <a
              href="https://wa.me/551155717229?text=Ol%C3%A1%2C%20vim%20pelo%20site%20da%20Mentoria%20Inovando%20Na%20Sua%20Obra%20e%20tenho%20algumas%20d%C3%BAvidas%20sobre%20a%20mentoria."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-8 py-3.5 font-bold text-sm tracking-widest uppercase transition-opacity hover:opacity-90"
              style={{ backgroundColor: C.green, color: C.white }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Falar no WhatsApp
            </a>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          GARANTIA
      ══════════════════════════════════════════ */}
      <section className="py-24 md:py-32" style={{ backgroundColor: C.white }}>
        <div className="container mx-auto px-4 md:px-8">
          <div className="max-w-4xl mx-auto">
            <Reveal className="flex flex-col md:flex-row items-center gap-12">
              <div className="flex-1 space-y-6 text-center md:text-left">
                <Label>Risco Zero</Label>
                <h2 className="font-display font-black text-3xl md:text-5xl uppercase leading-tight"
                  style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
                >
                  Garantia incondicional<br /> de 15 dias
                </h2>
                <p className="text-base leading-relaxed" style={{ color: C.inkLight }}>
                  Confiamos tanto no nosso conteúdo que, se por qualquer motivo você não ficar satisfeita nos primeiros 15 dias, devolvemos 100% do seu investimento. Sem perguntas, sem burocracia.
                </p>
                <div className="flex items-center gap-3 justify-center md:justify-start">
                  <ShieldCheck className="w-5 h-5" style={{ color: C.green }} />
                  <span className="text-sm font-bold" style={{ color: C.green }}>
                    Compra 100% segura e protegida
                  </span>
                </div>
              </div>
              <div className="flex-shrink-0 flex justify-center">
                <img src={imgLogoGarantia} alt="Garantia incondicional de 15 dias"
                  className="w-48 md:w-64 object-contain" loading="lazy" />
              </div>
            </Reveal>

            <Reveal className="flex flex-col items-center gap-3 mt-12 text-center">
              <p className="text-sm" style={{ color: C.muted }}>
                Sem risco. Sem perguntas. Seu investimento está protegido.
              </p>
              <a href={checkout}
                className="text-center inline-flex items-center gap-2.5 px-8 py-4 font-bold text-sm tracking-widest uppercase transition-all hover:gap-4"
                style={{ backgroundColor: C.green, color: C.white }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
              >
                Garantir minha vaga agora
                <ArrowRight className="w-4 h-4" />
              </a>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FAQ
      ══════════════════════════════════════════ */}
      <section className="py-24 md:py-32" style={{ backgroundColor: C.cream }}>
        <div className="container mx-auto px-4 md:px-8">
          <Reveal className="text-center mb-14">
            <Label>Dúvidas</Label>
            <h2 className="font-display font-black text-3xl md:text-5xl uppercase leading-[1.0]"
              style={{ fontFamily: "Montserrat, sans-serif", color: C.ink }}
            >
              Perguntas<br className="hidden md:block" /> Frequentes
            </h2>
          </Reveal>

          <Accordion type="single" collapsible className="max-w-2xl mx-auto space-y-2">
            {faqs.map((faq, i) => (
              <Reveal key={i} delay={i * 0.06}>
                <AccordionItem value={`faq-${i}`} className="overflow-hidden"
                  style={{ backgroundColor: C.white, border: `1px solid ${C.border}` }}
                >
                  <AccordionTrigger className="px-6 py-5 text-left text-base font-bold hover:no-underline"
                    style={{ color: C.ink }}
                  >
                    {faq.q}
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-6 text-base leading-relaxed"
                    style={{ color: C.muted }}
                  >
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              </Reveal>
            ))}
          </Accordion>

          <Reveal className="flex flex-col items-center gap-4 mt-14 text-center">
            <p className="text-sm" style={{ color: C.muted }}>
              {black ? `Ainda tem dúvidas? Fale com a gente antes de ${BLACK.prazoCurto}, quando a última turma fecha.` : "Ainda tem dúvidas? Fale com a gente antes de decidir."}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 items-center">
              <a href={checkout}
                className="text-center inline-flex items-center gap-2.5 px-8 py-4 font-bold text-sm tracking-widest uppercase transition-all hover:gap-4"
                style={{ backgroundColor: C.green, color: C.white }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
              >
                Garantir minha vaga
                <ArrowRight className="w-4 h-4" />
              </a>
              <a href="https://wa.me/551155717229?text=Ol%C3%A1%2C%20vim%20pelo%20site%20da%20Mentoria%20Inovando%20Na%20Sua%20Obra%20e%20tenho%20algumas%20d%C3%BAvidas%20sobre%20a%20mentoria."
                target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold hover:underline underline-offset-2"
                style={{ color: C.muted }}
              >
                Prefiro tirar dúvidas no WhatsApp
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ══════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════ */}
      <footer style={{ backgroundColor: C.dark }}>
        <div className="container mx-auto px-4 md:px-8 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 items-start pb-10"
            style={{ borderBottom: `1px solid rgba(255,255,255,0.06)` }}
          >
            <div className="space-y-4">
              <img src={imgLogoClaro} alt="Inovando na Sua Obra"
                className="h-10 object-contain" loading="lazy" />
              <p className="text-xs leading-relaxed" style={{ color: "rgba(255,255,255,0.3)" }}>
                Transformando a gestão de obras de interiores com método, segurança e resultados reais.
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] mb-5" style={{ color: C.gold }}>
                Links
              </p>
              <button onClick={() => scrollTo("pricing")}
                className="block text-xs transition-opacity hover:opacity-70"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                Investimento
              </button>
              <button onClick={() => scrollTo("pricing")}
                className="block text-xs transition-opacity hover:opacity-70"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                Quero me inscrever
              </button>
              {[
                { label: "Materiais para Obra", href: "/materiais" },
                { label: "Instagram", href: "https://www.instagram.com/inovandonasuaobra/" },
                { label: "Termos de Uso", href: "/termos-de-uso" },
                { label: "Política de Privacidade", href: "/politica-de-privacidade" },
              ].map((l) => (
                <a key={l.label} href={l.href}
                  target={l.href.startsWith("http") ? "_blank" : undefined}
                  rel={l.href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="block text-xs transition-opacity hover:opacity-70"
                  style={{ color: "rgba(255,255,255,0.4)" }}
                >
                  {l.label}
                </a>
              ))}
            </div>

            <div className="space-y-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] mb-5" style={{ color: C.gold }}>
                Contato
              </p>
              <a href="https://wa.me/5511955717229" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-xs transition-opacity hover:opacity-70"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                <Phone className="w-3.5 h-3.5" /> (11) 5571-7229
              </a>
              {/* O endereço só é montado no clique: escrito na página, a correspondência avançada automática
                  do pixel da Meta o enviava como e-mail de toda visitante. */}
              <a href="#"
                onClick={(e) => { e.preventDefault(); window.location.href = "mailto:" + ["contato", "inovandonasuaobra.com.br"].join("@"); }}
                className="flex items-center gap-2.5 text-xs transition-opacity hover:opacity-70"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                <Mail className="w-3.5 h-3.5" /> Enviar e-mail
              </a>
              <a href="https://www.instagram.com/inovandonasuaobra/" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-xs transition-opacity hover:opacity-70"
                style={{ color: "rgba(255,255,255,0.4)" }}
              >
                <Instagram className="w-3.5 h-3.5" /> @inovandonasuaobra
              </a>
            </div>
          </div>

          <div className="pt-8 text-center">
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.18)" }}>
              © {new Date().getFullYear()} Inovando na Sua Obra. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>

      {/* ══════════════════════════════════════════
          MOBILE STICKY CTA
      ══════════════════════════════════════════ */}
      <div className={`fixed bottom-0 left-0 right-0 z-50 md:hidden transition-transform duration-300 ${showMobileCTA ? "translate-y-0" : "translate-y-full"}`}
        style={{ backgroundColor: C.dark, borderTop: `1px solid rgba(${C.goldRgb},${black ? "0.45" : "0.25"})`, boxShadow: "0 -8px 32px rgba(0,0,0,0.3)" }}
      >
        <div className="flex items-center justify-between px-5 py-3.5">
          <div>
            <p className="text-[10px] uppercase tracking-wider" style={{ color: black ? C.gold : "rgba(255,255,255,0.4)" }}>{black ? `Última turma · até ${BLACK.prazoCurto}` : "Seu investimento"}</p>
            <p className="font-display font-black text-base text-white" style={{ fontFamily: "Montserrat, sans-serif" }}>
              {black ? BLACK.parcelas : "10x de R$ 270,00"}
            </p>
            <p className="text-[10px] mt-0.5" style={{ color: black ? "rgba(252,238,225,0.72)" : "rgba(255,255,255,0.35)" }}>{black ? `ou ${BLACK.avista} à vista` : "ou R$ 2.700,00 à vista"}</p>
          </div>
          <a href={checkout}
            className="text-center px-6 py-3 text-xs font-black uppercase tracking-widest transition-colors"
            style={{ backgroundColor: C.green, color: C.white }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = C.greenDark)}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = C.green)}
          >
            Garantir Vaga
          </a>
        </div>
      </div>
    </div>
    </PaletaCtx.Provider>
  );
}
