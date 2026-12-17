const {initializeApp,cert,getApps}=require('firebase-admin/app');
const {getAuth}=require('firebase-admin/auth');
const {timingSafeEqual,createHash}=require('node:crypto');
module.exports=async function(req,res){
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='POST')return res.status(405).json({error:'Método no permitido'});
 const key=req.body?.key, expected=process.env.SCORER_KEY;
 if(!expected||!process.env.FIREBASE_SERVICE_ACCOUNT)return res.status(503).json({error:'Acceso anotador aún no configurado en Vercel'});
 const hash=x=>createHash('sha256').update(x).digest();
 if(typeof key!=='string'||key.length>256||!timingSafeEqual(hash(key),hash(expected)))return res.status(401).json({error:'Clave incorrecta'});
 try{if(!getApps().length)initializeApp({credential:cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT))});
 const token=await getAuth().createCustomToken('golf-scorer-shared-v16',{golfScorer:true});
 return res.status(200).json({token});}catch(e){console.error('Scorer token error',e.code);return res.status(500).json({error:'Error de configuración del servidor'});}
};
