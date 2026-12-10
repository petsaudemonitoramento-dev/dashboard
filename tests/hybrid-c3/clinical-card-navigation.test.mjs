import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const grid = readFileSync(new URL("../../src/components/gestantes/gestantes-grid.tsx", import.meta.url), "utf8");
test("ações da ficha ativa usam navegação nativa para rotas clínicas existentes", () => {
  assert.match(grid, /<a\s+href=\{\x60\/dashboard\/cadastro-clinico\?gestante=\$\{encodeURIComponent\(gestante\.id\)\}\x60\}[\s\S]*?Atualizar\s*<\/a>/);
  assert.match(grid, /<a\s+href=\{\x60\/dashboard\/classificacao-risco\?gestante=\$\{encodeURIComponent\(gestante\.id\)\}\x60\}[\s\S]*?Risco\s*<\/a>/);
  assert.equal((grid.match(/\/dashboard\/cadastro-clinico\?gestante=\$\{encodeURIComponent\(gestante\.id\)\}&aba=pendencias/g) ?? []).length, 2);
  assert.doesNotMatch(grid, /\/dashboard\/gestantes\?(editar|risco)=/);
});
