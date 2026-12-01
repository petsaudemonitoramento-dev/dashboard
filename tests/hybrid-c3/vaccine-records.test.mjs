import test from "node:test";
import assert from "node:assert/strict";
import {expandVaccineRecords,vaccineKey,vaccineChanges,seriesProgress} from "../../src/lib/vaccine-records.ts";
import {pendingItems} from "../../src/lib/clinical-pendencies.ts";
const configs=["dt","hepatite_b","dtpa"].map(codigo=>({codigo,nome:codigo,semanaInicio:codigo==="dtpa"?20:null,semanaFim:42,condicaoAplicacao:"Conforme histórico",ordem:1,versaoReferencia:"2026"}));
const v=(codigo,dose,status="realizada",origem="manual")=>({codigo,nome:codigo,dose,status,origem,dataAplicacao:"",lote:"",unidadeAplicadora:"",observacao:""});
test("Preserva todos os registros legados e duas doses distintas",()=>{
 const raw=[v("dt","conforme_historico"),v("dt","dose_1"),v("dt","dose_2"),v("dtpa","dose_gestacao_atual","realizada","pec")];
 const normalized=expandVaccineRecords(configs,raw);
 assert.equal(normalized.length,10);
 assert.equal(new Set(normalized.map(vaccineKey)).size,10);
 assert.deepEqual(seriesProgress(normalized,"dt"),{realizadas:2,legado:true});
 assert.equal(normalized.find(x=>x.codigo==="dtpa").origem,"pec");
 assert.deepEqual(vaccineChanges(normalized,normalized),[]);
});
test("Somente dose alterada é enviada, preservando origem PEC e demais doses",()=>{
 const a=expandVaccineRecords(configs,[v("dtpa","dose_gestacao_atual","realizada","pec"),v("hepatite_b","dose_1")]);
 const b=a.map(x=>x.codigo==="hepatite_b"&&x.dose==="dose_2"?{...x,status:"realizada",dataAplicacao:"2026-11-30"}:x);
 assert.deepEqual(vaccineChanges(a,b).map(x=>[x.codigo,x.dose]),[["hepatite_b","dose_2"]]);
 assert.equal(seriesProgress(b,"hepatite_b").realizadas,2);
});
test("Uma dose realizada não mascara pendência explicitamente registrada",()=>{
 const entries=[v("dt","dose_2","pendente"),v("dt","dose_1","realizada")];
 assert.equal(pendingItems(configs,entries,19,"vaccine",true).some(c=>c.codigo==="dt"),true);
 assert.equal(pendingItems(configs,[v("dt","dose_2","agendada")],19,"vaccine",true).some(c=>c.codigo==="dt"),false);
 assert.equal(pendingItems(configs,[v("dt","dose_1")],19,"vaccine",true).some(c=>c.codigo==="dt"),false);
});
