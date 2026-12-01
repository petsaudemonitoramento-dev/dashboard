"use client";

import Link from "next/link";
import {
  CalendarDays,
  ArrowRight,
  ClipboardList,
  Eye,
  EyeOff,
  HeartPulse,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
  UserRound,
} from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import styles from "./gestantes.module.css";

export type GestanteCardData = {
  id: string;
  codigo: string;
  nomeVisual: string;
  ubsNome: string;
  microarea: string | null;
  idadeAnos: number | null;
  risco: string | null;
  igSemanas: number | null;
  igDias: number | null;
  dpp: string | null;
  consultas?: number | null;
  consultasAte12Semanas?: number | null;
  ultimaConsulta: string | null;
  atendimentosOdontologicos?: number | null;
  dtpa?: string | null;
  pressaoArterial?: string | null;
  pesoKg?: number | null;
  alturaCm?: number | null;
  visitasPreNatal?: number | null;
  diasUltimaVisita?: number | null;
  exames?: {
    hivPrimeiro: string | null;
    sifilisPrimeiro: string | null;
    hepatiteBPrimeiro: string | null;
    hepatiteCPrimeiro: string | null;
    hivTerceiro: string | null;
    sifilisTerceiro: string | null;
  };
  observacao?: string | null;
  altaAtiva: boolean;
  altaData: string | null;
  altaMotivo: string | null;
  pendencias: number | null;
  atualizadoEm?: string;
  proximoAtendimento?: string | null;
  agendaConsultada?: boolean;
};

type Props = {
  gestantes: GestanteCardData[];
  presentationMode: boolean;
  canShowIdentity: boolean;
};

type RiskTone = "high" | "intermediate" | "habitual" | "neutral";
type StatusFilter = "ativas" | "altas" | "revisao" | "todas";
type Organization = "atendimento" | "mes" | "todas";
import { consultationPeriod, periodLabel } from "@/lib/gestantes-period";
import { historicalDppNeedsReview } from "@/lib/validation/civil-date";

function normalize(value: string | null | undefined): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function riskTone(value: string | null): RiskTone {
  const normalized = normalize(value);

  if (normalized.includes("alto")) {
    return "high";
  }

  if (
    normalized.includes("inter") ||
    normalized.includes("medio") ||
    normalized.includes("moder")
  ) {
    return "intermediate";
  }

  if (
    normalized.includes("habit") ||
    normalized.includes("baixo")
  ) {
    return "habitual";
  }

  return "neutral";
}

function formatDate(value: string | null): string {
  if (!value) {
    return "Não informado";
  }

  const date=new Date(`${value}T12:00:00`);
  return Number.isNaN(date.getTime())?"Não informado":new Intl.DateTimeFormat("pt-BR").format(date);
}

