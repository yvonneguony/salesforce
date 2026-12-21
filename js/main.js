(function(){
  var els=document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){els.forEach(function(e){e.classList.add('in')});return;}
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}})},{threshold:.12});
  els.forEach(function(e){io.observe(e)});
})();
(function(){
  var t=document.getElementById('feat-track'); if(!t) return;
  var sec=document.getElementById('featured'), cards=[].slice.call(t.querySelectorAll('.feat')), dots=[].slice.call(document.querySelectorAll('#feat-dots button')), bar=document.getElementById('feat-bar'), cur=document.getElementById('feat-cur');
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){sec.classList.add('in');io.disconnect();}})},{threshold:.15});io.observe(sec);} else sec.classList.add('in');
  var step=function(){return cards[0].getBoundingClientRect().width+22;};
  var idx=function(){return Math.round(t.scrollLeft/step());};
  var maxIdx=function(){return Math.max(0,Math.round((t.scrollWidth-t.clientWidth)/step()));};
  var goTo=function(k){t.scrollTo({left:k*step(),behavior:'smooth'});};
  var go=function(d){var k=idx()+d; if(k>maxIdx()) k=0; if(k<0) k=maxIdx(); goTo(k);};
  var sync=function(){var k=Math.min(idx(),cards.length-1); dots.forEach(function(b,i){b.classList.toggle('on',i===k)}); cur.textContent=String(k+1).padStart(2,'0');};
  t.addEventListener('scroll',function(){window.requestAnimationFrame(sync)});
  dots.forEach(function(b){b.onclick=function(){goTo(+b.dataset.k);restart();}});
  document.getElementById('feat-prev').onclick=function(){go(-1);restart();};
  document.getElementById('feat-next').onclick=function(){go(1);restart();};
  cards.forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');});});
  var down=false,x0=0,s0=0,moved=false;
  t.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse')return;down=true;moved=false;x0=e.clientX;s0=t.scrollLeft;t.classList.add('drag');});
  window.addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-x0;if(Math.abs(dx)>4)moved=true;t.scrollLeft=s0-dx;});
  window.addEventListener('pointerup',function(){if(!down)return;down=false;t.classList.remove('drag');goTo(idx());});
  t.addEventListener('click',function(e){if(moved){e.preventDefault();moved=false;}},true);
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches, paused=false, timer=null;
  function restart(){ if(reduce) return; clearTimeout(timer); bar.classList.remove('run'); void bar.offsetWidth; if(paused) return; bar.classList.add('run'); timer=setTimeout(function(){go(1);restart();},6000); }
  t.addEventListener('mouseenter',function(){paused=true;restart();}); t.addEventListener('mouseleave',function(){paused=false;restart();});
  t.addEventListener('focusin',function(){paused=true;restart();}); t.addEventListener('focusout',function(){paused=false;restart();});
  document.addEventListener('visibilitychange',function(){paused=document.visibilityState!=='visible';restart();});
  sync(); restart();
})();
(function(){
  var b=document.getElementById('expand-all'); if(!b) return;
  var ds=document.querySelectorAll('details.sector');
  var sync=function(){var all=[].every.call(ds,function(d){return d.open});b.textContent=all?'Collapse all':'Expand all';};
  b.onclick=function(){var all=[].every.call(ds,function(d){return d.open});ds.forEach(function(d){d.open=!all});sync();};
  ds.forEach(function(d){d.addEventListener('toggle',sync)});sync();
})();
