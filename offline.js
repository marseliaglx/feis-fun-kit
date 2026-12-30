"use strict";
(async()=>{
 const b=document.getElementById("offlineButton"),status=document.getElementById("offlineStatus");
 if(!b||!status||!("serviceWorker" in navigator)||!("caches" in window))return;
 b.hidden=false;
 const update=async()=>{const reg=await navigator.serviceWorker.getRegistration("./");const cache=!!(await caches.match(new URL("./",location.href).href,{cacheName:"feis-fun-kit-offline-v9"}));const enabled=!!reg&&cache;b.textContent=enabled?"Remove offline files":"Enable offline play";status.textContent=enabled?"Games saved on this device for offline play.":"Optional: save games on this device for feis halls with poor Wi-Fi.";return enabled;};
 try{await update();}catch{b.hidden=true;return;}
 b.onclick=async()=>{b.disabled=true;try{
 const enabled=await update();
 if(enabled){const reg=await navigator.serviceWorker.getRegistration("./");if(reg)await reg.unregister();for(const key of await caches.keys())if(key.startsWith("feis-fun-kit-offline-"))await caches.delete(key);status.textContent="Offline files removed. Refresh to finish disabling offline access.";b.textContent="Enable offline play";}
 else{status.textContent="Saving games…";const reg=await navigator.serviceWorker.register("./sw.js",{scope:"./"});if(!reg.active){await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error("Not ready")),15000))]);}if(!(!!(await caches.match(new URL("./",location.href).href,{cacheName:"feis-fun-kit-offline-v9"}))))throw Error("Offline download not completed");await update();}
 }catch{status.textContent="Offline play could not be enabled. Please try again while connected.";}finally{b.disabled=false;}};
})();
