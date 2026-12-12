/* LotoLeidsa Lab — arranque (tema/idioma) v1.8.0. Archivo externo para
   poder aplicar CSP script-src 'self' sin scripts inline.
   Historia, no pronóstico. Licencia Apache 2.0. */
document.documentElement.classList.add('js');(function(){try{var t=localStorage.getItem('lotoleidsa.theme');if(t!=='dark'&&t!=='light'){t=(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches)?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','light');}try{var q=new URLSearchParams(location.search).get('lang');var l=(q==='en'||q==='es')?q:localStorage.getItem('lotoleidsa.lang');if(l==='en'||l==='es')document.documentElement.setAttribute('lang',l);}catch(e){}})();
