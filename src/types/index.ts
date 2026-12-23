export interface ApodEntry {
 date: string; title: string; titleEn?: string; explanation: string; image: string; imageFallback?: string; mediaType: 'image' | 'video'; credit: string; source: string; category: string; thumbnail?: string; language?: 'ru'|'en';
}
export type SourceMode = 'live' | 'archive';
export type ViewState = 'loading' | 'success' | 'error' | 'empty';
export type Route = {page:'home'|'archive'|'favorites'|'settings'} | {page:'detail';date:string};
export interface Preferences {motion:boolean; sourceMode:SourceMode}
