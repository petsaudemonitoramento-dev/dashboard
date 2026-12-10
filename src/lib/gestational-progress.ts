type GestationDateInput={dum?:string|null;igSemanas?:number|null;igDias?:number|null;igEcografiaSemanas?:number|null;igEcografiaDias?:number|null};
type Progress={source:"dum"|"registered"|"ultrasound";sourceLabel:string;weeks:number;days:number|null;label:string;trimester:1|2|3;value:number;beyondReference:boolean};
const DAY=86400000;
function utcDate(value:string|null|undefined):number|null{
 if(!value||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const n=Date.parse(value+"T00:00:00Z");
 return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value?n:null;
}
function validWeeks(v:number|null|undefined):v is number{return typeof v==="number"&&Number.isInteger(v)&&v>=0;}
function validDays(v:number|null|undefined):v is number{return typeof v==="number"&&Number.isInteger(v)&&v>=0&&v<=6;}
/** Visual reference only. Do not extrapolate a recorded IG when the date of reference is absent. */
export function gestationalProgress(g:GestationDateInput,today:string,active:boolean):Progress|null{
 if(!active)return null;
 const d=utcDate(g.dum),now=utcDate(today);
 let source:Progress["source"],weeks:number,days:number|null;
 if(d!==null&&now!==null&&d<=now){
  const elapsed=Math.floor((now-d)/DAY);weeks=Math.floor(elapsed/7);days=elapsed%7;source="dum";
 }else if(validWeeks(g.igSemanas)){
  weeks=g.igSemanas;days=validDays(g.igDias)?g.igDias:null;source="registered";
 }else if(validWeeks(g.igEcografiaSemanas)){
  weeks=g.igEcografiaSemanas;days=validDays(g.igEcografiaDias)?g.igEcografiaDias:null;source="ultrasound";
 }else return null;
 const elapsed=weeks*7+(days??0);
 return {source,sourceLabel:source==="dum"?"Calculada pela DUM":source==="registered"?"IG registrada":"IG ecográfica registrada",weeks,days,label:weeks+"s"+(days===null?"":" "+days+"d"),trimester:weeks<14?1:weeks<28?2:3,value:Math.min(280,elapsed),beyondReference:elapsed>280};
}
