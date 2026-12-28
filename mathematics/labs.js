/* All coordinates are computed from the models. Controls use the units printed in each figure. */
(function () {
  const tau = Math.PI * 2, {cos,sin,sqrt} = Math;
  const f = (x,p=3) => String(+x.toFixed(p));
  const seq = (n,fn) => Array.from({length:n},(_,i)=>fn(i));
  const line = (a,b,c='axis') => '<line class="'+c+'" x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'"/>';
  const dot = (a,c='hot',r=6) => '<circle class="'+c+'" cx="'+a[0]+'" cy="'+a[1]+'" r="'+r+'"/>';
  const path = (pts,c='cold') => '<polyline class="'+c+'" points="'+pts.join(' ')+'"/>';
  const text = (x,y,t,c='') => '<text class="'+c+'" x="'+x+'" y="'+y+'">'+t+'</text>';
  const curve = (fn,c) => path(seq(161,i=>fn(i/160)),c);
  const frame = (x,y,w,h) => line([x-w,y],[x+w,y])+line([x,y-h],[x,y+h]);
  const labs={
    lift:{
      title:'平方根的两层', intro:'沿单位圆移动底点。第一圈结束时，看看右边的根落在哪里。',
      controls:[['绕行圈数',-2,2,.01,1]], play:[0,2],
      draw(t){
        let art='';
        for(const [x,n,label,c] of [[150,1,'底点  x','cold'],[450,2,'提升  y','hot']]){
          const p=u=>[x+94*cos(tau*u/n),149-94*sin(tau*u/n)];
          art+=frame(x,149,118,114)+dot([x,149],'guide',94)+text(x,21,label)+text(x+109,166,'1')+text(x-11,47,'i')
             +curve(u=>p(t*u),c)+line([x,149],p(t),c)+dot(p(t),c);
          if(n===2)art+=dot(p(t+1),'open',5);
          art+=text(x,290,(n===1?'x':'y')+' = '+f(cos(tau*t/n),2)+(sin(tau*t/n)<-1e-8?' − ':' + ')+f(Math.abs(sin(tau*t/n)),2)+'i');
        }
        return [art,'底点转角 '+f(360*t,1)+'°　·　根转角 '+f(180*t,1)+'°','实心点连续跟踪从 1 出发的根，空心点是另一个根。'];
      }
    },
    logarithm:{
      title:'对数如何累积圈数',intro:'左边回到原点右侧的 1 时，右边的提升回到了 0 吗？',
      controls:[['绕行圈数',-3,3,.01,1]],play:[0,3],
      draw(t){
        const p=u=>[152+98*cos(tau*u),150-98*sin(tau*u)];
        const q=[432,150-39*t];
        return [frame(152,150,120,118)+dot([152,150],'guide',98)+curve(u=>p(t*u))+dot(p(t),'cold')+text(152,292,'w = exp(2πit)')+frame(432,150,88,135)+line([432,150],q,'hot')+seq(7,i=>line([425,267-39*i],[439,267-39*i])+text(485,273-39*i,i===3?'0':2*(i-3)+'πi')).join('')+dot(q)+text(432,292,'连续对数'),'Im log w = '+f(2*t)+'π','从 0 开始连续延拓，纵轴每格相差 2πi。'];
      }
    },
    lattice:{
      title:'一个点的所有代表元',intro:'实心点沿两条基向量移动，观察空心点怎样回到基本域。试试负系数。',
      controls:[['实方向 s',-1,2,.01,1.35],['斜方向 t',-1,2,.01,.65],['Re τ',-.7,.7,.05,.35]],
      draw(s,t,a){
        const p=(u,v)=>[300+83*(u-.5+a*(v-.5)),150-83*(v-.5)];
        let art=seq(11,i=>line(p(i-5,-3),p(i-5,4))+line(p(-6,i-5),p(7,i-5))).join('');
        const x=s-Math.floor(s),y=t-Math.floor(t);
        art+=path([p(0,0),p(1,0),p(1,1),p(0,1),p(0,0)],'region')+seq(9,i=>seq(5,j=>dot(p(x+i-4,y+j-2),'muted',3)).join('')).join('');
        art+=line(p(s,t),p(x,y),'dash')+dot(p(s,t))+dot(p(x,y),'open',10);
        return [art,'代表元  '+f(x)+' + '+f(y)+'τ','τ = '+f(a)+' + i。两点相差 '+Math.floor(s)+' + ('+Math.floor(t)+')τ，同属一个等价类。'];
      }
    },
    pullback:{
      title:'沿着抛物面上升',intro:'在点 (s,t) 选一个单位速度。左图是等高线，右图是沿此方向截出的高度曲线与切线。',
      controls:[['位置 s',-1,1,.05,.5],['位置 t',-1,1,.05,.5],['方向角',0,360,1,45]],
      draw(s,t,angle){
        const a=cos(angle*tau/360),b=sin(angle*tau/360),d=2*(s*a+t*b);
        const p=(u,v)=>[147+65*u,148-65*v],q=(h,y)=>[447+110*h,245-34*y];
        const y=s*s+t*t;
        return [frame(147,148,128,128)+seq(5,i=>dot(p(0,0),'guide',65*sqrt(.65*(i+1)))).join('')+
           line(p(s,t),p(s+.8*a,t+.8*b),'hot')+dot(p(s,t),'cold')+dot(p(s+.8*a,t+.8*b))+frame(447,245,125,215)+
           curve(u=>{const h=u*1.8-.9;return q(h,y+d*h+h*h)})+line(q(-.9,y-.9*d),q(.9,y+.9*d),'hot')+dot(q(0,y))+text(147,292,'方向 (a,b)')+text(447,292,'高度 z(h)'),
           '高度变化率  '+f(d),'沿单位方向 (a,b) = ('+f(a)+', '+f(b)+')，高度导数为 2sa + 2tb。'];
      }
    },
    dual:{
      title:'抛物线下的最高直线',intro:'给定斜率 p，沿竖直方向移动直线。把偏移量调到 0，再改变斜率。',
      controls:[['斜率 p',-3,3,.05,1.5],['竖直偏移 δ',-1,1,.05,0]],
      draw(p,d){
        const q=(x,y)=>[300+103*x,229-44*y],b=d-p*p/4;
        return [frame(300,229,276,226)+curve(t=>{let x=4.6*t-2.3;return q(x,x*x)})+
          line(q(-3,-3*p+b),q(3,3*p+b),'hot')+line(q(p/2,0),q(p/2,p*p/4),'dash')+dot(q(p/2,p*p/4),'cold')+dot(q(p/2,p*p/4+d))+
          text(536,250,'x')+text(260,26,'y'),
          'x* = '+f(p/2)+'　·　f*(p) = '+f(p*p/4)+'　·　截距 '+f(b),
          d>0?'直线穿过抛物线，不再是下界。':d<0?'直线仍是下界，还能再上移 '+f(-d)+'。':'恰好相切，纵截距等于 −f*(p)。'];
      }
    },
    phase:{
      title:'谐振子的相轨道',intro:'设质量为 1、初始位移为 1、初始动量为 0。改变弹簧刚度，再播放一个周期。',
      controls:[['刚度 k',.25,4,.05,2],['周期进度',0,1,.005,.15]],play:[1,1],
      draw(k,t){
        const q=cos(tau*t),p=-sqrt(k)*sin(tau*t),pos=t=>[300+124*cos(tau*t),146+62*sqrt(k)*sin(tau*t)];
        return [frame(300,146,220,137)+curve(pos)+curve(u=>pos(u*t),'hot')+dot(pos(t))+text(527,166,'q')+text(281,20,'p')+text(440,167,'1')+text(278,92,'1'),
          'q = '+f(q)+'　·　p = '+f(p)+'　·　H = '+f((p*p+k*q*q)/2),
          '横轴每单位是纵轴的两倍宽。实际周期 T = '+f(tau/sqrt(k))+'，显示按周期归一化。'];
      }
    },
    mesh:{
      title:'有限元解与真解之间',intro:'求解 −u″ = 1，区间为 [0,3]，两端固定为零。把单元数翻倍，比较两条线之间最大的距离。',
      controls:[['单元数 n',2,18,1,3]],
      draw(n){
        const h=3/n,u=x=>x*(3-x)/2,q=x=>[50+500*x/3,247-184*u(x)],pts=seq(n+1,i=>q(i*h));
        const a=q(h/2);
        return [line([50,247],[568,247])+line([50,247],[50,18])+text(50,275,'0')+text(550,275,'3')+text(28,66,'1')+line([50,63],[550,63],'dash')+
          curve(t=>q(t*3))+path(pts,'hot')+pts.map(p=>dot(p,'hot',4)).join('')+line(a,[a[0],a[1]+184*h*h/8],'cold'),
          'h = '+f(h)+'　·　最大误差 '+f(h*h/8,5),'蓝线是真解 x(3−x)/2。此题的线性元解恰好在网格点吻合，每段中点的误差为 h²/8。'];
      }
    },
    error:{
      title:'外推会放大多少误差',intro:'用等间距点拟合直线，考察最后一个测量点右侧 k 个间距处的拟合位置。假设每次误差独立、同方差。',
      controls:[['点数 N',2,30,1,10],['外推距离 k',0,5,.1,.5]],
      draw(n,k){
        const r=x=>sqrt(1/n+12*(x-(n-1)/2)**2/(n*(n*n-1))),end=n-1+k,
          scale=114/Math.max(1,r(end)),q=(x,y)=>[45+500*x/end,145-scale*y];
        return [line(q(0,0),q(end,0))+line(q(0,1),q(end,1),'dash')+text(25,q(0,1)[1]+5,'σ')+
          curve(t=>q(t*end,r(t*end)))+curve(t=>q(t*end,-r(t*end)))+
          seq(n,i=>dot(q(i,0),'cold',4)).join('')+line(q(end,r(end)),q(end,-r(end)),'hot')+dot(q(end,r(end)))+text(45,290,'0')+text(545,290,f(end)),
          '拟合标准差  '+f(r(end),4)+' σ','两条蓝线给出拟合均值的 ±1 标准差。若预测一次新的独立测量，标准差为 '+f(Math.hypot(1,r(end)),4)+' σ。'];
      }
    }
  };
  function mount(el){
    const lab=labs[el.dataset.lab],mini=el.hasAttribute('data-mini');
    el.innerHTML=(mini?'':'<h2>'+lab.title+'</h2><p>'+lab.intro+'</p>')+
      '<svg viewBox="0 0 600 305" role="img" aria-label="'+lab.title+'"></svg><output aria-live="polite"></output><div class="sliders">'+
      lab.controls.map(([label,min,max,step,value])=>'<label>'+label+'<input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"><b></b></label>').join('')+
      '</div><div class="row">'+(lab.play?'<button class="play">播放</button>':'')+'<button class="reset">复位</button><small></small></div>';
    const inputs=[...el.querySelectorAll('input')],play=el.querySelector('.play');
    let id;
    function render(){
      const values=inputs.map(i=>{i.nextElementSibling.textContent=i.value;return +i.value});
      const [svg,value,note]=lab.draw(...values);
      el.querySelector('svg').innerHTML=svg;
      el.querySelector('output').textContent=value;
      el.querySelector('small').textContent=note;
    }
    function stop(){if(play){cancelAnimationFrame(id);id=null;play.textContent='播放'}}
    if(play)play.onclick=()=>{
      if(id)return stop();
      const [i,max]=lab.play, input=inputs[i];
      let t0=performance.now(),start=+input.value;
      if(start>=max) start=0;
      play.textContent='暂停';
      function tick(now){
        input.value=start+(now-t0)/6500;
        render();
        if(+input.value>=max)stop();else id=requestAnimationFrame(tick);
      }
      id=requestAnimationFrame(tick);
    };
    el.querySelector('.reset').onclick=()=>{stop();inputs.forEach(i=>i.value=i.defaultValue);render()};
    el.oninput=()=>{stop();render()};
    render();
  }
  if(typeof module!=='undefined')module.exports=labs;
  else document.querySelectorAll('[data-lab]').forEach(mount);
})();
