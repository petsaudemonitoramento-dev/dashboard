import test from "node:test";
import assert from "node:assert/strict";
import {assessVaccine,pendingItems,HISTORY_COMPLETE,alteredExamRecords,examDocumentationLabel,examChanges} from "../../src/lib/clinical-pendencies.ts";
const ctx={today:"2026-11-30",dum:"2026-05-01"};
const v=(codigo,dose,dataAplicacao,status="realizada",extra={})=>({codigo,dose,dataAplicacao,status,...extra});
test("Hepatite B: referência 0, 1, 6 meses e mínimo 1/2/4",()=>{
 const one=[v("hepatite_b","dose_1","2026-10-31")];
 const a=assessVaccine(one,"hepatite_b",30,true,ctx);
 assert.equal(a.state,"due");assert.equal(a.nextRecommended,"2026-11-30");
 const two=[v("hepatite_b","dose_1","2026-08-31"),v("hepatite_b","dose_2","2026-09-30")];
 const b=assessVaccine(two,"hepatite_b",30,true,ctx);
 assert.equal(b.state,"planned");assert.equal(b.nextRecommended,"2027-02-28");assert.equal(b.nextMinimum,"2026-12-31");
 assert.equal(assessVaccine([...two,v("hepatite_b","dose_3","2026-11-30")],"hepatite_b",30,true,ctx).state,"review");
 assert.equal(assessVaccine([v("hepatite_b","dose_1","2025-12-01"),v("hepatite_b","dose_2","2026-01-01"),v("hepatite_b","dose_3","2026-05-01")],"hepatite_b",30,true,ctx).state,"complete");
});
test("dTpa pode ocupar a primeira ou terceira aplicação do esquema básico",()=>{
 const a=[v("dtpa","dose_gestacao_atual","2026-09-18"),v("dt","dose_1","2026-10-18"),v("dt","dose_2","2026-11-17")];
 assert.equal(assessVaccine(a,"dt",30,true,ctx).state,"complete");
 assert.equal(assessVaccine(a,"dtpa",30,true,ctx).state,"complete");
 const b=[v("dt","dose_1","2026-05-10"),v("dt","dose_2","2026-07-10"),v("dtpa","dose_gestacao_atual","2026-09-18")];
 assert.equal(assessVaccine(b,"dt",30,true,ctx).count,3);
 assert.equal(assessVaccine([v("dtpa","dose_gestacao_atual","2026-09-17")],"dtpa",30,true,ctx).state,"review");
 assert.equal(assessVaccine([v("dt","dose_1","2026-10-01"),v("dt","dose_2","2026-10-20")],"dt",30,true,ctx).state,"review");
});
test("Histórico confirmado não duplica doses; dTpa atual independente",()=>{
 const e=[v("dt",HISTORY_COMPLETE,"","realizada",{origem:"manual",observacao:"Cartão conferido"}),v("dt","dose_1","2025-01-01")];
 assert.equal(assessVaccine(e,"dt",30,true,ctx).count,3);
 assert.equal(assessVaccine(e,"dtpa",30,true,ctx).state,"review");
 assert.equal(assessVaccine(e,"dtpa",19,true,ctx).state,"planned");
 assert.equal(assessVaccine([v("dt",HISTORY_COMPLETE,"")],"dt",30,true,ctx).state,"review");
});
test("Dados desconhecidos, duplicados, futuros e PEC sem data não autorizam aplicação automática",()=>{
 assert.equal(assessVaccine([],"hepatite_b",30,true,ctx).state,"review");
 for(const entries of [[v("dt","dose_1","2026-10-01"),v("dt","dose_2","2026-10-01")],[v("dt","dose_1","2026-12-01")],[v("dt","dose_1","")],[v("dt","conforme_historico","2026-01-01")]])assert.equal(assessVaccine(entries,"dt",30,true,ctx).state,"review");
 assert.equal(assessVaccine([v("dtpa","dose_gestacao_atual","","realizada",{origem:"pec"})],"dtpa",30,true,ctx).state,"review");
});
test("Pendências por fase: planejada/agendada não gera atraso; resultado alterado separado",()=>{
 const cfg=[{codigo:"hepatite_b",nome:"HB",semanaInicio:null,condicaoAplicacao:"Histórico"}];
 const one=[v("hepatite_b","dose_1","2026-11-15")];
 assert.equal(pendingItems(cfg,one,30,"vaccine",true,ctx).length,0);
 assert.equal(pendingItems(cfg,[],30,"vaccine",true,ctx).length,1);
 assert.equal(pendingItems(cfg,[],30,"vaccine",false,ctx).length,0);
 assert.equal(assessVaccine([...one,v("hepatite_b","dose_2","","agendada")],"hepatite_b",30,true,ctx).state,"scheduled");
 assert.equal(alteredExamRecords([{codigo:"hiv_t1",status:"resultado_alterado"},{codigo:"hemograma_t1",status:"realizado"}]).length,1);
 const cond={codigo:"coombs_t1",nome:"Coombs",semanaInicio:null,trimestre:1,condicaoAplicacao:"Rh negativo"};
 assert.equal(pendingItems([cond],[],12,"exam",true).length,0);
 assert.equal(pendingItems([cond],[{codigo:"coombs_t1",trimestre:1,status:"pendente"}],12,"exam",true).length,1);
});

