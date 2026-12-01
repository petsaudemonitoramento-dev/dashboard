// Suggested documentation checks, never a clinical order or official C3 score.
export type PendingConfig = { codigo: string; nome: string; semanaInicio: number | null; semanaFim?: number | null; condicaoAplicacao: string | null; trimestre?: number };
export type Entry = { codigo: string; trimestre?: number; status: string; dose?: string; dataAplicacao?: string|null; data_aplicacao?: string|null; observacao?: string|null; origem?: string|null };
export type ClinicalContext = {today:string; dum?:string|null};
export const HISTORY_COMPLETE = "historico_esquema_completo";
const doseSlots = new Set(["dose_1","dose_2","dose_3"]);
const DAY=86400000;
function utcDate(value:string|null|undefined):number|null {
  if(!value||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
  const n=Date.parse(value+"T00:00:00Z");
  return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value?n:null;
}
const iso=(n:number)=>new Date(n).toISOString().slice(0,10);
function months(n:number,offset:number):number {
  const d=new Date(n), day=d.getUTCDate();
  d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth()+offset);
  const end=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
  d.setUTCDate(Math.min(day,end));return d.getTime();
}
function doseDate(e:Entry){return utcDate(e.dataAplicacao??e.data_aplicacao);}
export type VaccineAssessment={state:"complete"|"review"|"planned"|"due"|"scheduled"|"not_applicable";count:number;message:string;nextRecommended?:string;nextMinimum?:string};
export const vaccineStateLabel:Record<VaccineAssessment["state"],string>={complete:"Documentação compatível",review:"Conferir histórico ou registro",planned:"Prevista / aguardar intervalo",due:"Prazo de referência atingido",scheduled:"Agendada",not_applicable:"Não se aplica / fora da fase"};
export function assessVaccine(entries:Entry[],code:string,weeks:number|null,active:boolean,ctx:ClinicalContext):VaccineAssessment {
  const result=(state:VaccineAssessment["state"],count:number,message:string,dates?:{nextRecommended:string;nextMinimum:string}):VaccineAssessment=>({state,count,message,...dates});
  const now=utcDate(ctx.today),dum=utcDate(ctx.dum);
  const current=entries.filter(v=>v.codigo===code);
  if(code==="influenza"){
    if(!active)return result("not_applicable",0,"Conferir vacinação no puerpério, se necessário, até 45 dias após o parto.");
    const r=current.find(v=>v.dose==="dose_temporada_atual");
    if(r?.status==="nao_se_aplica")return result("not_applicable",0,"Situação registrada pela profissional.");
    if(r?.status==="agendada")return result("scheduled",0,"Conferir agendamento da vacina da temporada.");
    if(r?.status==="realizada"&&doseDate(r)!==null&&now!==null&&doseDate(r)!<=now&&r.observacao?.trim()&&r.origem==="manual")return result("complete",1,"Vacina da temporada confirmada documentalmente pela profissional. Conferir calendário local.");
    return result("review",0,"Conferir vacina da temporada vigente. Registro de outro ano ou sem identificação da temporada não confirma a situação atual.");
  }
  if(code==="covid_19"){
    const r=current.find(v=>v.dose==="dose_gestacao_atual");
    const prior=current.filter(v=>v.dose==="ultima_dose_anterior"&&v.status==="realizada");
    const previous=prior.length===1?doseDate(prior[0]):null;
    if(r?.status==="nao_se_aplica")return result("not_applicable",0,"Situação registrada pela profissional.");
    if(r?.status==="realizada"){
      const d=doseDate(r);
      if(d===null||now===null||dum===null||d<dum||d>now||(previous!==null&&d<months(previous,6)))return result("review",0,"Conferir vínculo com a gestação atual e intervalo mínimo de 6 meses da última dose; não presumir reaplicação.");
      return result("complete",1,"Aplicação registrada nesta gestação. Conferir histórico anterior e intervalo mínimo de 6 meses.");
    }
    if(!active)return result("not_applicable",0,"Conferir calendário e situação vacinal no puerpério.");
    if(r?.status==="agendada")return result("scheduled",0,"Conferir agendamento e intervalo mínimo.");
    if(previous!==null&&now!==null&&previous<=now&&now<months(previous,6)){
      const date=iso(months(previous,6));
      return result("planned",0,"Intervalo de referência de 6 meses ainda não atingido.",{nextRecommended:date,nextMinimum:date});
    }
    return result("review",0,"Conferir dose da gestação atual e intervalo de 6 meses da última dose; dados ausentes não autorizam aplicação automática.");
  }
  if(code==="vvsr"){
    const r=current.find(v=>v.dose==="dose_gestacao_atual");
    if(r?.status==="realizada"){
      const d=doseDate(r);
      if(d!==null&&now!==null&&dum!==null&&d<=now&&d>=dum+196*DAY)return result("complete",1,"Aplicação datada a partir da 28ª semana pela DUM. Conferir evidência.");
      return result("review",0,"Conferir data e gestação de referência. Se aplicada antes da 28ª semana, não presumir necessidade de nova dose.");
    }
    if(r?.status==="nao_se_aplica"||!active)return result("not_applicable",0,"Fora da fase ou situação registrada pela profissional.");
    if(weeks===null||weeks<28)return result("planned",0,"Conferir VVSR a partir da 28ª semana.");
    if(r?.status==="agendada")return result("scheduled",0,"Conferir agendamento.");
    return result("review",0,"Conferir registro de VVSR desta gestação.");
  }
  if(code==="dtpa"){
    const records=current.filter(v=>v.dose==="dose_gestacao_atual");
    if(records.length>1)return result("review",0,"Há registros conflitantes de dTpa na gestação atual.");
    const r=records[0];
    if(r?.status==="realizada"){
      const d=doseDate(r);
      if(d!==null&&now!==null&&dum!==null&&d<=now&&d>=dum+140*DAY)
        return result("complete",1,"Aplicação datada a partir da 20ª semana pela DUM. Conferir evidência no prontuário.");
      return result("review",0,"Conferir data da dTpa e vínculo com a gestação atual; não presumir nova aplicação.");
    }
    if(r?.status==="nao_se_aplica")return result("not_applicable",0,"Situação registrada pela profissional.");
    if(!active)return result("not_applicable",0,"Avaliar acompanhamento puerperal separadamente.");
    if(weeks===null||weeks<20)return result("planned",0,"Conferir dTpa a partir da 20ª semana desta gestação.");
    if(r?.status==="agendada")return result("scheduled",0,"Aplicação agendada; conferir comparecimento.");
    if(current.some(v=>v.status==="realizada"))return result("review",0,"Há registro de dTpa sem confirmação de que pertence a esta gestação.");
    return result("review",0,"Conferir dTpa da gestação atual e intervalo quando integra o esquema básico.");
  }
  if(!["dt","hepatite_b"].includes(code))return result("review",0,"Conferir histórico e indicação conforme calendário vigente.");
  const history=current.filter(v=>v.dose===HISTORY_COMPLETE&&v.status==="realizada");
  const numbered=current.filter(v=>doseSlots.has(v.dose??"")&&v.status==="realizada");
  const legacy=current.some(v=>v.dose!==HISTORY_COMPLETE&&!doseSlots.has(v.dose??"")&&v.status==="realizada");
  if(history.length===1&&history[0].origem==="manual"&&history[0].observacao?.trim())return result("complete",3,"Esquema anterior completo confirmado pela profissional; não somar novamente doses individuais.");
  if(history.length||now===null)return result("review",0,"Conferir confirmação do histórico e datas disponíveis.");
  const dtpa=code==="dt"?entries.filter(v=>v.codigo==="dtpa"&&v.dose==="dose_gestacao_atual"&&v.status==="realizada"):[];
  const qualified=dtpa.length===1&&assessVaccine(entries,"dtpa",weeks,active,ctx).state==="complete"?dtpa:[];
  // A documented complete dT series remains complete when a separate dTpa
  // booster is recorded in the current pregnancy. Do not sum it as a fourth dose.
  const basicDays=numbered.map(doseDate);
  const orderedBasic=basicDays.filter((d):d is number=>d!==null&&d<=now).sort((a,b)=>a-b);
  if(code==="dt"&&!legacy&&numbered.length===3&&orderedBasic.length===3&&orderedBasic.every((d,j)=>j===0||d-orderedBasic[j-1]>=30*DAY))
    return result("complete",3,"Três doses de dT com intervalos mínimos compatíveis. Conferir dTpa da gestação atual separadamente.");
  const evidence=[...numbered,...qualified];
  const days=evidence.map(doseDate);
  const unique=[...new Set(days.filter((d):d is number=>d!==null&&d<=now))].sort((a,b)=>a-b);
  if(legacy||days.some(d=>d===null||d>now)||unique.length!==evidence.length||dtpa.length!==qualified.length||unique.length>3)
    return result("review",Math.min(unique.length,3),"Existem datas ausentes, repetidas, futuras ou histórico ambíguo. Conferir cartão vacinal antes de completar o esquema.");
  if(code==="hepatite_b"){
    for(let j=0;j<numbered.length;j++){
      const v=numbered[j],d=doseDate(v);
      if(d!==null&&unique[Number(v.dose?.slice(-1))-1]!==d)return result("review",unique.length,"Conferir ordem e identificação das doses de hepatite B.");
    }
    if((unique.length>=2&&unique[1]<months(unique[0],1))||(unique.length===3&&(unique[2]<months(unique[1],2)||unique[2]<months(unique[0],4))))
      return result("review",unique.length,"Intervalo inferior ao mínimo de referência; requer conferência profissional.");
  }else if(unique.some((d,j)=>j>0&&d-unique[j-1]<30*DAY)){
    return result("review",unique.length,"Intervalo inferior a 30 dias entre registros dT/dTpa; requer conferência profissional.");
  }
  if(unique.length===3)return result("complete",3,"Três aplicações datadas com intervalos mínimos compatíveis. Conferir validade e situações especiais.");
  if(!active)return result("not_applicable",unique.length,"Acompanhar conclusão do esquema com a equipe após a gestação.");
  if(current.some(v=>v.status==="nao_se_aplica"&&doseSlots.has(v.dose??"")))return result("review",unique.length,"Há dose marcada como não se aplica; conferir indicação individual.");
  if(!unique.length)return result("review",0,"Histórico não confirmado. Conferir cartão; ausência de dados não significa ausência de vacinação.");
  const last=unique[unique.length-1];
  const recommended=code==="dt"?last+60*DAY:unique.length===1?months(last,1):Math.max(months(unique[0],6),months(last,2));
  const minimum=code==="dt"?last+30*DAY:unique.length===1?months(last,1):Math.max(months(unique[0],4),months(last,2));
  const dates={nextRecommended:iso(recommended),nextMinimum:iso(minimum)};
  if(current.some(v=>v.status==="agendada")||(code==="dt"&&entries.some(v=>v.codigo==="dtpa"&&v.dose==="dose_gestacao_atual"&&v.status==="agendada")))
    return result("scheduled",unique.length,"Há aplicação agendada; conferir se corresponde ao próximo registro e aos intervalos.",dates);
  if(now<recommended)return result("planned",unique.length,"Aguardar intervalo recomendado; data mínima é apenas referência para avaliação profissional.",dates);
  return result("due",unique.length,"Prazo de referência atingido. Confirmar indicação, produto e histórico antes de qualquer aplicação.",dates);
}
export function alteredExamRecords<T extends Entry>(entries:T[]):T[]{return entries.filter(e=>e.status==="resultado_alterado");}


