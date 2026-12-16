(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const feed = $('.RecapFeed_scroller__eha_x');
  const dots = [...$('.ProgressDots_ProgressDots__FO0D0').children];
  const [share,language,back,next] = document.querySelectorAll('nav button');
  const dialog = $('dialog');
  const toast = $('[role=status]');
  const fields = [...document.querySelectorAll('[data-t]')];
  let lang, current = 0, target, timer, toastTimer;
  const last = dots.length - 1;
  const clamp = i => Math.max(0,Math.min(last,i));
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function render(i) {
    current = clamp(i);
    dots.forEach((dot,n) => dot.classList.toggle('ProgressDots_active__p5Sim',n===current));
    back.disabled = !current;
    next.disabled = current===last;
  }
  function jump(i, instant=false) {
    target = clamp(i);
    feed.scrollTo({top:target*feed.clientHeight,behavior:instant||Math.abs(target-current)>2||motion.matches?'instant':'smooth'});
    settle();
  }
  function settle(){
    clearTimeout(timer);
    timer=setTimeout(()=>{target=undefined},180);
  }
  feed.addEventListener('scroll',()=>{
    render(Math.round(feed.scrollTop/feed.clientHeight));
    settle();
  });
  const step = n => jump((target??current)+n);
  back.onclick=()=>step(-1);
  next.onclick=()=>step(1);
  document.addEventListener('keydown',e=>{
    if(dialog.open||sheet.open||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key===' '&&e.target.closest('button'))return;
    if(['ArrowDown','ArrowRight','PageDown',' '].includes(e.key))step(e.shiftKey?-1:1);
    else if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key))step(-1);
    else if(e.key==='Home')jump(0);
    else if(e.key==='End')jump(last);
    else return;
    e.preventDefault();
  });
  let wheelTime=0,amount=0;
  window.addEventListener('wheel',e=>{
    if(dialog.open||sheet.open||e.ctrlKey||!e.deltaY)return;
    e.preventDefault();
    const now=performance.now();
    const gap=now-wheelTime;
    wheelTime=now;
    if(gap>145||Math.sign(amount)!==Math.sign(e.deltaY))amount=0;
    if(!Number.isFinite(amount))return;
    amount+=e.deltaY*(e.deltaMode?30:1);
    if(Math.abs(amount)>=14){
      step(Math.sign(amount));
      amount=Math.sign(amount)*Infinity;
    }
  },{passive:false});
  function fit(){
    const nodes = document.querySelectorAll('.StatBox_value__V1CKi,.SlideTitle_display__y0AdF,nav button span');
    const changes = [];
    for(const node of nodes)node.style.fontSize='';
    for(const node of nodes){
      const box=node.parentElement;
      const style=getComputedStyle(box);
      const width=box.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
      const available=box===share?width-30:width;
      const actual=Math.max(node.scrollWidth,node.getBoundingClientRect().width);
      if(actual>available)changes.push([node,parseFloat(getComputedStyle(node).fontSize)*available/actual*.97]);
    }
    for(const [node,size] of changes){
      node.style.fontSize=size+'px';
    }
  }
  const flags = {'ro': '🇷🇴', 'id': '🇮🇩', 'uk': '🇺🇦', 'ja': '🇯🇵', 'pl': '🇵🇱', 'it': '🇮🇹', 'ko': '🇰🇷', 'zh-tw': '🇹🇼', 'zh-cn': '🇨🇳', 'th': '🇹🇭', 'fr': '🇫🇷', 'de': '🇩🇪', 'hi': '🇮🇳', 'es': '🇪🇸', 'pt': '🇧🇷', 'tr': '🇹🇷', 'ru': '🇷🇺', 'en': '🇬🇧'};
  for(const [code,emoji] of Object.entries(flags)){
    const item=document.createElement('button');
    const flag=document.createElement('span');
    flag.className='flag';
    flag.setAttribute('aria-hidden','true');
    flag.textContent=emoji;
    item.append(flag,translations[code][0]);
    item.lang=code;
    item.onclick=()=>{setLang(code);dialog.close()};
    dialog.append(item);
  }
  function positionMenu(){
    if(!dialog.open)return;
    const rect=language.getBoundingClientRect();
    const left=rect.left+(rect.width-dialog.offsetWidth)/2;
    dialog.style.left=Math.max(10,Math.min(left,innerWidth-dialog.offsetWidth-10))+'px';
    dialog.style.bottom=(innerHeight-rect.top+8)+'px';
    dialog.style.maxHeight=Math.min(408,rect.top-18)+'px';
  }
  language.setAttribute('aria-expanded','false');
  language.onclick=()=>{
    dialog.showModal();
    language.setAttribute('aria-expanded','true');
    positionMenu();
    const selected=dialog.querySelector('[aria-pressed=true]');
    selected.focus({preventScroll:true});
    dialog.scrollTop=selected.offsetTop+selected.offsetHeight-dialog.clientHeight+5;
  };
  dialog.onclose=()=>language.setAttribute('aria-expanded','false');
  window.addEventListener('resize',positionMenu);
  new ResizeObserver(positionMenu).observe(language);
  dialog.onkeydown=e=>{
    const items=[...dialog.children];
    let i=items.indexOf(document.activeElement);
    if(e.key==='ArrowDown')i++;
    else if(e.key==='ArrowUp')i--;
    else if(e.key==='Home')i=0;
    else if(e.key==='End')i=items.length-1;
    else return;
    e.preventDefault();
    items[(i+items.length)%items.length].focus();
  };
  dialog.onclick=e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  };
  function setLang(input,update=true){
    let code=String(input||'en').toLowerCase().replaceAll('_','-');
    if(/^zh/.test(code))code=/tw|hant|hk|mo/.test(code)?'zh-tw':'zh-cn';
    else code=code.split('-')[0];
    lang=Object.hasOwn(translations,code)?code:'en';
    const pack=translations[lang];
    document.documentElement.lang=lang==='pt'?'pt-BR':lang;
    document.title=pack[1];
    $('meta[name=description]').content=pack[2];
    share.querySelector('span').textContent=pack[3];
    share.setAttribute('aria-label',pack[3]);
    back.setAttribute('aria-label',pack[4]);
    next.setAttribute('aria-label',pack[5]);
    for(const el of fields){
      const value=pack[el.dataset.t];
      el.hidden=!value;
      if(el.firstElementChild){
        if(el.firstChild.nodeType!==3)el.prepend(document.createTextNode(''));
        el.firstChild.data=value;
      }else el.textContent=value;
    }
    language.querySelector('b').textContent=({'zh-cn':'CN','zh-tw':'TW',pt:'BR'})[lang]||lang.toUpperCase();
    language.setAttribute('aria-label','Language · '+pack[0]);
    for(const item of dialog.children)item.setAttribute('aria-pressed',String(item.lang===lang));
    if(update){
      const url=new URL(location.href);
      if(lang==='en')url.searchParams.delete('hl');
      else url.searchParams.set('hl',lang==='pt'?'pt-br':lang);
      try{history.replaceState(null,'',url)}catch{}
    }
    fit();
    document.fonts.ready.then(fit);
    window.dispatchEvent(new CustomEvent('recap:langchange',{detail:{hl:lang}}));
  }
  window.recapSetLang=async code=>setLang(code);
  window.recapGetLang=()=>lang==='pt'?'pt-br':lang;
  const shareUrl='https://wanja01yt.github.io/standoff2-recap/2026/';
  const shareText={
    en:'Check out my 2026 achievements in Standoff 2!',
    de:'Schau dir an, was ich 2026 in Standoff 2 erreicht habe!',
    ru:'Посмотри, чего я достиг в Standoff 2 за 2026 год!',
    uk:'Поглянь на мої досягнення у Standoff 2 за 2026 рік!',
    pl:'Zobacz moje osiągnięcia w Standoff 2 w 2026 roku!',
    tr:'Standoff 2’de 2026 yılı başarılarıma göz at!',
    fr:'Découvre mes exploits de 2026 dans Standoff 2 !',
    it:'Guarda i miei risultati del 2026 su Standoff 2!',
    es:'¡Mira mis logros de 2026 en Standoff 2!',
    pt:'Confira minhas conquistas de 2026 no Standoff 2!',
    ro:'Vezi ce am realizat în Standoff 2 în 2026!',
    id:'Lihat pencapaianku di Standoff 2 sepanjang 2026!',
    hi:'Standoff 2 में मेरी 2026 की उपलब्धियाँ देखो!',
    th:'มาดูความสำเร็จของฉันใน Standoff 2 ปี 2026 กัน!',
    ja:'Standoff 2での私の2026年の成果を見てね！',
    ko:'Standoff 2에서 제가 2026년에 이룬 성과를 확인해 보세요!',
    'zh-cn':'来看看我在《Standoff 2》中的2026年度成就吧！',
    'zh-tw':'來看看我在《Standoff 2》中的 2026 年度成就吧！'
  };
  const sheet=document.createElement('dialog');
  sheet.id='socials';
  sheet.setAttribute('aria-labelledby','share-heading');
  document.body.append(sheet);
  const copyLabels={en:'Copy link',de:'Link kopieren',fr:'Copier le lien',es:'Copiar enlace',pt:'Copiar link',it:'Copia link',ru:'Копировать ссылку',uk:'Копіювати посилання',pl:'Kopiuj link',tr:'Bağlantıyı kopyala',ro:'Copiază linkul',id:'Salin tautan',th:'คัดลอกลิงก์',ja:'リンクをコピー',ko:'링크 복사',hi:'लिंक कॉपी करें','zh-cn':'复制链接','zh-tw':'複製連結'};
  sheet.onclick=e=>{
    const r=sheet.getBoundingClientRect();
    if(e.target===sheet&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))sheet.close();
  };
  function showSocials(text,url){
    sheet.innerHTML='<header><strong id="share-heading"></strong><button type="button" aria-label="Close">×</button></header><p></p><div></div><input readonly aria-label="URL"><button type="button" class="copy"></button>';
    sheet.querySelector('strong').textContent=translations[lang][3];
    sheet.querySelector('header button').onclick=()=>sheet.close();
    sheet.querySelector('p').textContent=text;
    const link=encodeURIComponent(url), message=encodeURIComponent(text);
    const targets={
      WhatsApp:'https://wa.me/?text='+message+'%0A'+link,
      Telegram:'https://t.me/share/url?url='+link+'&text='+message,
      Facebook:'https://www.facebook.com/sharer/sharer.php?u='+link,
      X:'https://twitter.com/intent/tweet?text='+message+'&url='+link
    };
    for(const [name,href] of Object.entries(targets)){
      const a=document.createElement('a');
      a.textContent=name;
      a.href=href;
      a.target='_blank';
      a.rel='noopener noreferrer';
      sheet.querySelector('div').append(a);
    }
    const input=sheet.querySelector('input');
    input.value=url;
    input.onclick=()=>input.select();
    const copy=sheet.querySelector('.copy');
    copy.textContent=copyLabels[lang];
    copy.onclick=async()=>{
      try{
        if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(url);
        else{
          input.focus();
          input.select();
          input.setSelectionRange(0,url.length);
          if(!document.execCommand('copy'))return;
        }
      }catch{input.focus();input.select();return}
      sheet.close();
      toast.textContent='✓ '+({en:'Link copied',de:'Link kopiert',fr:'Lien copié',es:'Enlace copiado',pt:'Link copiado',it:'Link copiato',ru:'Ссылка скопирована',uk:'Посилання скопійовано',pl:'Skopiowano link',tr:'Bağlantı kopyalandı',ro:'Link copiat',id:'Tautan disalin',th:'ลิงก์ถูกคัดลอกแล้ว',ja:'リンクをコピーしました',ko:'링크 복사됨',hi:'लिंक कॉपी हुआ','zh-cn':'已复制链接','zh-tw':'已複製連結'})[lang];
      clearTimeout(toastTimer);
      toastTimer=setTimeout(()=>toast.textContent='',1600);
    };
    sheet.showModal();
  }
  share.onclick=async()=>{
    const url=shareUrl;
    const text=shareText[lang];
    if(typeof navigator.share==='function'){
      try{
        const data={title:document.title,text,url};
        const payload=navigator.canShare&&!navigator.canShare(data)?{url}:data;
        await navigator.share(payload);
        return;
      }catch(e){if(e.name==='AbortError')return}
    }
    showSocials(text,url);
  };
  history.scrollRestoration='manual';
  setLang(new URLSearchParams(location.search).get('hl'),false);
  render(0);
  jump(0,true);
  new ResizeObserver(()=>{jump(target??current,true);fit()}).observe(feed);
})();
