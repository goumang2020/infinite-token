const {expo}=require('./app.json');
module.exports=()=>({...expo,...(process.env.PAGES_BASE==='1'?{experiments:{...expo.experiments,baseUrl:'/infinite-token'}}:{})});
