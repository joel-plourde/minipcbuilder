export function installOrbit(stage, resetButton, inspectPart) {
  let yaw=-24,pitch=-16,drag=null;
  function frameModels(){
    const turn=yaw*Math.PI/180,tilt=pitch*Math.PI/180;
    const span=410*Math.abs(Math.cos(turn))+168*Math.abs(Math.sin(turn));
    const depth=410*Math.abs(Math.sin(turn))+168*Math.abs(Math.cos(turn));
    const height=233*Math.abs(Math.cos(tilt))+depth*Math.abs(Math.sin(tilt));
    for(const space of stage.querySelectorAll('.orbit-space')){
      const scale=Math.min(space.clientWidth/(span+60),space.clientHeight/(height+55),1.52)*.92;
      space.style.setProperty('--orbit-scale',scale.toFixed(4));
    }
  }
  function paint(){
    stage.style.setProperty('--yaw',yaw+'deg');
    stage.style.setProperty('--pitch',pitch+'deg');
    frameModels();
  }
  function reset(interior=false){yaw=interior?156:-24;pitch=-16;paint();}
  stage.addEventListener('pointerdown',event=>{
    if(stage.dataset.viewer==='still'||event.button!==0 || !event.isPrimary || event.target.closest('button'))return;
    drag={id:event.pointerId,x:event.clientX,y:event.clientY,distance:0,part:event.target.closest('[data-part]')?.dataset.part};
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('dragging');
  });
  stage.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return;
    drag.distance+=Math.hypot(event.clientX-drag.x,event.clientY-drag.y);
    yaw=(yaw+(event.clientX-drag.x)*.55)%360;
    pitch=(pitch-(event.clientY-drag.y)*.55)%360;
    drag.x=event.clientX;drag.y=event.clientY;paint();
  });
  stage.addEventListener('pointerup',event=>{
    if(drag?.id===event.pointerId && drag.distance<5 && drag.part)inspectPart?.(drag.part);
  });
  stage.addEventListener('lostpointercapture',()=>{drag=null;stage.classList.remove('dragging');});
  stage.addEventListener('keydown',event=>{
    const directions={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};
    if(stage.dataset.viewer==='still'||!Object.hasOwn(directions,event.key))return;
    event.preventDefault();const [horizontal,vertical]=directions[event.key];
    yaw+=horizontal;pitch+=vertical;paint();
  });
  resetButton.onclick=()=>reset(stage.dataset.view==='interior');
  new ResizeObserver(frameModels).observe(stage);
  paint();return {reset,frameModels};
}

