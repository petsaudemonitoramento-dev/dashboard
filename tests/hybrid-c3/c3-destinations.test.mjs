import test from "node:test";
import assert from "node:assert/strict";
import {c3Destination} from "../../src/lib/c3/destinations.ts";
test("all eleven C3 actions have a concrete form destination",()=>{
 for(const code of "ABCDEFGHIJK")assert.ok(c3Destination(code),code);
 assert.equal(c3Destination("C").id,"c3-medicoes-pressao");
 assert.equal(c3Destination("D").id,"c3-medicoes-peso-altura");
 assert.equal(c3Destination("F").id,"pend-vacina-dtpa");
 assert.equal(c3Destination("G").trimester,1);
 assert.equal(c3Destination("H").trimester,3);
 assert.equal(c3Destination("unknown"),undefined);
 assert.equal(c3Destination("constructor"),undefined);
});