export function pendingItems<T extends PendingConfig>(
  configs: T[], entries: Entry[], weeks: number | null, kind: "exam" | "vaccine",
  prenatalActive: boolean, context?:ClinicalContext
): T[] {
  if (!prenatalActive || weeks === null || !Number.isFinite(weeks) || weeks < 0) return [];
  const byKey = new Map(entries.map(e => [kind === "exam" ? e.codigo + ":" + e.trimestre : e.codigo, e.status]));
  const trimesterStart = (t?: number) => t === 3 ? 28 : t === 2 ? 14 : 0;
  return configs.filter(c => {
    const status = byKey.get(kind === "exam" ? c.codigo + ":" + c.trimestre : c.codigo);
    if(kind==="vaccine"&&context&&["dt","hepatite_b","dtpa","vvsr","influenza","covid_19"].includes(c.codigo)){
      const assessment=assessVaccine(entries,c.codigo,weeks,prenatalActive,context);
      return assessment.state==="review"||assessment.state==="due";
    }
    // Multi-dose documentation is assessed conservatively: one fulfilled dose cannot
    // hide another explicitly pending dose. A scheduled dose is not automatically overdue.
    if (kind === "vaccine" && ["dt","hepatite_b"].includes(c.codigo)) {
      if (weeks < (c.semanaInicio ?? 0)) return false;
      return entries.some(e=>e.codigo===c.codigo && e.status==="pendente");
    }
    const start = Math.max(c.semanaInicio ?? 0, kind === "exam" ? trimesterStart(c.trimestre) : 0);
    if (weeks < start) return false;
    // Keep overdue routine documentation visible; never treat a missed window as a new clinical indication.
    if (["realizado","resultado_alterado","realizada","nao_se_aplica"].includes(status ?? "")) return false;
    // A rapid HIV test and laboratory Anti-HIV are alternative screening records.
    if (kind === "exam" && ["hiv_t1","hiv_rapido_t1"].includes(c.codigo)) {
      const other = byKey.get((c.codigo === "hiv_t1" ? "hiv_rapido_t1" : "hiv_t1") + ":1");
      if (["realizado","resultado_alterado"].includes(other ?? "")) return false;
      // When both remain undocumented, suggest one screening check, not two tests.
      if (c.codigo === "hiv_rapido_t1" && configs.some(x => x.codigo === "hiv_t1" && x.trimestre === 1) && status !== "pendente" && status !== "solicitado" && byKey.get("hiv_t1:1") !== "nao_se_aplica") return false;
      if (c.codigo === "hiv_t1" && ["pendente","solicitado"].includes(other ?? "") && !["pendente","solicitado"].includes(status ?? "")) return false;
    }
    if(kind==="vaccine"&&context&&status==="agendada")return false;
    const routineVaccine = kind === "vaccine" && ["dtpa","vvsr"].includes(c.codigo);
    if (c.condicaoAplicacao && !routineVaccine) return ["pendente","solicitado","agendada"].includes(status ?? "");
    return true;
  });
}

