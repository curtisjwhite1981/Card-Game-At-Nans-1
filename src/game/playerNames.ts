export type PlayerNames=[string,string,string,string];
export const DEFAULT_PLAYER_NAMES:PlayerNames=['You','Marg','Alan','Player 4'];
export const PLAYER_NAME_OPTIONS = ['You','Marg','Alan','Nan','Pop','Player 4'] as const;
export const OLD_PLAYER_NAMES=['You (South)','West','Partner (North)','East'];
export function normalizePlayerNames(value:unknown):PlayerNames{
 if(!Array.isArray(value)||value.length!==4||value.join('|')===OLD_PLAYER_NAMES.join('|'))return [...DEFAULT_PLAYER_NAMES];
 return DEFAULT_PLAYER_NAMES.map((n,i)=>typeof value[i]==='string'&&value[i].trim()?value[i].trim().slice(0,40):n) as PlayerNames;
}
