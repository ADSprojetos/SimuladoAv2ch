try{var _t=localStorage.getItem("adf-theme");if(!_t)_t=matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light";document.documentElement.dataset.theme=_t;if(_t==="dark")document.querySelector('meta[name="theme-color"]').content="#0f1412"}catch(e){}
;
try{var _u=navigator.userAgent;if(/Android|iPhone|iPad|iPod|Mobile/i.test(_u)||(navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)<900))document.documentElement.classList.add("lite")}catch(e){}
