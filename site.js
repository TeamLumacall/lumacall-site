(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent=new Date().getFullYear();

  // Navigation : devient claire dès qu'on quitte le haut de page sombre
  var nav=document.getElementById('nav'),hero=document.getElementById('hero');
  function navState(){var b=hero.getBoundingClientRect().bottom;nav.classList.toggle('solid',b<80);nav.classList.toggle('scrolled',b>=80&&scrollY>10)}
  addEventListener('scroll',navState,{passive:true});navState();

  // Menu sur téléphone
  var burger=document.getElementById('burger');
  function menu(open){nav.classList.toggle('open',open);burger.setAttribute('aria-expanded',open)}
  burger.addEventListener('click',function(){menu(!nav.classList.contains('open'))});
  addEventListener('keydown',function(e){if(e.key==='Escape')menu(false)});
  [].forEach.call(document.querySelectorAll('.nav-links a'),function(a){a.addEventListener('click',function(){menu(false)})});

  // Paysage de points : une surface de données en perspective, dont le grand pic reprend la silhouette du logo.
  // Discret : apparaît en douceur, avance lentement, se soulève à peine sous la souris et au défilement.
  function Field(canvas,peak){
    var ctx=canvas.getContext('2d'),zone=canvas.closest('section'),w=0,h=0,mx=-1e4,my=-1e4,tmx=-1e4,tmy=-1e4,start=performance.now(),visible=true,raf=0;
    function g(x,c,s){return Math.exp(-((x-c)*(x-c))/(2*s*s))}
    function env(x){return .07+.30*g(x,.16,.035)+.26*g(x,.25,.03)+.34*g(x,.36,.04)+peak*g(x,.6,.05)+.42*g(x,.72,.06)+.16*g(x,.86,.05)}
    function size(){
      var dpr=Math.min(window.devicePixelRatio||1,2);
      w=canvas.clientWidth;h=canvas.clientHeight;
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);
      if(!raf)draw(performance.now());
    }
    function draw(now){
      raf=0;
      var el=(now-start)/1000,ramp=reduce?1:Math.min(1,el/2.2),tt=reduce?3:el*.75+scrollY*.0015;
      ctx.clearRect(0,0,w,h);
      if(mx<-1e3&&tmx>-1e3){mx=tmx;my=tmy}
      mx+=(tmx-mx)*.08;my+=(tmy-my)*.08;
      var rows=h<240?18:24,cols=Math.max(30,Math.round(w/14));
      // la souris agit partout dans la section : si elle est au-dessus (sur le texte), l'effet se projette sur le relief, à la même position horizontale
      var myc=Math.max(h*.3,Math.min(h*.9,my)),sxm=Math.max(50,w*.05);
      for(var j=0;j<rows;j++){
        var p=j/(rows-1),k=.55+.45*p;
        var rin=Math.max(0,Math.min(1,ramp*1.6-(1-p)*.6));rin=1-Math.pow(1-rin,3);
        if(rin<=0)continue;
        for(var i=0;i<=cols;i++){
          var u=i/cols,x=u*2-1;
          var z=.10*Math.sin(x*3+tt*.6+p*4)+.06*Math.sin(x*7-tt*.9+p*2.5);
          z+=.95*env(u)*(.75+.25*Math.sin(tt*.8+p*3))*g(p,.55,.3);
          var sx=w/2+x*w*.5*(.8+.4*p);
          var sy=h*(.12+.78*p)-z*h*.5*k;
          var near=g(sx-mx,0,sxm)*g(sy-myc,0,h*.3);
          sy-=near*22;sy+=(1-rin)*24;
          var lit=Math.min(1,.25+z*1.4+near);
          ctx.fillStyle='rgba('+Math.round(26+117*lit)+','+Math.round(143+65*lit)+',255,'+((.25+.75*p)*(.45+.55*lit)*rin).toFixed(3)+')';
          ctx.beginPath();ctx.arc(sx,sy,.6+1.5*p+near*.8,0,6.284);ctx.fill();
        }
      }
      if(!reduce&&visible)raf=requestAnimationFrame(draw);
    }
    new ResizeObserver(size).observe(canvas);
    zone.addEventListener('pointermove',function(e){var r=canvas.getBoundingClientRect();tmx=e.clientX-r.left;tmy=e.clientY-r.top});
    zone.addEventListener('pointerleave',function(){tmx=tmy=-1e4});
    new IntersectionObserver(function(es){visible=es[0].isIntersecting;if(visible&&!raf&&!reduce)raf=requestAnimationFrame(draw)}).observe(canvas);
    size();
  }
  [].forEach.call(document.querySelectorAll('canvas[data-peak]'),function(c){Field(c,+c.dataset.peak)});

  // Notre méthode : la ligne se remplit au défilement, chaque étape s'allume à son tour
  var ml=document.getElementById('mline');
  if(ml){
    var steps=[].slice.call(ml.children);
    var mfill=function(){
      var r=ml.getBoundingClientRect(),vh=innerHeight;
      var p=reduce?1:Math.max(0,Math.min(1,(vh*.85-r.top)/(r.height+vh*.35)));
      ml.style.setProperty('--p',p.toFixed(3));
      steps.forEach(function(li,i){li.classList.toggle('on',p>0&&p>=i/(steps.length-1)-.03)});
    };
    addEventListener('scroll',mfill,{passive:true});addEventListener('resize',mfill);mfill();
  }

  // Chiffres : défilent une fois à l'arrivée (la valeur finale est déjà écrite dans la page)
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){
      es.forEach(function(e){
        if(!e.isIntersecting)return;io.unobserve(e.target);
        var el=e.target,to=+el.dataset.to,t0=performance.now();
        (function tick(now){var p=Math.min(1,(now-t0)/1200);el.textContent=Math.round(to*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(tick)})(t0);
      });
    },{threshold:.6});
    document.querySelectorAll('.count').forEach(function(el){io.observe(el)});
  }

  // « Bonjour » dans plusieurs langues
  var words=[].slice.call(document.querySelectorAll('#hello span')),k=0;
  if(!reduce&&words.length)setInterval(function(){
    var cur=words[k];k=(k+1)%words.length;var nx=words[k];
    cur.classList.remove('on');cur.classList.add('off');
    nx.classList.remove('off');void nx.offsetWidth;nx.classList.add('on');
    setTimeout(function(){cur.classList.remove('off')},520);
  },1900);

  // Secteurs
  var tabs=[].slice.call(document.querySelectorAll('.sector-list button'));
  function select(t,focus){
    tabs.forEach(function(x){
      var on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;
      document.getElementById(x.getAttribute('aria-controls')).hidden=!on;
    });
    if(focus)t.focus();
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){select(t)});
    t.addEventListener('keydown',function(e){
      var d=(e.key==='ArrowDown'||e.key==='ArrowRight')?1:(e.key==='ArrowUp'||e.key==='ArrowLeft')?-1:0;
      if(d){e.preventDefault();select(tabs[(i+d+tabs.length)%tabs.length],true)}
    });
  });
})();
