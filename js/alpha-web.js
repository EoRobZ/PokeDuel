/* Alpha Web: static deployment, isolated browser save; no server APIs. */
window.duelStorage=window.localStorage;
window.duelSync={online:false,flush:async()=>{}};