test("Três dT anteriores e dTpa atual não geram quarta dose nem esquema incompleto",()=>{
 const entries=[v("dt","dose_1","2024-01-01"),v("dt","dose_2","2024-03-01"),v("dt","dose_3","2024-05-01"),v("dtpa","dose_gestacao_atual","2026-09-18")];
 assert.equal(assessVaccine(entries,"dt",30,true,ctx).state,"complete");
 assert.equal(assessVaccine(entries,"dt",30,true,ctx).count,3);
 assert.equal(assessVaccine(entries,"dtpa",30,true,ctx).state,"complete");
});

test("VVSR respeita 28 semanas; aplicação antecipada exige revisão e não nova dose",()=>{
 const before={today:"2026-11-12",dum:"2026-05-01"};
 assert.equal(assessVaccine([],"vvsr",27,true,before).state,"planned");
 assert.equal(assessVaccine([v("vvsr","dose_gestacao_atual","2026-11-12")],"vvsr",30,true,ctx).state,"review");
 assert.equal(assessVaccine([v("vvsr","dose_gestacao_atual","2026-11-13")],"vvsr",30,true,ctx).state,"complete");
});
test("Covid e influenza distinguem gestação, intervalo e temporada",()=>{
 assert.equal(assessVaccine([v("covid_19","ultima_dose_anterior","2026-04-30")],"covid_19",26,true,{...ctx,today:"2026-10-01"}).state,"planned");
 assert.equal(assessVaccine([v("covid_19","ultima_dose_anterior","2026-04-30"),v("covid_19","dose_gestacao_atual","2026-10-01")],"covid_19",30,true,ctx).state,"review");
 assert.equal(assessVaccine([v("covid_19","ultima_dose_anterior","2026-04-30"),v("covid_19","dose_gestacao_atual","2026-10-30")],"covid_19",30,true,ctx).state,"complete");
 assert.equal(assessVaccine([v("influenza","conforme_historico","2025-05-01")],"influenza",30,true,ctx).state,"review");
 assert.equal(assessVaccine([v("influenza","dose_temporada_atual","2026-05-01","realizada",{origem:"manual",observacao:"Temporada 2026, cartão conferido"})],"influenza",30,true,ctx).state,"complete");
});

test("Exames diferenciam fase, indicação e seguimento; preservam dados importados",()=>{
 const c={codigo:"ttog_t2",nome:"TTOG",trimestre:2,semanaInicio:24,semanaFim:28,condicaoAplicacao:"Conforme glicemia"};
 assert.equal(examDocumentationLabel(c,[c],[],23,true),"Previsto para fase posterior");
 assert.equal(examDocumentationLabel(c,[c],[],25,true),"Conferir indicação individual");
 const a=[{codigo:c.codigo,trimestre:2,status:"solicitado",dataSolicitacao:"2026-11-01",origem:"pec"}];
 assert.equal(examDocumentationLabel(c,[c],a,26,true),"Solicitado — conferir realização");
 assert.deepEqual(examChanges(a,a),[]);
 const b=[{...a[0],status:"resultado_alterado",resultado:"Conferir"}];
 assert.deepEqual(examChanges(a,b),b);
 assert.equal(examDocumentationLabel(c,[c],b,26,true),"Resultado alterado — conferir seguimento");
});
