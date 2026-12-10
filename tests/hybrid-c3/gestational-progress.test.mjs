import test from "node:test";
import assert from "node:assert/strict";
import {gestationalProgress} from "../../src/lib/gestational-progress.ts";
test("DUM calcula semanas e dias completos, com limite visual de 280 dias",()=>{
 const p=gestationalProgress({dum:"2026-05-29",igSemanas:20,igDias:0},"2026-12-01",true);
 assert.equal(p.label,"26s 4d");assert.equal(p.value,186);assert.equal(p.trimester,2);assert.equal(p.source,"dum");
 const post=gestationalProgress({dum:"2026-02-17"},"2026-12-01",true);
 assert.equal(post.label,"41s 0d");assert.equal(post.value,280);assert.equal(post.beyondReference,true);
});
test("IG registrada sem DUM não inventa dias nem progresso diário",()=>{
 const p=gestationalProgress({dum:"2026-02-30",igSemanas:14},"2026-12-01",true);
 assert.equal(p.label,"14s");assert.equal(p.days,null);assert.equal(p.source,"registered");assert.equal(p.value,98);
 const ec=gestationalProgress({dum:"2026-12-02",igEcografiaSemanas:28,igEcografiaDias:2},"2026-12-01",true);
 assert.equal(ec.label,"28s 2d");assert.equal(ec.source,"ultrasound");assert.equal(ec.trimester,3);
});
test("Gestação sem dados ou acompanhamento encerrado não exibe régua",()=>{
 assert.equal(gestationalProgress({},"2026-12-01",true),null);
 assert.equal(gestationalProgress({dum:"2026-05-29"},"2026-12-01",false),null);
 assert.equal(gestationalProgress({igSemanas:-1},"2026-12-01",true),null);
});
