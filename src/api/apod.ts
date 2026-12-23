import records from '../data/archive.json';
import type {ApodEntry} from '../types';
export const archive = records as ApodEntry[];
const safeUrl = (v:unknown):string => typeof v==='string' && /^https:\/\//.test(v) ? v : '';
function normalize(value:unknown):ApodEntry {
 if(typeof value !== 'object' || value===null) throw Error('Неверный формат ответа');
 const x=value as Record<string,unknown>;
 if(typeof x.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||typeof x.title!=='string'||typeof x.explanation!=='string'||!safeUrl(x.url)) throw Error('Нет обязательных полей');
 const mediaType=x.media_type==='video'?'video':'image';
 return {date:x.date,title:x.title,explanation:x.explanation,image:safeUrl(x.url),mediaType,credit:typeof x.copyright==='string'?x.copyright:'NASA APOD · автор указан в оригинале',source:'https://apod.nasa.gov/apod/ap'+x.date.slice(2).replaceAll('-','')+'.html',category:'APOD',thumbnail:safeUrl(x.thumbnail_url),language:'en'};
}
export async function fetchToday():Promise<ApodEntry>{
 const c=new AbortController();const timeout=window.setTimeout(()=>c.abort(),4500);
 try{
 const res=await fetch('https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY&thumbs=true',{signal:c.signal,cache:'no-store'});
 if(!res.ok) throw Error('HTTP '+res.status);
 return normalize(await res.json());
 }finally{window.clearTimeout(timeout)}
}
export function lookup(query:string,category:string,list:ApodEntry[]):ApodEntry[]{
 const q=query.trim().toLocaleLowerCase('ru').replaceAll('ё','е');
 return list.filter(x=>(category==='Все' || x.category===category)&&[x.title,x.titleEn,x.date,x.category,x.explanation].some(v=>v?.toLocaleLowerCase('ru').replaceAll('ё','е').includes(q)));
}
