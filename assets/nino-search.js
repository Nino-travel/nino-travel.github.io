(function(){
  var PAGES=[
    {n:"Nino's Picks",d:"Products from TikTok Shop",u:"/shop.html",t:"shop picks products tiktok deals"},
    {n:"Find Nino",d:"Cameo, TikTok, music & links",u:"/",t:"home links cameo tiktok kick spotify roblox"},
    {n:"Guides",d:"Airport tips & packing lists",u:"/guides.html",t:"guides airport tips packing lists travel"},
    {n:"Delay Help",d:"Flight delay help center",u:"/help-center.html",t:"delay help flight cancelled compensation"},
    {n:"Kids' Zone",d:"Fun for kids on the go",u:"/kids-zone.html",t:"kids zone games family"},
    {n:"Budget Planner",d:"Trip budget planner",u:"/planner.html",t:"budget planner trip cost"},
    {n:"Search flights & hotels",d:"Travel search",u:"/travel.html#search",t:"flights hotels travel search"},
    {n:"Travel Concierge",d:"Trip planning help",u:"/travel.html#planning",t:"concierge planning travel"}
  ];
  var form=document.querySelector(".nsb-form");if(!form)return;
  var input=form.querySelector(".nsb-in"),list=form.querySelector(".nsb-list");
  var picks=window.NINO_PICKS||[];var items=[],act=-1;
  function norm(s){return String(s||"").toLowerCase().replace(/[^a-z0-9$ ]+/g," ").replace(/\s+/g," ").trim()}
  function match(hay,q){var t=norm(q).split(" ").filter(Boolean);if(!t.length)return false;hay=norm(hay);for(var i=0;i<t.length;i++){if(hay.indexOf(t[i])<0)return false}return true}
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
  function productUrl(p){return "/shop.html?q="+encodeURIComponent(p.name)}
  function compute(q){
    var out=[];
    picks.forEach(function(p){if(out.length<6&&match(p.title+" "+p.name+" "+p.tags,q))out.push({k:"p",n:p.name,d:p.price,u:productUrl(p),img:p.img})});
    PAGES.forEach(function(g){if(match(g.n+" "+g.d+" "+g.t,q))out.push({k:"g",n:g.n,d:g.d,u:g.u})});
    return out;
  }
  function close(){list.hidden=true;input.setAttribute("aria-expanded","false");act=-1}
  function render(){
    var q=input.value;
    if(!norm(q)){close();return}
    items=compute(q);act=-1;
    var h="";
    items.forEach(function(it,i){
      h+='<a class="nsb-it" role="option" id="nsb-o'+i+'" href="'+esc(it.u)+'">'+(it.img?'<img src="'+esc(it.img)+'" alt="" width="34" height="34">':'<span class="nsb-pg" aria-hidden="true">↗</span>')+'<span class="nsb-tx"><b>'+esc(it.n)+'</b><small>'+esc(it.k==="p"?it.d+" · TikTok Shop":it.d)+'</small></span></a>';
    });
    h+='<a class="nsb-all" href="/shop.html?q='+encodeURIComponent(q.trim())+'">Search all picks for “'+esc(q.trim())+'”</a>';
    list.innerHTML=h;list.hidden=false;input.setAttribute("aria-expanded","true");
  }
  function mark(){
    var els=list.querySelectorAll(".nsb-it");
    for(var i=0;i<els.length;i++){els[i].classList.toggle("on",i===act);if(i===act){input.setAttribute("aria-activedescendant",els[i].id);els[i].scrollIntoView&&els[i].scrollIntoView({block:"nearest"})}}
    if(act<0)input.removeAttribute("aria-activedescendant");
  }
  input.setAttribute("role","combobox");input.setAttribute("aria-expanded","false");input.setAttribute("aria-controls","nsb-list");
  input.addEventListener("input",render);
  input.addEventListener("focus",function(){if(norm(input.value))render()});
  input.addEventListener("keydown",function(e){
    if(list.hidden)return;
    var n=list.querySelectorAll(".nsb-it").length;
    if(e.key==="ArrowDown"){e.preventDefault();act=n?(act+1)%n:-1;mark()}
    else if(e.key==="ArrowUp"){e.preventDefault();act=n?(act<=0?n-1:act-1):-1;mark()}
    else if(e.key==="Escape"){close()}
  });
  form.addEventListener("submit",function(e){
    var q=input.value.trim();e.preventDefault();if(!q)return;
    if(act>=0&&items[act]){location.href=items[act].u;return}
    var items2=compute(q),hasProd=items2.some(function(x){return x.k==="p"});
    if(!hasProd&&items2.length===1){location.href=items2[0].u;return}
    location.href="/shop.html?q="+encodeURIComponent(q);
  });
  document.addEventListener("click",function(e){if(!form.contains(e.target))close()});
  try{var m=/[?&]q=([^&]*)/.exec(location.search);if(m&&/shop\.html$/.test(location.pathname))input.value=decodeURIComponent(m[1].replace(/\+/g," "))}catch(_){}
})();
