// The front page of the play site: a card for each game, with its cover, name and description.
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// The first two covers are on screen straight away, so only the rest wait until you scroll.
const card = (g, i) => {
  const slug = encodeURIComponent(g.slug), color = /^#[0-9a-f]{6}$/i.test(g.color) ? g.color : '#3d4c57';
  const cover = g.cover ? `<img src="${slug}/cover.webp" width="1280" height="800" alt=""${i > 1 ? ' loading="lazy"' : ''}>` : `<span class="blank" aria-hidden="true">${esc(g.name)}</span>`;
  return `<li style="--color:${color}">
<div class="cover">${cover}</div>
<div class="text"><h2><a href="${slug}/">${esc(g.name)}</a></h2><p>${esc(g.text)}</p></div>
</li>`;
};

// games: [{ slug, name, text, color, cover }], where cover says whether there is a cover.webp
export const frontPage = (games) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Games</title>
<meta name="description" content="Small games that run in your browser: ${esc(games.map((g) => g.name).join(', '))}.">
<meta name="theme-color" content="#dbe4e6">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath fill='%2324479b' d='M1 1h6v6H1z'/%3E%3Cpath fill='%23f0b429' d='M9 1h6v6H9z'/%3E%3Cpath fill='%23e8705a' d='M1 9h6v6H1z'/%3E%3Cpath fill='%231c6673' d='M9 9h6v6H9z'/%3E%3C/svg%3E">
<style>
*{box-sizing:border-box}
body{margin:0;background:#dbe4e6;color:#1f2b33;font:19px/1.5 "Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif}
main{max-width:1240px;margin:0 auto;padding:clamp(36px,7vh,84px) clamp(16px,4vw,48px) clamp(48px,9vh,96px)}
h1{font-size:clamp(52px,8vw,92px);font-weight:400;line-height:1;letter-spacing:-.02em;margin:0}
.intro{font-size:clamp(19px,2vw,23px);max-width:32em;margin:.7em 0 clamp(28px,5vh,52px);color:#41515b;text-wrap:balance}
ul{list-style:none;margin:0;padding:0;display:grid;gap:clamp(20px,2.6vw,32px)}
li{position:relative;display:flex;flex-direction:column;background:var(--color);color:#fff;border-radius:14px;overflow:hidden;transition:transform .2s,box-shadow .2s;box-shadow:0 2px 6px #1f2b3326}
.cover{aspect-ratio:16/10;overflow:hidden;background:#0003;flex:none}
.cover img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .45s}
.blank{display:grid;place-items:center;height:100%;padding:24px;text-align:center;font-size:clamp(38px,5vw,64px);line-height:1.1}
.text{padding:20px 24px 26px}
h2{font-size:30px;font-weight:400;line-height:1.2;margin:0}
h2 a{color:inherit;text-decoration:none}
h2 a::after{content:"";position:absolute;inset:0;border-radius:14px}
.text p{margin:.35em 0 0;max-width:34em;text-wrap:pretty}
li:hover{transform:translateY(-4px);box-shadow:0 14px 30px #1f2b3340}
li:hover img{transform:scale(1.03)}
li:hover a,a:focus-visible{text-decoration:underline;text-underline-offset:.18em;text-decoration-thickness:1px}
li:has(a:focus-visible){outline:3px solid #1f2b33;outline-offset:4px}
h2 a:focus-visible{outline:0}
@media (min-width:760px){
ul{grid-template-columns:1fr 1fr}
/* an odd game out gets the whole row to itself */
li:last-child:nth-child(odd){grid-column:1/-1;flex-direction:row;align-items:center}
li:last-child:nth-child(odd) .cover{width:58%}
}
@media (prefers-reduced-motion:reduce){li,.cover img{transition:none}li:hover,li:hover img{transform:none}}
</style>
</head>
<body>
<main>
<h1>Games</h1>
<p class="intro">Small games that run in your browser. There is nothing to install, and they work on phones too.</p>
<ul>
${games.map(card).join('\n')}
</ul>
</main>
</body>
</html>
`;
