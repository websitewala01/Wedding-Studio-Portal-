// Supported gallery-service meta values:
// - "device" (default: local IndexedDB so local preview & Canvas work immediately)
// - "same-origin" (custom domain behind Cloudflare routing /api/* to the private Worker)
// - "https://<your-worker>.workers.dev" (Firebase Hosting without a custom domain yet)
const serviceMeta = (document.querySelector('meta[name="gallery-service"]')?.content || 'device').trim().replace(/\/+$/, '');
export const serviceMode = serviceMeta === 'same-origin' ? 'same-origin' : (/^https:\/\//.test(serviceMeta) ? 'worker-url' : 'device');
export const apiBase = serviceMode === 'same-origin' ? '/api/' : (serviceMode === 'worker-url' ? serviceMeta + '/api/' : '');
export const cloudEnabled = serviceMode !== 'device';
export const storageKey = 'rws_client_galleries_prod_v1';
let opening;
async function database() {
  if (opening) return opening;
  opening = new Promise((resolve,reject) => {
    const req=indexedDB.open('RWS_ClientGalleries_DB');
    req.onupgradeneeded=()=> {if(!req.result.objectStoreNames.contains('kv')) req.result.createObjectStore('kv');};
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>{
      const db=req.result;
      db.onversionchange=()=>{db.close();opening=null;};
      db.onclose=()=>{opening=null;};
      resolve(db);
    };
  }).catch(error=>{opening=null;throw error;});
  return opening;
}
export async function editLocal(edit) {
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('kv',edit?'readwrite':'readonly'), store=tx.objectStore('kv');
    let result,error;
    const read=store.get(storageKey);
    read.onsuccess=()=>{
      const data=read.result || {galleries:[],settings:{}};
      try {
        data.galleries ??= [];
        data.settings ??= {};
        if(!Array.isArray(data.galleries) || typeof data.settings!=='object' || Array.isArray(data.settings))
          throw Error('The gallery catalogue on this device could not be read.');
        result=edit ? edit(data) : data;
        if(edit) store.put(data,storageKey);
      } catch(e) {error=e;tx.abort();}
    };
    tx.oncomplete=()=>resolve(result);
    tx.onabort=tx.onerror=()=>reject(error||tx.error||Error('Device storage unavailable.'));
  });
}
export async function request(path, {user,method='GET',data,form}={}) {
  const headers={};
  if(user) headers.Authorization='Bearer '+await user.getIdToken();
  if(data) headers['Content-Type']='application/json';
  const res=await fetch((apiBase || '/api/')+path,{method,headers,body:form || (data && JSON.stringify(data)),credentials:serviceMode==='worker-url'?'include':'same-origin',cache:'no-store'});
  const body=await res.json().catch(()=>({error:'The gallery Worker is unavailable.'}));
  if(!res.ok||body.error) throw Object.assign(Error(body.error || 'Gallery request failed.'),{status:res.status});
  return body;
}
export const adminRequest=(user,suffix='',opts={})=>request('admin/galleries'+suffix,{...opts,user});
export async function sendGallery(user,g,onProgress,cancelled) {
  const {photos,secret,accessCodeDisplay,coverUrl,...metadata}=g;
  await adminRequest(user,'',{method:'POST',data:{...metadata,expected:photos.length}});
  try {
    for (const [i,p] of photos.entries()) {
      if(cancelled()) throw Error('Upload cancelled.');
      const {previewUrl,thumbUrl,...mapping}=p;
      const form=new FormData();
      form.append('meta',JSON.stringify(mapping));
      form.append('preview',await (await fetch(previewUrl)).blob(),'preview.jpg');
      form.append('thumb',await (await fetch(thumbUrl)).blob(),'thumb.jpg');
      await adminRequest(user,'/'+g.id+'/photo',{method:'POST',form});
      onProgress(i+1,photos.length);
    }
    return await adminRequest(user,'/'+g.id+'/publish',{method:'POST',data:{}});
  } catch(err) {
    await adminRequest(user,'/'+g.id,{method:'DELETE'}).catch(()=>{throw Error('Upload interrupted. The incomplete gallery can be removed from All Galleries.');});
    throw err;
  }
}
