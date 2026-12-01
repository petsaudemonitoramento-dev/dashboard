import test from "node:test";
import assert from "node:assert/strict";
import {recordedRisk} from "../../src/lib/recorded-risk.ts";
test("risk display preserves recorded categories and does not infer from free text",()=>{
 assert.deepEqual(recordedRisk("Alto Risco"),{tone:"high",label:"Alto risco"});
 assert.equal(recordedRisk("Risco Médio").tone,"intermediate");
 assert.equal(recordedRisk("risco_habitual").tone,"habitual");
 assert.equal(recordedRisk("Não informado").tone,"neutral");
 assert.equal(recordedRisk("Não é alto risco").tone,"neutral");
 assert.equal(recordedRisk("Aguardando avaliação").label,"Aguardando avaliação");
 assert.equal(recordedRisk(null).label,"Risco não informado");
});
