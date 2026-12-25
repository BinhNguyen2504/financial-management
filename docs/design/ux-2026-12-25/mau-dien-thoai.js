// Prototype only: rearranges the app's own elements. Nothing is removed.
window.__bold=()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],el=(c,h='',t='div')=>{const e=document.createElement(t);e.className=c;e.innerHTML=h;return e};
const app=$('.app-shell');app.classList.add('nx');const ov=$('.zen-overview'),bu=$('.expenses-workspace');
let n=0;const jar=(v,big)=>{const lv=+(v.dataset.level??0),id='nj'+(n++),top=22+ (1-lv/100)*56;const b=$('.jar-vessel-body',v);b.innerHTML=`<svg viewBox="0 0 72 88" aria-hidden="true"><defs><clipPath id="${id}"><path d="M20 16h32c0 8 12 9 12 20v38c0 7-4 10-10 10H18c-6 0-10-3-10-10V36c0-11 12-12 12-20Z"/></clipPath></defs><path class="g" d="M20 16h32c0 8 12 9 12 20v38c0 7-4 10-10 10H18c-6 0-10-3-10-10V36c0-11 12-12 12-20Z"/><g clip-path="url(#${id})">${lv>0?`<path class="w2" d="M0 ${top-1}q9-5 18 0t18 0 18 0 18 0V90H0Z"/><path class="w" d="M0 ${top+2}q9 5 18 0t18 0 18 0 18 0V90H0Z"/>`:''}</g><path class="o" d="M20 16h32c0 8 12 9 12 20v38c0 7-4 10-10 10H18c-6 0-10-3-10-10V36c0-11 12-12 12-20Z"/><path class="h" d="M16 42v20"/><rect class="l" x="17" y="5" width="38" height="11" rx="4"/></svg>`};
$$('.jar-vessel').forEach(v=>jar(v));
const I={savings:'<path d="M4 9.500 12 5l8 4.500zM6 10v7M10 10v7M14 10v7M18 10v7M4 19h16"/>',income:'<path d="M12 4v11m-4-4 4 4 4-4M5 19h14"/>',investments:'<path d="M5 19V5M5 19h14M8.500 15l3.500-4 3 2 4-5.500"/>',funds:'<path d="M12 4l7 3v5c0 4-3 7-7 8-4-1-7-4-7-8V7zM9 12l2 2 4-4"/>',goals:'<path d="M6 20V5h11l-2 4 2 4H6"/>',budgets:'<path d="M12 5 3.500 19h17zM12 10v4M12 16.500v.01"/>',cal:'<path d="M5 7h14v12H5zM5 11h14M9 4.500V8M15 4.500V8"/>'};
const ic=(k,c='')=>`<span class="nx-ic ${c}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg></span>`;
if(ov){const hero=el('nx-hero'),w=$('[data-widget=expenses]'),note=$('.daily-note-date');
 const day=el('nx-day');day.append(note);hero.append(day,$('.overview-heading'));const body=el('nx-main');body.append($(':scope>header',w),$('.overview-hero',w),$('.overview-daily',w)||'',$('.figure-reason',w)||'');hero.append(body);ov.prepend(hero);w.classList.add('nx-lift');
 const v=$$('dl dd',w).map(d=>+d.textContent.replace(/\D/g,''));const pct=Math.round(v[1]/v[0]*100),now=new Date(),dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),t=Math.round(now.getDate()/dim*100);
 $('dl',w).after(el('nx-pace',`<div class="nx-bar"><i style="width:${pct}%"></i><b style="left:${t}%"></b></div><p>Đã chi <strong>${pct}%</strong> tiền trong hũ, tháng đã qua <strong>${t}%</strong></p>`));
 $$('.overview-attention li a').forEach(a=>{const t=a.textContent;const k=/đến hạn/.test(t)?'cal':/vượt|sắp hết/.test(t)?'budgets':a.getAttribute('href').slice(1);a.insertAdjacentHTML('afterbegin',ic(k,/vượt|đến hạn/.test(t)?'warm':''))});
 for(const k of ['income','savings','investments','funds','goals']){const c=$(`[data-widget=${k}]`);if(!c)continue;c.classList.add(k==='goals'?'nx-list':'nx-fig');$(':scope>header',c).insertAdjacentHTML('afterbegin',ic(k))}
 $$('.overview-goals progress').forEach(p=>{const b=el('nx-bar',`<i style="width:${p.value}%"></i>`);p.after(b);p.classList.add('nx-hide')})}
