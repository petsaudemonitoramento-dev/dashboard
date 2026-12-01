/** Presentation of a recorded risk, not a new clinical classification. */
export type RiskTone="high"|"intermediate"|"habitual"|"neutral";
export function recordedRisk(value:string|null|undefined):{tone:RiskTone;label:string}{
 const raw=value?.trim()??"";
 const v=raw.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[_-]+/g," ").replace(/\s+/g," ").trim();
 if(["alto","alto risco","risco alto","alto risco gestacional","risco gestacional alto"].includes(v))return {tone:"high",label:"Alto risco"};
 if(["medio","risco medio","medio risco","intermediario","risco intermediario","moderado","risco moderado","risco gestacional medio","risco gestacional intermediario"].includes(v))return {tone:"intermediate",label:"Risco intermediário"};
 if(["habitual","risco habitual","baixo","baixo risco","risco baixo","risco gestacional habitual","risco gestacional baixo"].includes(v))return {tone:"habitual",label:"Risco habitual"};
 return {tone:"neutral",label:(!raw||["nao informado","nao informada","nao classificado","sem classificacao","-"].includes(v)||raw==="-")?"Risco não informado":raw};
}
