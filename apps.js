const { BASE, redis, send, cleanId, getJson, requireAdmin } = require('../lib/core');
module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const ids = await redis('SMEMBERS', BASE + 'apps');
      const apps = [];
      for (const id of ids || []) { const app = await getJson(`app:${id}`); if (app && app.active !== false) apps.push({ id: app.id, name: app.name, type: app.type, description: app.description || '' }); }
      return send(res, 200, { ok:true, apps });
    }
    if (req.method === 'POST') {
      if (!await requireAdmin(req,res)) return;
      const b = req.body || {}; const id = cleanId(b.id || b.name);
      if (!id || !String(b.name || '').trim()) return send(res,400,{ok:false,error:'ID dan nama aplikasi wajib diisi.'});
      const app = { id, name:String(b.name).trim().slice(0,80), type:['apk','file','other'].includes(b.type)?b.type:'apk', description:String(b.description||'').slice(0,240), active:true, createdAt:Date.now() };
      await redis('SADD',BASE + 'apps',id); await redis('SET',BASE + `app:${id}`,JSON.stringify(app));
      return send(res,200,{ok:true,app});
    }
    return send(res,405,{ok:false,error:'Method not allowed'});
  } catch(e) { return send(res,500,{ok:false,error:e.message}); }
};
