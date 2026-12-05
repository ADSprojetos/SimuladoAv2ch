(function(){
  var root=document.documentElement,sw=document.querySelectorAll(".tsw");
  function sync(){var d=root.dataset.theme==="dark";sw.forEach(function(b){b.setAttribute("aria-checked",d)});
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=d?"#0f1412":"#eceff1"}
  sw.forEach(function(b){b.addEventListener("click",function(){
    root.dataset.theme=root.dataset.theme==="dark"?"light":"dark";
    try{localStorage.setItem("adf-theme",root.dataset.theme)}catch(e){}
    sync();
    if(typeof MX!=="undefined"&&MX.on&&matchMedia("(prefers-reduced-motion:reduce)").matches)MX.draw(0)})});
  sync();
  try{var mq=matchMedia("(prefers-color-scheme:dark)"),fn=function(e){
    try{if(localStorage.getItem("adf-theme"))return}catch(_){}
    root.dataset.theme=e.matches?"dark":"light";sync()};
    if(mq.addEventListener)mq.addEventListener("change",fn);else if(mq.addListener)mq.addListener(fn)}catch(e){}
})();
