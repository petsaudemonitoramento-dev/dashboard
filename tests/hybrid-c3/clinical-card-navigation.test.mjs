import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = path => readFileSync(new URL("../../"+path,import.meta.url),"utf8");
const grid=read("src/components/gestantes/gestantes-grid.tsx");
const profile=read("src/app/(sistema)/dashboard/perfil-gestante/page.tsx");
test("perfil individual é acessado diretamente, sem drawer ou query de edição da lista",()=>{
 assert.ok(grid.includes('const profileHref = `/dashboard/perfil-gestante?gestante=${encodeURIComponent(gestante.id)}`'));
 assert.match(grid, /<a href=\{profileHref\} className=\{styles.primaryAction\}[^>]*>Ver perfil completo/);
 assert.doesNotMatch(grid,/\/dashboard\/gestantes\?(editar|risco)=/);
 assert.match(profile, /<a className=\{styles.secondary\} href=\{edit\(editTab\)\}/);
 assert.ok(profile.includes('/dashboard/classificacao-risco?gestante='));
});
test("perfil usa autorização existente e não introduz avaliação vacinal nova",()=>{
 assert.ok(profile.includes('profissionais_obter_gestante_clinica_v30'));
 assert.ok(profile.includes('prof.aprovacao_status!=="aprovado"'));
 assert.ok(profile.includes('p.modo==="apresentacao"'));
 assert.ok(profile.includes('force-no-store'));
 assert.doesNotMatch(profile,/assessVaccine|vaccineKey|vaccineStateLabel|examDocumentationLabel/);
});
