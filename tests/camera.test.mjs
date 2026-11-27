import test from 'node:test';
import assert from 'node:assert/strict';
import {installOrbit} from '../site/orbit-controls.mjs';
test('pointer drag, keyboard, cancellation and interior reset share a camera',()=>{
  const handlers=new Map(),styles=new Map(),classes=new Set();
  const stage={
    querySelectorAll:()=>[],
    style:{setProperty:(key,value)=>styles.set(key,value)},
    classList:{add:value=>classes.add(value),remove:value=>classes.delete(value)},
    dataset:{view:'interior'},
    addEventListener:(type,callback)=>handlers.set(type,callback),
    setPointerCapture:id=>assert.equal(id,3)
  };
  globalThis.ResizeObserver=class {observe(){}};
  const resetButton={};installOrbit(stage,resetButton);
  const event={pointerId:3,button:0,isPrimary:true,target:{closest:()=>null},clientX:10,clientY:100};
  handlers.get('pointerdown')(event);
  handlers.get('pointermove')({...event,clientX:110,clientY:80});
  assert.equal(parseFloat(styles.get('--yaw')).toFixed(1),'31.0');
  assert.equal(parseFloat(styles.get('--pitch')).toFixed(1),'-5.0');
  handlers.get('lostpointercapture')();assert.equal(classes.size,0);
  handlers.get('keydown')({key:'ArrowRight',preventDefault(){}});
  assert.equal(parseFloat(styles.get('--yaw')).toFixed(1),'43.0');
  resetButton.onclick();assert.equal(styles.get('--yaw'),'156deg');
});

