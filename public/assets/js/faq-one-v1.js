/* FAQ accordion: only one question open at a time. Opening one closes its siblings. */
(function(){
  document.addEventListener('toggle',function(e){
    var d=e.target;
    if(!d||d.tagName!=='DETAILS'||!d.open||!d.parentElement)return;
    var sibs=d.parentElement.children;
    for(var i=0;i<sibs.length;i++){
      if(sibs[i]!==d&&sibs[i].tagName==='DETAILS'&&sibs[i].open)sibs[i].open=false;
    }
  },true);
})();
