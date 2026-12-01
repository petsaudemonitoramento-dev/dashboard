import test from "node:test";
import assert from "node:assert/strict";
import { parseCivilDate, validRecordedDate, todayCivil, historicalDppNeedsReview } from "../../src/lib/validation/civil-date.ts";
const now = new Date("2026-12-01T12:00:00Z");
test("preserva data histórica e distingue previsão de evento realizado", () => {
  assert.equal(validRecordedDate("2006-02-14", now), true);
  assert.equal(validRecordedDate("2026-12-02", now), false);
  assert.equal(parseCivilDate("01/06/2027", true), "2027-06-01");
  assert.equal(validRecordedDate("01/06/2027", now, true), false);
});
test("recusa datas impossíveis e formatos truncados", () => {
  for (const value of ["2026-02-30", "2025-02-29", "2026-01-01extra", "0000-01-01"]) assert.equal(parseCivilDate(value), null);
  assert.equal(parseCivilDate("2024-02-29"), "2024-02-29");
  assert.equal(todayCivil(new Date("2026-12-01T01:00:00Z")), "2026-11-30");
});

test("sinaliza DPP antiga para revisão, sem inferir alta", () => {
  assert.equal(historicalDppNeedsReview("2023-03-01", now), true);
  assert.equal(historicalDppNeedsReview("2024-12-01", now), false);
  assert.equal(historicalDppNeedsReview("2027-06-01", now), false);
  assert.equal(historicalDppNeedsReview(null, now), false);
  assert.equal(historicalDppNeedsReview("2026-02-30", now), false);
});
