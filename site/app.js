'use strict';
const $=id=>document.getElementById(id), date=s=>Date.parse(s+'T00:00:00Z'), fmt=n=>n==null?'—':n.toLocaleString(), pct=n=>n==null?'—':(n*100).toFixed(1)+'%';
function valid(d){return d?.version===1&&typeof d.source==='string'&&Array.isArray(d.indices)&&d.indices.length>0&&d.indices.every(i=>typeof i.symbol==='string'&&typeof i.name==='string'&&Array.isArray(i.cycles)&&i.cycles.length>0&&i.cycles.every(c=>[c.peak,c.low].every(s=>typeof s==='string'&&Number.isFinite(date(s)))&&[c.high,c.close].every(x=>Number.isFinite(x)&&x>0)&&Number.isFinite(c.loss)&&c.loss<=-.199&&typeof c.confirmed==='boolean'))}
function median(a){const b=a.filter(Number.isFinite).sort((x,y)=>x-y);return !b.length?null:(b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2;}
function summarize(cycles,since,through='9999-12-31'){const a=cycles.filter(c=>c.peak>=since&&c.peak<=through);const closed=a.filter(c=>c.confirmed&&c.recovered&&c.recovered<=through&&Number.isFinite(c.underwater));return {count:a.length,drop:median(a.map(c=>c.loss)),down:median(a.map(c=>c.days)),underwater:median(closed.map(c=>c.underwater)),recovered:closed.length};}
if(typeof module!=='undefined')module.exports={valid,median,summarize};
if(typeof document!=='undefined'){
let dataset=null;
const html=(t,s)=>{const e=document.createElement(t);if(s!=null)e.textContent=s;return e;};
const svg=(t,a)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',t);for(const [k,v] of Object.entries(a??{}))e.setAttribute(k,v);return e;};
const detail=c=>{$('detail').textContent=c.peak+' top: '+fmt(c.high)+' → '+c.low+' bottom: '+fmt(c.close)+' ('+pct(c.loss)+'). '+(c.confirmed?'Previous record regained '+(c.recovered??'on an unspecified date')+'.':'Bottom is provisional: the previous record had not been regained at the cutoff.')+(c.known?' The decline crossed 20% on '+c.known+'.':'')};
function load(d){
 if(!valid(d))throw Error('This is not a valid Market Cycles dataset.');
 dataset=d;$('index').replaceChildren(...d.indices.map(i=>{const a=html('option',i.name+' ('+i.symbol+')');a.value=i.symbol;return a}));
 for(const [id,preferred] of [['cmp-a','SPX'],['cmp-b','IXIC']]){
  const select=$(id); select.replaceChildren(...d.indices.map(i=>{const o=html('option',i.name);o.value=i.symbol;return o;})); if(d.indices.some(i=>i.symbol===preferred))select.value=preferred;
 }
 if(d.indices.some(i=>i.symbol==='SPX'))$('index').value='SPX';$('index').disabled=false;
 $('status').textContent='Data loaded locally. Nothing was uploaded.';$('provenance').textContent=d.source;$('results').hidden=false;draw();compare();lab();
}
function draw(){
 const i=dataset.indices.find(i=>i.symbol===$('index').value);
 const c=i.cycles.filter(x=>!$('final').checked||x.confirmed).sort((a,b)=>a.peak.localeCompare(b.peak)), turn=$('turn').value;
 $('detail').textContent='Select a point or row to see the cycle details.';
 const card=(a,b)=>{const el=html('div');el.append(html('strong',a),html('span',b));return el};
 $('stats').replaceChildren(card(i.symbol,i.name),card(c.length,'Cycles shown'),card(c.length?pct(Math.min(...c.map(x=>x.loss))):'—','Deepest decline'),card(i.asOf??'—','Data through'));
 $('rows').replaceChildren(...[...c].reverse().map(x=>{const tr=html('tr'), td=html('td'), b=html('button',x.peak);b.type='button';b.onclick=()=>detail(x);td.append(b);tr.append(td);[x.low+(x.confirmed?'':' (provisional)'),pct(x.loss),fmt(x.days),x.recovered??'—',fmt(x.underwater)].forEach((v,k)=>{const cell=html('td',v);if(k===1)cell.className='decline';tr.append(cell)});return tr}));
 $('plot').replaceChildren();if(!c.length){$('plot').append(html('p','No cycles match these filters.'));return}
 const g=svg('svg',{viewBox:'0 0 950 290',role:'group','aria-label':'Cycle timeline, closing index levels on a logarithmic scale'});
 const min=Math.min(...c.map(x=>date(x.peak))),max=Math.max(...c.map(x=>date(x.low)));
 const lo=Math.floor(Math.log10(Math.min(...c.map(x=>x.close)))),hi=Math.ceil(Math.log10(Math.max(...c.map(x=>x.high))));
 const X=s=>73+Math.max(0,date(s)-min)/Math.max(max-min,1)*846,Y=v=>242-(Math.log10(v)-lo)/Math.max(hi-lo,1)*191;
 const label=(x,y,t,anchor='start')=>{const e=svg('text',{x,y,'text-anchor':anchor,class:'axis-label'});e.textContent=t;g.append(e)};
 for(let p=lo;p<=hi;p++){const v=Math.pow(10,p),y=Y(v);g.append(svg('line',{x1:73,y1:y,x2:919,y2:y,class:'axis'}));label(65,y+4,fmt(v),'end')}
 for(let k=0;k<=5;k++){const t=min+(max-min)*k/5;label(73+846*k/5,270,new Date(t).getUTCFullYear(),'middle')}
 for(const a of c){
 const xp=X(a.peak), xb=X(a.low), yp=Y(a.high), yb=Y(a.close);
 if(turn==='both')g.append(svg('line',{x1:xp,y1:yp,x2:xb,y2:yb,class:'cycle'}));
 for(const [which,x,y] of [['top',xp,yp],['bottom',xb,yb]])if(turn==='both'||turn===which){
 const p=svg('g',{tabindex:'0',role:'button',class:'point','aria-label':(which==='top'?a.peak+' major top':a.low+(a.confirmed?' bottom':' provisional bottom'))});
 const pts=which==='top'?`${x},${y-7} ${x-7},${y+5} ${x+7},${y+5}`:a.confirmed?`${x},${y+7} ${x-7},${y-5} ${x+7},${y-5}`:`${x},${y-7} ${x-7},${y} ${x},${y+7} ${x+7},${y}`;
 p.append(svg('polygon',{points:pts,class:which==='top'?'top':a.confirmed?'bottom':'pending'}));p.onclick=()=>detail(a);p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();detail(a)}};g.append(p);
 }}
 $('plot').append(g);
}
function comparisonCell(tag,value){return html(tag,String(value));}
function compare(){
 const pair=['cmp-a','cmp-b'].map(id=>dataset.indices.find(i=>i.symbol===$(id).value));
 const starts=pair.map(i=>i.first??i.cycles.map(c=>c.peak).sort()[0]);
 const ends=pair.map(i=>i.asOf??'9999-12-31');
 const requested=$('cmp-since').value;
 const since=[...starts,...(requested==='shared'?[]:[requested])].sort().at(-1);
 const through=ends.sort()[0];
 $('cmp-start').textContent='Common window: '+since+(through==='9999-12-31'?' onward':' to '+through)+'. Recovery medians exclude cycles not yet recovered by the shared end date.';
 const header=html('tr');['Metric',...pair.map(i=>i.symbol)].forEach(v=>header.append(comparisonCell('th',v)));$('cmp-head').replaceChildren(header);
 const summary=pair.map(i=>summarize(i.cycles,since,through));
 const n=v=>v==null?'—':fmt(Math.round(v));
 const rows=[['Major cycles',s=>s.count],['Median decline',s=>pct(s.drop)],['Median days to bottom',s=>n(s.down)],['Cycles with a recorded recovery',s=>s.recovered],['Median days to recover from peak',s=>n(s.underwater)]];
 $('cmp-body').replaceChildren(...rows.map(([label,fn])=>{const row=html('tr');row.append(comparisonCell('th',label),...summary.map(s=>comparisonCell('td',fn(s))));return row;}));
}
function lab(){
 const tests=Array.isArray(dataset.tests)?dataset.tests.filter(x=>['All markets',$('index').value].includes(x.symbol)&&[x.alerts,x.events,x.baseline,x.peers].every(Number.isFinite)):[];
 $('lab').hidden=!tests.length;
 $('lab-rows').replaceChildren(...tests.map(x=>{const row=html('tr');[x.symbol,x.rule,x.events+' / '+x.alerts,x.baseline.toFixed(4),x.peers.toFixed(4)].forEach(v=>row.append(comparisonCell('td',v)));return row;}));
}
for(const id of ['cmp-a','cmp-b','cmp-since'])$(id).onchange=()=>{if(dataset)compare()};
for(const k of ['index','turn','final'])$(k).onchange=()=>{if(dataset){draw();if(k==="index")lab()}};
$('source').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>10*1024*1024)throw Error('The dataset is too large.');load(JSON.parse(await f.text()))}catch(err){$('status').textContent=err.message}finally{e.target.value=''}};
}
