// About & credits: short. Full physics references live in the README.
import { STORIES } from './stories.js';

const a = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
// CC BY-SA photos must name author and licence; the public-domain ones need no credit
const CC = { superk: 'Motokoka, CC BY-SA 4.0', drift: 'alpinethread, CC BY-SA 2.0', scint: 'Materialscientist, CC BY-SA 4.0' };

export function creditsHTML() {
  const imgs = Object.entries(CC).filter(([k]) => STORIES[k]?.src).map(([k, t]) => a(STORIES[k].src, t)).join(' · ');
  return `
    <div class="y">About</div><h2>ParticleScope</h2>
    <p><em>Created by Kirill Skovpen</em>, particle physicist at Ghent University · ${a('https://www.kirillskovpen.com', 'kirillskovpen.com')}</p>
    <p>Every experiment is simulated with real physics.</p>
    <p class="small">Photos (cropped): ${imgs}.</p>
    <div class="go"><button class="back">Back</button></div>`;
}
