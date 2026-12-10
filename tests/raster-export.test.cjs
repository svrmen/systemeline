const assert=require('node:assert/strict');
const {browser}=require('./startup.test.cjs');

const images=[];
function makeContext(){
  let matrix=[1,0,0,1,0,0];
  const saved=[],points=[];
  const track=(x,y)=>points.push([matrix[0]*x+matrix[2]*y+matrix[4],matrix[1]*x+matrix[3]*y+matrix[5]]);
  const ctx=new Proxy({measureText:text=>({width:String(text).length*7}),setTransform(...values){matrix=values;},
    save(){saved.push(matrix);},restore(){matrix=saved.pop();},moveTo:track,lineTo:track,
    arc(x,y,r){track(x-r,y-r);track(x+r,y+r);},
    arcTo(x1,y1,x2,y2){track(x1,y1);track(x2,y2);},
    createLinearGradient(){return {addColorStop(){}};}
  },{get:(target,key)=>target[key]??(()=>{})});
  return {ctx,points};
}
const b=browser();b.boot();
const create=b.sandbox.document.createElement;
b.sandbox.document.createElement=name=>{
  if(name!=='canvas')return create(name);
  const result=makeContext();
  const canvas={width:0,height:0,getContext:()=>result.ctx,toDataURL(){return 'data:image/png;base64,checked';}};
  images.push({canvas,points:result.points});return canvas;
};
const run=b.run;
run("$('startType').value='TR';$('endType').value='NKU';$('startW').value=4500;$('startD').value=3200;$('endW').value=2900;$('endD').value=2100;state.segs=[{dir:'+Z',len:3400},{dir:'+Y',len:7500},{dir:'+X',len:22000},{dir:'-Z',len:2800}];state.calc=true;addRoute('TR_NKU',true,true);state.routeOffset={x:-14000,y:12000,z:300};state.annos=[{id:1,num:1,text:'Точка подключения. Первая строка.\\nВторая строка выноски.',pos:{ISO:{ax:-11000,ay:9600,bx:100000,by:-100000}}}];openProjectTab('overview');state.showAllDimensions=true;setProjection('ISO');panX=-20000;panY=10000;scale=8;");
const snapshot=()=>run('JSON.stringify({viewMode,panX,panY,scale,projectTab,project:projectSnapshot()})');
const before=snapshot();
for(const style of ['TECHNICAL','BEAUTIFUL']){
  run(`setVisualStyle('${style}',{redraw:false});captureWithOverlay();captureProjectViews()`);
  assert.equal(snapshot(),before);
  assert.equal(images.length,7);
  for(const {canvas,points} of images){
    assert.ok(canvas.width>=1600&&canvas.height>=900);assert.ok(points.length>100);
    assert.ok(points.every(([x,y])=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0&&x<=canvas.width&&y<=canvas.height),style+' has geometry or labels outside the image');
  }
  assert.deepEqual(images[0].points,images[1].points,'single PNG and ISO in the PDF use the same frame and contents');
  images.length=0;
}
console.log('PASS zoomed and panned two-route scene fits the PNG and all six print frames in both visual modes');
