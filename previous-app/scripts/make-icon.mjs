// Exact informational card illustration: five top spade trumps, not a royal flush.
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const cards = [['5','♠'],['J','♠'],['A','♥'],['A','♠'],['K','♠']];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><title>Five top cards when spades are trump: 5 spades, J spades, A hearts, A spades, K spades</title><defs><radialGradient id="g"><stop stop-color="#83613b"/><stop offset="1" stop-color="#33271e"/></radialGradient><filter id="shadow" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="0" dy="8" stdDeviation="6" flood-opacity=".35"/></filter></defs><rect width="512" height="512" rx="100" fill="url(#g)"/><rect x="22" y="22" width="468" height="468" rx="81" fill="none" stroke="#b99461" stroke-width="2"/><path d="M65 425H447" stroke="#b99461" stroke-width="2"/>${cards.map(([rank,suit],i)=>`<g transform="rotate(${(i-2)*15} 256 410)" filter="url(#shadow)"><rect x="190" y="135" width="133" height="224" rx="11" fill="#fff9ec" stroke="#ccbea4" stroke-width="2"/><g fill="${suit==='♥'?'#9d332f':'#24211e'}" font-family="Georgia,serif"><text x="201" y="173" font-size="30" font-weight="bold">${rank}</text><text x="202" y="203" font-size="26">${suit}</text><text x="256" y="280" font-size="64" text-anchor="middle">${suit}</text></g></g>`).join('')}</svg>`;
await writeFile('public/icon.svg', svg);
// PNGs are shipped; only maintainers rebuilding them need the optional sharp tool.
if (process.argv.includes('--png')) {
  const sharp = createRequire(import.meta.url)('sharp');
  for (const size of [192,512]) await sharp(Buffer.from(svg)).resize(size,size).png().toFile(`public/icon-${size}.png`);
}
