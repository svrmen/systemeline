const assert=require('node:assert/strict');
const {browser}=require('./startup.test.cjs');
const b=browser();b.boot();
const el=id=>b.sandbox.document.getElementById(id);
const json=source=>JSON.parse(b.run('JSON.stringify('+source+')'));
function append(direction,length){
  el('manualDirection').value=direction;el('manualLength').value=length;
  el('addManualSegment').onclick();assert.equal(el('pathStatus').textContent,'');
}
const routes=()=>json('validateProjectSnapshot(projectSnapshot()).routes');
const visible=()=>json('visibleRoutes().map(route=>route.id)');
function chosen(index,checked){const control=el('overviewRoutes').children[index].children[0].children[0];control.checked=checked;control.onchange();}

append('+Z',1600);append('+X',4200);append('-Z',1000);
const first=routes()[0];
assert.equal(el('routeAdd').onclick(),'r2');assert.deepEqual(visible(),['r2']);
assert.deepEqual(routes()[0],first);assert.equal(b.run('state.segs.length'),0);
append('+Z',2000);append('+Y',3000);append('-Z',1200);
const second=routes()[1],before=routes();assert.deepEqual(visible(),['r2']);
el('manualDirection').value='+Z';el('manualLength').value=1200;el('addManualSegment').onclick();
assert.match(el('pathStatus').textContent,/назад/);assert.deepEqual(routes(),before);

el('openOverview').onclick();assert.equal(b.run('viewMode'),'TOP');assert.deepEqual(visible(),['r1','r2']);
assert.deepEqual(routes(),before);assert.equal(b.run('specForScope().totalLen'),13000);
assert.equal(el('gizmo').style.display,'none');b.run('openEdit(0)');assert.equal(b.run('state.editingIdx'),null);
chosen(1,false);assert.deepEqual(visible(),['r1']);assert.equal(b.run('specForScope().totalLen'),6800);
const selectedReload=browser({storage:b.storage});selectedReload.boot();selectedReload.elements.get('openOverview').onclick();
assert.equal(selectedReload.run('visibleRoutes().map(route=>route.id).join()'),'r1');
assert.equal(b.run('routeSummaryRows().length'),1);assert.equal(b.run('routeSummaryRows()[0][0]'),first.name);
assert.equal(el('calcAll').onclick(),true);assert.equal(routes()[0].calc,true);assert.equal(routes()[1].calc,false);
assert.deepEqual(routes()[1],second);
const cad=JSON.parse(b.run('JSON.stringify(collectCadDrawing())'));
assert.equal(cad.lines.some(line=>line.meta.route==='r2'),false);assert.equal(cad.lines.some(line=>line.meta.route==='r1'),true);
chosen(0,false);assert.deepEqual(visible(),[]);assert.ok(Number.isFinite(b.run('scale')));assert.equal(b.run('exportScopeReady()'),false);
el('selectAllRoutes').onclick();assert.deepEqual(visible(),['r1','r2']);assert.equal(el('calcAll').onclick(),true);
assert.equal(b.run('specForScope().totalLen'),13000);assert.equal(b.run('exportScopeReady()'),true);
el('overviewRoutes').children[0].children[1].onclick();assert.deepEqual(visible(),['r1']);assert.equal(b.run('projectTab'),'route');
assert.deepEqual(routes()[0].segs,first.segs);assert.deepEqual(routes()[1].segs,second.segs);

const legacy=json('projectSnapshot()');legacy.showAllRoutes=true;legacy.specScope='all';
const reload=browser({storage:new Map([['BUS_PROJECT_V7',JSON.stringify(legacy)]])});reload.boot();
assert.equal(reload.run('visibleRoutes().length'),1);assert.equal(reload.run('specificationRoutes().length'),1);
reload.elements.get('openOverview').onclick();assert.equal(reload.run('visibleRoutes().length'),2);
console.log('PASS individual editing, explicit common plan, selected-only calculation and CAD, empty selection, legacy project reload');
