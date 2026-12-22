let credential:(()=>Promise<string>)|undefined;

export function setCredential(getToken?:()=>Promise<string>) {
  credential=getToken;
}

export async function api<T>(path:string,body?:object,signal?:AbortSignal):Promise<T> {
  const getToken=credential;
  if (!getToken) throw new Error('Unlock the workspace first.');
  const token=await getToken();
  if (credential!==getToken) throw new Error('Session changed.');
  const headers=new Headers({Authorization:`Bearer ${token}`});
  if (body) headers.set('Content-Type','application/json');
  const response=await fetch(`/api/${path}`,{
    method:body?'POST':'GET',headers,body:JSON.stringify(body),signal,redirect:'error',
  });
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw new Error('The API is unavailable. Check the application server.');
  const data=await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
