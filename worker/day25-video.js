/* MISTERA V86: optional private Day25 video endpoint, FAIL-CLOSED until
 * the owner's authentic file is uploaded to a private R2 binding later.
 * The PIN/session is checked by worker/index.js before this handler.
 * Date and recipient's completed 24 houses are checked here server-side.
 */
const UNLOCK=Date.parse('2026-12-24T23:30:00-05:00');
const KEY='day25/personal-finale.mp4'; // R2 internal key; never a public asset URL
const missing=()=>new Response(null,{status:404,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
function requestedRange(value,size){
  if(!value)return null;
  const match=/^bytes=(\d*)-(\d*)$/.exec(value.trim());
  if(!match||(!match[1]&&!match[2]))return false;
  let start,end;
  if(!match[1]){
    const count=Number(match[2]);
    if(!Number.isSafeInteger(count)||count<=0)return false;
    start=Math.max(0,size-count);end=size-1;
  }else{
    start=Number(match[1]);end=match[2]?Number(match[2]):size-1;
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||end<start)return false;
    end=Math.min(end,size-1);
  }
  return {offset:start,length:end-start+1,start,end};
}
export async function serveDay25Video({request,env,progressUserHash,now=Date.now()}){
  if(!env?.MISTERA_AUTH_REQUIRED || env.MISTERA_AUTH_REQUIRED!=='1')return missing();
  if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405,headers:{Allow:'GET, HEAD','Cache-Control':'no-store'}});
  // PIN/session was already verified by worker/index.js.
  // V90: Day25 opens at 23:30 on 24 Dec (America/Lima), with all 24 houses completed.
  // Prior-to-Christmas preview exists ONLY in private TEST with the explicit
  // test Worker flag. It never changes normal 25 December / 24-house unlock.
  const testPreview=env.MISTERA_TEST_VIDEO_PREVIEW==='1' &&
    new URL(request.url).searchParams.get('mistera-pruebas')==='1';
  if((now<UNLOCK && !testPreview) || !env.MISTERA_PRIVATE_MEDIA || !env.MISTERA_DB || !progressUserHash)return missing();
  try{
    if(!testPreview){
    const done=await env.MISTERA_DB.prepare(
      "SELECT COUNT(DISTINCT day) AS n FROM gift_progress WHERE user_hash = ? AND day BETWEEN 1 AND 24 AND field = '_opened' AND value_json = 'true'"
    ).bind(progressUserHash).first();
    if(Number(done?.n)!==24)return missing();
    }
    const meta=await env.MISTERA_PRIVATE_MEDIA.head(KEY);
    if(!meta || !Number.isSafeInteger(meta.size) || meta.size<=0)return missing();
    const range=requestedRange(request.headers.get('range'),meta.size);
    if(range===false)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${meta.size}`,'Cache-Control':'private, no-store'}});
    const headers=new Headers({
      'Content-Type':'video/mp4','Cache-Control':'private, no-store',
      'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff','Vary':'Cookie',
      'Referrer-Policy':'no-referrer'
    });
    const status=range?206:200;
    headers.set('Content-Length',String(range?range.length:meta.size));
    if(range)headers.set('Content-Range',`bytes ${range.start}-${range.end}/${meta.size}`);
    if(request.method==='HEAD')return new Response(null,{status,headers});
    const blob=await env.MISTERA_PRIVATE_MEDIA.get(KEY,range?{range:{offset:range.offset,length:range.length}}:undefined);
    if(!blob)return missing();
    return new Response(blob.body,{status,headers});
  }catch(_){return missing();}
}
