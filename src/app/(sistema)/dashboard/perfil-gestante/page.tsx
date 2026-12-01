import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Baby, CalendarDays, ClipboardList, FilePenLine, HeartPulse, Syringe, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isUuid, logServerFailure } from "@/lib/security/request";
import { ClinicalAccessError } from "@/components/gestantes/clinical-access-error";
import type { ClinicalRecord } from "@/components/cadastro-clinico/types";
import { PatientTimeline } from "@/components/cadastro-clinico/patient-timeline";
import { pendingItems, weeksFromDum, assessVaccine, vaccineStateLabel, alteredExamRecords, examDocumentationLabel } from "@/lib/clinical-pendencies";
import { vaccineDoseLabel, vaccineKey } from "@/lib/vaccine-records";
import { workspaceToday } from "@/lib/workspace-date";
import { gestationalProgress } from "@/lib/gestational-progress";
import styles from "./profile.module.css";
import { CheckLink } from "./check-link";
export const dynamic="force-dynamic";
export const revalidate=0;
export const fetchCache="force-no-store";

const tabs=[["visao-geral","Visão geral"],["identificacao","Identificação"],["gestacao","Gestação"],["consultas","Consultas"],["exames","Exames"],["vacinas","Vacinas"],["historico","Histórico"],["alta","Alta"]] as const;
const labels:Record<string,string>={nao_informado:"Não informado",pendente:"Pendente registrado",solicitado:"Solicitado",agendada:"Agendada",realizado:"Realizado",realizada:"Realizada",resultado_alterado:"Resultado alterado",nao_se_aplica:"Não se aplica",pec:"Importado do PEC",manual:"Registro manual",migracao:"Migrado",pre_natal:"Pré-natal",rotina:"Rotina",puerperio:"Puerpério"};
function val(v:unknown){return v===null||v===undefined||v===""?"Não informado":String(v);}
function date(v:string|null|undefined){if(!v)return "Não informado";const [y,m,d]=v.slice(0,10).split("-");return y&&m&&d?d+"/"+m+"/"+y:"Não informado";}
function Fields({items}:{items:[string,unknown][]}){return <dl className={styles.fields}>{items.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{val(v)}</dd></div>)}</dl>;}
export default async function PatientProfile({searchParams}:{searchParams:Promise<{gestante?:string|string[];aba?:string|string[];modo?:string|string[]}>}){
 const p=await searchParams;const id=typeof p.gestante==="string"?p.gestante:"";
 if(!isUuid(id)||p.modo==="apresentacao"||Array.isArray(p.modo))redirect("/dashboard/gestantes");
 const tab=tabs.some(([k])=>k===p.aba)?String(p.aba):"visao-geral";
 const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:prof,error:profError}=await supabase.from("perfis").select("perfil,status,ativo,cadastro_completo,aprovacao_status,perfil_excluido_em").eq("id",user.id).maybeSingle();
 if(profError||!prof||prof.perfil!=="equipe_ubs"||prof.status!=="ativo"||!prof.ativo||prof.cadastro_completo!==true||prof.aprovacao_status!=="aprovado"||prof.perfil_excluido_em)redirect("/aguardando-aprovacao");
 const {data,error}=await supabase.rpc("profissionais_obter_gestante_clinica_v30",{p_gestante_id:id,p_exibir_identidade:true});
 if(error||!data){logServerFailure("patient-profile-open",error);return <ClinicalAccessError title="Perfil da gestante"/>;}
 const r=data as ClinicalRecord;
 // The clinical observation formerly shown on the list remains accessible only
 // after the same owner-checked RPC, with row-level security and no caching.
 const observationResult=tab==="visao-geral"?await supabase.from("pec_gestantes").select("cenario_acentuado:dados_extras->>Cenário clínico de teste,cenario:dados_extras->>Cenario clinico de teste,observacoes:dados_extras->>Observações,observacao:dados_extras->>Observacao").eq("id",id).eq("profissional_responsavel_id",user.id).maybeSingle():null;
 const extraObservation=observationResult?.data as Record<string,string|null>|null|undefined;
 const observation=extraObservation?["cenario_acentuado","cenario","observacoes","observacao"].map(key=>extraObservation[key]).find(v=>typeof v==="string"&&v.trim()!==""):null;
 const g=r.gestacao,a=r.acompanhamento,i=r.identificacao;
 const today=workspaceToday();
 const weeks=weeksFromDum(g.dum,today,g.igSemanas??g.igEcografiaSemanas);
 const active=!r.alta.ativa&&g.situacao==="gestacao_em_curso"&&!g.dataParto;
 const progress=gestationalProgress(g,today,active);
 const base="/dashboard/perfil-gestante?gestante="+encodeURIComponent(id);
 const edit=(section:string,code?:string,t?:number)=>"/dashboard/cadastro-clinico?gestante="+encodeURIComponent(id)+"&origem=perfil&aba="+section+(code?"&alvo="+encodeURIComponent(code):"")+(t?"&trimestre="+t:"");
 const editTab=["identificacao","gestacao","consultas","exames","vacinas","alta"].includes(tab)?tab:"gestacao";
 const [ec,vc]=(tab==="visao-geral"||tab==="exames")?await Promise.all([supabase.from("config_exames_pre_natal").select("codigo,nome,trimestre,semana_inicio,semana_fim,condicao_aplicacao").eq("ativo",true),supabase.from("config_vacinas_gestante").select("codigo,nome,semana_inicio,semana_fim,condicao_aplicacao").eq("ativo",true)]):[null,null];
 const examConfigs=ec&&!ec.error?(ec.data??[]).map(c=>({codigo:c.codigo,nome:c.nome,trimestre:c.trimestre,semanaInicio:c.semana_inicio,semanaFim:c.semana_fim,condicaoAplicacao:c.condicao_aplicacao})):null;
 const exams=examConfigs?pendingItems(examConfigs,r.exames??[],weeks,"exam",active):null;
 const vaccines=vc&&!vc.error?pendingItems((vc.data??[]).map(c=>({codigo:c.codigo,nome:c.nome,semanaInicio:c.semana_inicio,semanaFim:c.semana_fim,condicaoAplicacao:c.condicao_aplicacao})),r.vacinas??[],weeks,"vaccine",active,{today:workspaceToday(),dum:g.dum}):null;
 const status=r.alta.ativa?"Alta registrada":g.situacao==="puerperio"?"Puerpério":"Pré-natal em andamento";
 return <main className={styles.page}>
   <Link className={styles.back} href="/dashboard/gestantes" prefetch={false}><ArrowLeft size={17}/> Voltar para Minhas gestantes</Link>
   <header className={styles.header}>
     <div className={styles.identity}><div className={styles.avatar}><UserRound size={25}/></div><div><p>GESTÁRIO APS · PERFIL INDIVIDUAL</p><h1>{i.nome||r.codigo||"Gestante"}</h1><small>{r.ubsNome} · Microárea {val(r.microareaCodigo)} · {status}</small></div></div>
     <div className={styles.actions}>
       <Link className={styles.riskAction} href={"/dashboard/classificacao-risco?gestante="+encodeURIComponent(id)} prefetch={false}><HeartPulse size={19} aria-hidden="true"/> Realizar classificação de risco</Link>
       <Link className={styles.secondary} href={edit(editTab)} prefetch={false}><FilePenLine size={17}/> Atualizar ficha</Link>
       <Link className={styles.secondary} href={"/dashboard/resumo-gestante?gestante="+encodeURIComponent(id)} prefetch={false}>Resumo para atendimento</Link>
     </div>
   </header>
   <section className={styles.progressPanel} aria-label="Evolução da gestação">
     <div className={styles.progressHeading}><Baby size={19}/><h2>Evolução da gestação</h2></div>
     <div className={styles.progressMetrics}>
       <div><span>Idade gestacional{progress?.source==="dum"?" atual":""}</span><strong>{progress?progress.label:active?"Não informada":"—"}</strong><small>{progress?progress.trimester+"º trimestre · "+progress.sourceLabel:active?"Conferir DUM ou IG registrada":status}</small></div>
       <div><span><CalendarDays size={15}/> Data provável do parto</span><strong>{date(g.dpp)}</strong><small>DPP registrada na ficha</small></div>
     </div>
     {progress&&<div className={styles.progressScale}>
       <progress className={styles.progressTrack} max={280} value={progress.value} aria-label="Idade gestacional na escala de 40 semanas" aria-valuetext={progress.label+"; "+progress.sourceLabel}/>
       <div className={styles.progressTicks} aria-hidden="true"><span>Início</span><span>20 semanas</span><span>40 semanas</span></div>
       {progress.beyondReference&&<p className={styles.progressNote}>IG registrada acima da referência visual de 40 semanas. Conferir a datação e o acompanhamento.</p>}
       {progress.source!=="dum"&&<p className={styles.progressNote}>A régua usa a última IG informada, sem estimar sua evolução diária quando não há DUM válida.{progress.days===null?" Dias não registrados.":""}</p>}
     </div>}
     {!active&&<p className={styles.progressNote}>Régua de evolução disponível apenas durante o acompanhamento pré-natal ativo.</p>}
   </section>
   <div className={`${styles.metrics} ${styles.progressContext}`}>
    <div><HeartPulse size={19}/><span>Risco registrado</span><strong>{val(g.riscoGestacional)}</strong></div>
    <div><ClipboardList size={19}/><span>Consultas pré-natais</span><strong>{val(a.atendimentosPreNatal)}</strong></div>
   </div>
   <nav className={styles.tabs} aria-label="Seções do perfil">{tabs.map(([key,label])=><Link key={key} aria-current={tab===key?"page":undefined} className={tab===key?styles.selected:undefined} href={base+"&aba="+key} prefetch={false}>{label}</Link>)}</nav>
   <section className={styles.content} aria-label={tabs.find(([k])=>k===tab)?.[1]}>
   {tab==="visao-geral"&&<>
     <h2>Acompanhamento atual</h2>
     <Fields items={[["Última consulta pré-natal",date(a.ultimaConsultaPreNatal)],["Pressão arterial",g.pressaoArterial],["Peso (kg)",g.pesoKg],["Altura (cm)",g.alturaCm],["Visitas no pré-natal",a.visitasPreNatal],["Atendimentos odontológicos",a.atendimentosOdontologicos]]}/>
     {observation&&<><h2>Observação clínica registrada</h2><p className={styles.help}>{observation}</p></>}
     {observationResult?.error&&<p className={styles.help}>Não foi possível consultar a observação clínica neste momento.</p>}
     <h2>Itens para conferência</h2>
     <p className={styles.help}>São alertas documentais, não prescrições nem comprovação oficial do C3. Não informado não significa não realizado.</p>
     {(!exams||!vaccines||weeks===null)?<p>Não foi possível calcular as pendências por fase.</p>:!active?<p>Acompanhamento pré-natal encerrado ou puerpério.</p>:<>
     {exams.length+vaccines.length===0?<p>Nenhum item sugerido por esta regra.</p>:<ul className={styles.rows}>{exams.map(e=><li key={e.codigo+":"+e.trimestre}><span>{e.nome} · {e.trimestre}º trimestre</span><CheckLink href={edit("exames",e.codigo,e.trimestre)}/></li>)}{vaccines.map(v=><li key={v.codigo}><span>{v.nome}</span><CheckLink href={edit("vacinas",v.codigo)}/></li>)}</ul>}
     </>}
   </>}
   {tab==="identificacao"&&<><h2>Identificação e território</h2><Fields items={[["Nome",i.nome],["Nascimento",date(i.dataNascimento)],["Código",r.codigo],["UBS",r.ubsNome],["Microárea",r.microareaCodigo],["CPF",i.cpf],["CNS",i.cns],["Celular",i.telefoneCelular],["Telefone residencial",i.telefoneResidencial],["Telefone de contato",i.telefoneContato],["Rua",i.rua],["Número",i.numero],["Complemento",i.complemento],["Bairro",i.bairro],["Município",i.municipio],["UF",i.uf],["CEP",i.cep],["Sexo",i.sexo],["Identidade de gênero",i.identidadeGenero],["Raça/cor",i.racaCor],["Bolsa Família",i.bolsaFamilia===null?null:i.bolsaFamilia?"Sim":"Não"],["Vigência do benefício",date(i.vigenciaBolsaFamilia)]]}/></>}
   {tab==="gestacao"&&<><h2>Dados gestacionais</h2><Fields items={[["Situação",status],["DUM",date(g.dum)],["Início do pré-natal",date(g.inicioPreNatal)],["DPP",date(g.dpp)],["IG informada",g.igSemanas===null?null:g.igSemanas+"s "+(g.igDias??0)+"d"],["IG pela ecografia",g.igEcografiaSemanas===null?null:g.igEcografiaSemanas+"s "+(g.igEcografiaDias??0)+"d"],["DPP pela ecografia",date(g.dppEcografia)],["Peso (kg)",g.pesoKg],["Altura (cm)",g.alturaCm],["Pressão arterial",g.pressaoArterial],["Data da PA",date(g.dataUltimaPressao)],["Data do peso e altura",date(g.dataUltimoPesoAltura)],["Risco registrado",g.riscoGestacional],["Data do parto",date(g.dataParto)],["Tipo de parto",g.tipoParto]]}/><Link href={"/dashboard/classificacao-risco?gestante="+encodeURIComponent(id)} prefetch={false}>Conferir classificação de risco</Link></>}
   {tab==="consultas"&&<><h2>Consultas e acompanhamento</h2><Fields items={[["Consultas pré-natais",a.atendimentosPreNatal],["Até 12 semanas",a.atendimentosAte12Semanas],["Última consulta",date(a.ultimaConsultaPreNatal)],["Odontologia",a.atendimentosOdontologicos],["Medições de altura uterina",a.medicoesAlturaUterina],["Medições de PA",a.medicoesPressao],["Medições de peso e altura",a.medicoesPesoAltura],["Visitas pré-natais",a.visitasPreNatal],["Visitas puerperais",a.visitasPuerperio],["Atendimentos no puerpério",a.atendimentosPuerperio],["Última consulta puerperal",date(a.ultimaConsultaPuerperio)],["Dias desde atendimento médico",a.diasUltimoAtendimentoMedico],["Dias desde enfermagem",a.diasUltimoAtendimentoEnfermagem],["Dias desde odontologia",a.diasUltimoAtendimentoOdontologico],["Dias desde visita",a.diasUltimaVisita]]}/><h2>Atendimentos individualizados</h2>{!r.consultas?.length&&<p>Nenhum atendimento individualizado registrado. Totais importados não equivalem a eventos datados.</p>}<ul className={styles.rows}>{[...(r.consultas??[])].sort((x,y)=>y.data.localeCompare(x.data)).map((c,index)=><li key={c.id??index}><div><strong>{labels[c.tipo]??c.tipo}</strong><small>{date(c.data)} · {labels[c.origem??""]??"Fonte não informada"}</small>{c.observacao&&<p>{c.observacao}</p>}</div></li>)}</ul></>}
   {tab==="exames"&&<><h2>Exames e acompanhamento por trimestre</h2><p className={styles.help}>{alteredExamRecords(r.exames??[]).length} resultado(s) alterado(s) registrado(s). Conferir seguimento; não significa nova solicitação automática.</p>{!examConfigs&&<p>Não foi possível carregar a lista de referência. Os registros existentes permanecem visíveis.</p>}{[1,2,3].map(t=><section key={t}><h3>{t}º trimestre</h3><ul className={styles.rows}>{(examConfigs??[]).filter(c=>c.trimestre===t).map(c=>{const e=(r.exames??[]).find(x=>x.codigo===c.codigo&&x.trimestre===t);return <li key={c.codigo+":"+t}><div><strong>{c.nome}</strong><small>{examDocumentationLabel(c,examConfigs??[],r.exames??[],weeks,active)}{c.condicaoAplicacao?" · "+c.condicaoAplicacao:""}{e?.origem?" · "+(labels[e.origem]??e.origem):""}</small>{e&&<><p>Solicitação: {date(e.dataSolicitacao)} · Realização: {date(e.dataRealizacao)}</p>{e.resultado&&<p>Resultado: {e.resultado}</p>}{e.observacao&&<p>{e.observacao}</p>}</>}</div><CheckLink href={edit("exames",c.codigo,t)}/></li>})}{(r.exames??[]).filter(e=>e.trimestre===t&&!(examConfigs??[]).some(c=>c.codigo===e.codigo&&c.trimestre===t)).map(e=><li key={e.id??e.codigo+":"+t}><div><strong>{e.nome}</strong><small>{labels[e.status]??e.status} · Registro anterior</small><p>Solicitação: {date(e.dataSolicitacao)} · Realização: {date(e.dataRealizacao)}</p>{e.resultado&&<p>Resultado: {e.resultado}</p>}{e.observacao&&<p>{e.observacao}</p>}</div></li>)}</ul></section>)}</>}
   {tab==="vacinas"&&<><h2><Syringe size={19}/> Registros vacinais</h2><p className={styles.help}>Esquemas avaliados como apoio documental, com datas de referência e conferência profissional. Não constituem indicação automática de aplicação.</p>{["hepatite_b","dt","dtpa","influenza","covid_19","vvsr"].map(code=>{const p=assessVaccine(r.vacinas??[],code,weeks,active,{today:workspaceToday(),dum:g.dum});return <div className={styles.scheme} key={code}><strong>{code==="dt"?"Difteria e tétano (dT/dTpa)":code==="dtpa"?"dTpa da gestação atual":code==="hepatite_b"?"Hepatite B":code==="influenza"?"Influenza — temporada":code==="covid_19"?"Covid-19":"VVSR"}</strong><span>{p.count}/{["dt","hepatite_b"].includes(code)?3:1} · {vaccineStateLabel[p.state]}</span><small>{p.message}{p.nextRecommended?" Referência recomendada: "+date(p.nextRecommended)+" · mínima: "+date(p.nextMinimum):""}</small></div>})}{!(r.vacinas??[]).length&&<p>Nenhum registro vacinal disponível.</p>}<ul className={styles.rows}>{(r.vacinas??[]).map(v=><li key={v.id??vaccineKey(v)}><div><strong>{v.nome} · {vaccineDoseLabel(v.dose)}</strong><small>{labels[v.status]??v.status} · {labels[v.origem??""]??"Fonte não informada"}</small><p>Aplicação: {date(v.dataAplicacao)} · Lote: {val(v.lote)} · Unidade: {val(v.unidadeAplicadora)}</p>{v.observacao&&<p>{v.observacao}</p>}</div></li>)}</ul></>}
   {tab==="historico"&&<><h2>Histórico cronológico</h2><PatientTimeline record={r} expanded/></>}
   {tab==="alta"&&<><h2>Puerpério e alta do acompanhamento</h2><Fields items={[["Situação",status],["Data do parto",date(g.dataParto)],["Tipo de parto",g.tipoParto],["Consultas puerperais",a.atendimentosPuerperio],["Última consulta puerperal",date(a.ultimaConsultaPuerperio)],["Visitas puerperais",a.visitasPuerperio],["Alta registrada",r.alta.ativa?"Sim":"Não"],["Data da alta",date(r.alta.data)],["Motivo",r.alta.motivo],["Situação final",r.alta.situacaoFinal],["Observação",r.alta.observacao]]}/></>}
   </section>
   <footer className={styles.help}>Dados protegidos, de uso exclusivo da profissional responsável. O Gestário APS complementa o prontuário oficial, sem substituí-lo.</footer>
 </main>;
}
