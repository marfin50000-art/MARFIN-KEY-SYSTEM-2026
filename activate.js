const { send, body, cleanId, getJson, setJson } = require('../lib/core');
module.exports = async (req,res) => {
  if(req.method!=='POST') return send(res,405,{ok:false,error:'Method not allowed'});
  try {
    const b=body(req), code=String(b.key||'').trim().toUpperCase(), appId=cleanId(b.appId), deviceId=String(b.deviceId||'').trim().slice(0,160);
    if(!code||!appId||!deviceId) return send(res,400,{ok:false,error:'Key, App ID, dan Device ID wajib diisi.'});
    const app=await getJson(`app:${appId}`); if(!app||app.active===false) return send(res,404,{ok:false,error:'Aplikasi tidak tersedia.'});
    const item=await getJson(`key:${code}`); if(!item||item.appId!==appId) return send(res,403,{ok:false,error:'Key tidak valid untuk aplikasi ini.'});
    if(item.status!=='active') return send(res,403,{ok:false,error:'Key telah diblokir.'});
    if(item.expiresAt && Date.now()>item.expiresAt) return send(res,403,{ok:false,error:'Masa aktif key sudah habis.'});
    item.devices=Array.isArray(item.devices)?item.devices:[];
    if(!item.devices.includes(deviceId)) { if(item.devices.length>=item.maxDevices) return send(res,403,{ok:false,error:'Batas perangkat sudah tercapai.'}); item.devices.push(deviceId); }
    item.lastUsedAt=Date.now(); await setJson(`key:${code}`,item);
    return send(res,200,{ok:true,valid:true,message:'Aktivasi berhasil.',expiresAt:item.expiresAt,app:{id:app.id,name:app.name}});
  } catch(e) { return send(res,500,{ok:false,error:e.message}); }
};
