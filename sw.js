/* ختمات المباركة: فتح فوري وعمل بلا اتصال.
   تُعرض الصفحة المحفوظة على الجهاز فورًا، وفي الخلفية تُفحص النسخة المنشورة وتُحفظ للفتحة التالية،
   فلا ينتظر المشترك الشبكة. والبرنامج نفسه يفحص البيانات والإصدار الجديد بعد ظهوره بلحظات.
   تحذف ذاكرتها القديمة فقط (أسماؤها تبدأ بـ khatma-)، ولا تمسّ ذاكرة أي موقع آخر على النطاق نفسه. */
const CACHE='khatma-shell-v2';
const KEY='./shell';
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  try{const r=await fetch('./',{cache:'no-cache'});if(r&&r.ok&&r.type==='basic'){const c=await caches.open(CACHE);await c.put(KEY,r)}}catch(x){}
  await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  try{
    if(self.registration.navigationPreload)await self.registration.navigationPreload.disable();
    const ks=await caches.keys();
    /* انقل نسخة الصفحة المحفوظة من الإصدار السابق إن لم توجد، لتبقى الفتحة الأولى فورية وتعمل بلا اتصال */
    const c=await caches.open(CACHE);
    if(!(await c.match(KEY))){
      for(const k of ks){if(k.indexOf('khatma-shell-')===0&&k!==CACHE){const o=await caches.open(k),h=await o.match(KEY);if(h){await c.put(KEY,h);break}}}
    }
    await Promise.all(ks.filter(k=>k.indexOf('khatma-')===0&&k!==CACHE).map(k=>caches.delete(k)));
  }catch(x){}
  await self.clients.claim();
})())});
async function refresh(url){
  const res=await fetch(url,{cache:'no-cache',credentials:'same-origin'});/* تحقّق دائمًا من أحدث نسخة منشورة */
  if(res&&res.ok&&res.type==='basic'){const c=await caches.open(CACHE);await c.put(KEY,res.clone())}
  return res;
}
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||r.mode!=='navigate')return;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const hit=await c.match(KEY);
    if(hit){
      e.waitUntil(refresh(r.url).catch(()=>{}));/* تحديث الخلفية للفتحة التالية */
      return hit;
    }
    return refresh(r.url);/* أول مرة: من الشبكة */
  })());
});
/* الضغط على إشعار الأذان يعيد التطبيق إلى الواجهة أو يفتحه */
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil((async()=>{
    const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const c of cs){if('focus' in c){try{await c.focus();return}catch(x){}}}
    if(self.clients.openWindow)await self.clients.openWindow('./');
  })());
});
