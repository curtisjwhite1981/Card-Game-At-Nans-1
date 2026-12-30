import React, { useState } from 'react';
import { Menu, X, ArrowLeft } from 'lucide-react';
import { GameId } from '../game/types';
import { getGameById } from '../game/registry';

export type AppRoute =
  | { view: 'home' }
  | { view: 'auction-table' }
  | { view: 'game-rules-missing'; gameId: string }
  | { view: 'rules' }
  | { view: 'house-rules' }
  | { view: 'scores' }
  | { view: 'help' }
  | { view: 'settings' };

interface HeaderProps {
  route: AppRoute;
  lastGameId: GameId|null;
  onNavigate: (next: AppRoute) => void;
  onReturnGame: () => void;
}
export const Header: React.FC<HeaderProps> = ({route,lastGameId,onNavigate,onReturnGame}) => {
 const [menuOpen,setMenuOpen]=useState(false);
 const navItems:{label:string;route:AppRoute}[]=[{label:'Home',route:{view:'home'}},{label:'Scores',route:{view:'scores'}},{label:'Help',route:{view:'help'}},{label:'Settings',route:{view:'settings'}}];
 const playing=route.view==='auction-table'||route.view==='game-rules-missing';
 const handleNav=(target:AppRoute)=>{setMenuOpen(false);onNavigate(target);};
 return <header className="sticky top-0 z-30 bg-[#FCF8EE]/95 backdrop-blur-sm border-b border-[#3B261B]/15">
  <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 min-h-16 flex items-center justify-between gap-2 sm:gap-6">
   <button type="button" onClick={()=>handleNav({view:'home'})} className="font-display font-bold text-base sm:text-xl leading-tight text-[#1B3B2B] tracking-tight text-left touch-target">Card Game At Nans</button>
   <nav aria-label="Primary" className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#5D4A3C]">
    {navItems.map(item=><button type="button" key={item.label} onClick={()=>handleNav(item.route)} aria-current={route.view===item.route.view?'page':undefined} className={'whitespace-nowrap py-2 border-b-2 '+(route.view===item.route.view?'border-[#1B3B2B] text-[#1B3B2B] font-semibold':'border-transparent hover:text-[#241913]')}>{item.label}</button>)}
   </nav>
   <div className="flex items-center gap-2 shrink-0">
    {!playing&&lastGameId&&<button type="button" onClick={()=>{setMenuOpen(false);onReturnGame();}} className="touch-target px-3 sm:px-4 py-2 rounded-lg bg-[#1B3B2B] text-[#F6EFE2] text-sm font-semibold hover:bg-[#28523D]" title={'Return to '+getGameById(lastGameId).name}><ArrowLeft className="inline w-4 h-4 mr-1"/><span className="hidden sm:inline">Return to {getGameById(lastGameId).name}</span><span className="sm:hidden">Return to game</span></button>}
    {playing&&<button type="button" onClick={()=>handleNav({view:'home'})} className="touch-target px-3 py-2 rounded-lg border border-[#1B3B2B]/25 text-[#1B3B2B] text-sm font-semibold">Games</button>}
    <button type="button" onClick={()=>setMenuOpen(v=>!v)} aria-expanded={menuOpen} aria-label={menuOpen?'Close navigation menu':'Open navigation menu'} className="touch-target lg:hidden inline-flex items-center justify-center rounded-lg border border-[#3B261B]/20 text-[#241913]">{menuOpen?<X className="w-5 h-5"/>:<Menu className="w-5 h-5"/>}</button>
   </div>
  </div>
  {menuOpen&&<nav aria-label="Mobile navigation" className="lg:hidden border-t border-[#3B261B]/12 bg-[#FCF8EE] px-4 py-3 space-y-1 shadow-md">{navItems.map(item=><button key={item.label} type="button" onClick={()=>handleNav(item.route)} aria-current={route.view===item.route.view?'page':undefined} className="touch-target w-full text-left px-3 py-2.5 rounded-lg text-base font-medium hover:bg-[#EFE4CE]">{item.label}</button>)}</nav>}
 </header>;
};
