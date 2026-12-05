/* Add after the original viewer script, before </body>. */
(() => {
  if(typeof playStream!=='function'||typeof stopStream!=='function')return;
  const oldPlay=playStream,oldStop=stopStream;
  function kickEmbed(raw){try{const u=new URL(raw);if(u.protocol!=='https:'||!['player.kick.com','kick.com','www.kick.com'].includes(u.hostname)||!/^\/[A-Za-z0-9_-]+\/?$/.test(u.pathname))return null;const out=new URL('https://player.kick.com'+u.pathname.replace(/\/$/,''));out.searchParams.set('autoplay','true');out.searchParams.set('muted','true');return out.href;}catch{return null;}}
  let active=false;
  stopStream=function(){oldStop();if(active){iframeEl.style.pointerEvents='';iframeEl.style.zIndex='';active=false;}};
  playStream=function(raw,type,session){const url=type==='auto'?kickEmbed(raw):null;if(!url){oldPlay(raw,type,session);return;}stopStream();active=true;currentMediaInfo={mode:'iframe',platform:'kick',rawUrl:url};iframeEl.classList.remove('cropped-embed');iframeEl.style.display='block';iframeEl.style.pointerEvents='auto';iframeEl.style.zIndex='9';iframeEl.setAttribute('allow','autoplay; fullscreen');iframeEl.setAttribute('allowfullscreen','');shieldEl.classList.add('hidden');iframeEl.src=url;};
  if(typeof currentData!=='undefined'&&currentData?.status==='LIVE'&&currentData.streamType==='auto'&&kickEmbed(currentData.streamUrl))playStream(currentData.streamUrl,'auto',currentData.sessionId);
})();
