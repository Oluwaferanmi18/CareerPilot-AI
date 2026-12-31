export async function request(path, options={}) {
  const {body,...rest}=options;
  const encoded=body instanceof FormData ? body : body===undefined ? undefined : JSON.stringify(body);
  let response;
  try {
    response=await fetch('/api'+path,{credentials:'same-origin',...rest,body:encoded,headers:{...(body!==undefined && !(body instanceof FormData)?{'Content-Type':'application/json'}:{}),...rest.headers}});
  } catch { throw new Error('Could not reach the service. Please try again.'); }
  let data;try{data=await response.json()}catch{throw new Error('The service returned an unexpected response. Try again.')}
  if(!response.ok) throw new Error(typeof data.detail==='string'?data.detail:Array.isArray(data.detail)?data.detail.map(x=>x.msg).join('; '):'Request failed. Please try again.');
  return data;
}
