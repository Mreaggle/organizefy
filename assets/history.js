'use strict';
/* Retrospectivas do Organizefy. Apenas agregados públicos, calculados em tools/history.py. */
window.listeningReport = function ({D, streams, esc, nf, enc, ic, view, toast, catalogHTML}) {
  const names = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
  const week = ['Seg','Ter','Qua','Qui','Sex','Sáb','Dom'];
  const tabs = {resumo:'Resumo', tops:'Rankings', rotina:'Hábitos', cruzamentos:'Cruzamentos', tempo:'Evolução', acervo:'Acervo'};
  const kinds = {songs:'Músicas', artists:'Artistas', albums:'Álbuns', duration:'Por tempo', outside:'Fora das playlists', shows:'Podcasts'};
  const dimensions = {g:'Gêneros',s:'Subgêneros',h:'Humores',pl:'Playlists',dec:'Décadas',bpm:'BPM',lk:'Curtidas'};
  const catalog = D.tracks.filter(t => !t.x);
  const byId = new Map(catalog.map(t=>[t.sp,t]));
  const fmt = x => x.toLocaleString('pt-BR',{maximumFractionDigits:1});
  const pct = (x,y) => y ? fmt(100*x/y)+'%' : '—';
  const date = v => v ? v.split('-').reverse().join('/') : '—';
  const mins = ms => nf(Math.round(ms/60000));
  const time = ms => {
    const m = Math.round(ms/60000);
    if (!m && ms) return '<1 min';
    return m < 60 ? m+' min' : nf(Math.floor(m/60))+' h '+String(m%60).padStart(2,'0');
  };
  const sum = list => list.reduce((s,v)=>s+v,0);
  const maxIndex = a => a.indexOf(Math.max(...a));
  const periodLabel = key => key==='all' ? 'Todo o histórico' : key==='wrapped' ? 'Até 15/11/2026' : key;
  const url = (tab, arg='', key=period) => `#/stats/${key}/${tab}${arg?'/'+arg:''}`;
  const link = (text,href,on) => `<a class="chip${on?' on':''}" href="${href}" ${on?'aria-current="page"':''}>${text}</a>`;
  const panel = (title,sub,body) => `<section class="panel"><h2>${title}</h2>${sub?`<p class="sub">${sub}</p>`:''}${body}</section>`;
  const kpis = items => `<div class="kpis listen-kpis">${items.map(([label,value,note])=>`<div class="kpi"><small>${label}</small><b>${esc(value)}</b><span>${esc(note)}</span></div>`).join('')}</div>`;
  const facts = items => `<div class="rec-facts">${items.map(([l,v,n])=>`<div><small>${esc(l)}</small><b>${esc(v)}</b><span>${esc(n)}</span></div>`).join('')}</div>`;
  const table = (head, rows) => `<div class="tbl-wrap"><table class="listen-table"><thead><tr>${head.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const chips = (options,sel,tab) => `<div class="chips listen-filters">${Object.entries(options).map(([k,v])=>link(v,url(tab,k),k===sel)).join('')}</div>`;
  let data, covers, period, s, labels, section, dimension, sort, request=0;
  const art = r => byId.get(r.id)?.i || covers[r.id];
  function picture(r) {
    return art(r) ? `<img src="${esc(art(r))}" alt="" loading="lazy">` : `<span class="listen-ph">${esc(r.k?.[0]||'♪')}</span>`;
  }
  function hero() {
    const title = period==='all' ? data.years[0]+' — '+data.years.at(-1) : period==='wrapped' ? '2026 · até 15 de novembro' : period;
    const covers = s.ranks.songs.slice(0,3);
    return `<section class="listen-hero">
      <div class="rec-main"><div class="rec-tag">${ic('stats')} Retrospectiva · ${title}</div>
      <div class="rec-total">${mins(s.total)} <span>minutos</span></div>
      <p>${fmt(s.total/86400000)} dias de reprodução no Spotify, incluindo podcasts e sessões privadas.</p>
      <button class="btn primary" data-recap>${ic('share')} Baixar retrospectiva</button></div>
      <div class="rec-art"><div>${covers.reverse().map(picture).join('')}</div><strong>${esc(covers.at(-1).k)}</strong><small>${esc(covers.at(-1).by)} · nº 1 com ${nf(covers.at(-1).plays)} escutas</small></div>
    </section>`;
  }
  function rankRow(r, i, kind) {
    const pod = kind==='shows', song = ['songs','outside','duration'].includes(kind);
    const sub = pod ? r.n+' episódios' : kind==='artists' ? r.n+' faixas · '+r.days+' dias' : r.by;
    const info = `<span class="rec-pos">${i+1}</span>${picture(r)}<span class="rec-name"><b>${esc(r.k)}</b><small>${esc(sub)}</small></span>
      <span class="rec-value"><b>${pod||kind==='duration'?time(r.ms):nf(r.plays)}</b><small>${pod?nf(r.days)+' dias':kind==='duration'?nf(r.plays)+' escutas':time(r.ms)}</small></span>`;
    const t = byId.get(r.id);
    return `<details class="rec-detail"><summary class="rec-item">${info}${ic('down')}</summary>
      <div class="rec-journey"><p>${nf(r.days)} dias no período · Primeira vez no histórico em ${date(r.first)} · Última no período em ${date(r.last)}</p>
      ${!pod&&!song?`<p>${nf(r.n)} faixas · A mais tocada foi <b>${esc(r.best)}</b> (${r.times}×)</p>`:''}
      ${bars(labels,r.trend,x=>pod?time(x):nf(x)+' escutas')}
      <output class="rec-caption">Selecione uma barra para ver o valor.</output><div class="chips">${t?`<button class="btn" data-info="${t.id}">${song?'Ver ficha':'Ficha da mais ouvida'}</button>`:''}
      ${!pod?`<a class="btn ghost" href="https://open.spotify.com/track/${r.id}" target="_blank" rel="noopener">${ic('external')}${song?'Abrir no Spotify':'Ouvir a mais tocada'}</a>`:''}</div>
      </div></details>`;
  }
  function tops(kind) {
    const note = {songs:'Gravações por URI do Spotify.', artists:'Artista principal registrado no histórico.',
      albums:'Título e artista do lançamento, incluindo singles, EPs e coletâneas.',
      duration:'Músicas por tempo total registrado, incluindo trechos curtos. Cada música teve ao menos uma escuta válida. As barras usam escutas.',
      outside:'Gravações cuja URI não aparece nas playlists atuais. Outra edição pode estar no acervo.',
      shows:'Programas por tempo registrado, incluindo trechos curtos.'};
    const items = s.ranks[kind];
    return chips(kinds,kind,'tops')+panel(items.length?`Top ${items.length} · ${kinds[kind]}`:kinds[kind],
      note[kind]+(['shows','duration'].includes(kind)?'':' Ordem por escutas acima de 30 s. Empates usam o tempo total.')+' Abra uma linha para ver a evolução.',
      items.map((r,i)=>rankRow(r,i,kind)).join('') || '<p class="note">Sem reproduções neste período.</p>');
  }
  function bars(keys,values,format,interactive=false) {
    const max = Math.max(...values,1);
    return `<div class="rec-bars ${interactive?'big':''}">${keys.map((k,i)=>{

      return `<button ${interactive?`data-bin="${i}" aria-pressed="${i===maxIndex(values)}"`:''} aria-label="${k} · ${esc(format(values[i]))}" class="rec-col" title="${k} · ${esc(format(values[i]))}">
        <span><i style="height:${values[i]*100/max}%"></i></span><small>${k}</small></button>`;
    }).join('')}</div>`;
  }
  function binInfo(i) {
    const p = s.periods[i];
    const title = period==='all' ? `<a href="${url('resumo','',p.k)}">${p.k} ↗</a>` : labels[i];
    return `<b>${title} · ${mins(p.ms)} min</b> ${p.ms?`<span>${nf(p.plays)} escutas · ${nf(p.days)} dias · ${nf(p.new)} estreias</span><span>${esc(p.song)}</span>`:'<span>Sem música registrada</span>'}`;
  }
  function timeline() {
    const vals = s.periods.map(x=>x.ms);
    return panel(period==='all'?'Minutos de música por ano':'Minutos de música por mês','Selecione uma barra para ver as escutas e a faixa líder.',
      bars(labels,vals,x=>mins(x)+' min',true)+`<div id="bin-info" aria-live="polite">${binInfo(maxIndex(vals))}</div>`);
  }
  function quiz() {
    const correct=s.ranks.artists[0];
    const alternatives=s.ranks.artists.slice(0,4).sort((a,b)=>a.k.localeCompare(b.k,'pt-BR'));
    return panel('Você lembra quem liderou?', 'Qual artista teve mais escutas neste período, com o tempo ouvido como desempate?',
      `<div class="chips rec-quiz">${alternatives.map(a=>`<button class="chip" data-answer="${a===correct}">${esc(a.k)}</button>`).join('')}</div><output aria-live="polite"></output>`);
  }
  function overview() {
    const all = period==='all', a = s.ranks.artists[0], r = s.ranks.songs[0];
    const highlight = type=>`<section class="panel"><div class="rec-title"><h2>${kinds[type]} em destaque</h2><a href="${url('tops',type)}">Ver ranking</a></div>
      ${s.ranks[type].slice(0,5).map((x,i)=>rankRow(x,i,type)).join('')}</section>`;
    const genres = breakdown('g').filter(v=>v.plays).sort((a,b)=>b.ms-a.ms);
    const top = genres[0];
    const previous = data.periods[Number(period)-1];
    const delta = previous ? (s.music/previous.music-1)*100 : 0;
    return hero()+kpis([['Escutas',nf(s.plays),'mais de 30 segundos'],['Músicas',nf(s.tracks),'gravações distintas'],
      ['Artistas',nf(s.artists),'artistas principais'],['Dias com música',nf(s.days),mins(s.music/s.days)+' min por dia ativo']])+
    quiz()+
    `<div class="panels rec-pair">${highlight('songs')}${highlight('artists')}</div>`+
    timeline()+
    panel('O que marcou '+(all?'esses anos':periodLabel(period)),'',
      `<div class="rec-read"><p><b>${esc(a.k)}</b> liderou com ${nf(a.plays)} escutas de ${a.n} faixas em ${a.days} dias. ${a.k===r.by?'Também assinou a música nº 1.':`A liderança entre as músicas ficou com <b>${esc(r.k)}</b>, de ${esc(r.by)}.`}</p>
      ${previous?`<p>Foram <b>${fmt(Math.abs(delta))}% ${delta>=0?'mais':'menos'} minutos de música</b> do que em ${Number(period)-1}. Das ${nf(s.previous)} faixas daquele ano, ${nf(s.returns)} voltaram. ${period==='2026'?'O recorte de 2026 termina em dezembro, antes do fim do ano.':''}</p>`:''}
      ${top?`<p><b>${esc(top.k)}</b> responde por ${pct(top.ms,s.mappedMs)} do tempo identificado nas playlists e ${pct(top.size,data.size)} das gravações do catálogo. A correspondência por URI cobre ${pct(s.mappedMs,s.music)} dos minutos de música. <a href="${url('cruzamentos')}">Comparar gêneros ↗</a></p>`:''}
      <p>Das ${nf(s.tracks)} músicas, <b>${nf(s.once)}</b> apareceram só uma vez. As dez mais ouvidas somaram ${nf(s.topShare)} escutas (${pct(s.topShare,s.plays)}).</p></div>`)+
    panel('Recordes e reencontros','',facts([
      ['Maior sequência',s.streak.n+' dias com música',date(s.streak.start)+' a '+date(s.streak.end)],
      ['Dia com mais escutas',nf(s.peak[1])+' escutas',date(s.peak[0])],
      ['Mais dias diferentes',s.topDay[0],s.topDay[1]+' · '+s.topDay[2]+' dias'],
      ['Artista em dias seguidos',s.artistRun[0],s.artistRun[1].n+' dias a partir de '+date(s.artistRun[1].start)],
      ['Maior intervalo entre escutas',s.comeback[1],s.comeback[2]+' · '+nf(s.comeback[0])+' dias, de '+date(s.comeback[3])+' a '+date(s.comeback[4])],
      ['Dia de mais descobertas',nf(s.newDay[1])+' músicas novas',date(s.newDay[0])],
      ['Primeira escuta',s.firstTrack[0],s.firstTrack[1]+' · '+date(s.firstTrack[2])],
      ['Última escuta',s.lastTrack[0],s.lastTrack[1]+' · '+date(s.lastTrack[2])]
    ]))+
    panel('Além das músicas','Os minutos de vídeo já estão nos totais de música ou podcasts.',facts([
      ['Música',time(s.music),nf(s.albums)+' lançamentos diferentes'],['Podcasts',time(s.podcasts),nf(s.episodes)+' episódios'],
      ['Com vídeo',time(s.video),'Músicas e episódios'],['Sessões privadas',time(s.total-s.music-s.podcasts),'Apenas no total de minutos']
    ])+`<a class="rec-more" href="${url('tops','shows')}">Ver podcasts ↗</a>`);
  }
  function heatLabel(i) {
    const d = Math.floor(i/24), h = i%24;
    return `${week[d]} · ${String(h).padStart(2,'0')}h às ${String(h).padStart(2,'0')}h59 · ${time(s.habits.grid[d][h])} no período`;
  }
  function habits() {
    const h=s.habits, flat=h.grid.flat(), max=Math.max(...flat);
    const grid=h.grid.map((row,d)=>`<div><small>${week[d]}</small>${row.map((v,j)=>`<button aria-label="${heatLabel(24*d+j)}" data-hour="${24*d+j}" style="--level:${v?Math.max(.09,Math.sqrt(v/max)):0}"></button>`).join('')}</div>`).join('');
    const heat = `<div class="rec-heat"><div><small></small>${Array.from({length:24},(_,i)=>`<small>${i%3?'':i+'h'}</small>`).join('')}</div>${grid}</div>
      <div class="rec-heat-key"><span id="hour-info" aria-live="polite">${heatLabel(maxIndex(flat))}</span><span>Menos <i></i> Mais</span></div>`;
    const weekend = sum(h.grid.slice(5).flat());
    const rates = a=>table(['Modo','Inícios','Pulos','Tempo'],a.map(v=>[v.k,nf(v.n),pct(v.skip,v.n),time(v.ms)]));
    return kpis([['Sessões estimadas',nf(h.sessions),'pausa maior que 30 min'],['Sessão típica',time(h.median),'mediana de música'],
      ['Fim de semana',pct(weekend,s.music),time(weekend)+' de música'],['Em modo offline',time(h.offline),'tempo sinalizado no ZIP']])+
      panel('Mapa da semana','Minutos de música por dia e hora de término em São Paulo. Toque ou passe o mouse sobre um quadrado.',heat)+
      panel('A trilha de cada turno','Artistas por escutas. Humor mais frequente e BPM mediano entre as escutas identificadas.',
        facts(h.parts.map((p,i)=>[p.k+' · '+i*6+'h a '+(i+1)*6+'h',p.artist||'—',
          time(p.ms)+(p.count?' · '+(p.mood||'Sem humor')+' · '+(p.bpm||'—')+' BPM · '+nf(p.count)+' identificadas':' · Sem correspondência')])) )+
      kpis([['Modo aleatório',pct(h.shuffle,s.starts),nf(h.shuffle)+' inícios'],['Pulos',pct(h.skip,s.starts),nf(h.skip)+' marcados pelo Spotify'],
        ['Fim da faixa',pct(h.done,s.starts),'motivo de saída trackdone'],['Até 30 segundos',pct(s.starts-s.plays,s.starts),nf(s.starts-s.plays)+' trechos curtos']])+
      `<div class="panels rec-pair">${panel('Onde a música tocou','Famílias de dispositivos por tempo.',rates(h.devices))}
      ${panel('Aleatório e escolha direta','Dois pares de comparação. Um início pode estar nos dois pares.',rates(h.starts))}</div>`+
      panel('No repeat','Escutas consecutivas na mesma sessão, sem outra música ou trecho curto entre elas.',
        facts([['Maior repetição',h.loop[0],h.loop[1]+' · '+nf(h.loop[2])+' vezes a partir de '+date(h.loop[3])],
        ['Sessão mais longa',time(h.longest),'Soma dos trechos registrados']])+
        (h.pairs.length?table(['Primeira música','Na sequência','Vezes'],h.pairs.map(([a,b,n])=>[esc(a),esc(b),nf(n)])):'<p class="note">Nenhuma dupla de músicas diferentes se repetiu nesta ordem.</p>'));
  }

  function breakdown(key,range=period) {
    const selected=data.periods[range];
    const groups = new Map();
    for (const t of catalog) {
      const v = streams[range][t.sp];
      let keys = [t[key]||'Sem classificação'];
      if (key==='pl') keys = t.pl;
      if (key==='lk') keys = [t.lk?'Curtidas':'Sem curtida'];
      if (key==='dec') keys = [t.r?Math.floor(Number(t.r.slice(0,4))/10)*10+'s':'Sem data'];
      if (key==='bpm') {
        const n = t.bpm;
        keys = [!n?'Sem BPM':n<90?'<90':n<110?'90–109':n<125?'110–124':n<135?'125–134':n<145?'135–144':n<160?'145–159':n<180?'160–179':'180+'];
      }
      for (const id of keys) {
        const p = key==='pl'?D.playlists[id]:null;
        if (!groups.has(id)) groups.set(id,{k:p?p.n:id,href:p?'#/p/'+p.id:['g','s','h','dec'].includes(key)?'#/'+(key==='dec'?'d':key)+'/'+enc(id):'',
          size:0,heard:0,plays:0,ms:0,starts:0,skips:0});
        const g = groups.get(id);
        g.size++;
        if (!v) continue;
        if (v.plays) g.heard++;
        for (const k of ['ms','plays','starts','skips']) g[k]+=v[k];
      }
    }
    return [...groups.values()].map(g=>({...g,ratio:g.heard/g.size,share:g.ms/selected.mappedMs,weight:g.size/data.size,
      lift: (g.ms/selected.mappedMs)/(g.size/data.size), rate:g.starts?g.skips/g.starts:-1}));
  }
  function crossTable() {
    const rows = breakdown(dimension);
    const columns = {k:dimensions[dimension],ms:'Tempo',plays:'Escutas',heard:'Ouvidas',size:'Catálogo',ratio:'Cobertura',lift:'Peso relativo',rate:'Pulos'};
    rows.sort((a,b)=>(sort.key==='k'?a.k.localeCompare(b.k,'pt-BR'):a[sort.key]-b[sort.key])*sort.dir);
    const head=Object.entries(columns).map(([k,v])=>`<button data-csort="${k}">${v}${sort.key===k?(sort.dir>0?' ↑':' ↓'):''}</button>`);
    const maxShare = Math.max(...rows.flatMap(g=>[g.share,g.weight]));
    const body=rows.map(g=>[
      `${g.href?`<a href="${g.href}">${esc(g.k)}</a>`:esc(g.k)}<div class="rec-compare">
        <i style="width:${100*g.share/maxShare}%"></i><i style="width:${100*g.weight/maxShare}%"></i></div>
        <small>${pct(g.ms,s.mappedMs)} do tempo · ${pct(g.size,data.size)} das faixas</small>`,
      time(g.ms),nf(g.plays),nf(g.heard),nf(g.size),pct(g.heard,g.size),fmt(g.lift)+'×',pct(g.skips,g.starts)]);
    return table(head,body);
  }
  function cross() {
    const notes = dimension==='pl'?'Uma faixa pode estar em várias listas. O ZIP não identifica a playlist de origem. A tabela mede o repertório atual de cada lista, com cada URI contada uma vez por lista.':
      'Cada gravação conta uma vez. Rótulos combinados ficam juntos. As classificações são as do acervo atual.';
    return kpis([['Escutas identificadas',nf(s.mapped),pct(s.mapped,s.plays)+' das escutas'],['Tempo identificado',time(s.mappedMs),pct(s.mappedMs,s.music)+' da música'],
      ['Catálogo ouvido',pct(s.mappedTracks,data.size),nf(s.mappedTracks)+' de '+nf(data.size)+' gravações'],['Entre as curtidas',pct(s.likes,s.mapped),nf(s.likes)+' escutas identificadas']])+
      chips(dimensions,dimension,'cruzamentos')+
      panel('Tempo ouvido × tamanho no catálogo',notes,`<div class="legend"><span><i style="background:var(--accent)"></i>Tempo identificado</span><span><i style="background:var(--s1)"></i>Gravações no catálogo</span></div>
        <p class="rec-caption">Peso de 2× significa o dobro da participação no tempo em relação à presença no catálogo. Cobertura indica a parcela das gravações com ao menos uma escuta. Selecione um cabeçalho para ordenar.</p>
        <div id="cross-table">${crossTable()}</div>`)+
      panel('O que ficou de fora','Comparação por URI exata com as playlists do acervo em '+date(data.catalog)+'.',
        `<div class="rec-read"><p>${nf(s.tracks-s.mappedTracks)} gravações ouvidas não têm a mesma URI nas listas. Por outro lado, ${nf(data.size-s.mappedTracks)} gravações das listas não passaram de 30 segundos em nenhuma sessão fora do modo privado neste período.</p></div>
        <div class="chips"><a class="btn" href="${url('tops','outside')}">Top fora das listas</a>
        <a class="btn" href="#/tracks/period=${period}&amp;heard=zero&amp;view=table&amp;sort=acervo&amp;dir=1">Explorar sem escuta</a></div>`)+
      panel('O que acompanha a repetição?', 'Correlação de Pearson com o número de escutas por gravação ouvida. A última linha usa dias com escutas. Valores próximos de zero indicam pouca relação linear. Correlação não implica causa.',
        table(['Variável','Amostra','Correlação (r)'],s.correlations.map(v=>[v.k,nf(v.n),v.r==null?'—':v.r.toLocaleString('pt-BR',{minimumFractionDigits:3})])))+
      panel('Do catálogo para o histórico','Consulte também os dados estáticos e as fontes do acervo.',
        `<a class="btn" href="${url('acervo')}">Ver acervo completo</a>`);
  }

  function compareYears(first,second) {
    const [a,b] = [data.periods[first],data.periods[second]];
    const shared=data.overlap[[first,second].sort().join('-')];
    if(!shared)return '<p>Escolha dois anos diferentes.</p>';
    const compare=(label,x,y,unit=nf)=>[label,unit(x),unit(y),x?((y>x?'+':'')+fmt(100*(y/x-1))+'%'):'—'];
    const genres = year=>new Map(breakdown('g',year).map(row=>[row.k,row]));
    const from=genres(first), to=genres(second);
    const diffs = [...to].filter(([k])=>k!=='Sem classificação').map(([k,g])=>[k,100*(g.share-from.get(k).share)]).sort((x,y)=>y[1]-x[1]);
    const leader = y=>data.periods[y].ranks.artists[0].k;
    const song = y=>data.periods[y].ranks.songs[0].k;
    return `<p class="rec-caption">Há ${nf(shared.tracks)} músicas e ${nf(shared.artists)} artistas em comum. Das gravações de ${first}, ${pct(shared.tracks,a.tracks)} também tocaram em ${second}.</p>`+
      table(['Indicador',first,second,'Variação'],[
        compare('Minutos totais',a.total,b.total,mins),compare('Minutos de música',a.music,b.music,mins),
        compare('Escutas',a.plays,b.plays),compare('Dias com música',a.days,b.days),
        compare('Minutos por dia ativo',a.music/a.days,b.music/b.days,mins),
        compare('Músicas distintas',a.tracks,b.tracks),compare('Artistas',a.artists,b.artists),
        compare('Músicas inéditas no histórico',a.discoveries,b.discoveries),
        compare('Minutos de podcasts',a.podcasts,b.podcasts,mins),
        ['Artista líder',esc(leader(first)),esc(leader(second)),''],
        ['Música líder',esc(song(first)),esc(song(second)),'']
      ])+
      `<p class="rec-caption">Na parcela identificada, ${esc(diffs[0][0])} ganhou ${fmt(diffs[0][1])} pontos percentuais do tempo de música e ${esc(diffs.at(-1)[0])} perdeu ${fmt(-diffs.at(-1)[1])}. A cobertura por URI foi de ${pct(a.mappedMs,a.music)} em ${first} e ${pct(b.mappedMs,b.music)} em ${second}.</p>`;
  }
  function comparisonPanel() {
    const last=Number(period)>0?Number(period):data.years.at(-1);
    const first=last===data.years[0]?last+1:last-1;
    const select=(id,label,key)=>`<label class="sel"><span>${label}</span><select data-compare="${id}">${data.years.map(y=>`<option${y===key?' selected':''}>${y}</option>`).join('')}</select></label>`;
    return panel('Dois anos lado a lado','Anos civis conforme o arquivo. Em 2022 os registros terminam em fevereiro e em 2026 vão até 17 de dezembro.',
      `<div class="chips">${select('left','De',first)}${select('right','Para',last)}</div><div id="comparison" aria-live="polite">${compareYears(first,last)}</div>`);
  }


  function evolution() {
    const all = period==='all';
    const yearRows=data.years.map(y=>data.periods[y]);
    const best = yearRows[maxIndex(yearRows.map(v=>v.music))];
    const rows=s.periods.map((v,i)=>[all?`<a href="${url('resumo','',v.k)}">${v.k} ↗</a>`:labels[i],mins(v.ms),nf(v.plays),nf(v.days),nf(v.artists),nf(v.tracks),nf(v.new),esc(v.artist||'—'),esc(v.genre||'—'),nf(v.mapped)]);
    const timelineArtists=s.ranks.artists.slice(0,8);
    return (all?kpis([['Ano com mais música',best.start.slice(0,4),mins(best.music)+' minutos'],
      ['Em um único ano',pct(s.ranks.songs.filter(r=>r.trend.filter(Boolean).length===1).length,s.ranks.songs.length),'das 100 mais ouvidas'],
      ['Média por faixa',fmt(s.plays/s.tracks),'escutas por gravação'],['Uma escuta',pct(s.once,s.tracks),'das gravações ouvidas']]):
      kpis([['Músicas novas',nf(s.discoveries),pct(s.discoveries,s.tracks)+' das faixas'],['Artistas novos',nf(s.newArtists),pct(s.newArtists,s.artists)+' dos artistas'],
      ['Repertório anterior',nf(s.tracks-s.discoveries),'faixas já ouvidas'],['Escutas das novidades',pct(s.novelPlays,s.plays),nf(s.novelPlays)+' escutas']]))+
      timeline()+
      comparisonPanel()+
      panel('Quando cada artista entrou em cena','Escutas dos oito artistas líderes. A cor mais intensa marca o pico de cada artista.',
        table(['Artista',...labels], timelineArtists.map(a=>[esc(a.k),...a.trend.map(n=>`<span class="rec-intensity" style="--level:${n/Math.max(...a.trend)}">${n||'·'}</span>`)])))+
      panel(all?'Os nove anos em números':'Mês a mês','Estreias são primeiras escutas no histórico disponível. O gênero líder usa apenas escutas identificadas. Ausência de registros não confirma inatividade.',
        table([all?'Ano':'Mês','Minutos','Escutas','Dias','Artistas','Músicas','Estreias','Artista nº 1','Gênero nº 1','Identificadas'],rows))+
      panel('A música e o artista de cada ano','Abra um ano para ver a retrospectiva completa.',
        `<div class="rec-years">${data.years.map(y=>{const p=data.periods[y], r=p.ranks.songs[0];return `<a href="${url('resumo','',y)}">${picture(r)}<span><b>${y} · ${mins(p.total)} min</b><strong>${esc(r.k)}</strong><small>${esc(r.by)} · ${r.plays}×</small><small>Artista nº 1 · ${esc(p.ranks.artists[0].k)}</small></span></a>`;}).join('')}</div>`);
  }
  function methodology() {
    return `<details class="panel rec-method"><summary>Como calculamos os números</summary>
    <p>O Spotify exportou ${nf(data.audit.raw)} linhas em ${data.audit.files} arquivos de áudio e vídeo. Removemos ${nf(data.audit.duplicates)} duplicatas idênticas. ${nf(data.audit.zero)} registros de duração zero ficaram fora. Usamos a data de término em São Paulo, com o horário de verão de cada ano. Os períodos seguem as datas disponíveis, inclusive anos incompletos.</p>
    <p>Minutos totais somam os milissegundos informados, inclusive trechos curtos e modo privado. Os demais indicadores excluem sessões privadas. Sobreposições e transições entre faixas podem somar mais de 24 horas registradas num dia. Cada sessão estimada começa após mais de 30 minutos entre um término e o próximo início calculado.</p>
    <p>Uma escuta de música exige mais de 30 segundos no mesmo registro. Dias com música e minutos incluem trechos menores. Dias nos rankings contam escutas válidas, ou qualquer tempo positivo nos podcasts. Pulos seguem o campo skipped, que pode incluir escutas válidas. Início manual reúne clickrow e playbtn.</p>
    <p>As paradas usam o artista principal do arquivo. Álbuns agrupam título e artista. Faixas são URIs distintas, inclusive edições diferentes. Descoberta indica a primeira escuta válida disponível. Nos cruzamentos usamos só URIs exatas das ${nf(data.size)} gravações nas playlists de ${date(data.catalog)}. Curtidas, BPM e rótulos descrevem esse catálogo, não a situação na época.</p>
    <p>Retrospectiva independente inspirada nas edições do Spotify Wrapped. O recorte até 15/11 reproduz a janela de 2026. Pesos de participações, filtros de gosto, elegibilidade de álbuns e posições globais dependem de dados internos do Spotify. <a href="https://newsroom.spotify.com/2026-12-02/wrapped-explained-listening-receipts/" target="_blank" rel="noopener">Critérios oficiais ↗</a></p></details>`;
  }

  async function download() {
    const rec = s, key = period;
    const canvas = document.createElement('canvas');
    canvas.width=1080; canvas.height=1920;
    const c=canvas.getContext('2d');
    const green='#1ed760', white='#f4f4f5', muted='#a3a3ad';
    function text(str,x,y,size,color=white,width=930,weight=750) {
      c.font=`${weight} ${size}px system-ui`;
      c.fillStyle=color;
      let value=String(str);
      const minSize=Math.ceil(size*.72);
      while(c.measureText(value).width>width && size>minSize) {
        size--;
        c.font=`${weight} ${size}px system-ui`;
      }
      while(c.measureText(value).width>width) value=value.slice(0,-2)+'…';
      c.fillText(value,x,y);
    }
    const gradient=c.createLinearGradient(0,0,0,1800);
    gradient.addColorStop(0,'#12462a'); gradient.addColorStop(.48,'#141417');gradient.addColorStop(1,'#0c0c0e');
    c.fillStyle=gradient; c.fillRect(0,0,1080,1920);
    text('Organizefy   /   '+(key==='all'?data.years[0]+' — '+data.years.at(-1):periodLabel(key)),70,110,44,green);
    text(mins(rec.total),60,295,178);text('minutos no Spotify',72,362,50,green);
    const photos=await Promise.all(rec.ranks.songs.slice(0,3).map(async r=>{
      if(!art(r))return null;
      const im=new Image(); im.src=art(r); return im.decode().then(()=>im).catch(()=>null);
    }));
    photos.forEach((im,i)=>{if(im)c.drawImage(im,70+i*320,435,300,300);});
    text('Músicas mais ouvidas',70,842,53);
    rec.ranks.songs.slice(0,5).forEach((r,i)=>{
      const y=937+107*i;
      text(i+1,70,y,46,green); text(r.k,145,y,40,white,725); text(r.by,145,y+38,29,muted,770,500);
      text(r.plays+'×',888,y,36,green);
    });
    text('Artista nº 1',70,1538,34,muted);
    text(rec.ranks.artists[0].k,70,1620,70);
    text(nf(rec.tracks)+' músicas   ·   '+nf(rec.artists)+' artistas   ·   '+nf(rec.days)+' dias',70,1722,36,green);
    text('mreaggle.com/organizefy',70,1840,34,muted);
    const link=document.createElement('a');
    link.download=`organizefy-${key}.png`;link.href=canvas.toDataURL();link.click();
  }
  function bind(root) {
    const hover=e=>{
      const target=e.target.closest('[data-hour]');
      if(target) root.querySelector('#hour-info').textContent=heatLabel(+target.dataset.hour);
    };
    root.addEventListener('pointerover',hover);
    root.addEventListener('change',event=>{
      if(!event.target.hasAttribute('data-compare'))return;
      const choices=[...root.querySelectorAll('[data-compare]')].map(el=>el.value);
      root.querySelector('#comparison').innerHTML=compareYears(...choices);
    });
    root.addEventListener('focusin',hover);
    root.addEventListener('click',e=>{
      const el=e.target.closest('button');
      if(!el)return;
      hover(e);
      if (el.dataset.answer) {
        const leader=s.ranks.artists[0];
        const options=el.parentElement;
        options.querySelectorAll('button').forEach(b=>{b.disabled=true; b.classList.toggle('on',b.dataset.answer==='true');});
        options.nextElementSibling.textContent=(el.dataset.answer==='true'?'Acertou! ':'Quase! ')+leader.k+' teve '+nf(leader.plays)+' escutas em '+nf(leader.days)+' dias.';
      }
      if (el.hasAttribute('data-recap')) download().catch(()=>toast('Não foi possível baixar a imagem.'));
      if (el.matches('.rec-journey .rec-col')) {
        el.closest('.rec-journey').querySelector('output').textContent=el.title;
      }
      if (el.dataset.bin!=null) {
        root.querySelectorAll('[data-bin]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
        root.querySelector('#bin-info').innerHTML=binInfo(+el.dataset.bin);
      }
      if (el.dataset.csort) {
        const key=el.dataset.csort;
        sort={key,dir:key===sort.key?-sort.dir:key==='k'?1:-1};
        const out=root.querySelector('#cross-table');
        const left=out.firstElementChild.scrollLeft;
        out.innerHTML=crossTable();
        out.firstElementChild.scrollLeft=left;
        out.querySelector(`[data-csort="${key}"]`).focus({preventScroll:true});
      }
    });
  }

  return async function render(arg) {
    const id=++request, hash=location.hash;
    view().innerHTML='<div class="st-top"><h1>Estatísticas</h1><p>Carregando o histórico…</p></div>';
    try {
      if (!data) [data,covers]=await Promise.all(['history','covers'].map(async k=>{
        const res=await fetch('data/'+k+'.json',{cache:'no-cache'});
        if(!res.ok) throw Error(k);
        return res.json();
      }));
      if(id!==request || hash!==location.hash)return;
      let [key,tab,option]=arg.split('/');
      period=Object.hasOwn(data.periods,key)?key:'all';
      section=Object.hasOwn(tabs,tab)?tab:'resumo';
      s=data.periods[period];
      labels=period==='all'?data.years:names;
      dimension=Object.hasOwn(dimensions,option)?option:'g';
      const kind=Object.hasOwn(kinds,option)?option:'songs';
      sort={key:'ms',dir:-1};
      const body=section==='acervo'?await catalogHTML():({resumo:overview,tops:()=>tops(kind),rotina:habits,cruzamentos:cross,tempo:evolution})[section]();
      if(id!==request || hash!==location.hash)return;
      const periods=['all',...data.years.map(String).reverse(),...(data.periods.wrapped?['wrapped']:[])];
      view().innerHTML=`<div class="listen"><div class="st-top rec-head"><h1>Estatísticas</h1>
        <small>${section==='acervo'?'Acervo em '+date(data.catalog):date(s.start)+' — '+date(s.end)}</small></div>
        <nav class="rec-tabs" aria-label="Estatísticas">${Object.entries(tabs).map(([k,v])=>`<a href="${url(k)}" ${k===section?'aria-current="page"':''}>${v}</a>`).join('')}</nav>
        ${section==='acervo'?'':`<nav aria-label="Período" class="chips small rec-period">${periods.map(y=>link(periodLabel(y),url(section,section==='tops'?kind:section==='cruzamentos'?dimension:'',y),y===period)).join('')}</nav>`}
        ${body}${section==='acervo'?'':methodology()}</div>`;
      const root=view().firstElementChild;
      bind(root);
    } catch (err) {
      if(id===request && hash===location.hash) view().innerHTML='<p class="empty st-top">Não foi possível carregar as estatísticas. Recarregue a página.</p>';
      console.error(err);
    }
  };
};
