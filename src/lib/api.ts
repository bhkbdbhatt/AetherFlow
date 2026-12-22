import { auth } from './firebase';

export async function api<T>(path:string, body?:object, live=true, signal?:AbortSignal):Promise<T> {
  const headers = new Headers();
  if (live) {
    const user = auth.currentUser;
    if (!user) throw new Error('Sign in to use production features.');
    headers.set('Authorization',`Bearer ${await user.getIdToken()}`);
  }
  if (body) headers.set('Content-Type','application/json');
  const res = await fetch(`/api/${live?'':'demo/'}${path}`,{
    method:body?'POST':'GET',headers,body:JSON.stringify(body),signal,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
