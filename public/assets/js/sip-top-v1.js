(function(){
var b=document.querySelector('.sip-top');
if(!b)return;
function check(){b.classList.toggle('on',window.scrollY>700);}
addEventListener('scroll',check,{passive:true});
b.addEventListener('click',function(){
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
scrollTo({top:0,behavior:calm?'auto':'smooth'});
});
check();
})();
