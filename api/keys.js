const { BASE, redis, send, body, makeCode, cleanId, getJson, setJson, requireAdmin } = require('../lib/core');
module.exports = async (req,res) => {
  try {
    if (!await requireAdmin(req,res)) return;
    if (req.method === 'GET') {
      const ids = await redis('SMEMBERS',BASE + 'keys'); const keys=[];
      for (const code of ids || []) { const item=await getJson(`key:${code}`); if(item) keys.push(item); }
      keys.sort((a,b)=>b.createdAt-a.createdAt); return send(res,200,{ok:true,keys});
    }
    if (req.method === 'POST') {
      const b=body(req), appId=cleanId(b.appId); const app=await getJson(`app:${appId}`);
      if(!app) return send(res,400,{ok:false,error:'Aplikasi/file tidak ditemukan.'});
      const count=Math.max(1,Math.min(100,Number(b.count)||1));
      const days=b.days === 'permanent' ? null : Math.max(1,Math.min(3650,Number(b.days)||30));
      const created=[];
      for(let i=0;i<count;i++) {
        const code=makeCode(); const item={code,appId,appName:app.name,status:'active',createdAt:Date.now(),expiresAt:days===null?null:Date.now()+days*86400000,maxDevices:Math.max(1,Math.min(20,Number(b.maxDevices)||1)),devices:[],note:String(b.note||'').slice(0,120)};
        await redis('SADD',BASE + 'keys',code); await setJson(`key:${code}`,item); created.push(item);
      }
      return send(res,200,{ok:true,keys:created});
    }
    if (req.method === 'PATCH') {
      const b=body(req), code=String(b.code||'').trim().toUpperCase(); const item=await getJson(`key:${code}`);
      if(!item) return send(res,404,{ok:false,error:'Key tidak ditemukan.'});
      if(!['active','blocked'].includes(b.status)) return send(res,400,{ok:false,error:'Status tidak valid.'});
      item.status=b.status; item.updatedAt=Date.now(); await setJson(`key:${code}`,item); return send(res,200,{ok:true,key:item});
    }
    if (req.method === 'DELETE') {
      const code=String(body(req).code||'').trim().toUpperCase();
      await redis('SREM',BASE + 'keys',code); await redis('DEL',BASE + `key:${code}`); return send(res,200,{ok:true});
    }
    return send(res,405,{ok:false,error:'Method not allowed'});
  } catch(e) { return send(res,500,{ok:false,error:e.message}); }
};