if(bu){const hero=el('nx-hero'),m=$('.expense-metrics');hero.append($('.expense-page-heading'),$('.expense-toolbar'));const body=el('nx-main nx-bmain');const first=$('.metric',m);const fig=el('expense-metrics nx-first');fig.append(first);const v=$$('.metric p',m).map(d=>+d.textContent.replace(/\D/g,''));const now=+first.textContent.replace(/\D/g,''),spent=+$$('.metric',m).find(x=>/^Đã chi/.test(x.textContent)).querySelector('p').textContent.replace(/\D/g,'');const lv=Math.round(now/(now+spent)*100);const j=el('jar-vessel','<span class="jar-vessel-body"></span>','span');j.dataset.size='large';j.dataset.level=lv;jar(j);body.append(fig,j);hero.append(body,$('.expense-metrics~.figure-reason,.figure-reason'));bu.prepend(hero);m.classList.add('nx-lift');
 const head=$('.expense-section-heading'),f=$('.filter-options');const tools=el('nx-tools');tools.append(f,$('.expense-sort-control',head));head.after(tools);
 $('.expense-fund-all')?.insertAdjacentHTML('afterbegin','');
 const d=$('.expense-jar-rest');if(d)d.open=true;
 $$('.jar-progress').forEach(p=>{const x=Math.min(100,parseInt(p.textContent.replace(/\D/g,''))||0);p.insertAdjacentHTML('beforeend',`<i class="nx-bar"><i style="width:${x}%"></i></i>`)});
 $$('.expense-jar-card').forEach(c=>{const o=$('.expense-jar-open',c),t=$('.expense-jar-text',o);t.querySelector('strong').after($('.expense-jar-left',o));const g=$('.expense-fund-button',c);if(g){const x=[...g.childNodes].find(n=>n.nodeType===3);}})}
};
// Prototype only. Second step after mau-dien-thoai.js: merges duplicates and trims words.
window.__lean=()=>{const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],el=(c,h='',t='div')=>{const e=document.createElement(t);e.className=c;e.innerHTML=h;return e};
const gone=(...a)=>a.flat().forEach(e=>e&&e.classList.add('nx-gone'));const app=$('.app-shell');app.classList.add('lx');
const chev='<svg class="nx-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
const text=(e,v)=>{const w=[...e.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(w)w.textContent=v;else e.textContent=v};
$$('.nx-hero .help-trigger').forEach(h=>{h.setAttribute('aria-label','Hướng dẫn');h.classList.add('nx-round')});gone($$('footer'));
const ov=$('.zen-overview'),bu=$('.expenses-workspace');
const row=(l,v)=>el('nx-rrow',`<span>${l}</span><strong>${v}</strong>`);
const into=(d,...n)=>{const b=$(':scope>div',d)||d;b.append(...n)};
if(ov){const hero=$('.nx-hero'),w=$('[data-widget=expenses]'),head=$('.overview-heading',hero);
 const [d,l,t]=$('.daily-note-date',hero).children;d.textContent=d.textContent.replace('/2026','');l.textContent=l.textContent.replace(/ năm.*/,'');t.textContent=t.textContent.replace(' giờ Việt Nam','');
 $('.nx-day',hero).append($('.help-trigger',head));head.classList.add('nx-sr');gone($('.nx-main>header',hero));
 $('.overview-value-main dt',hero).textContent='Còn tiêu được trong tháng 12';
 const v=$('.overview-hero .overview-value',hero);v.append(el('','mỗi ngày, trong 7 ngày còn lại','span'));gone($('dt',v));
 const link=$('.overview-daily a',hero);const at=$('.overview-attention'),li=el('',`<span class="nx-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.500 12 5l8 6.500M6.500 10v9h11v-9M10 19v-5h4v5"/></svg></span>`,'li');
 link.innerHTML=li.innerHTML+'<span><strong>Chọn hũ cố định</strong><small>Tách tiền nhà, điện ra khỏi số mỗi ngày</small></span>'+chev;li.innerHTML='';li.append(link);at.append(li);gone($('.overview-daily',hero));
 const f=$$('dl .overview-value dd',w).map(x=>x.innerHTML);const old=$(':scope>dl',w);gone(old,$$(':scope>p',w));
 old.after(el('nx-two',`<div><span>Đã chi</span><strong>${f[1]}</strong></div><div><span>Đã có trong hũ</span><strong>${f[0]}</strong></div>`));
 $('.nx-pace p',w).innerHTML=$('.nx-pace p',w).innerHTML.replace(' tiền trong hũ, ',' khi ');
 const go=$('.overview-next-step',w);go.innerHTML='Xem các hũ'+chev;w.append(el('nx-fine','Theo các hũ bạn đã ghi, không phải số dư tài khoản.','p'));
 into($('.figure-reason',hero),row('Mức tháng',f[2]),row('Lấy từ hũ tích lũy, không tính vào Đã chi','7.500.000 ₫'));
 gone($('[data-widget=attention]>header p'));
 $$('.overview-attention li a').forEach(a=>{const s=a.lastElementChild;if(s.classList.contains('nx-chev'))return;const n=s.textContent.replace(/[^0-9]/g,'');s.innerHTML=(n?`<b class="nx-n">${n}</b>`:'')+chev;const sm=$('small',a);sm.textContent=/đến hạn/.test(a.textContent)?'Trong 7 ngày tới':/vượt/.test(a.textContent)?'Đã chi nhiều hơn mức tháng':'Giá cũ hoặc chưa có giá';const st=$('strong',a);st.textContent=st.textContent.replace('cần kiểm tra định giá','cần cập nhật giá').replace('Sổ đã hoặc sắp','Sổ tiết kiệm sắp')});
 const g=el('panel overview-widget nx-books','<header><h2>Các sổ của bạn</h2></header>','section');const first=$('.nx-fig');first.before(g);
 for(const c of $$('.nx-fig')){const k=c.dataset.widget,a=$('.overview-next-step',c),h=$('h2',c).textContent.replace(/ (tháng này|hiện tại)/,''),m=$('.overview-value-main dd',c).innerHTML;const sub={income:'Thực nhận tháng 12',savings:'Giá trị hiện tại',investments:'Lãi '+($('.overview-value dd',c)?.textContent||''),funds:'Đủ sống 4,5 tháng'}[k];const ic=$('.nx-ic',c);a.innerHTML='';a.className='nx-book overview-next-step';a.append(ic,el('',`<strong>${h}</strong><small>${sub}</small>`,'span'),el('nx-sum',m,'b'),el('',chev,'i'));g.append(a);gone(c)}
 g.append(el('nx-fine','Các sổ có thể cùng ghi một khoản tiền nên không cộng thành tổng.','p'));gone($('.overview-footnote'));
 const go2=$('[data-widget=goals]');gone($('header p',go2),$$(':scope>p',go2));const ga=$('.overview-next-step',go2);ga.innerHTML='Xem cả 4 mục tiêu'+chev;g.after(go2);
 text($('.overview-customize-end'),'Tùy chỉnh Tổng quan')}
if(bu){const m=$('.expense-metrics.nx-lift'),a=$$('.metric',m),by=n=>a.find(x=>$('h2',x).textContent.startsWith(n));
 const c=by('Cần bỏ thêm');gone(c,$('small',by('Mức tháng')),$('small',by('Đã bỏ vào')),$('small',by('Đang để dành')));m.prepend(by('Đã chi'));$('small',by('Đã chi')).textContent=$('small',by('Đã chi')).textContent.replace('Cả tháng 11/2026:','Tháng 11:');by('Đang để dành').append(el('metric-note','Trong hũ tích lũy','small'));[by('Mức tháng'),by('Đã bỏ vào')].forEach(x=>x.classList.add('nx-minor'));
 into($('.figure-reason',bu),row('Hũ tích lũy: đã bỏ vào tháng này','7.500.000 ₫'),row('Hũ tích lũy: đã dùng tháng này','7.500.000 ₫'));
 const head=$('.expense-section-heading'),tools=$('.nx-tools'),acts=$$('.expense-list-actions button');$('h2',head).append(el('nx-n','18','b'));gone($('.expense-section-tools',head),$('.expense-list-actions',head));
 const fb=$('.filter-options button',tools);text(fb,'Lọc, sắp xếp');const bar=el('nx-acts');bar.append(acts[1],fb,acts[0]);tools.before(bar);tools.classList.add('nx-panel');fb.addEventListener('click',()=>tools.classList.toggle('is-open'));
 const fa=$('.expense-fund-all');if(fa){$('p',fa).textContent='3 hũ chưa có tiền tháng này';const b=$('button',fa);b.innerHTML='Bỏ vào cả 3 hũ · 926.500 ₫'}
 gone($('.daily-note',bu));
 $$('.expense-jar-card').forEach(c=>{const t=$('.expense-jar-text',c),l=$('.expense-jar-left',c),p=$('.jar-progress',c),g=$('.jar-growth',c),s=$('span',l),b=$('.expense-fund-button',c);
  const over=/Vượt/.test(s.textContent);if(!over){const st=$('strong',l);st.insertAdjacentText('beforebegin','');s.textContent=g&&/vun đắp/.test(g.textContent)?'để dành':'còn lại'}if(g)gone(g);
  if(p&&!b){const x=$('.nx-bar',p),n=p.textContent.replace(/\D/g,'');[...p.childNodes].forEach(q=>q!==x&&(q.nodeType===3?q.textContent='':gone(q)));p.classList.add('nx-pline');p.append(el('',n+'%','em'));if(+n>=80)p.classList.add('is-near')}
  if(b){const n=b.textContent.match(/[\d.]+\s*₫/);b.innerHTML='Bỏ vào<br>'+(n?n[0]:'');b.setAttribute('aria-label','Bỏ tiền vào '+$('strong',t).textContent)}})}
};
