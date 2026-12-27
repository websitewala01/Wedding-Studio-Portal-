import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,rmSync,symlinkSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {generateAutoMoveScript,movePlan,finalizedPhotos} from '../dist/gallery/sort-originals.js';
const win=process.platform==='win32';
const hash=data=>createHash('sha256').update(data).digest('hex');
const photo=(path,data=path)=>({id:path,originalFilename:path.split('/').pop(),relativePath:'Session/'+path,contentHash:hash(data)});
const out='Client_Selected_Photos/';
function setup(t){
 const root=mkdtempSync(join(tmpdir(),'RWS test '));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const put=(path,value=path)=>{const file=join(root,path);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,value)};
 const run=photos=>{
   const script=generateAutoMoveScript('A & B',photos,win?'bat':'sh');
   put(script.filename,script.content);
   const proc=spawnSync(win?'cmd.exe':'/bin/bash',win?['/d','/c',script.filename]:[join(root,script.filename)],{cwd:win?root:tmpdir(),encoding:'utf8',env:{...process.env,RWS_TEST:'1'}});
   if(proc.error)throw proc.error;
   return proc;
 };
 return {root,put,run,get:p=>readFileSync(join(root,p)),has:p=>existsSync(join(root,p))};
}
test('final submission overrides live edits and matches exact paths',t=>{
 const {put,run,get,has}=setup(t);
 const a='Haldi/IMG_001.JPG',b='Wedding/IMG_001.JPG',c='Haldi/IMG_001.CR3',d='IMG_001.JPG';
 const bytes=readFileSync(new URL('../dist/img_haldi.jpg',import.meta.url));
 put(a,bytes);for(const f of [b,c,d])put(f);
 const list=finalizedPhotos({photos:[photo(a,bytes),photo(b),photo(c),photo(d)],finalizedRecord:{photoIds:[a]},selectedIds:[b]});
 const result=run(list);assert.equal(result.status,0,result.stderr+result.stdout);
 assert.deepEqual(get(out+a),bytes);assert(!has(a));
 for(const f of [b,c,d])assert.equal(get(f).toString(),f);
 const repeat=run(list);assert.equal(repeat.status,2);assert.deepEqual(get(out+a),bytes);
});
test('special characters, non-Latin folders, single uploads and duplicate selections',t=>{
 const {put,run,get,has}=setup(t);
 const names=["दूल्हा & परिवार/O'Brien (2)! 50% [test] $.jpeg","-frame.02.JPG","हिंदी.png"];
 names.forEach(n=>put(n));const photos=names.map(n=>photo(n));photos[1].relativePath='Uploaded/'+names[1];
 const r=run([...photos,photos[0]]);assert.equal(r.status,0,r.stderr+r.stdout);
 for(const n of names){assert(!has(n));assert.equal(get(out+n).toString(),n)}
});
test('existing targets, changed files and missing originals never stop other moves',t=>{
 const {put,run,get,has}=setup(t);
 put('changed.jpg','new');put('exists.jpg');put(out+'exists.jpg','preserve');put('ok.jpg');
 const r=run(['missing.jpg','changed.jpg','exists.jpg','ok.jpg'].map(n=>photo(n)));
 assert.equal(r.status,2);assert.equal(get('changed.jpg').toString(),'new');assert(!has(out+'changed.jpg'));
 assert.equal(get('exists.jpg').toString(),'exists.jpg');assert.equal(get(out+'exists.jpg').toString(),'preserve');
 assert(!has('ok.jpg'));assert(has(out+'ok.jpg'));
});
test('rejects traversal, reserved files, mismatches and absent hashes',()=>{
 const bad=['../x.jpg','A/../x.jpg','aux.jpg','command.bat','Client_Selected_Photos/test.jpg','C:/x.jpg','bad\nname.png'].map(n=>photo(n));
 bad.push({...photo('x.jpg'),originalFilename:'y.jpg'},{originalFilename:'nohash.jpg'});
 assert.equal(movePlan(bad).entries.length,0);assert.throws(()=>generateAutoMoveScript('x',bad));
});
test('source and output links cannot redirect the move',{skip:win},t=>{
 const {root,put,run,has}=setup(t);put('real/frame.jpg','x');put('ok/a.jpg','x');mkdirSync(join(root,out));
 symlinkSync(join(root,'real'),join(root,'alias'));symlinkSync(join(root,'real'),join(root,out,'ok'));
 symlinkSync(join(root,'real/frame.jpg'),join(root,'frame.jpg'));
 const r=run(['alias/frame.jpg','ok/a.jpg','frame.jpg'].map(n=>photo(n,'x')));
 assert.equal(r.status,2);assert(has('real/frame.jpg'));assert(has('ok/a.jpg'));assert(!has('real/a.jpg'));assert(!has(out+'frame.jpg'));
});
test('Windows and Mac export all 500 selections with no shell expansion',()=>{
 const photos=Array.from({length:500},(_,i)=>photo("Album/कैमरा %PATH% & O'Brien "+i+".jpg"));
 const bat=generateAutoMoveScript('Test',photos,'bat').content;
 assert(!bat.includes('%PATH%'));assert(bat.split('\r\n').every(line=>line.length<8191));
 const decoded=bat.split('\r\n').filter(line=>line.startsWith('::PHOTO ')).map(line=>JSON.parse(Buffer.from(line.slice(8),'base64').toString('utf8')));
 assert.deepEqual(decoded,movePlan(photos).entries);
 const mac=generateAutoMoveScript('Test',photos,'sh').content;
 assert.equal(mac.split('\n').filter(l=>l.startsWith('run ')).length,500);
 if(!win)assert.equal(spawnSync('/bin/bash',['-n'],{input:mac}).status,0);
});
test('moves 500 real fixture files into event folders without touching same-name companions',t=>{
 const {put,run,get,has}=setup(t);
 const bytes=readFileSync(new URL('../dist/img_haldi.jpg',import.meta.url));
 const files=Array.from({length:500},(_,i)=>'Event '+(i%5)+'/IMG_'+Math.floor(i/5)+'.jpg');
 for(const f of files){put(f,bytes);put(f+'.xmp','notes')}
 const result=run(files.map(f=>photo(f,bytes)));assert.equal(result.status,0,result.stderr+result.stdout);
 for(const f of files){assert(!has(f));assert.deepEqual(get(out+f),bytes);assert.equal(get(f+'.xmp').toString(),'notes')}
});
