import type { VaccineConfig, VaccineItem } from "../components/cadastro-clinico/types";

export const historyDose = "historico_esquema_completo";
export const seriesCodes = new Set(["dt","hepatite_b"]);
export const seriesSlots = ["dose_1","dose_2","dose_3"] as const;

export function vaccineKey(item: Pick<VaccineItem,"codigo"|"dose">):string {
  return JSON.stringify([item.codigo,item.dose]);
}
export function vaccineDoseLabel(dose:string):string {
  const labels:Record<string,string>={dose_1:"1ª dose",dose_2:"2ª dose",dose_3:"3ª dose",dose_gestacao_atual:"Gestação atual",conforme_historico:"Histórico anterior / dose não discriminada",dose_unica:"Dose única registrada",historico_esquema_completo:"Esquema anterior completo — confirmação profissional",dose_temporada_atual:"Vacina da temporada atual",ultima_dose_anterior:"Última dose anterior à gestação"};
  return labels[dose]??dose;
}
function empty(config:VaccineConfig,dose:string):VaccineItem {
  return {codigo:config.codigo,nome:config.nome,status:"nao_informado",dose,dataAplicacao:"",lote:"",unidadeAplicadora:"",observacao:""};
}
function normalized(item:VaccineItem):VaccineItem {
  return {...item,dataAplicacao:(item.dataAplicacao??"").slice(0,10),lote:item.lote??"",unidadeAplicadora:item.unidadeAplicadora??"",observacao:item.observacao??""};
}
/** Never collapse by vaccine code or reinterpret an ambiguous legacy record as a numbered dose. */
export function expandVaccineRecords(configs:VaccineConfig[],entries:VaccineItem[]):VaccineItem[] {
  const result:VaccineItem[]=[];
  const handled=new Set<string>();
  for(const c of configs) {
    const existing=entries.filter(e=>e.codigo===c.codigo);
    if(seriesCodes.has(c.codigo)) {
      for(const dose of seriesSlots) {
        result.push(normalized(existing.find(e=>e.dose===dose)??empty(c,dose)));
      }
      result.push(normalized(existing.find(e=>e.dose===historyDose)??empty(c,historyDose)));
      result.push(...existing.filter(e=>e.dose!==historyDose&&!seriesSlots.some(slot=>slot===e.dose)).map(normalized));
    } else if(["dtpa","vvsr","covid_19","influenza"].includes(c.codigo)){
      const slots=c.codigo==="covid_19"?["ultima_dose_anterior","dose_gestacao_atual"]:c.codigo==="influenza"?["dose_temporada_atual"]:["dose_gestacao_atual"];
      result.push(...slots.map(dose=>normalized(existing.find(e=>e.dose===dose)??empty(c,dose))));
      result.push(...existing.filter(e=>!slots.includes(e.dose)).map(normalized));
    } else {
      if(existing.length)result.push(...existing.map(normalized));
      else result.push(empty(c,["dtpa","vvsr"].includes(c.codigo)?"dose_gestacao_atual":"conforme_historico"));
    }
    handled.add(c.codigo);
  }
  result.push(...entries.filter(e=>!handled.has(e.codigo)).map(normalized));
  return result;
}
/** Documentation count only. Clinical validity/intervals and dTpa linkage require clinician review. */
export function seriesProgress(entries:VaccineItem[],code:string) {
  const records=entries.filter(e=>e.codigo===code);
  const complete=seriesSlots.filter(dose=>records.some(e=>e.dose===dose&&e.status==="realizada"));
  return {realizadas:complete.length,legado:records.some(e=>e.dose!==historyDose&&!seriesSlots.some(slot=>slot===e.dose)&&e.status!=="nao_informado")};
}
const comparable=(v:VaccineItem)=>JSON.stringify([v.status,v.dataAplicacao??"",v.lote??"",v.unidadeAplicadora??"",v.observacao??""]);
/** Do not turn unchanged PEC rows into manual overrides or persist generated empty slots. */
export function vaccineChanges(original:VaccineItem[],current:VaccineItem[]):VaccineItem[] {
  const before=new Map(original.map(v=>[vaccineKey(v),v]));
  return current.filter(v=>{
    const prev=before.get(vaccineKey(v));
    if(prev&&comparable(prev)===comparable(v))return false;
    return Boolean(v.id||v.status!=="nao_informado"||v.dataAplicacao||v.lote||v.unidadeAplicadora||v.observacao);
  });
}
