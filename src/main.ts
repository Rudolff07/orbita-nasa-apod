import './styles/main.scss';
import {archive,fetchToday,lookup} from './api/apod';
import type {ApodEntry,Preferences,Route,ViewState} from './types';
import {icon,esc,card,photo,favorite,state,dateLabel,tag} from './ui/components';
const main=document.querySelector<HTMLElement>('#main')!;
const header=document.querySelector<HTMLElement>('#header')!;
const announcer=document.querySelector<HTMLElement>('#announce')!;
const read=<T>(key:string, fallback:T):T=>{try {return JSON.parse(localStorage.getItem('orbita.'+key)??'null')??fallback}catch{return fallback}};
const write=(k:string,v:unknown)=>{try {localStorage.setItem('orbita.'+k,JSON.stringify(v))}catch{/* storage may be restricted */}};
let saved=read<ApodEntry[]>('favorites',[]).filter(x=>x&&typeof x.date==='string');
let prefs=read<Preferences>('prefs',{motion:true,sourceMode:'live'});
let daily:ApodEntry|undefined;let view:ViewState=prefs.sourceMode==='archive'?'success':'loading';
let request=0;let query='';let category='Все';let order='new';let menuOpen=false;
const list=()=>Array.from(new Map([...saved,...archive,...daily?[daily]:[]].map(e=>[e.date,e])).values()).sort((a,b)=>b.date.localeCompare(a.date));
const isSaved=(e:ApodEntry)=>saved.some(s=>s.date===e.date);
const getRoute=():Route=>{const [p,date]=location.hash.slice(1).split('/');if(p==='detail'&&date)return {page:'detail',date};return {page:p==='archive'||p==='favorites'||p==='settings'?p:'home'}};
const announce=(s:string)=>{announcer.textContent=s};
function headerUI(){
 const active=getRoute().page;
 const nav=[['home','Главная'],['archive','Архив'],['favorites','Избранное'],['settings','Настройки']];
 header.innerHTML=`<div class="header"><div class="shell header__inner"><a class="brand" href="#home" aria-label="Орбита, главная">${icon('orbit')}<span><strong>ОРБИТА</strong><small>NASA APOD</small></span></a><button type="button" class="button button--icon header__toggle" data-action="menu" aria-expanded="${menuOpen}" aria-controls="nav" aria-label="Меню">${icon(menuOpen?'close':'menu')}</button><nav id="nav" class="nav ${menuOpen?'nav--open':''}" aria-label="Основная навигация">${nav.map(([r,t])=>`<a href="#${r}" ${active===r?'aria-current="page"':''}>${t}${r==='favorites'&&saved.length?` <span class="nav__count">${saved.length}</span>`:''}</a>`).join('')}</nav><div class="header__source"><span class="status-dot"></span>Космос ближе</div></div></div>`;
}
const grid=(entries:ApodEntry[])=>`<div class="grid">${entries.map(e=>card(e,isSaved(e))).join('')}</div>`;
function home(){
 const e=daily??archive[0];
 const live=daily!==undefined;
 const status=prefs.sourceMode==='archive'?'Режим архива':live?'Данные NASA API':view==='loading'?'Обновляем выпуск':'Архивный режим';
 const banner=view==='error'?`<div class="notice notice--error" role="alert"><div>${icon('warning')}<span>NASA API сейчас недоступен. Показываем проверенный архив.</span></div><button class="button button--outline" data-action="refresh">Повторить</button></div>`:view==='loading'?`<div class="notice" role="status"><div><span class="spinner spinner--small"></span><span>Загружаем свежий выпуск NASA APOD…</span></div></div>`:'';
 return `<div class="shell"><div class="intro"><span class="eyebrow"><span class="eyebrow__dot"></span> КОСМИЧЕСКИЙ ПОРТАЛ / 01</span><span class="status">${status}</span></div><h1 class="page-title">Вселенная ближе, чем кажется.</h1><p class="lead">Один снимок. Миллиарды историй. Открывайте космос с NASA Astronomy Picture of the Day.</p>${banner}<section class="hero"><div class="hero__content"><div class="hero__kicker">${tag(live?'ФОТО ДНЯ':'АРХИВНЫЙ ВЫПУСК')}<time datetime="${e.date}">${dateLabel(e.date)}</time></div><h2>${esc(e.title)}</h2><p>${esc(e.explanation)}</p><div class="actions"><a class="button button--primary" href="#detail/${e.date}">Подробнее ${icon('arrow')}</a>${favorite(e,isSaved(e))}</div><span class="hero__credit">${esc(e.credit)}</span></div><div class="hero__image">${photo(e,true)}<span class="image-index">01 / APOD</span></div></section><section class="section"><div class="section__head"><div><span class="eyebrow">02 / КОЛЛЕКЦИЯ</span><h2>Откройте Вселенную</h2></div><a href="#archive" class="text-link">Весь архив ${icon('arrow')}</a></div>${grid(list().filter(x=>x.date!==e.date).slice(0,3))}</section></div>`;
}
function archiveUI(){
 return `<div class="shell"><div class="intro"><span class="eyebrow">02 / КОЛЛЕКЦИЯ</span><span class="status">NASA APOD</span></div><h1 class="page-title">Архив открытий</h1><p class="lead">Ищите космические объекты, снимки и миссии в коллекции NASA APOD.</p><div class="filters"><label class="search">${icon('search')}<span class="sr-only">Поиск по архиву</span><input id="search" type="search" placeholder="Например, Юпитер или туманность" value="${esc(query)}"></label><label class="select"><span class="sr-only">Сортировка</span><select id="sort"><option value="new" ${order==='new'?'selected':''}>Сначала новые</option><option value="old" ${order==='old'?'selected':''}>Сначала старые</option></select></label></div><div class="chips" aria-label="Категории">${['Все','Галактики','Туманности','Планеты','Миссии','APOD'].map(c=>`<button class="chip" data-category="${c}" aria-pressed="${c===category}">${c}</button>`).join('')}</div><div id="archive-results"></div></div>`;
}
function results(){
 const container=document.querySelector('#archive-results');if(!container)return;
 const items=lookup(query,category,list()).sort((a,b)=>order==='new'?b.date.localeCompare(a.date):a.date.localeCompare(b.date));
 container.innerHTML=`<h2 class="sr-only">Результаты поиска</h2><p class="results" role="status">Найдено: ${items.length}</p>${items.length?grid(items):state('empty','Ничего не найдено','Измените поисковый запрос или выберите другую категорию.','<button class="button button--primary" data-action="reset">Сбросить фильтры</button>')}`;bindImages();
}
function detail(date:string){
 const e=list().find(x=>x.date===date);
 if(!e)return '<div class="shell">'+state('error','Снимок не найден','Вернитесь в архив и выберите доступный выпуск.','<a class="button button--primary" href="#archive">Открыть архив</a>')+'</div>';
 return `<div class="shell"><a class="back text-link" href="#archive">${icon('back')} Назад в архив</a><div class="intro"><span class="eyebrow">03 / ИСТОРИЯ СНИМКА</span>${tag(e.category)}</div><h1 class="page-title">${esc(e.title)}</h1><p class="lead">${dateLabel(e.date)} · Astronomy Picture of the Day</p><article class="detail"><figure class="detail__visual">${photo(e,true)}<figcaption>${esc(e.credit)}</figcaption></figure><div class="detail__content"><span class="eyebrow">О СНИМКЕ</span><h2>Взгляд в космос</h2><p ${e.language==='en'?'lang="en"':''}>${esc(e.explanation)}</p><dl><div><dt>Дата публикации</dt><dd>${dateLabel(e.date)}</dd></div><div><dt>Категория</dt><dd>${esc(e.category)}</dd></div><div><dt>Источник</dt><dd>NASA APOD</dd></div></dl><div class="actions">${favorite(e,isSaved(e))}<a class="button button--primary" target="_blank" rel="noopener noreferrer" href="${esc(e.source)}">Оригинал ${icon('external')}</a></div></div></article></div>`;
}
function favorites(){
 return `<div class="shell"><div class="intro"><span class="eyebrow">04 / ЛИЧНАЯ КОЛЛЕКЦИЯ</span><span class="status">На этом устройстве</span></div><h1 class="page-title">Избранное</h1><p class="lead">Ваши любимые снимки всегда под рукой. Коллекция сохраняется в браузере.</p><h2 class="sr-only">Сохранённые снимки</h2><p class="results">Сохранено: ${saved.length}</p>${saved.length?grid(saved):state('empty','В коллекции пока тихо','Добавьте снимок с помощью значка сердца, чтобы вернуться к нему позже.','<a class="button button--primary" href="#archive">Перейти в архив '+icon('arrow')+'</a>')}</div>`;
}
function settings(){
 return `<div class="shell"><div class="intro"><span class="eyebrow">05 / ПАРАМЕТРЫ</span><span class="status">Локально</span></div><h1 class="page-title">Настройки</h1><p class="lead">Настройте Орбиту под себя. Изменения запоминаются на устройстве.</p><section class="settings"><h2>Интерфейс и данные</h2><div class="settings__row"><div><h3>Анимации</h3><p>Плавное появление экранов и интерактивных элементов. Системное ограничение движения учитывается всегда.</p></div><label class="switch"><input type="checkbox" id="motion" ${prefs.motion?'checked':''} aria-label="Анимации"><span></span></label></div><div class="settings__row"><div><h3>Архивный режим</h3><p>Использовать проверенную локальную коллекцию, не обращаясь к NASA API.</p></div><label class="switch"><input type="checkbox" id="offline" ${prefs.sourceMode==='archive'?'checked':''} aria-label="Архивный режим"><span></span></label></div><div class="settings__row"><div><h3>Очистить избранное</h3><p>Удалить сохранённые снимки из локальной коллекции.</p></div><button class="button button--outline" data-action="clear" ${!saved.length?'disabled':''}>Очистить</button></div><div class="settings__row"><div><h3>О проекте</h3><p>Учебный интерфейс на основе открытых материалов Astronomy Picture of the Day; не официальный сайт NASA.</p></div><a class="text-link" target="_blank" rel="noopener noreferrer" href="https://apod.nasa.gov/apod/archivepix.html">NASA APOD ${icon('external')}</a></div></section><dialog id="clear-dialog" class="dialog"><form method="dialog"><h2>Очистить избранное?</h2><p>Все сохранённые снимки будут удалены с этого устройства.</p><div class="actions"><button class="button button--outline" value="cancel">Отмена</button><button class="button button--primary" value="clear">Очистить</button></div></form></dialog></div>`;
}
function bindImages(){document.querySelectorAll<HTMLImageElement>('.photo img:not([data-bound])').forEach(img=>{img.dataset.bound='1';const fail=()=>{if(img.dataset.fallback){img.src=img.dataset.fallback;img.dataset.fallback=''}else{img.hidden=true;img.closest('.photo')?.classList.add('photo--missing')}};img.addEventListener('error',fail);if(img.complete&&!img.naturalWidth)fail()})}
function render(focus=false){
 document.documentElement.dataset.motion=prefs.motion?'on':'off';
 headerUI(); const r=getRoute();
 const labels={home:'Главная',archive:'Архив',detail:'Снимок',favorites:'Избранное',settings:'Настройки'};
 document.title=labels[r.page]+' — Орбита';
 main.innerHTML=r.page==='home'?home():r.page==='archive'?archiveUI():r.page==='detail'?detail(r.date):r.page==='favorites'?favorites():settings();
 if(r.page==='archive')results();bindImages();
 if(focus){window.scrollTo(0,0);main.focus({preventScroll:true})}
}
async function refresh(){
 const id=++request;if(prefs.sourceMode==='archive'){daily=undefined;view='success';render();return}
 daily=undefined;view='loading';render();
 try{const item=await fetchToday();if(id!==request)return;daily=item;view='success'}
 catch{if(id!==request)return;view='error'}if(getRoute().page==='home'||getRoute().page==='archive')render();
}
document.addEventListener('click',e=>{
 const target=(e.target as HTMLElement).closest<HTMLElement>('[data-action],[data-favorite],[data-category]');if(!target)return;
 if(target.dataset.favorite){const item=list().find(x=>x.date===target.dataset.favorite);if(!item)return;const existed=isSaved(item);saved=existed?saved.filter(x=>x.date!==item.date):[item,...saved];write('favorites',saved);announce(existed?'Снимок удалён':'Снимок добавлен');const id=target.dataset.favorite;render();const buttons=[...document.querySelectorAll<HTMLElement>('[data-favorite]')].filter(el=>el.dataset.favorite===id);buttons[0]?.focus({preventScroll:true});return}
 if(target.dataset.category){category=target.dataset.category;document.querySelectorAll<HTMLElement>('[data-category]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.category===category)));results();return}
 switch(target.dataset.action){
 case 'menu':menuOpen=!menuOpen;headerUI();document.querySelector<HTMLElement>('[data-action=menu]')?.focus();break;
 case 'refresh':void refresh();break;
 case 'reset':query='';category='Все';order='new';render();document.querySelector<HTMLInputElement>('#search')?.focus();break;
 case 'clear':{const dialog=document.querySelector<HTMLDialogElement>('#clear-dialog');dialog?.showModal();dialog?.addEventListener('close',()=>{if(dialog.returnValue==='clear'){saved=[];write('favorites',saved);announce('Избранное очищено');render()}},{once:true});break}
 }
});
document.addEventListener('input',e=>{const el=e.target as HTMLInputElement;if(el.id==='search'){query=el.value;results()}});
document.addEventListener('change',e=>{const el=e.target as HTMLInputElement;if(el.id==='sort'){order=el.value;results()}else if(el.id==='motion'){prefs.motion=el.checked;write('prefs',prefs);document.documentElement.dataset.motion=prefs.motion?'on':'off'}else if(el.id==='offline'){prefs.sourceMode=el.checked?'archive':'live';write('prefs',prefs);++request;daily=undefined;view='success';if(prefs.sourceMode==='live')void refresh()}});
window.addEventListener('hashchange',()=>{menuOpen=false;render(true)});render();if(prefs.sourceMode==='live')void refresh();
