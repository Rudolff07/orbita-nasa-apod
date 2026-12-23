import type {ApodEntry} from '../types';
const paths:Record<string,string>={orbit:'<circle cx="12" cy="12" r="5"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-32 12 12)"/><circle cx="20" cy="6" r="1" fill="currentColor"/>',heart:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',back:'<path d="M20 12H5m6-6-6 6 6 6"/>',star:'<path d="M12 2v20M2 12h20m-17-7 14 14m0-14L5 19"/>',warning:'<path d="M12 3 2 21h20L12 3zm0 7v4m0 3h.01"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',external:'<path d="M14 4h6v6m0-6L10 14m8-1v6H5V6h6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>'};
export const icon=(name:string)=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]||paths.star}</svg>`;
export const esc=(value:unknown)=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export const dateLabel=(date:string)=>new Intl.DateTimeFormat('ru',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T00:00:00Z'));
export const tag=(text:string)=>`<span class="tag">${esc(text)}</span>`;
export function favorite(e:ApodEntry,has:boolean,small=false){
 return `<button class="button ${small?'button--icon':'button--secondary'} favorite-button ${has?'favorite-button--active':''}" type="button" data-favorite="${esc(e.date)}" aria-pressed="${has}" aria-label="${has?'Удалить из избранного':'Добавить в избранное'}: ${esc(e.title)}">${icon('heart')}${small?'':`<span>${has?'В избранном':'В избранное'}</span>`}</button>`;
}
export const photo=(e:ApodEntry,priority=false)=>{
 const src=e.mediaType==='video'?e.thumbnail:e.image;
 return `<div class="photo ${src?'':'photo--missing'}"><div class="photo__placeholder">${icon('orbit')}<span>Изображение недоступно</span><span>Источник указан в карточке снимка</span></div>${src?`<img src="${esc(src)}" alt="${esc(e.title)}" ${priority?'fetchpriority="high"':'loading="lazy"'} decoding="async" width="800" height="520" data-fallback="${esc(e.imageFallback??'')}">`:''}</div>`;
};
export function card(e:ApodEntry,has:boolean){
 return `<article class="card"><a class="card__image" href="#detail/${esc(e.date)}" aria-label="Подробнее: ${esc(e.title)}">${photo(e)}</a><div class="card__body"><div class="card__meta">${tag(e.category)}<time datetime="${esc(e.date)}">${dateLabel(e.date)}</time></div><h3><a href="#detail/${esc(e.date)}">${esc(e.title)}</a></h3><div class="card__bottom"><a class="text-link" href="#detail/${esc(e.date)}">Подробнее ${icon('arrow')}</a>${favorite(e,has,true)}</div></div></article>`;
}
export const state=(kind:string,title:string,message:string,action='')=>`<section class="state state--${kind}" role="${kind==='error'?'alert':'status'}"><div class="state__icon">${kind==='loading'?'<span class="spinner"></span>':icon(kind==='error'?'warning':'orbit')}</div><h2>${esc(title)}</h2><p>${esc(message)}</p>${action}</section>`;
