'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const fs = require('node:fs');
const { replayState, validReplay, replayDemo, payrollDemo, valid, summarize } = require('../site/app.js');
const asOf = (data, date, index = 0) => replayState(data.closes,data.indicators[index].observations,date);

test('An older HTML page keeps its inline replay while loading the new cycle importer', () => {
  const controls = new Map(['source','replay-indicator','replay-range','index','turn','final','cmp-a','cmp-b','cmp-since']
    .map(id => [id,{style:{}}]));
  const context = vm.createContext({
    document:{documentElement:{lang:'en-CA'},getElementById:id=>controls.get(id)},
    window:{addEventListener(){}}
  });
  vm.runInContext('const replayDemo = "original"; function replayState(){return replayDemo}',context);
  vm.runInContext(fs.readFileSync(require.resolve('../site/app.js'),'utf8'),context);
  assert.equal(vm.runInContext('replayState()',context),'original');
  assert.equal(typeof controls.get('source').onchange,'function');
  assert.equal(controls.get('replay-indicator').style.position,'static');
  assert.equal(controls.get('replay-indicator').style.opacity,'1');
  assert.equal(controls.get('replay-range').oninput,undefined);
});

test('Rewind removes future values from every collection and never mutates the input', () => {
  const before = JSON.stringify(payrollDemo);
  assert(validReplay(payrollDemo));
  for (const [day,values] of [
    ['2024-10-04',[114000,89000,144000]],['2024-09-18',[114000,89000]],
    ['2024-09-06',[114000,89000]],['2024-09-05',[114000]],['2024-08-02',[114000]],
    ['2024-07-31',[]],['2024-07-30',[]]
  ]) {
    const state = asOf(payrollDemo,day);
    assert.deepEqual(state.releases.map(r => r.value),values);
    assert.deepEqual((state.byPeriod.get('2024-07-31') || []).map(r => r.value),values);
    assert.equal(state.series.at(-1)?.value,values.at(-1));
    assert(state.prices.every(row => row.date<=day && row.value===100));
    assert.equal(state.alert,null);
  }
  assert.equal(JSON.stringify(payrollDemo),before);
});

test('Fed announcements remain separate periods even when the target moves', () => {
  assert.equal(asOf(payrollDemo,'2024-09-17',1).series.at(-1).value,5.5);
  const state = asOf(payrollDemo,'2024-09-18',1);
  assert.deepEqual(state.series.map(row => row.value),[5.5,5]);
  assert.equal(state.byPeriod.get('2024-09-18').length,1);
});

test('The first crossing triggers at exactly 20% and a new high clears it', () => {
  assert(validReplay(replayDemo));
  assert.equal(asOf(replayDemo,'2020-01-04').alert,null);
  assert.deepEqual(asOf(replayDemo,'2020-01-05').alert,{peak:'2020-01-02',known:'2020-01-05'});
  assert.equal(asOf(replayDemo,'2020-01-07').alert.known,'2020-01-05');
  assert.equal(asOf(replayDemo,'2020-01-08').alert,null);
});

test('A late revision never replaces an unrelated period', () => {
  const releases = [
    {period:'2019-09-30',released:'2020-01-06',value:2},
    {period:'2019-06-30',released:'2020-01-07',value:1},
    {period:'2019-06-30',released:'2020-01-01',value:0}
  ];
  const state = replayState(replayDemo.closes,releases,'2020-01-07');
  assert.deepEqual(state.series.map(row => row.value),[1,2]);
  assert.deepEqual(state.byPeriod.get('2019-06-30').map(row => row.value),[0,1]);
  assert.equal(state.releases.at(-1).period,'2019-06-30');
});

test('Reject impossible or unordered data while allowing a series with no publications', () => {
  for (const row of [{period:'2024-02-30',released:'2024-03-01',value:3},
    {period:'2024-03-02',released:'2024-03-01',value:3},null]) {
    assert(!validReplay({...payrollDemo, indicators:[{...payrollDemo.indicators[0], observations:[row]}]}));
  }
  assert(!validReplay({...payrollDemo,closes:payrollDemo.closes.slice().reverse()}));
  assert(!validReplay({...payrollDemo,indicators:[...payrollDemo.indicators,payrollDemo.indicators[0]]}));
  assert(validReplay({...payrollDemo,indicators:[{...payrollDemo.indicators[0],observations:[]}]}));
  assert(!valid({version:1,source:'Example',indices:[null]}));
});

test('A recovery after the shared cutoff cannot enter the median', () => {
  const c={peak:'2020-02-19',high:100,low:'2020-03-23',close:70,loss:-.3,confirmed:true,days:33,recovered:'2020-07-01',underwater:133};
  assert(valid({version:1,source:'Example',indices:[{name:'Example',symbol:'TEST',cycles:[c]}]}));
  assert.equal(summarize([c],'2020-01-01','2020-06-01').underwater,null);
  assert.equal(summarize([c],'2020-01-01','2020-07-01').underwater,133);
});
