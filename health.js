const { send, redis } = require('../lib/core');
module.exports = async (req,res) => { try { await redis('PING'); return send(res,200,{ok:true,service:'MARFIN GET KEY',database:'connected'}); } catch(e) { return send(res,500,{ok:false,error:e.message}); } };
