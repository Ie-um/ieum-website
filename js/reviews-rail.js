/* Guest reviews: a full width rail that glides under the hand, with one hairline to show the way. */
(function(){
  var rail=document.querySelector('#reviews .rv-grid'),line=document.querySelector('#reviews .rv-line');
  if(!rail||!line)return;
  var thumb=line.firstElementChild,still=window.matchMedia('(prefers-reduced-motion:reduce)').matches,raf=0;
  function max(){return Math.max(0,rail.scrollWidth-rail.clientWidth)}
  function stops(){var a=rail.firstElementChild.offsetLeft,m=max();return [].map.call(rail.children,function(c){return Math.min(m,c.offsetLeft-a)})}
  function near(x){return stops().reduce(function(p,c){return Math.abs(c-x)<Math.abs(p-x)?c:p})}
  function sync(){
    var m=max(),v=rail.clientWidth/rail.scrollWidth;
    line.style.visibility=m<4?'hidden':'';
    thumb.style.width=v*100+'%';
    thumb.style.transform='translateX('+(m?rail.scrollLeft/m*(1/v-1)*100:0)+'%)';
  }
  function hold(){cancelAnimationFrame(raf);rail.classList.add('held')}
  function glide(to,ms){
    hold();to=Math.max(0,Math.min(max(),to));
    var from=rail.scrollLeft,t0=0;
    if(still||Math.abs(to-from)<1){rail.scrollLeft=to;rail.classList.remove('held');return}
    raf=requestAnimationFrame(function f(t){
      t0=t0||t;var k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,4);
      rail.scrollLeft=from+(to-from)*e;
      if(k<1)raf=requestAnimationFrame(f);else rail.classList.remove('held');
    });
  }
  function step(d){
    var s=stops(),x=rail.scrollLeft,n=d>0?s.filter(function(c){return c>x+8})[0]:s.filter(function(c){return c<x-8}).pop();
    if(n!==undefined)glide(n,900);
  }
  /* Mouse: take hold and drag. Touch and trackpad keep their own natural scroll. */
  var down=false,moved=false,x0=0,s0=0,lx=0,lt=0,vel=0;
  rail.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'){cancelAnimationFrame(raf);rail.classList.remove('held');return}if(e.button)return;down=true;moved=false;x0=lx=e.clientX;s0=rail.scrollLeft;lt=e.timeStamp;vel=0;cancelAnimationFrame(raf)});
  window.addEventListener('pointermove',function(e){
    if(!down)return;var dx=e.clientX-x0;
    if(!moved&&Math.abs(dx)<5)return;
    if(!moved){moved=true;hold();rail.classList.add('drag')}
    var dt=Math.max(1,e.timeStamp-lt);vel=.7*vel+.3*((e.clientX-lx)/dt);lx=e.clientX;lt=e.timeStamp;
    rail.scrollLeft=s0-dx;
  });
  function up(e){if(!down)return;down=false;if(!moved)return;rail.classList.remove('drag');setTimeout(function(){moved=false},0);if(e.timeStamp-lt>90)vel=0;glide(near(rail.scrollLeft-vel*420),1100)}
  window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);
  rail.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=false}},true);
  rail.addEventListener('dragstart',function(e){e.preventDefault()});
  rail.addEventListener('wheel',function(){cancelAnimationFrame(raf);rail.classList.remove('held')},{passive:true});
  /* The line itself can be pressed or drawn along. */
  function at(e){var r=line.getBoundingClientRect(),v=rail.clientWidth/rail.scrollWidth;return ((e.clientX-r.left)/r.width-v/2)/(1-v)*max()}
  var on=false;
  line.addEventListener('pointerdown',function(e){on=true;line.setPointerCapture(e.pointerId);glide(at(e),700)});
  line.addEventListener('pointermove',function(e){if(on&&(Math.abs(e.movementX)>0)){hold();rail.scrollLeft=at(e)}});
  line.addEventListener('lostpointercapture',function(e){if(!on)return;on=false;glide(near(at(e)),800)});
  rail.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
  rail.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);window.addEventListener('load',sync);sync();
})();
