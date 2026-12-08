(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fej=$('#fej'),tart=$('#tartalom'),also=$('#also'),aj=$('.ajanlat');let kr=0;
const allapot=()=>{kr=0;const y=tart.getBoundingClientRect().top,a=aj.getBoundingClientRect().top;
 fej.classList.toggle('tomor',y<-10);also.classList.toggle('lathato',y<-10&&a>innerHeight*.7);if(y>=-10)csuk()};
const ny=$('.fej-nyit'),csuk=()=>{fej.classList.remove('nyitott');ny.setAttribute('aria-expanded','false')};
ny.addEventListener('click',()=>ny.setAttribute('aria-expanded',String(fej.classList.toggle('nyitott'))));
$$('.fej-menu a').forEach(a=>a.addEventListener('click',csuk));
addEventListener('keydown',e=>{if(e.key==='Escape')csuk()});
addEventListener('scroll',()=>{kr||=requestAnimationFrame(allapot)},{passive:true});addEventListener('resize',allapot);allapot();
const pan=$$('.panelek article');const nyit=p=>pan.forEach(q=>{q.classList.toggle('nyitva',q===p);q.querySelector('button').setAttribute('aria-expanded',String(q===p))});
pan.forEach(p=>{p.addEventListener('click',()=>nyit(p));if(matchMedia('(hover:hover)').matches)p.addEventListener('pointerenter',()=>nyit(p))});
const ur=$('#urlap'),oda=()=>$('#ajanlat').scrollIntoView();
$$('[data-mit]').forEach(b=>b.addEventListener('click',()=>{ur.querySelector(`input[value="${b.dataset.mit}"]`).checked=true;oda()}));
$$('[data-megye]').forEach(b=>b.addEventListener('click',()=>{ur.megye.value=b.dataset.megye;oda()}));
const uz=$('.uzen');
ur.addEventListener('submit',e=>{e.preventDefault();const h=[...ur.querySelectorAll('[required]')].filter(i=>!i.value.trim());
 ur.querySelectorAll('[required]').forEach(i=>i.toggleAttribute('aria-invalid',h.includes(i)));
 if(h.length){uz.textContent='Kérem, adja meg a nevét, a telefonszámát és a települést.';h[0].focus();return}
 uz.textContent='Ez még terv: az űrlap nem küldte el az adatokat.'});
})();
