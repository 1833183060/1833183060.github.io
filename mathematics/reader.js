for(const node of document.querySelectorAll('.tex')){
  katex.render(node.textContent,node,{displayMode:node.tagName==='DIV',strict:'ignore'});
}
const toc=document.querySelector('aside details');
if(toc){
  const media=matchMedia('(max-width: 840px)');
  const resize=()=>{
    toc.open=!media.matches;
    if(toc.open)toc.lastElementChild.scrollTop=toc.querySelector('.here').offsetTop-90;
  };
  resize();
  media.addEventListener('change',resize);
}
const input=document.querySelector('input[type=search]');
if(input){
  function search(){
    const terms=input.value.toLowerCase().trim().split(/\s+/);
    const groups=document.querySelectorAll('.group');
    groups.forEach(group=>{
      let n=0;
      for(const a of group.querySelectorAll('.item')){
        const label=window.mathIndex[a.getAttribute('href').slice(0,-5)].toLowerCase();
        a.hidden=!terms.every(word=>label.includes(word));
        if(!a.hidden)n++;
      }
      group.hidden=!n;
      const tab=document.querySelector('.topics a[href="#'+group.id+'"]');
      tab.hidden=!n;
      tab.querySelector('em').textContent=n;
    });
    document.querySelector('#none').hidden=!!document.querySelector('.group:not([hidden])');
  }
  input.oninput=search;
  search();
  document.querySelector('header a[href$="#courses"]').onclick=()=>{input.value='';search()};
}
if(location.hash){
  const target=document.getElementById(location.hash.slice(1));
  if(target)document.fonts.ready.then(()=>target.scrollIntoView());
}