export function weeksFromDum(dum: string | null | undefined, today: string, fallback: number | null): number | null {
  if (!dum) return fallback;
  const days = (Date.parse(today.slice(0,10)+"T00:00:00Z") - Date.parse(dum.slice(0,10)+"T00:00:00Z")) / 86400000;
  return Number.isFinite(days) && days >= 0 ? Math.floor(days / 7) : fallback;
}

/** Same phase and alternative-test rules as the count; non-indicated tests are never prescribed. */
export function examDocumentationLabel(config:PendingConfig,configs:PendingConfig[],entries:Entry[],weeks:number|null,active:boolean):string{
 const status=entries.find(e=>e.codigo===config.codigo&&e.trimestre===config.trimestre)?.status??"nao_informado";
 if(status==="resultado_alterado")return "Resultado alterado — conferir seguimento";
 if(status==="realizado")return "Realizado";
 if(status==="nao_se_aplica")return "Não se aplica (registro profissional)";
 if(!active)return "Fora do acompanhamento pré-natal ativo";
 if(weeks===null)return "Idade gestacional não informada";
 const start=Math.max(config.semanaInicio??0,config.trimestre===3?28:config.trimestre===2?14:0);
 if(weeks<start)return "Previsto para fase posterior";
 if(status==="solicitado")return "Solicitado — conferir realização";
 if(status==="pendente")return "Pendência registrada pela profissional";
 if(config.condicaoAplicacao)return "Conferir indicação individual";
 if(!pendingItems(configs,entries,weeks,"exam",active).some(c=>c.codigo===config.codigo&&c.trimestre===config.trimestre))return "Conferir registro de exame alternativo";
 return config.semanaFim!==null&&config.semanaFim!==undefined&&weeks>config.semanaFim?"Janela de referência anterior — conferir histórico":"Conferir registro nesta fase";
}
type ExamRecord=Entry&{id?:string;dataSolicitacao?:string;dataRealizacao?:string;resultado?:string;observacao?:string|null};
const examKey=(e:Entry)=>JSON.stringify([e.codigo,e.trimestre]);
const examComparable=(e:ExamRecord)=>JSON.stringify([e.status,e.dataSolicitacao??"",e.dataRealizacao??"",e.resultado??"",e.observacao??""]);
export function examChanges<T extends ExamRecord>(original:T[],current:T[]):T[]{
 const previous=new Map(original.map(e=>[examKey(e),e]));
 return current.filter(e=>{
  const p=previous.get(examKey(e));
  return (!p||examComparable(p)!==examComparable(e))&&Boolean(e.id||e.status!=="nao_informado"||e.dataSolicitacao||e.dataRealizacao||e.resultado||e.observacao);
 });
}
