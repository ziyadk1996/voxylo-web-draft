(function(){
var links=document.getElementById('vxLinks'),tog=document.getElementById('vxToggle');if(!links)return;
tog.addEventListener('click',function(){var o=links.classList.toggle('open');tog.setAttribute('aria-expanded',o);tog.textContent=o?'×':'☰'});
[].forEach.call(document.querySelectorAll('.vx-drop>button'),function(b){b.addEventListener('click',function(e){e.stopPropagation();var p=b.parentElement,o=!p.classList.contains('open');[].forEach.call(document.querySelectorAll('.vx-drop.open'),function(d){d.classList.remove('open');d.firstElementChild.setAttribute('aria-expanded','false')});if(o)p.classList.add('open');b.setAttribute('aria-expanded',o)})});
document.addEventListener('click',function(){[].forEach.call(document.querySelectorAll('.vx-drop.open'),function(d){d.classList.remove('open')})});
var here=location.href.split('#')[0].split('?')[0].replace(/index\.html$/,'');
[].forEach.call(links.querySelectorAll('a'),function(a){if(a.href.split('#')[0]===here&&a.getAttribute('href').indexOf('#')<0){a.setAttribute('aria-current','page');var d=a.closest('.vx-drop');if(d)d.classList.add('vx-current')}});
})();
