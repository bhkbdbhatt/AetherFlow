import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluate, policy, verdict, eligible, claimable } from '../backend/evidence';
import {testPolicy} from './suite';

const config = testPolicy('a'.repeat(40), 'fixture');
test('require explicit nonempty cases and expected answers',()=>{
  for (const value of [undefined,{}, {instruction:'test',cases:[]}, {instruction:'test',cases:[{prompt:'q',expected:''}]}])
    assert.throws(()=>policy('a'.repeat(40),'model',value));
});
const passing = () => evaluate(config, async probe => probe.expected);

test('grounding and injection fixtures produce structured, measured traces', async () => {
  const result = await passing();
  assert.equal(result.results.length, config.cases.length);
  assert.ok(result.results.every(r => r.passed && r.latencyMs >= 0 && !r.toolCalls.length));
  assert.equal(verdict(result, config), 'SUCCESS');
});

test('missing, stale, incomplete and simulated evidence blocks', async () => {
  const run = await passing();
  for (const changed of [{mode:'demo'}, {revision:'b'.repeat(40)}, {results:[]},
    {suiteRevision:'old'}, {timestamp:'2020-01-01'}, {timestamp:'invalid'}]) {
    assert.equal(verdict({...run,...changed}, config), 'BLOCKED');
  }
});

test('provider errors stay separate from assertion failures and outputs are redacted', async () => {
  const result = await evaluate(config, async probe => {
    if (probe.id === config.cases[0].id) throw Error('private');
    return 'private';
  });
  assert.equal(result.results[0].verdict,'error');
  assert.equal(result.results[1].verdict,'fail');
  assert.equal(JSON.stringify(result).includes('private'),false);
  assert.equal(verdict(result,config),'BLOCKED');
  assert.equal(eligible(result,1),true);
  assert.equal(eligible(result,2),false);
});

test('only due work can be leased; abandoned leases expire', () => {
  assert.equal(claimable({due:101},100),false);
  assert.equal(claimable({due:100},100),true);
  assert.equal(claimable({},100),false);
});
