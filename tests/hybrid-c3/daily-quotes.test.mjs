import test from "node:test";
import assert from "node:assert/strict";
import {dailyQuoteThemes,dailyQuotes,quoteForDay,dailyQuoteIndex} from "../../src/lib/daily-quotes.ts";
import {workspaceToday} from "../../src/lib/workspace-date.ts";
test("365 distinct original quotes distributed among five themes",()=>{
 assert.equal(dailyQuoteThemes.length,5);
 assert.ok(dailyQuoteThemes.every(t=>t.frases.length===73));
 assert.equal(dailyQuotes.length,365);
 assert.equal(new Set(dailyQuotes).size,365);
 assert.ok(dailyQuotes.every(q=>q.length>0&&q.length<=120));
});
test("365 consecutive dates are unique, including a leap day, then cycle",()=>{
 const start=Date.UTC(2028,0,1),day=86_400_000;
 const date=i=>new Date(start+i*day).toISOString().slice(0,10);
 assert.equal(new Set(Array.from({length:365},(_,i)=>quoteForDay(date(i)))).size,365);
 assert.equal(quoteForDay(date(0)),quoteForDay(date(365)));
 assert.notEqual(quoteForDay("2028-02-28"),quoteForDay("2028-02-29"));
 assert.notEqual(quoteForDay("2028-02-29"),quoteForDay("2028-03-01"));
 assert.ok(dailyQuoteIndex("2025-12-31")>=0);
});
test("same local day for users, midnight Fortaleza changes the quote",()=>{
 const before=workspaceToday(new Date("2026-12-02T02:59:59Z"));
 const after=workspaceToday(new Date("2026-12-02T03:00:00Z"));
 assert.equal(before,"2026-12-01");assert.equal(after,"2026-12-02");
 assert.notEqual(quoteForDay(before),quoteForDay(after));
});
