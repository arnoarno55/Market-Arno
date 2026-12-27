// Previous HTML releases declare their own inline replay. Keep this file scoped so
// an older page can still load the common cycle importer during a cache transition.
(() => {
'use strict';

const iso = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
const label = s => typeof s === 'string' && s.trim() && s.length < 180;

function validReplay(data) {
  return !!(label(data?.label) && Array.isArray(data.closes) && data.closes.length >= 2 &&
    data.closes.every((row,i) => iso(row?.date) && Number.isFinite(row.value) && row.value > 0 &&
      (!i || row.date > data.closes[i-1].date)) &&
    Array.isArray(data.indicators) && data.indicators.length &&
    data.indicators.every(series => label(series?.id) && label(series.label) && label(series.unit) &&
      label(series.source) && Array.isArray(series.observations) &&
      series.observations.every(o => iso(o?.period) && iso(o.released) &&
        o.released >= o.period && Number.isFinite(o.value))) &&
    new Set(data.indicators.map(s => s.id)).size === data.indicators.length);
}

// The cut-off applies before grouping. A late revision of an older period
// stays attached to that period instead of overwriting the newest one.
function replayState(closes, observations, day) {
  const prices = closes.filter(row => row.date <= day);
  let peak = null, alert = null;
  for (const row of prices) {
    if (!peak || row.value >= peak.value) {
      peak = row;
      alert = null;
    } else if (!alert && row.value <= peak.value * .8) {
      alert = {peak:peak.date, known:row.date};
    }
  }
  const releases = observations.filter(row => row.released <= day)
    .sort((a,b) => a.released.localeCompare(b.released) || a.period.localeCompare(b.period));
  const byPeriod = new Map();
  for (const row of releases) {
    if (!byPeriod.has(row.period)) byPeriod.set(row.period, []);
    byPeriod.get(row.period).push(row);
  }
  const periods = [...byPeriod.keys()].sort();
  const series = periods.map(period => byPeriod.get(period).at(-1));
  return {prices, alert, releases, byPeriod, periods, series};
}

const replayDemo = {
  label:'Drawdown', closes:[100,105,99,84.01,84,76,104.99,105].map((value,i) => ({date:'2020-01-0'+(i+1),value})),
  indicators:[{id:'eps',label:'Earnings',unit:'%',source:'Example',observations:[
    {period:'2019-06-30',released:'2020-01-02',value:4},
    {period:'2019-09-30',released:'2020-01-04',value:-2},
    {period:'2019-09-30',released:'2020-01-06',value:-1}
  ]}]
};

// Each public source is paired with its own release. Imported URLs are never followed.
const payrollDemo = {
  label:'US releases', closes:['07-30','07-31','08-02','09-05','09-06','09-18','10-03','10-04']
    .map(d => ({date:'2024-'+d,value:100})),
  indicators:[
    {id:'july',label:'July payrolls',unit:'jobs',source:'BLS',observations:[
      {period:'2024-07-31',released:'2024-08-02',value:114000,url:'https://www.bls.gov/news.release/archives/empsit_08022024.htm'},
      {period:'2024-07-31',released:'2024-09-06',value:89000,url:'https://www.bls.gov/news.release/archives/empsit_09062024.htm'},
      {period:'2024-07-31',released:'2024-10-04',value:144000,url:'https://www.bls.gov/news.release/archives/empsit_10042024.htm'}
    ]},
    {id:'fed',label:'Fed target',unit:'%',source:'Federal Reserve',observations:[
      {period:'2024-07-31',released:'2024-07-31',value:5.5,url:'https://www.federalreserve.gov/newsevents/pressreleases/monetary20240731a.htm'},
      {period:'2024-09-18',released:'2024-09-18',value:5,url:'https://www.federalreserve.gov/newsevents/pressreleases/monetary20240918a.htm'}
    ]}
  ]
};

if (typeof module !== 'undefined') module.exports = {replayState, validReplay, payrollDemo, replayDemo};
if (typeof document !== 'undefined') {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;
  const legacy = !$('replay-jobs');
  const fr = () => root.lang.startsWith('fr');
  const t = (en, french) => fr() ? french : en;
  const html = (tag,text) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    return node;
  };
  const svg = (tag,attrs) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [key,value] of Object.entries(attrs || {})) node.setAttribute(key,value);
    return node;
  };
  const fmt = (n, sign=false) => n == null ? '—' : n.toLocaleString(t('en-US','fr-FR'),
    {maximumFractionDigits:8,signDisplay:sign?'exceptZero':'auto'});
  const pct = n => n == null ? '—' : n.toLocaleString(t('en-US','fr-FR'),
    {style:'percent',minimumFractionDigits:1,maximumFractionDigits:1});
  const calendar = day => new Date(day+'T12:00:00Z').toLocaleDateString(t('en-US','fr-FR'),
    {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});

  function locale() {
    const canonical = t('https://arnaudjoakim.com/market/','https://arnaudjoakim.com/fr/market/');
    const meta = document.querySelector('meta[name="description"]');
    meta.dataset.en ??= meta.content;
    const title = document.querySelector('title');
    title.dataset.en ??= title.textContent;
    title.textContent = t(title.dataset.en,'Cycles de marché · Baisses boursières et révisions économiques | Arnaud Joakim');
    meta.content = t(meta.dataset.en,'Simulez une baisse boursière de 20 % ou suivez les révisions de l’emploi aux États-Unis. Comparez la première estimation au chiffre disponible à chaque date.');
    document.querySelector('link[rel=canonical]').href = canonical;
    const og = (name,value) => { document.querySelector('meta[property="og:'+name+'"]').content = value; };
    og('title',title.textContent);
    og('description',meta.content);
    og('url',canonical);
    og('image:alt',t('Arnaud Joakim and the Pilot Light J','Arnaud Joakim et le J de Pilot Light'));
    const ld = document.querySelector('script[type="application/ld+json"]');
    ld.textContent = JSON.stringify({...JSON.parse(ld.textContent),name:t('Market Cycles','Cycles de marché'),
      url:canonical,description:meta.content});
    document.querySelector('.aj-sign').setAttribute('aria-label',t('Arnaud Joakim home','Accueil d’Arnaud Joakim'));
    $('aj-locale').setAttribute('aria-label',t('Afficher en français','View in English'));
    $('aj-locale').lang = t('fr','en');
    $('previous-day').setAttribute('aria-label',t('Previous date','Date précédente'));
    $('next-day').setAttribute('aria-label',t('Next date','Date suivante'));
    for (const opt of document.querySelectorAll('option[data-fr]')) {
      opt.dataset.en ??= opt.text;
      opt.text = t(opt.dataset.en,opt.dataset.fr);
    }
    for (const node of document.querySelectorAll('.table-wrap')) {
      node.setAttribute('role','region');
      node.setAttribute('aria-label',node.parentElement.querySelector('h2 '+t('[lang=en]','[lang=fr]')).textContent);
    }
    for (const link of document.querySelectorAll('.related-tool a')) {link.pathname=link.pathname.replace(/^\/(fr\/)?market/,t('/market','/fr/market'));link.search=t('?lang=en','?lang=fr');}
  }
  function switchLanguage() {
    const next = t('fr','en');
    root.lang = next + '-CA';
    try { localStorage.setItem('aj.language.v1',next); } catch {}
    try {
      const u = new URL(location.href);
      u.pathname=next==='fr'?'/fr/market/':'/market/';u.searchParams.set('lang',next);
      if (/^#(en|fr)$/.test(u.hash)) u.hash = '';
      else if (/\blang=(en|fr)\b/.test(u.hash)) u.hash = u.hash.replace(/\blang=(en|fr)\b/,'lang='+next);
      history.replaceState(history.state,'',u);
    } catch {}
    locale();
    render();
    refreshCycles();
  }
  if (legacy) {
    // The previous page already owns localization and replay. Its native select
    // also needs to stay visible if the intervening stylesheet is still cached.
    Object.assign($('replay-indicator').style, {
      position:'static', opacity:'1', width:'100%', height:'auto', maxWidth:'100%', padding:'10px'
    });
    window.addEventListener('aj-locale-change',refreshCycles);
  } else {
    $('aj-locale').onclick = switchLanguage;
    locale();
  }
  let data, days, loadError = '', pending = 0, selectedPeriod = '';
  const range = $('replay-range'), select = $('replay-indicator'), period = $('period');
  const indicatorName = s => data === replayDemo ?
    t('S&P 500 earnings growth (year over year)','Croissance annuelle des bénéfices du S&P 500') :
    data !== payrollDemo ? s.label : s.id === 'july' ?
      t('US nonfarm payroll growth · July 2024','Variation de l’emploi non agricole aux États-Unis · juillet 2024') :
      t('Fed funds target range · announced upper limit','Taux directeur de la Fed · borne haute annoncée');
  function errors() {
    $('replay-error').textContent = loadError === 'size' ?
      t('Replay file exceeds 5 MB. Choose a smaller file.', 'Le fichier dépasse 5 Mo. Choisissez un fichier plus petit.') :
      loadError === 'invalid' ?
        t('Invalid replay JSON. Check the replay data format and try again.', 'Fichier JSON invalide. Vérifiez le format de la simulation et réessayez.') : '';
    $('replay-file').setAttribute('aria-invalid',String(!!loadError));
  }
  function setup(d) {
    if (!validReplay(d)) throw Error('invalid');
    data = d;
    days = [...new Set([...d.closes.map(r => r.date),...d.indicators.flatMap(s => s.observations.map(r => r.released))])]
      .filter(day => day >= d.closes[0].date && day <= d.closes.at(-1).date).sort();
    select.replaceChildren(...data.indicators.map(s => new Option(indicatorName(s),s.id)));
    range.max = String(days.length - 1);
    range.value = d === replayDemo || d === payrollDemo ? '5' : '0';
    loadError = selectedPeriod = '';
    render();
  }

  // Plot each release on its publication day. Price observations are connected,
  // while discrete releases (including revisions) have distinct markers.
  function graph(id,rows,day,unit='') {
    const host = $(id);
    host.replaceChildren();
    if (!rows.length) {
      host.textContent = t('No observations available by this date.','Aucune observation disponible à cette date.');
      return;
    }
    const isPrice = id === 'replay-prices';
    const origin = Date.parse(rows[0].date), span = Math.max(86400000,Date.parse(day)-origin);
    let low = Infinity, high = -Infinity;
    for (const r of rows) { low = Math.min(low,r.value); high = Math.max(high,r.value); }
    const x = r => 12 + 456 * ((Date.parse(r.date) - origin) / span);
    const y = r => low === high ? 49 : 86 - (r.value-low)/(high-low)*74;
    const chart = svg('svg',{viewBox:'0 -32 480 132','aria-hidden':'true'});
    chart.append(svg('line',{x1:12,x2:468,y1:94,y2:94,class:'axis'}));
    const points = rows.map(r => x(r)+','+y(r)).join(' ');
    if (isPrice) chart.append(svg('polyline',{points,fill:'none',class:'path'}));
    else if (rows.length > 500) {
      // A single path bounds DOM cost on large private histories.
      chart.append(svg('path',{d:rows.map(r => 'M'+x(r)+' '+y(r)+'h.1').join(' '),class:'dots'}));
    } else {
      for (const row of rows) {
        chart.append(svg('circle',{cx:x(row),cy:y(row),r:5,class:'dot'}));
      }
    }
    const last = rows.at(-1);
    chart.append(svg('circle',{cx:x(last),cy:y(last),r:7,class:'marker'}));
    // Values disclose the vertical scale. Omit overlapping captions on dense histories.
    const captions = [];
    const labels = low === high ? [last] : [last,rows[0],...(rows.length <= 10 ? rows : [])];
    for (const row of labels) {
      const value = fmt(row.value) + (unit === '%' ? t('%',' %') : '');
      const width = 16*value.length;
      if (width > 200) continue;
      const left = Math.max(10,Math.min(470-width,x(row)-width/2));
      if (captions.some(([a,b]) => left < b+14 && left+width > a-14)) continue;
      captions.push([left,left+width]);
      const text = svg('text',{x:left+width/2,y:y(row)-15,'text-anchor':'middle',class:'graph-value'});
      text.textContent = value;
      chart.append(text);
    }
    const scale = html('div');
    scale.className = 'scale';
    scale.append(html('span',calendar(rows[0].date)));
    if (rows[0].date !== day) scale.append(html('span',calendar(day)));
    host.append(chart,scale);
  }

  function values(s,number,difference=false) {
    const jobs = data === payrollDemo && s.id === 'july';
    const unit = jobs ? t('jobs','emplois') : difference && s.unit === '%' ?
      t(Math.abs(number) === 1 ? 'percentage point' : 'percentage points',Math.abs(number) <= 1 ? 'point de pourcentage' : 'points de pourcentage') : s.unit;
    return fmt(number,jobs || difference) + ' ' + unit;
  }
  function renderHistory(state,s) {
    const periods = state.periods;
    $('vintages').hidden = !periods.length;
    if (!state.byPeriod.has(selectedPeriod)) selectedPeriod = '';
    const current = selectedPeriod || state.releases.at(-1)?.period;
    const options = [...periods].reverse();
    if (period.options.length !== options.length || options.some((p,i) => period.options[i].value !== p))
      period.replaceChildren(...options.map(p => new Option(p,p)));
    for (const opt of period.options) opt.text = calendar(opt.value);
    period.disabled = options.length < 2;
    $('history').replaceChildren();
    for (const id of ['first-value','known-value','revision','history-note']) $(id).textContent = '';
    if (!current) return;
    period.value = current;
    const history = state.byPeriod.get(current), first = history[0], latest = history.at(-1);
    $('first-value').textContent = values(s,first.value);
    $('known-value').textContent = values(s,latest.value);
    $('revision').textContent = history.length === 1 ?
      t('No revision','Aucune révision') : values(s,latest.value-first.value,true);
    const fed = data === payrollDemo && s.id === 'fed';
    $('history-note').textContent = fed ?
      t('Each Fed decision is a separate observation. Choose an announcement date to see that decision.','Chaque décision de la Fed est une observation distincte. Choisissez une date pour consulter la décision correspondante.') :
      t('Changes compare successive releases for this period.','Chaque variation compare deux publications successives de cette période.');
    const list = document.createDocumentFragment();
    for (const [i,row] of history.entries()) {
      const li = html('li');
      const stamp = calendar(row.released);
      const link = data === payrollDemo && row.url;
      const date = html(link ? 'a' : 'span',stamp);
      if (link) {
        date.href = link;
        date.target = '_blank';
        date.rel = 'noopener noreferrer';
        date.textContent += fed ? t(' · Fed, 2 p.m. ET',' · Fed, 14 h HE') : t(' · BLS, 8:30 a.m. ET',' · BLS, 8 h 30 HE');
        date.setAttribute('aria-label',date.textContent + t(' · Open release in new tab',' · Ouvrir le communiqué dans un nouvel onglet'));
      }
      const change = i ? values(s,row.value-history[i-1].value,true) : t('First release','Première publication');
      li.append(date,html('b',values(s,row.value)),html('span',change));
      list.append(li);
    }
    $('history').append(list);
  }
  function render() {
    const day = days[Number(range.value)], indicator = data.indicators.find(s => s.id === select.value);
    const state = replayState(data.closes,indicator.observations,day);
    const last = state.releases.at(-1), price = state.prices.at(-1);
    const source = data === replayDemo ? t('Synthetic example','Exemple fictif') : indicator.source;
    $('replay-title').textContent = data === replayDemo ?
      t('Fictional prices and earnings. When did the decline reach 20%?', 'Cours et bénéfices fictifs. Quand la baisse a-t-elle atteint 20 % ?') :
      data === payrollDemo ?
        t('Actual US releases. Step back to August, then advance to see the revisions.', 'Publications américaines réelles. Revenez au mois d’août, puis avancez pour voir les révisions.') :
        t('Private dataset · ','Données privées · ') + data.label;
    for (const [i,s] of data.indicators.entries()) select.options[i].text = indicatorName(s);
    $('indicator-label').textContent = indicatorName(indicator);
    $('replay-date').textContent = day;
    range.setAttribute('aria-valuetext',calendar(day));
    $('previous-day').disabled = range.value === '0';
    $('next-day').disabled = range.value === range.max;
    const level = fmt(price.value);
    const known = state.alert;
    $('replay-market-status').textContent = data === payrollDemo ?
      t('Fixed example price of 100. No market return is being measured.', 'Cours fictif fixe de 100. Aucun rendement boursier n’est mesuré.') :
      t('Latest close of '+level+' on '+calendar(price.date)+'. ','Dernière clôture à '+level+' le '+calendar(price.date)+'. ') +
      (known ? t('The '+calendar(known.peak)+' peak qualified on '+calendar(known.known)+' with a decline of at least 20%.',
                  'Le recul depuis le sommet du '+calendar(known.peak)+' a atteint au moins 20 % le '+calendar(known.known)+'.') :
        t('No active 20% drawdown has been confirmed.','Aucune baisse en cours de 20 % n’est confirmée.'));
    const status = $('replay-earnings-status');
    if (!last) {
      status.textContent = t('No release for this indicator was available yet.','Aucune donnée publiée à cette date.');
    } else if (data === payrollDemo) {
      const day = calendar(last.released);
      status.textContent = indicator.id === 'july' ?
        t('On '+day+', the BLS estimated a seasonally adjusted gain of '+fmt(last.value)+' jobs in July.',
          'Le '+day+', le BLS estimait à '+fmt(last.value)+' le nombre d’emplois créés en juillet, après correction des variations saisonnières.') :
        t('The Fed announced an upper limit of '+fmt(last.value)+'% on '+day+'.',
          'Le '+day+', la Fed a annoncé une borne haute de '+fmt(last.value)+' %.');
    } else {
      status.textContent = values(indicator,last.value) + t(' for the period ending ',' pour la période se terminant le ') +
        calendar(last.period) + t(' (published ',' (publication du ') + calendar(last.released) + '). ' + source + '.';
    }
    graph('replay-prices',state.prices,day);
    graph('replay-earnings',state.releases.map(r => ({date:r.released,value:r.value})),day,indicator.unit);
    renderHistory(state,indicator);
    errors();
  }
  async function readReplay(e) {
    const input = e.target, file = input.files[0];
    if (!file) return;
    const request = ++pending;
    input.value = '';
    try {
      if (file.size > 5000000) throw Error('size');
      const content = await file.text();
      if (request === pending) setup(JSON.parse(content));
    } catch {
      if (request !== pending) return;
      loadError = file.size > 5000000 ? 'size' : 'invalid';
      errors();
    }
  }
  if (!legacy) {
    range.oninput = render;
    $('previous-day').onclick = () => { range.stepDown(); render(); };
    $('next-day').onclick = () => { range.stepUp(); render(); };
    select.onchange = () => { selectedPeriod = ''; render(); };
    period.onchange = () => { selectedPeriod = period.value; render(); };
    for (const [id,d] of [['replay-reset',replayDemo],['replay-jobs',payrollDemo]]) {
      $(id).onclick = () => { pending++; $('replay-file').value = ''; setup(d); };
    }
    $('replay-file').onchange = readReplay;
    setup(replayDemo);
  }

  // Cycle imports are independent of replay files. Labels from imports remain verbatim.
  const date = day => Date.parse(day+'T00:00:00Z');
  let dataset = null, chosen = null, cycleError = '', cycleRequest = 0;
  const hint = () => t('Select a point or row to see the cycle details.', 'Sélectionnez un point ou une ligne pour voir les détails du cycle.');
  function detail(c) {
    chosen = c;
    if (!c) { $('detail').textContent = hint(); return; }
    const peak = fmt(c.high), low = fmt(c.close);
    const recovered = c.recovered || t('on an unspecified date','à une date non précisée');
    $('detail').textContent = t('Peak of '+peak+' on '+c.peak+', low of '+low+' on '+c.low,
      'Sommet de '+peak+' le '+c.peak+', creux de '+low+' le '+c.low) + ' ('+pct(c.loss)+'). ' +
      (c.confirmed ? t('Previous record regained '+recovered+'.', 'Sommet précédent retrouvé '+(c.recovered?'le ':'')+recovered+'.') :
        t('The low is provisional until the previous record is regained.', 'Le creux reste provisoire tant que le sommet précédent n’a pas été retrouvé.')) +
      (iso(c.known) ? t(' The decline reached 20% on ', ' La baisse a atteint 20 % le ') + c.known+'.' : '');
  }
  function load(d) {
    dataset=d;
    chosen=null;
    for (const [id,preferred] of [['index','SPX'],['cmp-a','SPX'],['cmp-b','IXIC']]) {
      const field = $(id);
      field.replaceChildren(...d.indices.map(i => new Option(id==='index' ? i.name+' ('+i.symbol+')' : i.name,i.symbol)));
      if (d.indices.some(i=>i.symbol===preferred)) field.value=preferred;
    }
    $('index').disabled=false;
    $('provenance').textContent=d.source;
    $('results').hidden=false;
    refreshCycles();
  }
  function draw() {
    const i = dataset.indices.find(i => i.symbol === $('index').value);
    const c = i.cycles.filter(x => !$('final').checked || x.confirmed).sort((a,b)=>a.peak.localeCompare(b.peak));
    const turn = $('turn').value;
    detail(c.includes(chosen) ? chosen : null);
    const card=(a,b)=>{const el=html('div');el.append(html('strong',a),html('span',b));return el;};
    $('stats').replaceChildren(card(i.symbol,i.name),card(c.length,t('Cycles shown','Cycles affichés')),
      card(c.length?pct(c.reduce((n,x)=>Math.min(n,x.loss),0)):'—',t('Deepest decline','Plus forte baisse')),
      card(i.asOf??'—',t('Data through','Données jusqu’au')));
    $('rows').replaceChildren(...[...c].reverse().map(x => {
      const tr=html('tr'), td=html('td'), b=html('button',x.peak);
      b.type='button'; b.onclick=()=>detail(x);
      td.append(b);tr.append(td);
      [x.low+(x.confirmed?'':t(' (provisional)',' (provisoire)')),pct(x.loss),fmt(x.days),x.recovered??'—',fmt(x.underwater)]
        .forEach((v,k)=>{const cell=html('td',v);if(k===1)cell.className='decline';tr.append(cell);});
      return tr;
    }));
    $('plot').replaceChildren();
    if (!c.length) {
      $('plot').append(html('p',t('No cycles match these filters.','Aucun cycle ne correspond à ces filtres.')));
      return;
    }
    const g=svg('svg',{viewBox:'0 0 950 290',role:'group','aria-label':t('Cycle timeline on a logarithmic scale','Chronologie des cycles sur une échelle logarithmique')});
    const min=c.reduce((m,x)=>Math.min(m,date(x.peak)),Infinity), max=c.reduce((m,x)=>Math.max(m,date(x.low)),-Infinity);
    const lo=Math.floor(Math.log10(c.reduce((m,x)=>Math.min(m,x.close),Infinity)));
    const hi=Math.ceil(Math.log10(c.reduce((m,x)=>Math.max(m,x.high),0)));
    const X=s=>73+Math.max(0,date(s)-min)/Math.max(max-min,1)*846,Y=v=>242-(Math.log10(v)-lo)/Math.max(hi-lo,1)*191;
    const axisText=(x,y,t,anchor='start')=>{const e=svg('text',{x,y,'text-anchor':anchor,class:'axis-label'});e.textContent=t;g.append(e);};
    for (let p=lo;p<=hi;p++) {
      const v=Math.pow(10,p),y=Y(v);
      g.append(svg('line',{x1:73,y1:y,x2:919,y2:y,class:'axis'}));
      axisText(65,y+4,fmt(v),'end');
    }
    const seen = new Set();
    for (let k=0;k<=5;k++) {
      const year=new Date(min+(max-min)*k/5).getUTCFullYear();
      if (!seen.has(year)) axisText(73+846*k/5,270,year,'middle');
      seen.add(year);
    }
    for (const a of c) {
      const xp=X(a.peak), xb=X(a.low), yp=Y(a.high), yb=Y(a.close);
      if (turn==='both') g.append(svg('line',{x1:xp,y1:yp,x2:xb,y2:yb,class:'cycle'}));
      for (const [which,x,y] of [['top',xp,yp],['bottom',xb,yb]]) {
        if (turn !== 'both' && turn !== which) continue;
        const top = which === 'top';
        const name = top ? a.peak+t(' major top',' sommet majeur') :
          a.low+(a.confirmed ? t(' bottom',' creux') : t(' provisional bottom',' creux provisoire'));
        const point=svg('g',{tabindex:'0',role:'button',class:'point','aria-label':name,transform:'translate('+x+' '+y+')'});
        const points=top?'0,-7 -7,5 7,5':a.confirmed?'0,7 -7,-5 7,-5':'0,-7 -7,0 0,7 7,0';
        point.append(svg('polygon',{points,class:top?'top':a.confirmed?'bottom':'pending'}));
        point.onclick=()=>detail(a);
        point.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();detail(a);}};
        g.append(point);
      }
    }
    $('plot').append(g);
  }
  function compare() {
    const pair=['cmp-a','cmp-b'].map(id => dataset.indices.find(i=>i.symbol===$(id).value));
    const starts=pair.map(i=>i.first??i.cycles.map(c=>c.peak).sort()[0]);
    const ends=pair.map(i=>i.asOf??'9999-12-31');
    const requested=$('cmp-since').value;
    const since=[...starts,...(requested==='shared'?[]:[requested])].sort().at(-1);
    const through=ends.sort()[0];
    $('cmp-start').textContent = since>through ?
      t('No shared dates. Choose an earlier start or a different index.', 'Aucune date commune. Choisissez une date antérieure ou un autre indice.') :
      t('Common window from ','Période commune du ') + since +
      (through==='9999-12-31'?t(' onward',' à la fin de la série'):t(' to ',' au ')+through) +
      t('. Recovery medians exclude cycles still open at the common end date.',
        '. Les médianes de reprise excluent les cycles encore ouverts à la fin de la période commune.');
    const header=html('tr');
    [t('Metric','Mesure'),...pair.map(i=>i.symbol)].forEach(v=>header.append(html('th',v)));
    $('cmp-head').replaceChildren(header);
    const summary=pair.map(i=>summarize(i.cycles,since,through));
    const n=v=>v==null?'—':fmt(Math.round(v));
    const rows=[
      [t('Major cycles','Cycles majeurs'),s=>s.count],
      [t('Median decline','Baisse médiane'),s=>pct(s.drop)],
      [t('Median days to bottom','Délai médian avant le creux (jours)'),s=>n(s.down)],
      [t('Cycles with a recorded recovery','Cycles avec reprise observée'),s=>s.recovered],
      [t('Median days to recover from peak','Délai médian de reprise (jours)'),s=>n(s.underwater)]
    ];
    $('cmp-body').replaceChildren(...rows.map(([name,fn])=>{
      const row=html('tr');
      row.append(html('th',name),...summary.map(s=>html('td',since>through?'—':fn(s))));
      return row;
    }));
  }
  function lab() {
    const tests=Array.isArray(dataset.tests)?dataset.tests.filter(x=>['All markets',$('index').value].includes(x?.symbol)&&
      [x.alerts,x.events,x.baseline,x.peers].every(Number.isFinite)):[];
    $('lab').hidden=!tests.length;
    const number=v=>v.toLocaleString(t('en-US','fr-FR'),{minimumFractionDigits:4,maximumFractionDigits:4});
    $('lab-rows').replaceChildren(...tests.map(x=>{
      const row=html('tr');
      [x.symbol==='All markets'?t('All markets','Tous les marchés'):x.symbol,x.rule,x.events+' / '+x.alerts,number(x.baseline),number(x.peers)]
        .forEach(v=>row.append(html('td',v)));
      return row;
    }));
  }
  function refreshCycles() {
    $('source').setAttribute('aria-invalid',String(!!cycleError));
    if (cycleError || dataset) $('status').textContent = cycleError==='size' ?
      t('Choose a file up to 10 MB.', 'Choisissez un fichier de 10 Mo maximum.') : cycleError ?
      t('Invalid cycle file. Choose a Market Cycles JSON export.', 'Fichier de cycles invalide. Choisissez un export JSON de Cycles de marché.') :
      t('Data loaded locally. Nothing was uploaded.', 'Données chargées dans le navigateur. Aucun fichier envoyé.');
    if (dataset) { draw(); compare(); lab(); }
  }
  for (const id of ['cmp-a','cmp-b','cmp-since']) $(id).onchange=()=>{if(dataset)compare();};
  for (const id of ['index','turn','final']) $(id).onchange=()=>{if(dataset){draw();if(id==='index')lab();}};
  $('source').onchange = async e => {
    const file=e.target.files[0];
    if (!file) return;
    const token=++cycleRequest;
    e.target.value='';
    try {
      if (file.size>10485760) throw Error('size');
      const content=await file.text();
      if (token!==cycleRequest) return;
      const next=JSON.parse(content);
      if (!valid(next)) throw Error('invalid');
      cycleError='';
      load(next);
    } catch {
      if (token!==cycleRequest) return;
      cycleError=file.size>10485760?'size':'invalid';
      refreshCycles();
    }
  };
}