function ActiveCard({
  gestante,
  presentationMode,
  onMoveToTrash,
}: {
  gestante: GestanteCardData;
  presentationMode: boolean;
  onMoveToTrash: (gestante: GestanteCardData) => void;
}) {
  const tone = riskTone(gestante.risco);
  const riskLabel = { high: "Alto risco", intermediate: "Risco intermediário", habitual: "Risco habitual", neutral: "Risco não informado" }[tone];
  const ig = gestante.igSemanas === null
    ? "Não informada"
    : `${gestante.igSemanas}s${gestante.igDias===null?"":` ${gestante.igDias}d`}`;
  const profileHref = `/dashboard/perfil-gestante?gestante=${encodeURIComponent(gestante.id)}`;
  const needsHistoricalReview = historicalDppNeedsReview(gestante.dpp);
  const pendingLabel = gestante.pendencias === null
    ? "Pendências não calculadas"
    : gestante.pendencias === 0
      ? "Nenhum item sugerido"
      : `${gestante.pendencias} ${gestante.pendencias===1?"item":"itens"} para conferir`;
  return (
    <article className={`${styles.card} ${styles.compactCard} ${styles[`risk_${tone}`]}`}>
      <div className={styles.riskLine} aria-hidden="true" />
      <header className={styles.cardHeader}>
        <div className={styles.avatar}><UserRound size={22}/></div>
        <div className={styles.identity}>
          <h2>{presentationMode?gestante.nomeVisual:<Link className={styles.profileName} href={profileHref} prefetch={false}>{gestante.nomeVisual}</Link>}</h2>
          <span>{presentationMode?gestante.codigo:`${gestante.idadeAnos===null?"Idade não informada":gestante.idadeAnos+" anos"} · Microárea ${gestante.microarea??"não vinculada"}`}</span>
        </div>
        {!presentationMode&&<button aria-label={`Mover ${gestante.nomeVisual} para a lixeira`} className={styles.trashIconButton} onClick={()=>onMoveToTrash(gestante)} title="Mover para a lixeira" type="button"><Trash2 size={16}/></button>}
      </header>
      <div className={styles.compactBody}>
        <div className={styles.compactMeta}>
          <span className={`${styles.riskBadge} ${styles[`badge_${tone}`]}`}>{riskLabel}</span>
          {!presentationMode&&<small>{gestante.codigo}</small>}
        </div>
        <dl className={styles.compactMetrics}>
          <div><dt>Idade gestacional</dt><dd>{ig}</dd></div>
          <div><dt>DPP</dt><dd>{formatDate(gestante.dpp)}</dd></div>
        </dl>
        {needsHistoricalReview && <p role="note">DPP há mais de 2 anos. Revise a situação do acompanhamento; não foi registrada alta automaticamente.</p>}
        {presentationMode?<div className={styles.compactPending}><ClipboardList size={17}/><span>{pendingLabel}</span></div>:<Link className={`${styles.compactPending} ${gestante.pendencias===0?styles.pendingNeutral:""}`} href={profileHref} prefetch={false} aria-label={`${pendingLabel} de ${gestante.nomeVisual}. Abrir perfil.`}><ClipboardList size={17}/><span>{pendingLabel}</span><ArrowRight size={15}/></Link>}
        {!presentationMode&&gestante.agendaConsultada&&gestante.proximoAtendimento&&<div className={styles.compactVisit}><CalendarDays size={16}/><span>Próxima consulta: <strong>{formatDate(gestante.proximoAtendimento)}</strong></span></div>}
      </div>
      {!presentationMode&&<footer className={styles.compactFooter}><Link href={profileHref} prefetch={false} className={styles.primaryAction} aria-label={`Ver perfil de ${gestante.nomeVisual}`}>Ver perfil completo <ArrowRight size={17}/></Link></footer>}
    </article>
  );
}

function DischargedCard({
  gestante,
  presentationMode,
}: {
  gestante: GestanteCardData;
  presentationMode: boolean;
}) {
  return (
    <article className={styles.dischargedCard}>
      <span className={styles.dischargedIcon}>
        <ShieldCheck size={20} />
      </span>

      <div className={styles.dischargedIdentity}>
        <strong>{gestante.nomeVisual}</strong>
        <small>
          {gestante.codigo} · Microárea{" "}
          {gestante.microarea ?? "não vinculada"}
        </small>
      </div>

      <div className={styles.dischargedMeta}>
        <span>Alta em {formatDate(gestante.altaData)}</span>
        <small>
          {gestante.altaMotivo
            ? gestante.altaMotivo.replaceAll("_", " ")
            : "Motivo não informado"}
        </small>
      </div>

      {!presentationMode && (
        <Link
          href={`/dashboard/perfil-gestante?gestante=${encodeURIComponent(gestante.id)}&aba=historico`} prefetch={false}
        >
          Ver perfil e histórico
        </Link>
      )}
    </article>
  );
}

