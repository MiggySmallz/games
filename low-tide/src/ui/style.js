import f400 from '@fontsource/jersey-15/files/jersey-15-latin-400-normal.woff2';
import f600 from '@fontsource/jersey-10/files/jersey-10-latin-400-normal.woff2';


// One set of rules for every menu. Panels differ by what they're made of (skin-*), not by layout.
export const styles = (T) => `
@font-face{font-family:"Jersey";font-weight:400;size-adjust:122%;src:url(${f400}) format("woff2")}
@font-face{font-family:"Jersey";font-weight:600;size-adjust:128%;src:url(${f600}) format("woff2")}
#ui{--ink:#2a2233;--deep:#17131f;--cream:#fff8e3;--paper:#efe4c6;--red:#a8324a;--blue:#2f4c8a;--green:#2f6b4a;--gold:#f5be45;--ts:1;
 --sat:env(safe-area-inset-top,0px);--sar:env(safe-area-inset-right,0px);--sab:env(safe-area-inset-bottom,0px);--sal:env(safe-area-inset-left,0px);
 position:fixed;inset:0;pointer-events:none;font:400 calc(18px*var(--ts))/1.32 "Jersey","Trebuchet MS",sans-serif;color:var(--cream);-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;-webkit-font-smoothing:none}
#ui *{box-sizing:border-box}
#ui h1,#ui h2,#ui h3,#ui p{margin:0;font-weight:600;text-wrap:pretty}#ui p{font-weight:400}#ui b{font-weight:600}
#ui h2{font-size:1.55em;line-height:1.1}#ui h3{font-size:1.18em;line-height:1.15}
#ui .sm,#ui small{font-size:max(16px,.9em)}
#ui .px{image-rendering:pixelated;display:block;flex:none}
#ui [hidden]{display:none!important}
#ui button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:center;touch-action:manipulation}
#ui :focus{outline:none}#ui :focus-visible{outline:3px solid #ffe98a;outline-offset:3px;box-shadow:0 0 0 3px var(--deep),0 0 0 9px var(--deep)!important;z-index:2}

/* buttons: painted wooden tags with notched corners */
#ui .btn{--b:#fff8e3;--s:#cfbfa2;display:inline-flex;align-items:center;justify-content:center;gap:.4em;min-height:44px;padding:.35em .85em .45em;background:var(--b);color:var(--ink);font-weight:600;line-height:1.1;margin:3px;
 box-shadow:0 -3px 0 var(--ink),0 3px 0 var(--ink),-3px 0 0 var(--ink),3px 0 0 var(--ink),inset 0 -4px 0 var(--s)}
#ui .btn:hover{filter:brightness(1.07)}#ui .btn:active{transform:translateY(2px);box-shadow:0 -3px 0 var(--ink),0 3px 0 var(--ink),-3px 0 0 var(--ink),3px 0 0 var(--ink),inset 0 3px 0 var(--s)}
#ui .btn.primary{--b:#f5be45;--s:#d98b32}#ui .btn.bad{--b:#d9534f;--s:#a8324a;color:#fff8e3}#ui .btn.sq{min-width:44px;padding-inline:.5em}
#ui .btn.sea{--b:#62abb0;--s:#3b809b}
#ui .btn:disabled{--b:#b9b2a6;--s:#9c958c;color:#4c4553;cursor:default;filter:none;transform:none}
#ui .btns{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#ui .btns.end{justify-content:flex-end}

/* panels */
#ui .ov{position:absolute;inset:0;pointer-events:auto;display:grid;place-items:center;background:rgba(23,19,31,.58);padding:calc(14px + var(--sat)) calc(14px + var(--sar)) calc(14px + var(--sab)) calc(14px + var(--sal))}
#ui .panel{position:relative;display:flex;flex-direction:column;width:min(100%,var(--w,640px));max-height:100%;min-height:0;border:15px solid transparent;color:var(--ink);box-shadow:none;filter:drop-shadow(0 9px 0 rgba(23,19,31,.4));animation:rise .16s steps(4)}
#ui .panel>.body{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:6px 8px 10px;scrollbar-width:thin;scrollbar-color:#8a6f58 transparent;display:flex;flex-direction:column;gap:12px}
#ui .panel>.head,#ui .panel>.foot{flex:none}#ui .panel>.head{display:flex;align-items:center;gap:12px;padding:0 4px 10px 8px;min-height:44px}#ui .panel>.head>.t{flex:1;min-width:0}#ui .panel>.head .sm{opacity:.85}
#ui .panel>.foot{padding:10px 6px 2px;display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;align-items:center}#ui .panel>.foot .say{flex:1 1 12em}
#ui .x{align-self:flex-start}
@keyframes rise{from{transform:translateY(18px)}}
#ui .panel.skin-paper{background:${T.paper};background-clip:padding-box;border-image:${T.paperEdge} 15 / 15px round;image-rendering:pixelated}
#ui .panel.skin-chip{background:${T.chip};background-clip:padding-box;border-image:${T.chipEdge} 15 / 15px round;image-rendering:pixelated}
#ui .panel.skin-board{background:${T.board};background-clip:padding-box;border-image:${T.boardEdge} 15 / 15px stretch;image-rendering:pixelated}
#ui .panel.skin-wood{background:${T.wood};background-clip:padding-box;border-image:${T.woodEdge} 15 / 15px stretch;image-rendering:pixelated}
#ui .panel.skin-phone{background:${T.screen};background-clip:padding-box;border-image:${T.phoneEdge} 15 / 15px stretch;image-rendering:pixelated}
#ui .skin-board,#ui .skin-wood,#ui .skin-phone{color:var(--cream)}
#ui .skin-board>.head h2,#ui .logo-sub{text-shadow:0 3px 0 var(--deep)}

/* council paperwork */
#ui .council{display:flex;gap:12px;align-items:center;border-bottom:3px solid var(--ink);box-shadow:0 3px 0 var(--paper),0 6px 0 var(--ink);padding-bottom:10px;margin-bottom:6px}
#ui .crest{width:66px;height:66px;flex:none;background:${T.crest} no-repeat;image-rendering:pixelated}
#ui .council .form{margin-left:auto;text-align:right;color:#5a4a55;font-size:max(16px,.86em);align-self:flex-start}
#ui .stamp{display:inline-block;border:4px solid currentColor;color:var(--red);font-weight:600;font-size:1.5em;line-height:1;padding:.22em .45em .3em;transform:rotate(-7deg);text-transform:uppercase;letter-spacing:.04em;animation:stamp .22s steps(3)}
#ui .stamp.good{color:var(--green)}
@keyframes stamp{from{transform:rotate(-7deg) scale(2.4);opacity:0}}
#ui .row{display:flex;justify-content:space-between;gap:1em;align-items:baseline;padding:.28em 0;border-bottom:3px dotted #b8a686}#ui .row>:last-child{font-weight:600;text-align:right;white-space:nowrap}
#ui .row.total{border-bottom:0;border-top:3px solid var(--ink);margin-top:.2em;font-size:1.15em}
#ui .good{color:var(--green)}#ui .badt{color:var(--red)}
#ui .skin-board .good,#ui .skin-wood .good,#ui .skin-phone .good{color:#b5d673}#ui .skin-board .badt,#ui .skin-wood .badt,#ui .skin-phone .badt{color:#ff9d85}
#ui ul.notes{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px}#ui ul.notes li{padding-left:18px;position:relative}#ui ul.notes li:before{content:"";position:absolute;left:3px;top:.5em;width:6px;height:6px;background:currentColor}

/* shop front */
#ui .awning{height:45px;margin:-15px -15px 8px;background-repeat:repeat-x;image-rendering:pixelated;flex:none;position:relative;z-index:1}
.awn-grocer{background-image:${T.awnGrocer}}.awn-sweets{background-image:${T.awnSweets}}.awn-hardware{background-image:${T.awnHardware}}.awn-smuggler{background-image:${T.awnSmuggler}}.awn-office{background-image:${T.awnOffice}}

/* cells */
#ui .cell{position:relative;display:grid;place-items:center;width:var(--c,54px);height:var(--c,54px);background:${T.cell} center/100% 100%;image-rendering:pixelated;color:var(--ink);flex:none;touch-action:pan-y}#ui .grid.bag .cell{touch-action:none}
#ui .cell:hover{filter:brightness(1.08)}#ui .cell.sel{background-image:${T.cellOn};z-index:1}#ui .cell.off{opacity:.38}
#ui .cell .n{position:absolute;right:4px;bottom:1px;font-weight:600;font-size:17px;line-height:1;color:#fff8e3;text-shadow:2px 0 var(--ink),-2px 0 var(--ink),0 2px var(--ink),0 -2px var(--ink),2px 2px var(--ink),-2px 2px var(--ink),2px -2px var(--ink),-2px -2px var(--ink)}
#ui .cell .num{position:absolute;left:5px;top:2px;font-size:16px;line-height:1;color:#5a4635;font-weight:600}
#ui .cell .q{position:absolute;right:5px;top:5px;width:9px;height:9px;box-shadow:0 0 0 2px var(--ink)}
#ui .grid{display:grid;grid-template-columns:repeat(var(--cols,8),minmax(0,1fr));gap:3px;justify-items:stretch}#ui .grid .cell{width:100%;height:auto;aspect-ratio:1}
#ui .cells{display:flex;flex-wrap:wrap;gap:3px}
#ui .ghost{position:fixed;left:0;top:0;pointer-events:none;z-index:50}
#ui .cell.drop{filter:brightness(1.25)}

/* effects */
#ui .fxs{display:inline-flex;flex-wrap:wrap;gap:5px}
#ui .fx{display:inline-flex;align-items:center;gap:.38em;background:#2a2233;color:#fff8e3;padding:.12em .5em .2em .38em;font-size:max(16px,.92em);line-height:1.15;white-space:nowrap}
#ui .fx i{width:12px;height:12px;flex:none;box-shadow:inset -3px -3px 0 rgba(23,19,31,.22)}#ui .fx small{opacity:.8}
#ui .fx.unk{background:#6b6079}#ui .fx.unk i{background:repeating-linear-gradient(90deg,#fff8e3 0 3px,#2a2233 3px 6px)}
#ui .fx.hit{box-shadow:0 0 0 3px var(--gold)}

/* bits */
#ui .hearts{display:inline-flex;gap:2px}#ui .hearts i{opacity:.28;filter:grayscale(1)}#ui .hearts i.on{opacity:1;filter:none}
#ui .bar{height:15px;background:var(--deep);border:3px solid var(--deep);box-shadow:0 0 0 0}#ui .bar i{display:block;height:100%;background:#86ba5a;box-shadow:inset 0 -3px 0 #5d9c4f}#ui .bar.gold i{background:#f5be45;box-shadow:inset 0 -3px 0 #d98b32}#ui .bar.red i{background:#d9534f;box-shadow:inset 0 -3px 0 #a8324a}
#ui .stepper{display:inline-flex;align-items:center;gap:6px}#ui .stepper output{min-width:2.4em;text-align:center;font-weight:600;font-size:1.3em}
#ui .slide{-webkit-appearance:none;appearance:none;width:100%;height:44px;background:none;margin:0;cursor:pointer;touch-action:none}
#ui .slide::-webkit-slider-runnable-track{height:15px;border:3px solid var(--deep);background:linear-gradient(#f5be45,#f5be45) left/var(--p,50%) 100% no-repeat #6b6079}
#ui .slide::-moz-range-track{height:15px;border:3px solid var(--deep);background:linear-gradient(#f5be45,#f5be45) left/var(--p,50%) 100% no-repeat #6b6079;box-sizing:border-box}
#ui .slide::-webkit-slider-thumb{-webkit-appearance:none;width:36px;height:36px;margin-top:-13px;background:${T.coin} center/36px;image-rendering:pixelated}
#ui .slide::-moz-range-thumb{width:36px;height:36px;border:0;border-radius:0;background:${T.coin} center/36px;image-rendering:pixelated}
#ui .tabs{display:flex;gap:6px;flex-wrap:wrap}#ui .tab{min-height:44px;padding:.3em .9em;font-weight:600;border-bottom:6px solid transparent;opacity:.85}#ui .tab.on{border-color:var(--gold);opacity:1}#ui .tab:hover{opacity:1}
#ui .face{background:#96c9e3;box-shadow:0 0 0 3px var(--ink),0 0 0 6px #fff8e3,0 0 0 9px var(--ink);margin:9px}
#ui .face.bare{background:none;box-shadow:none;margin:0}
#ui input.name{font:inherit;font-weight:600;font-size:1.35em;width:100%;min-height:52px;text-align:center;color:var(--ink);background:#fff8e3;border:3px solid var(--ink);padding:.2em .5em;-webkit-user-select:text;user-select:text;border-radius:0}
#ui .say{font-size:1.12em}
#ui .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}
#ui .bagtwo{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}
#ui .stack{display:flex;flex-direction:column;gap:10px;min-width:0}
#ui .between{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
#ui .inl{display:flex;align-items:center;gap:10px;min-width:0}
#ui .tint{background:rgba(42,34,51,.1);padding:10px 12px}#ui .skin-board .tint,#ui .skin-wood .tint{background:rgba(23,19,31,.42)}#ui .skin-phone .tint{background:#2c3d63}
#ui .money{display:inline-flex;align-items:center;gap:6px;font-weight:600;color:var(--ink);min-height:36px;padding:2px 10px 4px 8px;background-size:100% 100%}
#ui .money.cash{border:6px solid transparent;border-image:${T.note} 9 fill / 9px stretch;padding:0 4px 1px 2px}
#ui .money.bank{border:6px solid transparent;border-image:${T.book} 15 fill / 15px stretch;padding:0 4px 1px 10px;color:#fff8e3}
#ui .money small{font-weight:400;font-size:16px}

/* lists of things to buy, sell or do */
#ui .item{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:4px 12px;align-items:center;padding:8px 10px;background:rgba(23,19,31,.38)}
#ui .skin-paper .item,#ui .skin-chip .item{background:rgba(42,34,51,.09)}#ui .skin-phone .item{background:#2c3d63}
#ui .item+.item{margin-top:0}#ui .list{display:flex;flex-direction:column;gap:5px}
#ui .item .act{display:flex;gap:6px;align-items:center;justify-content:flex-end;flex-wrap:wrap}#ui .item .price{font-weight:600;font-size:1.12em}
#ui .item.lock{opacity:.72}#ui button.item{text-align:left;width:100%}#ui button.item:hover{filter:brightness(1.12)}#ui button.item.on{box-shadow:inset 0 0 0 3px var(--gold)}

/* talking */
#ui .talk{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px 20px}
#ui .choices{display:flex;flex-direction:column;gap:9px}#ui .choices .btn{justify-content:flex-start;text-align:left}
#ui .line{font-size:1.24em;min-height:3.9em}
#ui .odds{display:flex;align-items:center;gap:12px;font-weight:600}#ui .odds .pc{font-size:1.9em;line-height:1;min-width:2.6em}

/* phone */
#ui .phone{--w:1000px;height:min(100%,740px)}
#ui .phone>.wrap{flex:1;min-height:0;display:grid;grid-template-columns:auto minmax(0,1fr)}
#ui .rail{display:flex;flex-direction:column;gap:3px;background:#151f36;padding:6px;overflow:auto}
#ui .rail button{position:relative;display:grid;justify-items:center;align-content:center;gap:2px;min-height:64px;min-width:92px;padding:4px 8px;font-size:16px;opacity:.86}#ui .rail button.on{background:#c75f8b;opacity:1;color:#fff}#ui .rail button:hover{opacity:1}
#ui .badge{position:absolute;top:2px;right:calc(50% - 30px);min-width:22px;padding:0 4px;background:#d9534f;color:#fff;font-weight:600;font-size:16px;line-height:20px;box-shadow:0 0 0 3px #17131f}
#ui .phone .page{min-height:0;min-width:0;display:flex;flex-direction:column}#ui .phone .bar1{display:flex;align-items:center;gap:12px;padding:6px 6px 6px 16px;border-bottom:3px solid #151f36;min-height:56px}#ui .phone .bar1 h2{flex:1}
#ui .phone .page>.body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:14px 16px 20px;display:flex;flex-direction:column;gap:12px;scrollbar-width:thin;scrollbar-color:#5b8fc7 transparent}
#ui .msg{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 14px;padding:10px;background:#2c3d63}#ui .msg.new{box-shadow:inset 6px 0 0 #ee92a8}#ui .msg .face{grid-row:1/4;background:#5b8fc7}
#ui .mapbox{position:relative;overflow:auto;flex:1;min-height:200px;background:#1f3a5f;touch-action:pan-x pan-y;scrollbar-width:thin;scrollbar-color:#5b8fc7 #151f36}#ui .mapin{position:relative;margin:0 auto}#ui .mapin canvas{display:block;width:100%;height:100%}
#ui .pin{position:absolute;transform:translate(-50%,-50%);display:grid;place-items:center;min-width:14px;min-height:14px}#ui .pin i{width:12px;height:12px;background:var(--pc,#ee92a8);box-shadow:0 0 0 3px #17131f}
#ui .pin.big i{width:18px;height:18px;animation:blink 1s steps(2) infinite}#ui .pin span{position:absolute;top:calc(100% + 1px);white-space:nowrap;background:#17131f;color:#fff8e3;font-size:16px;line-height:1.1;padding:1px 6px 3px;z-index:1}
#ui .zone{position:absolute;transform:translate(-50%,-50%);font-size:16px;line-height:1;text-align:center;color:#fff8e3;text-shadow:2px 0 #17131f,-2px 0 #17131f,0 2px #17131f,0 -2px #17131f,2px 2px #17131f,-2px -2px #17131f;pointer-events:none;white-space:nowrap}
@keyframes blink{50%{opacity:.35}}
#ui .cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}#ui .day{background:#2c3d63;min-height:86px;padding:5px 7px;display:flex;flex-direction:column;gap:3px;font-size:16px;line-height:1.1;text-align:left;overflow-wrap:break-word}#ui .day.past{opacity:.45}#ui .day.today{box-shadow:inset 0 0 0 3px var(--gold)}#ui .day.on{background:#c75f8b}

/* title */
#ui .title{position:absolute;inset:0;pointer-events:auto;display:grid;align-content:center;justify-items:center;gap:14px;padding:calc(16px + var(--sat)) 16px calc(16px + var(--sab));background:linear-gradient(rgba(23,19,31,.2),rgba(23,19,31,.05) 40%,rgba(23,19,31,.62))}
#ui .title .logo{image-rendering:pixelated;filter:drop-shadow(0 6px 0 rgba(23,19,31,.35))}
#ui .logo-sub{font-size:1.2em;text-align:center;max-width:24em;padding:2px 14px 5px;background:rgba(23,19,31,.62)}
#ui .menu{display:flex;flex-direction:column;gap:12px;width:min(300px,80vw);margin-top:6px}#ui .menu .btn{min-height:52px;font-size:1.2em}
#ui .credit{position:absolute;left:16px;right:16px;bottom:calc(10px + var(--sab));text-align:center;font-size:16px;text-shadow:0 2px 0 var(--deep),2px 0 0 var(--deep),-2px 0 0 var(--deep)}

/* the big moments */
#ui .ov.solid{background:#17131f}#ui .ov.rays{--a:#3b809b;--b:#62abb0;background:var(--a);overflow:hidden}#ui .ov.coral{--a:#d9534f;--b:#f58a6a}#ui .ov.gold{--a:#f5be45;--b:#ffe98a}
#ui .ov.rays:before{content:"";position:absolute;left:50%;top:50%;width:220vmax;height:220vmax;margin:-110vmax;background:repeating-conic-gradient(from 3deg,var(--b) 0 9deg,var(--a) 9deg 18deg);animation:spin 14s steps(80) infinite linear}
@keyframes spin{to{transform:rotate(18deg)}}
#ui .big{text-align:center;align-items:center}#ui .big .pop{animation:pop .5s steps(8)}@keyframes pop{0%{transform:scale(0) rotate(-20deg)}60%{transform:scale(1.25) rotate(6deg)}}
#ui .conf{position:absolute;width:9px;height:9px;top:-20px;animation:fall linear infinite;pointer-events:none}@keyframes fall{to{transform:translateY(110vh)}}
#ui .crowd{display:flex;flex-wrap:wrap;justify-content:center;gap:4px}
#ui .shade{position:absolute;inset:0;background:#17131f;opacity:0;pointer-events:none;transition:opacity .5s steps(8)}#ui .shade.on{opacity:1;pointer-events:auto}

/* HUD */
#ui .hud{position:absolute;inset:0;transition:opacity .2s}#ui .hud.dim{opacity:.25}#ui .hud button{pointer-events:auto}
#ui .hud .tl{position:absolute;left:calc(12px + var(--sal));top:calc(12px + var(--sat));display:flex;flex-direction:column;align-items:flex-start;gap:8px;max-width:min(320px,52vw)}
#ui .plate{border:9px solid transparent;border-image:${T.plate} 9 fill / 9px stretch;image-rendering:pixelated;padding:1px 6px 2px}
#ui .clock{display:grid;grid-template-columns:auto auto;gap:0 12px;align-items:center;min-width:176px}#ui .clock .now{font-size:1.75em;font-weight:600;line-height:1}#ui .clock .wx{display:flex;gap:4px;justify-self:end}#ui .clock .date{grid-column:1/3;line-height:1.25}
#ui .sun{grid-column:1/3;position:relative;height:9px;background:linear-gradient(90deg,#96c9e3 0 55%,#f5be45 55% 75%,#6a4590 75%);margin:4px 0 3px;box-shadow:0 0 0 3px #17131f}#ui .sun i{position:absolute;top:-6px;width:6px;height:21px;margin-left:-3px;background:#fff8e3;box-shadow:0 0 0 3px #17131f}
#ui .goal{text-align:left!important;color:var(--ink);background:#efe4c6!important;padding:6px 11px 8px!important;box-shadow:0 -3px 0 var(--ink),0 3px 0 var(--ink),-3px 0 0 var(--ink),3px 0 0 var(--ink),6px 9px 0 rgba(23,19,31,.35);margin:3px!important;line-height:1.2!important}#ui .goal b{display:block;color:var(--red)}#ui .goal.pulse{animation:pulse .7s steps(4) 2}@keyframes pulse{50%{background:#ffe98a}}
#ui .hud .tr{position:absolute;right:calc(12px + var(--sar));top:calc(12px + var(--sat));display:flex;flex-direction:column;align-items:flex-end;gap:7px}
#ui .hud .tools{display:flex;gap:8px}#ui .hud .tool{position:relative;width:48px;height:48px;display:grid;place-items:center;border:9px solid transparent;border-image:${T.plate} 9 fill / 9px stretch;image-rendering:pixelated}#ui .tool:hover{filter:brightness(1.15)}#ui .tool .badge{right:-10px;top:-10px}
#ui .eye{display:flex;align-items:center;gap:9px;min-height:42px}#ui .eye .lab{line-height:1.05;min-width:6.4em}#ui .eye .bar{height:12px;margin-top:3px;width:104px}#ui .eye.bump{animation:bump .3s steps(3) 2}@keyframes bump{50%{transform:translateX(-6px)}}
#ui .hud .bot{position:absolute;left:0;right:0;bottom:calc(10px + var(--sab));display:flex;flex-direction:column;align-items:center;gap:5px}
#ui .hotbar{display:flex;gap:0;--c:57px;position:relative}
#ui .heldname{font-weight:600;padding:1px 10px 3px;background:rgba(23,19,31,.78);transition:opacity .3s}
#ui .energy{display:flex;align-items:center;gap:6px;width:min(456px,94vw)}#ui .energy .bar{flex:1}#ui .energy.low{animation:blink .8s steps(2) infinite}
#ui .hint{position:absolute;left:0;top:0;display:flex;align-items:center;gap:7px;background:#17131f;color:#fff8e3;font-weight:600;padding:3px 10px 5px 5px;line-height:1.1;white-space:nowrap;will-change:transform}#ui .hint kbd{font:inherit;background:#fff8e3;color:var(--ink);padding:0 7px 3px;box-shadow:inset 0 -3px 0 #cfbfa2}#ui .hint:after{content:"";position:absolute;left:50%;bottom:-6px;width:12px;height:6px;margin-left:-6px;background:linear-gradient(#17131f 50%,transparent 50%),linear-gradient(90deg,transparent 3px,#17131f 3px 9px,transparent 9px)}
#ui.touch .hint kbd{display:none}#ui.touch .hint{padding-left:10px}
#ui .banner{position:absolute;left:50%;top:calc(14px + var(--sat));transform:translateX(-50%);display:flex;align-items:center;gap:10px;padding:5px 16px 8px;font-weight:600;font-size:1.15em;line-height:1.1;background:#2a2145;color:#fff8e3;box-shadow:0 -3px 0 #17131f,0 3px 0 #17131f,-3px 0 0 #17131f,3px 0 0 #17131f;text-align:center;white-space:nowrap}
#ui .banner.chase{background:#a8324a;font-size:1.5em}#ui .banner.hide{background:#2f6b4a}#ui.flash .banner.chase{animation:alarm .5s steps(2) infinite}@keyframes alarm{50%{background:#2f4c8a}}
#ui .edge{position:absolute;inset:0;box-shadow:inset 0 0 0 9px #d9534f,inset 0 0 0 15px rgba(23,19,31,.5);opacity:0}#ui .edge.on{opacity:.9}#ui.flash .edge.on{animation:edge .5s steps(2) infinite}@keyframes edge{50%{box-shadow:inset 0 0 0 9px #5b8fc7,inset 0 0 0 15px rgba(23,19,31,.5)}}
#ui .toasts{position:absolute;left:50%;top:calc(66px + var(--sat));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:7px;width:min(440px,92vw);z-index:40}
#ui .toast{display:flex;align-items:center;gap:9px;background:#fff8e3;color:var(--ink);padding:5px 13px 8px;line-height:1.2;box-shadow:0 -3px 0 var(--ink),0 3px 0 var(--ink),-3px 0 0 var(--ink),3px 0 0 var(--ink);animation:rise .16s steps(4)}#ui .toast.good{background:#c5dc94;color:var(--ink)}#ui .toast.bad{background:#a8324a;color:#fff8e3}#ui button.toast{pointer-events:auto;text-align:left}#ui .toast.out{opacity:0;transition:opacity .3s steps(4)}
#ui .gains{position:absolute;right:calc(14px + var(--sar));bottom:calc(20px + var(--sab));display:flex;flex-direction:column;align-items:flex-end;gap:4px}#ui .gain{display:flex;align-items:center;gap:7px;background:rgba(23,19,31,.82);padding:2px 12px 4px 6px;font-weight:600;animation:rise .16s steps(4)}#ui .gain.out{opacity:0;transition:opacity .3s steps(4)}
#ui .plus{position:absolute;right:100%;top:4px;margin-right:12px;font-weight:600;font-size:1.3em;color:#ffe98a;text-shadow:2px 0 #17131f,-2px 0 #17131f,0 2px #17131f,0 -2px #17131f;white-space:nowrap;animation:up 1.6s steps(12) forwards}@keyframes up{0%{transform:translateY(12px)}30%,75%{transform:none;opacity:1}to{transform:translateY(-10px);opacity:0}}
#ui .moneys{position:relative;display:flex;flex-direction:column;align-items:flex-end;gap:5px}

#ui .msgs{position:absolute;left:calc(14px + var(--sal));bottom:calc(16px + var(--sab));display:flex;flex-direction:column;gap:9px;width:min(330px,60vw)}#ui .toast.text{padding:5px 12px 6px 6px;line-height:1.18}#ui .toast.text b{display:block;color:var(--red)}#ui .toast.text .face{margin:0;box-shadow:none;background:#96c9e3}

/* touch controls */
#ui .stickzone{position:absolute;left:0;bottom:calc(66px + var(--sab));width:50%;height:56%;pointer-events:auto;touch-action:none}
#ui .stick{position:absolute;width:126px;height:126px;margin:-63px;background:radial-gradient(circle,rgba(255,248,227,.12) 0 56px,rgba(255,248,227,.55) 57px 60px,transparent 61px);opacity:0}#ui .stick.on{opacity:1}#ui .stick i{position:absolute;left:39px;top:39px;width:48px;height:48px;background:#fff8e3;box-shadow:0 -6px 0 -3px #fff8e3,0 0 0 3px #17131f}
#ui .stick.idle{opacity:.55}
#ui .pads{position:absolute;right:calc(14px + var(--sar));bottom:calc(96px + var(--sab));display:flex;flex-direction:column;align-items:flex-end;gap:14px}
#ui .pad{width:92px;height:92px;display:grid!important;place-items:center;font-weight:600!important;line-height:1.05!important;color:var(--ink)!important;background:#f5be45!important;box-shadow:0 -6px 0 -3px #f5be45,0 -6px 0 0 #17131f,0 6px 0 0 #17131f,-6px 0 0 0 #17131f,6px 0 0 0 #17131f,inset 0 -8px 0 #d98b32;touch-action:none!important;padding:6px!important;overflow-wrap:anywhere}#ui .pad:active{filter:brightness(.92)}#ui .pad.dull{background:#cfbfa2!important;box-shadow:0 -6px 0 0 #17131f,0 6px 0 0 #17131f,-6px 0 0 0 #17131f,6px 0 0 0 #17131f,inset 0 -8px 0 #a08f86}
#ui .pad.sneak{width:64px;height:52px;background:#cfbfa2!important;box-shadow:0 -3px 0 #17131f,0 3px 0 #17131f,-3px 0 0 #17131f,3px 0 0 #17131f,inset 0 -5px 0 #a08f86}#ui .pad.sneak.on{background:#86ba5a!important;box-shadow:0 -3px 0 #17131f,0 3px 0 #17131f,-3px 0 0 #17131f,3px 0 0 #17131f,inset 0 -5px 0 #5d9c4f}

@media (max-width:700px),(max-height:520px){
 #ui{font-size:calc(17px*var(--ts))}
 #ui .ov{padding:0}
 #ui .panel{width:100%;height:100%;max-height:none;filter:none;border-width:9px;border-image-width:9px;padding:var(--sat) var(--sar) var(--sab) var(--sal)}
 #ui .panel.fit{height:auto;align-self:center;max-height:100%}#ui .ov.solid .panel,#ui .ov.rays .panel{height:auto;max-height:100%;padding:0}
 #ui .awning{margin:calc(-9px - var(--sat)) -9px 6px;padding-top:var(--sat);height:calc(45px + var(--sat));background-position-y:bottom}
 #ui .hud .tl{left:calc(6px + var(--sal));top:calc(6px + var(--sat));gap:6px}#ui .hud .tr{right:calc(6px + var(--sar));top:calc(6px + var(--sat))}
 #ui .clock{min-width:150px}#ui .clock .now{font-size:1.45em}#ui .eye .lab{min-width:0}#ui .eye .bar{width:64px;margin:0}#ui .eye .lab span{display:none}#ui .eye{min-height:36px}#ui .panel>.head{padding-top:6px}#ui .goal{max-width:calc(100vw - 178px)}
 #ui .money small{display:none}
 #ui .hotbar{--c:min(45px,calc((100vw - 8px)/8))}#ui .hotbar .cell .num{display:none}
 #ui .energy{width:min(360px,96vw)}
 #ui .toasts{top:calc(238px + var(--sat))}#ui .msgs .toast:not(:last-child){display:none}
 #ui .banner{top:calc(238px + var(--sat));white-space:normal;width:max-content;max-width:92vw}#ui .banner.chase{font-size:1.25em}
 #ui .msgs{left:50%;transform:translateX(-50%);bottom:auto;top:calc(238px + var(--sat));width:min(340px,94vw)}
 #ui .gains{bottom:calc(270px + var(--sab));right:calc(8px + var(--sar))}
 #ui .goal{font-size:16px!important}
 #ui.bn .toasts{margin-top:56px}#ui.bn .msgs,#ui:has(.toasts .toast) .msgs{display:none}
}
@media (max-width:700px){
 #ui .two,#ui .bagtwo{grid-template-columns:minmax(0,1fr);gap:12px}#ui .grid{--cols:6}#ui .grid.eight{--cols:8}
 #ui .talk{grid-template-columns:minmax(0,1fr);justify-items:center}#ui .talk .stack{width:100%}#ui .line{min-height:0}
 #ui .phone>.wrap{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}#ui .rail{order:2;flex-direction:row;justify-content:space-between;gap:0;padding:3px}#ui .rail button{min-width:0;flex:1 1 0;min-height:52px;padding:2px 0}#ui .rail button span.nm{display:none}#ui .rail button.on span.nm{display:none}
 #ui .phone .page>.body{padding:10px 8px 16px}#ui .phone .bar1{padding-left:10px}
 #ui .item.shop{grid-template-columns:auto minmax(0,1fr)}#ui .item.shop .act{grid-column:1/3}
 #ui .day{min-height:74px;padding:3px 4px;overflow:hidden}#ui .day .ev{display:none}
 #ui .council .form{display:none}#ui .row>:last-child{white-space:normal}
}
@media (max-height:520px){
 #ui .title{gap:6px;grid-template-columns:auto auto;gap:6px 28px}#ui .title .logo-sub{display:none}#ui .menu{margin:0}#ui .menu .btn{min-height:44px}
 #ui .stickzone{height:62%;width:42%;bottom:0}#ui .pads{bottom:calc(16px + var(--sab));flex-direction:row;align-items:flex-end}#ui .rail button{min-height:46px;padding:2px 8px}#ui .rail button span.nm{display:none}#ui .rail button{min-width:56px}
 #ui .hud .tr{flex-direction:row-reverse;align-items:flex-start}#ui .hud .tr .moneys{flex-direction:row;gap:6px}
 #ui .toasts{top:calc(58px + var(--sat))}#ui .msgs{top:calc(58px + var(--sat))}#ui .banner{top:calc(56px + var(--sat))}#ui .gains{bottom:calc(120px + var(--sab))}
 #ui .goal p{display:none}
 #ui .talk.deal{grid-template-columns:minmax(0,1fr)}#ui .talk.deal>.face{display:none}#ui .talk.deal>.stack{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:8px 16px;align-content:start}#ui .talk.deal .ask{grid-column:2;grid-row:1/5;align-self:start}
}
#ui:has(.ov) .toasts{top:calc(6px + var(--sat));margin-top:0}
@media (prefers-reduced-motion:reduce){#ui *,#ui *:before{animation:none!important;transition:none!important}}
`;