function valid(d) {
  return d?.version===1 && typeof d.source==='string' && Array.isArray(d.indices) && d.indices.length>0 &&
    d.indices.every(i=>typeof i?.symbol==='string'&&typeof i.name==='string' && Array.isArray(i.cycles) &&
    i.cycles.length>0 && i.cycles.every(c=>iso(c?.peak)&&iso(c.low) && [c.high,c.close].every(x=>Number.isFinite(x)&&x>0) &&
    Number.isFinite(c.loss) && c.loss<=-.199 && typeof c.confirmed==='boolean'));
}
function median(a) {
  const b=a.filter(Number.isFinite).sort((x,y)=>x-y);
  return !b.length?null:(b[Math.floor((b.length-1)/2)]+b[Math.floor(b.length/2)])/2;
}
function summarize(cycles,since,through='9999-12-31') {
  const a=cycles.filter(c=>c.peak>=since&&c.peak<=through);
  const closed=a.filter(c=>c.confirmed&&c.recovered&&c.recovered<=through&&Number.isFinite(c.underwater));
  return {count:a.length,drop:median(a.map(c=>c.loss)),down:median(a.map(c=>c.days)),
    underwater:median(closed.map(c=>c.underwater)),recovered:closed.length};
}
if (typeof module!=='undefined') Object.assign(module.exports,{valid,median,summarize});
})();