export function GestantesGrid({
  gestantes,
  presentationMode,
  canShowIdentity,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const [currentSearch, setCurrentSearch] = useState("");
  const [pagination,setPagination]=useState({key:"",page:1});
  const [organization,setOrganization] = useState<Organization>("atendimento");
  const [year,setYear] = useState("todos");
  const [month,setMonth] = useState("todos");
  const years = useMemo(()=>[...new Set(gestantes.map(g=>consultationPeriod(g.ultimaConsulta)?.slice(0,4)).filter((v):v is string=>Boolean(v)))].sort().reverse(),[gestantes]);
  const [currentRisk, setCurrentRisk] = useState("todos");
  const [currentMicroarea, setCurrentMicroarea] = useState("todas");
  const [statusFilter, setStatusFilter] =
    useState<StatusFilter>("ativas");
  const historicalReviewIds = useMemo(() => new Set(gestantes.filter(g => !g.altaAtiva && historicalDppNeedsReview(g.dpp)).map(g => g.id)), [gestantes]);
  const [trashTarget, setTrashTarget] =
    useState<GestanteCardData | null>(null);
  const [trashError, setTrashError] = useState<string | null>(null);
  const [trashSubmitting, setTrashSubmitting] = useState(false);

  const microareas = useMemo(
    () =>
      [...new Set(gestantes.map((item) => item.microarea).filter(Boolean))]
        .map(String)
        .sort((a, b) =>
          a.localeCompare(b, "pt-BR", { numeric: true })
        ),
    [gestantes]
  );

  const filtered = useMemo(() => {
    const query = normalize(currentSearch.trim());

    return gestantes.filter((gestante) => {
      const matchesSearch =
        !query ||
        normalize(gestante.nomeVisual).includes(query) ||
        normalize(gestante.codigo).includes(query);

      const matchesRisk =
        currentRisk === "todos" ||
        riskTone(gestante.risco) === currentRisk;

      const matchesMicroarea =
        currentMicroarea === "todas" ||
        gestante.microarea === currentMicroarea;

      const matchesStatus =
        statusFilter === "todas" ||
        (statusFilter === "altas"
          ? gestante.altaAtiva
          : statusFilter === "revisao"
            ? historicalReviewIds.has(gestante.id)
            : !gestante.altaAtiva && !historicalReviewIds.has(gestante.id));

      const period=consultationPeriod(gestante.ultimaConsulta);
      const matchesPeriod=(year==="todos"|| (year==="sem-data"?!period:period?.startsWith(year+"-"))) && (month==="todos"||period?.slice(5,7)===month);
      return (
        matchesPeriod && matchesSearch &&
        matchesRisk &&
        matchesMicroarea &&
        matchesStatus
      );
    }).sort((a,b)=>organization==="todas"?a.nomeVisual.localeCompare(b.nomeVisual,"pt-BR")||a.codigo.localeCompare(b.codigo): (b.ultimaConsulta??"").localeCompare(a.ultimaConsulta??"")||a.nomeVisual.localeCompare(b.nomeVisual,"pt-BR"));
  }, [
    organization,year,month,gestantes,
    currentMicroarea,
    currentRisk,
    currentSearch,
    statusFilter, historicalReviewIds,
  ]);

  const pageSize=12;
  const filterKey=JSON.stringify([currentSearch,currentRisk,currentMicroarea,statusFilter,organization,year,month]);
  const pages=Math.max(1,Math.ceil(filtered.length/pageSize));
  const page=Math.min(pages,pagination.key===filterKey?pagination.page:1);
  const paged=filtered.slice((page-1)*pageSize,page*pageSize);
  const activeGestantes = paged.filter(
    (gestante) => !gestante.altaAtiva
  );
  const dischargedGestantes = paged.filter(
    (gestante) => gestante.altaAtiva
  );

  const groups = (()=>{
    const map=new Map<string,GestanteCardData[]>();
    for(const g of paged.filter(g=>!g.altaAtiva)){
      const key=organization==="mes"?(consultationPeriod(g.ultimaConsulta)??"sem-data"):"todas";
      map.set(key,[...(map.get(key)??[]),g]);
    }
    return [...map.entries()];
  })();

  async function confirmMoveToTrash() {
    if (!trashTarget) return;

    setTrashSubmitting(true);
    setTrashError(null);

    try {
      const response = await fetch("/api/gestantes/lixeira", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "trash",
          gestanteId: trashTarget.id,
        }),
      });
      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.error ?? "Não foi possível mover para a lixeira.");
      }

      setTrashTarget(null);
      router.refresh();
    } catch (error) {
      setTrashError(
        error instanceof Error
          ? error.message
          : "Não foi possível mover para a lixeira."
      );
    } finally {
      setTrashSubmitting(false);
    }
  }

  function togglePresentationMode() {
    const params = new URLSearchParams(searchParams.toString());

    if (presentationMode) {
      params.delete("modo");
    } else {
      params.set("modo", "apresentacao");
    }

    const query = params.toString();

    startTransition(() => {
      router.replace(query ? `${pathname}?${query}` : pathname, {
        scroll: false,
      });
    });
  }

  return (
    <section className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.organizeBar}>
          <div className={styles.organizeTabs} role="group" aria-label="Organização das gestantes">
            {([["atendimento","Por atendimento"],["mes","Por mês"],["todas","Todas as gestantes"]] as const).map(([value,label])=><button key={value} type="button" aria-pressed={organization===value} onClick={()=>{setOrganization(value);if(value==="todas"){setYear("todos");setMonth("todos");setStatusFilter("todas")}}}>{label}</button>)}
          </div>
          <span className={styles.periodHint}>{organization==="todas"?"Ordem alfabética":"Referência: última consulta pré-natal registrada"}</span>
        </div>
        <div className={styles.filters}>
          <label className={styles.searchBox}>
            <Search size={18} />
            <input
              aria-label="Buscar gestante"
              type="search"
              value={currentSearch}
              placeholder={
                presentationMode
                  ? "Buscar pelo código..."
                  : "Buscar por nome ou código..."
              }
              onChange={(event) => setCurrentSearch(event.target.value)}
            />
          </label>

          <select
            aria-label="Filtrar por situação"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
          >
            <option value="ativas">Gestantes ativas</option>
            <option value="altas">Com alta</option>
            <option value="revisao">Revisar situação histórica</option>
            <option value="todas">Todas as situações</option>
          </select>

          <select
            aria-label="Filtrar por risco"
            value={currentRisk}
            onChange={(event) => setCurrentRisk(event.target.value)}
          >
            <option value="todos">Todos os riscos</option>
            <option value="high">Alto risco</option>
            <option value="intermediate">Intermediário</option>
            <option value="habitual">Habitual</option>
            <option value="neutral">Não informado</option>
          </select>

          <select
            aria-label="Filtrar por microárea"
            value={currentMicroarea}
            onChange={(event) =>
              setCurrentMicroarea(event.target.value)
            }
          >
            <option value="todas">Todas as microáreas</option>
            {microareas.map((microarea) => (
              <option value={microarea} key={microarea}>
                Microárea {microarea}
              </option>
            ))}
          </select>
          <select aria-label="Ano da última consulta" value={year} onChange={e=>{setYear(e.target.value);setMonth("todos")}}>
            <option value="todos">Todos os anos</option>
            {years.map(y=><option value={y} key={y}>{y}</option>)}
            <option value="sem-data">Sem consulta registrada</option>
          </select>
          <select aria-label="Mês da última consulta" value={month} disabled={year==="sem-data"} onChange={e=>setMonth(e.target.value)}>
            <option value="todos">Todos os meses</option>
            {Array.from({length:12},(_,i)=>String(i+1).padStart(2,"0")).map(m=><option key={m} value={m}>{new Intl.DateTimeFormat("pt-BR",{month:"long",timeZone:"UTC"}).format(new Date("2026-"+m+"-01T12:00:00Z"))}</option>)}
          </select>
        </div>

        <div className={styles.toolbarActions}>
          {!presentationMode && (
            <Link
              href="/dashboard/cadastro-clinico"
              className={styles.newButton}
            >
              <Plus size={17} />
              Nova gestante
            </Link>
          )}

          <button
            type="button"
            className={`${styles.presentationToggle} ${
              presentationMode ? styles.presentationActive : ""
            }`}
            onClick={togglePresentationMode}
            disabled={!canShowIdentity || isPending}
            aria-pressed={presentationMode}
          >
            <span className={styles.toggleIcon}>
              {presentationMode ? <EyeOff size={18} /> : <Eye size={18} />}
            </span>
            <span>
              <strong>Modo apresentação</strong>
              <small>
                {presentationMode
                  ? "Nomes ocultos"
                  : "Nomes visíveis para atendimento"}
              </small>
            </span>
            <span className={styles.switch} aria-hidden="true">
              <i />
            </span>
          </button>
        </div>
      </div>

      <div
        className={`${styles.privacyNotice} ${
          presentationMode ? styles.privacyPresentation : ""
        }`}
      >
        <ShieldCheck size={19} />
        <p>
          {presentationMode
            ? "Modo apresentação ativo: os nomes não foram descriptografados nesta página e as ações assistenciais ficaram ocultas."
            : "Modo assistencial: nomes visíveis somente para o perfil autorizado e para a UBS vinculada."}
        </p>
      </div>

      {historicalReviewIds.size > 0 && <div className={styles.privacyNotice}>
        <CalendarDays size={19} />
        <p><strong>{historicalReviewIds.size} ficha(s) com DPP há mais de 2 anos.</strong> Revise a situação antes de classificar como acompanhamento ativo. Nenhuma alta ou exclusão foi realizada. <button type="button" onClick={() => {setStatusFilter("revisao");setYear("todos");setMonth("todos");setCurrentSearch("");setCurrentRisk("todos");setCurrentMicroarea("todas");}}>Ver fichas para revisão</button></p>
      </div>}
      <div
        className={styles.resultLine}
        role="status"
        aria-live="polite"
      >
        <strong>{filtered.length}</strong>
        <span>
          {filtered.length === 1
            ? "gestante encontrada"
            : "gestantes encontradas"}
        </span>
      </div>

      {activeGestantes.length > 0 && groups.map(([period,items])=>(
        <section key={period} className={styles.periodGroup} aria-label={period==="todas"?(statusFilter==="revisao"?"Fichas para revisão": "Fichas sem alta"):periodLabel(period)}>
          {organization==="mes"&&<h2 className={styles.periodTitle}>{periodLabel(period)} <small>{items.length} ficha{items.length===1?"":"s"}</small></h2>}
          <div className={styles.grid}>{items.map(gestante=><ActiveCard gestante={gestante} onMoveToTrash={setTrashTarget} presentationMode={presentationMode} key={gestante.id}/>)}</div>
        </section>
      ))}

      {dischargedGestantes.length > 0 && (
        <section className={styles.dischargedSection}>
          <div className={styles.dischargedHeading}>
            <ShieldCheck size={18} />
            <span>
              <strong>Gestantes com alta</strong>
              <small>Cards compactos e histórico preservado</small>
            </span>
          </div>

          <div className={styles.dischargedGrid}>
            {dischargedGestantes.map((gestante) => (
              <DischargedCard
                gestante={gestante}
                presentationMode={presentationMode}
                key={gestante.id}
              />
            ))}
          </div>
        </section>
      )}

      {pages>1&&<nav className={styles.pagination} aria-label="Paginação das gestantes">
        <button type="button" disabled={page<=1} onClick={()=>setPagination({key:filterKey,page:page-1})}>Anterior</button>
        <span>Página {page} de {pages} · {filtered.length} fichas</span>
        <button type="button" disabled={page>=pages} onClick={()=>setPagination({key:filterKey,page:page+1})}>Próxima</button>
      </nav>}
      {filtered.length === 0 && (
        <div className={styles.emptyState}>
          <UserRound size={30} />
          <strong>Nenhuma gestante encontrada</strong>
          <span>Revise os filtros ou faça um cadastro manual.</span>
        </div>
      )}


      {trashTarget && (
        <div className={styles.modalBackdrop} role="presentation">
          <section
            aria-labelledby="trash-dialog-title"
            aria-modal="true"
            className={styles.modalCard}
            role="dialog"
          >
            <button
              aria-label="Fechar"
              className={styles.modalClose}
              disabled={trashSubmitting}
              onClick={() => setTrashTarget(null)}
              type="button"
            >
              <X size={18} />
            </button>

            <div className={styles.modalIcon}>
              <Trash2 size={23} />
            </div>
            <h2 id="trash-dialog-title">Mover gestante para a lixeira?</h2>
            <p>
              <strong>{trashTarget.nomeVisual}</strong> deixará imediatamente
              de aparecer entre as gestantes ativas e de contar nos gráficos.
            </p>
            <div className={styles.modalNotice}>
              O cadastro ficará na aba <strong>Lixeira</strong> e poderá ser
              restaurado durante 10 dias. Depois desse prazo, os dados serão
              excluídos definitivamente do banco.
            </div>

            {trashError && (
              <div
                className={styles.modalError}
                role="alert"
                aria-live="assertive"
              >
                {trashError}
              </div>
            )}

            <div className={styles.modalActions}>
              <button
                className={styles.modalCancel}
                disabled={trashSubmitting}
                onClick={() => setTrashTarget(null)}
                type="button"
              >
                Cancelar
              </button>
              <button
                className={styles.modalDanger}
                disabled={trashSubmitting}
                onClick={confirmMoveToTrash}
                type="button"
              >
                <Trash2 size={17} />
                {trashSubmitting ? "Movendo..." : "Mover para lixeira"}
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}
