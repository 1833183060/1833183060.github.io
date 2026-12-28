// Controls live entirely inside MathStudio. Each article owns at most one running frame.
for(const panel of document.querySelectorAll('[data-studio]')){
  const select=panel.querySelector('select'), slot=panel.querySelector('.viewport');
  const open=panel.querySelector('a'),mini=panel.hasAttribute('data-mini');
  let frame,native;
  function size(){
    if(!native||!frame||!slot.clientWidth)return;
    const scale=Math.min(slot.clientWidth/1100,1);
    frame.style.width=Math.ceil(slot.clientWidth/scale)+'px';
    frame.style.height='720px';
    frame.style.transform='scale('+scale+')';
    slot.style.height=Math.ceil(720*scale)+'px';
  }
  const local=location.protocol==='file:';
  const root=new URL('../math-visualizer-web/',document.baseURI);
  function activate(id,manual=false){
    native=!id.startsWith('lab-');
    const url=new URL(native?'index.html':'course-labs/index.html',root);
    url.searchParams.set('feature',id);
    frame=null;
    slot.replaceChildren();
    slot.style.height='';
    const title=select?select.selectedOptions[0].textContent:panel.dataset.studio;
    if(open)open.href=native&&local?'https://niaoge.xyz/math-visualizer-web/index.html'+url.search:url.href;
    if(native&&!manual){
      const launch=document.createElement('button');
      launch.textContent='在本页启动 '+title+'　▶';
      launch.className='launch';
      launch.onclick=()=>activate(id,true);
      slot.append(launch);
      return;
    }
    if(native&&local){
      const host=new URL('https://niaoge.xyz/math-visualizer-web/index.html');
      host.search=url.search;
      url.href=host.href;
    }
    if(!native)url.searchParams.set('embed','1');
    if(mini)url.searchParams.set('mini','1');
    frame=document.createElement('iframe');
    frame.title='MathStudio · '+title;
    frame.allowFullscreen=true;
    frame.loading=mini||manual?'eager':'lazy';
    if(!native)frame.style.height=mini?'465px':'570px';
    frame.src=url.href;
    slot.append(frame);
    size();
  }
  new ResizeObserver(size).observe(slot);
  addEventListener('message',event=>{
    if(native||!frame||event.source!==frame.contentWindow||(!local&&event.origin!==root.origin))return;
    if(event.data?.type==='mathstudio:height'&&Number.isFinite(event.data.height))
      frame.style.height=Math.max(160,Math.min(1250,event.data.height))+'px';
  });
  if(select){
    select.onchange=()=>activate(select.value,true);
    const requested=new URLSearchParams(location.search).get('experiment');
    if([...select.options].some(o=>o.value===requested))select.value=requested;
  }
  activate(select?.value||panel.dataset.studio);
}
