import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateQuotation } from '../backend/services/quotationService.js';
for (const [incoterm, expected] of [['EXW',25],['FOB',25],['CIF',29],['DDP',29]]) {
  test(incoterm,()=>{
    const quote = calculateQuotation({items:[{qty:2,unit_price:12.5}],incoterm,freightCost:3,insuranceCost:1});
    assert.equal(quote.totalAmount,expected);
  });
}
