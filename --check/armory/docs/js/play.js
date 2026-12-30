{
  const data = {"lib":"@layer art {\n[data-art] { position: absolute !important; pointer-events: none !important; inset: 0; z-index: -1; display: block; margin: 0; overflow: clip; contain: layout style; }\n[data-with-art] { position: relative; isolation: isolate; }\n[data-part=\"button\"][data-kind=\"main\"] { width: var(--a-main-wide, revert-layer); }\n@media (prefers-reduced-motion: reduce) { [data-art], [data-art]::before, [data-art]::after, [data-art] *, [data-art] *::before, [data-art] *::after { animation: none !important; transition: none !important; } }\n@media (forced-colors: active) { [data-art] { display: none !important; } }\n}\n[hidden] { display: none !important; }\n:where(html:has([data-part=\"sheet\"]:modal)) { overflow: hidden; }\n:where(input:not([type=\"range\"], [type=\"checkbox\"], [type=\"radio\"]), textarea, select) { font-size: max(16px, 1em); }\n[data-part=\"search\"] input::-webkit-search-cancel-button { display: none; }\n:where([data-part=\"table\"]) { overflow: auto; max-width: 100%; }\n:where([data-part=\"table\"] table) { width: 100%; border-collapse: separate; border-spacing: 0; }\n:where([data-part=\"table\"]) :where(th, td) { text-align: start; white-space: nowrap; }\n:where([data-part=\"table\"]) :where(th, td)[data-number] { text-align: end; font-variant-numeric: tabular-nums; }\n:where([data-part=\"table\"] caption) { position: sticky; inset-inline-start: 0; width: max-content; text-align: start; }\n:where([data-part=\"table\"] thead th) { position: sticky; top: 0; z-index: 1; }\n:where([data-part=\"table\"] tr > :first-child) { position: sticky; inset-inline-start: 0; }\n:where([data-part=\"table\"] thead tr > :first-child) { z-index: 2; }\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n \n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n\n \n\n\n\n\n\n","frame":":host { all: initial; display: block; }\n[data-grid] { display: grid; height: 100%; gap: 4px 12px; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: 230px 214px 214px 214px 214px 214px; }\n[data-item]:where(:not(button)) { display: grid; grid-template: minmax(0, 1fr) 24px / minmax(0, 1fr); gap: 6px; min-width: 0; min-height: 0; contain: size; content-visibility: auto; }\n[data-cell] { all: initial; forced-color-adjust: none; print-color-adjust: exact; -webkit-print-color-adjust: exact; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); min-width: 0; min-height: 0; }\n[data-cell] > [data-part=\"toast\"] { order: 1; }\n[data-form] { display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr); grid-template-rows: 366px 366px 220px 158px 180px 180px 236px 266px 222px 266px 366px 320px; }\n:host([data-mode=\"dark\"]) [data-cell] [type=\"date\"] { color-scheme: dark; }\n:host([data-mode=\"light\"]) [data-cell] { color-scheme: light; }\n@media (min-width: 720px) { [data-form] { grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: 394px 220px 180px 266px 266px 366px; } }\n@media (min-width: 1000px) { [data-form] { grid-template: \"a b c\" 220px \"a b d\" 158px / minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr); } [data-form] > [data-item] { grid-area: auto; } [data-form] > :nth-child(-n+2) { grid-row: 1 / 3; } [data-form] { grid-auto-rows: 236px 266px 366px; } [data-form] > [data-item=\"table\"] { grid-column: span 2; } }\n[data-board] { display: block; }\n[data-board-group] { display: block; }\n[data-board-name] { min-height: 82px; } [data-board-group=\"actions\"] > [data-board-name] { min-height: 44px; }\n[data-board-undrawn] { grid-area: 1 / 1; display: grid; place-content: center; } [data-board-undrawn] ~ [data-cell] { grid-area: 1 / 1; }  :is([data-board-waits], [data-board-sleeps]) > * { display: none !important; }\n[data-board-tiles] > [data-item=\"popover\"], [data-board-tiles] > [data-item=\"menu\"], [data-board-tiles] > [data-item=\"tooltip\"], [data-board-tiles] > [data-item=\"toolbar\"], [data-board-tiles] > [data-item=\"tag\"], [data-board-tiles] > [data-item=\"top-bar\"], [data-board-tiles] > [data-item=\"breadcrumbs\"], [data-board-tiles] > [data-item=\"many-tabs\"], [data-board-tiles] > [data-item=\"dialog\"] { min-height: 172px; }\n[data-board-tiles] { display: grid; gap: 8px 12px; grid-template-columns: repeat(2, minmax(0, 1fr)); contain-intrinsic-height: auto 1000px; }\n[data-board-tiles] > [data-item] { grid-area: auto; min-height: 230px; }\n[data-board-tiles] > :is([data-board-plain], [data-board-wide]) { grid-column: 1 / -1; }\n[data-board-tiles] > :is([data-item=\"text-field\"], [data-item=\"typed-fields\"], [data-item=\"alert\"]) { min-height: 366px; } [data-board-tiles] > [data-item=\"fixed-fields\"] { min-height: 232px; } [data-board-tiles] > [data-item=\"form-buttons\"] { min-height: 172px; } [data-board-tiles] > [data-item=\"card\"] { min-height: 244px; }\n[data-board-tiles] > :is([data-item=\"select\"], [data-item=\"search\"], [data-item=\"combobox\"], [data-item=\"multiselect\"]) { min-height: 180px; } [data-board-tiles] > [data-item=\"waiting\"] { min-height: 246px; } [data-board-tiles] > [data-item=\"danger\"] { min-height: 236px; } [data-board-tiles] > [data-item=\"link\"] { min-height: 266px; } [data-board-tiles] > [data-item=\"checkbox\"] { min-height: 276px; } [data-board-tiles] > [data-item=\"radio\"] { min-height: 228px; } [data-board-tiles] > [data-item=\"table\"] { min-height: 320px; } [data-board-tiles] > [data-item=\"form\"] { min-height: 550px; } [data-board-tiles] > [data-item=\"side-nav\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"pagination\"] { min-height: 320px; } [data-board-tiles] > [data-item=\"nothing-here\"] { min-height: 276px; } [data-board-tiles] > [data-item=\"work-table\"] { min-height: 506px; } [data-board-tiles] > [data-item=\"pick-rows\"] { min-height: 516px; } [data-board-tiles] > [data-item=\"side-panel\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"table-bar\"] { min-height: 306px; } [data-board-tiles] > [data-item=\"record-facts\"] { min-height: 530px; } [data-board-tiles] > [data-item=\"right-click\"] { min-height: 206px; } [data-board-tiles] > [data-item=\"field-extras\"] { min-height: 368px; } [data-board-tiles] > [data-item=\"date-range\"] { min-height: 226px; } [data-board-tiles] > [data-item=\"range-slider\"] { min-height: 180px; } [data-board-tiles] > [data-item=\"edit-in-place\"] { min-height: 264px; } [data-board-tiles] > [data-item=\"upload\"] { min-height: 520px; } [data-board-tiles] > [data-item=\"page-head\"] { min-height: 346px; } [data-board-tiles] > [data-item=\"form-steps\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"tree\"] { min-height: 292px; } [data-board-tiles] > [data-item=\"open-rows\"] { min-height: 440px; } [data-board-tiles] > [data-item=\"table-in-levels\"] { min-height: 540px; } [data-board-tiles] > [data-item=\"filter-rules\"] { min-height: 790px; } [data-board-tiles] > [data-item=\"two-lists\"] { min-height: 980px; } [data-board-tiles] > [data-item=\"comments\"] { min-height: 1070px; } [data-board-tiles] > [data-item=\"large-picture\"] { min-height: 320px; } [data-board-tiles] > [data-item=\"machine-mark\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"month\"] { min-height: 418px; } [data-board-tiles] > [data-item=\"date\"] { min-height: 180px; } [data-board-tiles] > [data-item=\"any-colour\"] { min-height: 180px; } [data-board-tiles] > [data-item=\"at-name\"] { min-height: 240px; } [data-board-tiles] > [data-item=\"text-editor\"] { min-height: 470px; } [data-board-tiles] > [data-item=\"picture-row\"] { min-height: 380px; } [data-board-tiles] > [data-item=\"chart\"] { min-height: 660px; } [data-board-tiles] > [data-item=\"plan\"] { min-height: 730px; } [data-board-tiles] > [data-item=\"doors\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"compare\"] { min-height: 460px; } [data-board-tiles] > [data-item=\"stage\"] { min-height: 500px; } [data-board-tiles] > [data-item=\"handles\"] { min-height: 990px; } [data-board-tiles] > [data-item=\"page-strip\"] { min-height: 640px; } [data-board-tiles] > [data-item=\"signature\"] { min-height: 490px; } [data-board-tiles] > [data-item=\"file-preview\"] { min-height: 620px; } [data-board-tiles] > [data-item=\"foot-bar\"] { min-height: 172px; } [data-board-tiles] > [data-item=\"stars\"] { min-height: 320px; } [data-board-tiles] > [data-item=\"two-panes\"] { min-height: 230px; } [data-board-tiles] > [data-item=\"large-number\"] { min-height: 570px; } [data-board-tiles] > [data-item=\"history\"] { min-height: 590px; } [data-board-tiles] > [data-item=\"number-field\"] { min-height: 262px; } [data-board-tiles] > [data-item=\"switch-field\"] { min-height: 298px; } [data-board-tiles] > [data-item=\"tag-field\"] { min-height: 236px; } [data-board-tiles] > [data-item=\"huge-table\"] { min-height: 430px; } [data-board-tiles] > [data-item=\"list-to-select\"] { min-height: 310px; } [data-board-tiles] > [data-item=\"person\"] { min-height: 306px; } [data-board-tiles] > [data-item=\"error-page\"] { min-height: 466px; } [data-board-tiles] > [data-item=\"used-space\"] { min-height: 576px; } [data-board-tiles] > [data-item=\"grey-forms\"] { min-height: 296px; } [data-board-tiles] > [data-item=\"button-group\"] { min-height: 236px; } [data-board-tiles] > [data-item=\"pick-in-levels\"] { min-height: 180px; } [data-board-tiles] > [data-item=\"time-field\"] { min-height: 180px; } [data-board-tiles] > [data-item=\"cut-words\"] { min-height: 236px; } [data-board-tiles] > [data-item=\"message-to-close\"] { min-height: 596px; } [data-board-tiles] > [data-item=\"app-message\"] { min-height: 186px; } [data-board-tiles] > [data-item=\"move-by-hand\"] { min-height: 330px; } [data-board-tiles] > [data-item=\"count\"] { min-height: 260px; }\n@media (prefers-reduced-motion: reduce) { [data-board-tiles] > :is([data-item=\"text-field\"], [data-item=\"typed-fields\"], [data-item=\"fixed-fields\"], [data-item=\"checkbox\"], [data-item=\"radio\"]) :is(input, textarea) { will-change: transform; } }\n@media (max-width: 359px) { [data-board-tiles] { grid-template-columns: minmax(0, 1fr); } }\n@media (min-width: 720px) {\n[data-board-tiles] { gap: 12px 16px; } [data-board-tiles] > :is([data-board-plain], [data-board-wide]) { grid-column: auto; }\n[data-board-tiles] > :is([data-item=\"text-field\"], [data-item=\"typed-fields\"]) { min-height: 394px; } [data-board-tiles] > [data-item=\"table\"] { min-height: 366px; }\n}\n@media (min-width: 1000px) { [data-board-tiles] { grid-template-columns: repeat(auto-fill, minmax(288px, 1fr)); } }\n@media (max-width: 359px) { [data-grid] { grid-template-columns: minmax(0, 1fr); grid-template-rows: 230px; grid-auto-rows: 214px; } }\n@media (min-width: 720px) {\n[data-grid] { gap: 8px 16px; grid-template-columns: repeat(3, minmax(0, 1fr)); grid-template-rows: 226px repeat(3, minmax(210px, 1fr)); }\n}\n@media (min-width: 1000px) {\n[data-grid] { grid-template-areas: \"button choice switch slider slider\" \"tabs tabs sheet disclosure pager\" \"field card sheet row toast\"; grid-template-rows: minmax(226px, 1.1fr) minmax(204px, 1fr) minmax(204px, 1fr); grid-template-columns: repeat(5, minmax(0, 1fr)); }\n[data-grid] > [data-item] { grid-area: var(--item); }\n}\n@media (min-width: 1700px) {\n[data-grid] { gap: 12px 20px; grid-template-areas: \"button choice switch slider slider tabs\" \"sheet disclosure disclosure pager field field\" \"sheet card card row row toast\"; grid-template-rows: minmax(226px, 1fr) minmax(214px, 1fr) minmax(214px, 1fr); grid-template-columns: repeat(6, minmax(0, 1fr)); }\n}\n@media (min-width: 720px) and (max-width: 999px) { [data-board-tiles] > [data-item=\"toolbar\"] { min-height: 264px; } }\n[data-board-tiles] > [data-item=\"code-block\"] { min-height: 320px; }\n[data-board-tiles] > [data-item=\"qr-code\"] { min-height: 460px; }\n[data-board-tiles] > [data-item=\"skip-link\"] { min-height: 170px; }\n[data-item=\"button\"]{--item:button}[data-item=\"choice\"]{--item:choice}[data-item=\"switch\"]{--item:switch}[data-item=\"slider\"]{--item:slider}[data-item=\"tabs\"]{--item:tabs}[data-item=\"sheet\"]{--item:sheet}[data-item=\"disclosure\"]{--item:disclosure}[data-item=\"pager\"]{--item:pager}[data-item=\"field\"]{--item:field}[data-item=\"card\"]{--item:card}[data-item=\"row\"]{--item:row}[data-item=\"toast\"]{--item:toast}:where([data-part=\"slider\"]){--at:0.7}[data-grid]{display:block!important}[data-grid]>[data-item]{display:block!important;height:100%;contain:none!important;content-visibility:visible!important}[data-cell]{height:100%}[data-cell=\"drawer\"]{contain:layout paint}","played":{"css":"/*part:bands handpan*/:where([data-part=\"handpan\"], [data-part=\"bands\"]) { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }/*part:handpan*/\n[data-part=\"handpan\"] [data-el=\"field\"] { touch-action: none; }/*part:bands handpan*/\n:where(:is([data-part=\"handpan\"], [data-part=\"bands\"]) :is(canvas, i, svg)) { pointer-events: none; }/*part:*/\n[data-finder][data-part] { --finder-side: 248px; position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; display: block; height: 100%; min-width: 0; padding: 0 !important; white-space: normal; overflow-wrap: anywhere; text-align: start; }\n:where([data-finder] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-finder] button { white-space: normal; -webkit-tap-highlight-color: transparent; }\n[data-finder] :is(p, h2, h3, h4, h5, h6, dl, dt, dd, ul) { margin: 0; padding: 0; list-style: none; }\n[data-finder] > [data-el=\"box\"] { display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); height: 100%; min-width: 0; }\n[data-finder] [data-el=\"head\"] { position: sticky; z-index: 2; top: var(--finder-top, 0px); display: grid; grid-template: \"find find\" auto \"left order\" auto \"strip strip\" auto / minmax(0, 1fr) auto; align-items: center; gap: 6px 10px; min-width: 0; padding: 12px 14px 8px; background: var(--finder-ground, transparent); }\n[data-finder] [data-el=\"find\"] { grid-area: find; position: relative; min-width: 0; }\n[data-finder] [data-el=\"search\"] { appearance: none; box-sizing: border-box; display: block; width: 100%; height: 48px; margin: 0; padding-inline: 44px 48px; text-overflow: ellipsis; }\n[data-finder] [data-el=\"search\"]::-webkit-search-cancel-button, [data-finder] [data-el=\"search\"]::-webkit-search-decoration { display: none; appearance: none; }\n[data-finder] [data-lens] { position: absolute; z-index: 1; inset-block: 0; inset-inline-start: 14px; width: 18px; height: 18px; margin: auto 0; pointer-events: none; background: currentColor; mask: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18' fill='none' stroke='%23000' stroke-width='2'%3E%3Ccircle cx='7.5' cy='7.5' r='5.5'/%3E%3Cpath d='m11.6 11.6 5.2 5.2'/%3E%3C/svg%3E\") 50% / 100% no-repeat; }\n[data-finder] [data-el=\"empty\"] { position: absolute; z-index: 1; inset-block: 0; inset-inline-end: 0; display: grid; place-items: center; width: 48px; height: 48px; cursor: pointer; touch-action: manipulation; }\n[data-finder] [data-cross] { width: 12px; height: 12px; pointer-events: none; background: currentColor; clip-path: polygon(14% 0, 50% 36%, 86% 0, 100% 14%, 64% 50%, 100% 86%, 86% 100%, 50% 64%, 14% 100%, 0 86%, 36% 50%, 0 14%); }\n[data-finder] [data-el=\"left\"] { grid-area: left; min-width: 0; min-height: 44px; display: flex; align-items: center; }\n[data-finder] [data-el=\"strip\"] { grid-area: strip; display: flex; gap: 6px; min-width: 0; margin: 0 -14px; padding: 2px 14px; overflow: auto hidden; overscroll-behavior-x: contain; scrollbar-width: none; }\n[data-finder] [data-el=\"strip\"]::-webkit-scrollbar { display: none; }\n[data-finder] [data-to] { box-sizing: border-box; flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-width: 44px; min-height: 44px; padding: 0 12px; white-space: nowrap; cursor: pointer; touch-action: manipulation; }\n[data-finder] [data-to][aria-disabled=\"true\"] { cursor: default; }\n[data-finder] [data-el=\"list\"] { position: relative; min-width: 0; min-height: 0; overflow: hidden auto; padding: 0 14px calc(16px + var(--finder-room, 0px)); }\n[data-finder] [data-heading] { box-sizing: border-box; display: flex; align-items: center; min-height: 40px; padding: 8px 0 4px; }\n[data-finder] mark { background: none; color: inherit; }\n[data-finder] [data-none] { display: grid; justify-items: start; gap: 12px; padding: 14px 0; }\n[data-finder] [data-all] { box-sizing: border-box; min-height: 48px; padding: 0 18px; cursor: pointer; touch-action: manipulation; }\n@container (min-width: 680px) {\n[data-finder] > [data-el=\"box\"] { grid-template: minmax(0, 1fr) / var(--finder-side) minmax(0, 1fr); }\n[data-finder] [data-el=\"head\"] { box-sizing: border-box; align-self: start; grid-template: \"find\" auto \"left\" auto \"order\" auto \"strip\" minmax(0, 1fr) / minmax(0, 1fr); gap: 8px; max-height: min(100%, 100dvh - var(--finder-top, 0px)); padding: 14px 6px 14px 14px; }\n[data-finder] [data-el=\"strip\"] { flex-direction: column; min-height: 0; margin: 0; padding: 2px; overflow: hidden auto; }\n[data-finder] [data-to] { justify-content: space-between; text-align: start; white-space: normal; }\n[data-finder] [data-el=\"list\"] { padding: 6px 18px calc(18px + var(--finder-room, 0px)); }\n}\n@media (max-height: 420px) { [data-finder] [data-el=\"head\"] { position: static; } }\n@media print {\n[data-finder][data-part], [data-finder] > [data-el=\"box\"], [data-finder] [data-el=\"list\"] { display: block; height: auto; overflow: visible; }\n[data-finder] [data-el=\"head\"] { display: none; }\n}/*part:handpan*/\n[data-part=\"handpan\"][data-el=\"handpan\"] { position: relative; box-sizing: border-box; container-type: size; display: block; height: 100%; margin: 0; padding: 0 !important; overflow: hidden; }\n[data-part=\"handpan\"] > * { --pan: min(100cqw - 20px, 100cqh - 52px); --x: 50cqw; --y: calc(42px + (100cqh - 52px) / 2); }\n[data-part=\"handpan\"][data-room=\"none\"] { container-type: size; overflow: visible; }\n[data-part=\"handpan\"][data-room=\"none\"] > * { --pan: min(100cqw, 100cqh); --x: 50cqw; --y: 50cqh; }\n[data-part=\"handpan\"] > [data-el=\"field\"] { --size: calc(var(--pan) * .19); position: absolute; z-index: 1; box-sizing: border-box; width: var(--size); height: var(--size); min-width: 0; min-height: 0; margin: 0; padding: 0; border-radius: 50%;\nleft: calc(var(--x) + var(--pan) * .35 * sin(var(--turn, 0) * 1turn) - var(--size) / 2); top: calc(var(--y) + var(--pan) * .35 * cos(var(--turn, 0) * 1turn) - var(--size) / 2);\ntransform: none !important; translate: none !important; scale: none !important; rotate: none !important; }\n[data-part=\"handpan\"] > [data-el=\"field\"][data-centre] { --size: calc(var(--pan) * .3); left: calc(var(--x) - var(--size) / 2); top: calc(var(--y) - var(--size) / 2); }\n[data-part=\"handpan\"] > [data-el=\"tuning\"] { position: absolute; z-index: 1; left: 14px; top: 10px; margin: 0; line-height: 1.15; white-space: nowrap; pointer-events: none; }\n[data-part=\"handpan\"] > [data-pan] { position: absolute; box-sizing: border-box; width: var(--pan); height: var(--pan); left: calc(var(--x) - var(--pan) / 2); top: calc(var(--y) - var(--pan) / 2); margin: 0; border-radius: 50%; pointer-events: auto; touch-action: none; }\n[data-part=\"handpan\"] > [data-pan=\"over\"] { z-index: 2; pointer-events: none; }/*part:touch-pad*/\n:where([data-part=\"touch-pad\"]) { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }\n[data-part=\"touch-pad\"][data-el=\"touch-pad\"] { box-sizing: border-box; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); gap: 8px; height: 100%; padding: 12px !important; border: 0; }\n[data-part=\"touch-pad\"][data-el=\"touch-pad\"]:has(> [data-el=\"chord\"]) { grid-template-rows: 40px minmax(0, 1fr); }\n[data-part=\"touch-pad\"] > [data-el=\"chord\"] { box-sizing: border-box; min-width: 0; height: 40px; margin: 0; overflow: hidden; }\n[data-part=\"touch-pad\"] > [data-el=\"surface\"] { position: relative; inset: auto; min-width: 0; min-height: 0; height: auto; margin: 0; padding: 0; border: 0; overflow: hidden; touch-action: none; }\n[data-part=\"touch-pad\"] [data-el=\"surface\"] * { pointer-events: none; }\n[data-part=\"touch-pad\"] [data-el=\"surface\"] > [data-el=\"lane\"] { position: absolute; box-sizing: border-box; left: 0; right: 0; bottom: calc(var(--from) * 100%); height: calc(var(--share) * 100%); margin: 0; transform: none; }\n[data-part=\"touch-pad\"] [data-el=\"surface\"] > :is([data-el=\"x-label\"], [data-el=\"y-label\"], .numbers) { position: absolute; z-index: 1; margin: 0; }\n[data-part=\"touch-pad\"] [data-el=\"surface\"] > [data-el=\"y-label\"] { left: 12px; top: 11px; } [data-part=\"touch-pad\"] [data-el=\"surface\"] > [data-el=\"x-label\"] { left: 12px; bottom: 11px; } [data-part=\"touch-pad\"] [data-el=\"surface\"] > .numbers { right: 12px; bottom: 11px; }\n[data-part=\"touch-pad\"] [data-el=\"name\"] { position: relative; z-index: 1; }\n:where([data-part=\"touch-pad\"] :is([data-el=\"x\"], [data-el=\"y\"])) { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; }/*part:dial*/\n[data-part=\"dial\"][data-el=\"dial\"] { position: relative; box-sizing: border-box; container-type: size; display: block; width: 100%; height: 100%; min-width: 0; margin: 0; padding: 0 !important; overflow: visible; --inset: 14px; --over-it: 50px; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }\n[data-part=\"dial\"] > :is([data-el=\"label\"], [data-el=\"value\"], [data-el=\"unit\"]) { position: absolute; z-index: 1; left: var(--inset); right: var(--inset); top: var(--inset); height: 16px; margin: 0; padding: 0; overflow: visible; line-height: 16px; text-align: center; white-space: nowrap; pointer-events: none; }\n[data-part=\"dial\"] > [data-el=\"value\"] { top: calc(var(--inset) + 17px); height: 24px; line-height: 24px; }\n[data-part=\"dial\"] > [data-el=\"surface\"] { position: absolute; box-sizing: border-box; container-type: size; min-width: 0; min-height: 0; margin: 0; padding: 0; touch-action: none; cursor: ns-resize; transform: none !important; translate: none !important; scale: none !important; rotate: none !important; }\n[data-part=\"dial\"] > [data-el=\"surface\"] * { pointer-events: none; }\n[data-part=\"dial\"] [data-el=\"input\"][type=\"range\"] { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; }\n[data-part=\"dial\"]:not([data-form]) > *, [data-part=\"dial\"]:not([data-form])::after { --size: 96px; --down: max(0px, (100cqh - 2 * var(--inset) - var(--over-it) - var(--size)) / 2); }\n[data-part=\"dial\"]:not([data-form]) > [data-el=\"surface\"] { --angle: calc(-135deg + 270deg * var(--at, 0)); border-radius: 0 !important; width: var(--size); height: var(--size); left: calc(50cqw - var(--size) / 2); top: calc(var(--inset) + var(--over-it) + var(--down)); }\n[data-part=\"dial\"]:not([data-form]) > [data-el=\"label\"] { top: calc(var(--inset) + var(--down)); } [data-part=\"dial\"]:not([data-form]) > [data-el=\"value\"] { top: calc(var(--inset) + 17px + var(--down)); }\n@container (min-width: 172px) and (min-height: 222px) { [data-part=\"dial\"]:not([data-form]) > *, [data-part=\"dial\"]:not([data-form])::after { --size: 144px; } }\n@container (min-width: 220px) and (min-height: 270px) { [data-part=\"dial\"]:not([data-form]) > *, [data-part=\"dial\"]:not([data-form])::after { --size: 192px; } }\n@container (min-width: 320px) and (min-height: 340px) { [data-part=\"dial\"]:not([data-form]) > *, [data-part=\"dial\"]:not([data-form])::after { --size: 240px; } }\n[data-part=\"dial\"] [data-turn] { position: absolute; inset: 0; rotate: var(--angle); }\n[data-part=\"dial\"][data-form=\"fader\"] > [data-el=\"surface\"] { width: 56px; height: round(down, 100cqh - 2 * var(--inset) - var(--over-it), 4px); left: calc(50cqw - 28px); bottom: var(--inset); }\n[data-part=\"dial\"][data-form=\"fader\"]:has(> [data-el=\"meter\"]) > [data-el=\"surface\"] { left: calc(50cqw - 41px); }\n[data-part=\"dial\"] > [data-el=\"meter\"] { position: absolute; width: 16px; height: round(down, 100cqh - 2 * var(--inset) - var(--over-it), 4px); left: calc(50cqw + 25px); bottom: var(--inset); margin: 0; }\n[data-part=\"dial\"] [data-thumb] { position: absolute; z-index: 1; left: 0; right: 0; bottom: 0; height: 28px; translate: 0 calc(var(--at, 0) * (28px - 100cqh)); }\n[data-part=\"dial\"][data-form=\"number\"] > *, [data-part=\"dial\"][data-form=\"number\"]::after { --most: 96px; } @container (min-width: 320px) and (min-height: 340px) { [data-part=\"dial\"][data-form=\"number\"] > *, [data-part=\"dial\"][data-form=\"number\"]::after { --most: 144px; } }\n[data-part=\"dial\"][data-form=\"number\"] > [data-el=\"surface\"] { left: var(--inset); right: var(--inset); --tall-of: min(var(--most), 100cqh - 2 * var(--inset) - 20px); height: var(--tall-of); top: calc(var(--inset) + 20px + (100cqh - 2 * var(--inset) - 20px - var(--tall-of)) / 2); }\n[data-part=\"dial\"][data-form=\"number\"] > :is([data-el=\"label\"], [data-el=\"unit\"]) { top: calc(var(--inset) + max(0px, (100cqh - 2 * var(--inset) - 20px - var(--most)) / 2)); text-align: left; } [data-part=\"dial\"][data-form=\"number\"] > [data-el=\"unit\"] { text-align: right; }\n[data-part=\"dial\"] [data-el=\"input\"][type=\"number\"] { position: absolute; z-index: 1; left: 0; top: 0; width: calc(100% - 64px); height: 100%; margin: 0; padding: 0 0 0 14px; border: 0; outline: 0; border-radius: 0; background: none; text-align: left; -webkit-appearance: none; appearance: none; -moz-appearance: textfield; user-select: text; -webkit-user-select: text; font-variant-numeric: tabular-nums; }\n[data-part=\"dial\"] [data-el=\"input\"][type=\"number\"]::-webkit-inner-spin-button { -webkit-appearance: none; appearance: none; margin: 0; }\n[data-part=\"dial\"] [data-scale] { position: absolute; right: 12px; top: 10px; bottom: 10px; width: 40px; }\n[data-part=\"dial\"][data-said]::after { content: attr(data-said); position: absolute; z-index: 3; right: calc(50cqw + 28px); top: calc(var(--inset) + 16px + var(--down, 0px)); padding: 0 8px; white-space: nowrap; line-height: 26px; pointer-events: none; }\n[data-part=\"dial\"][data-said][data-right]::after { right: auto; left: calc(50cqw + 28px); }\n[data-part=\"dial\"][data-form=\"number\"][data-said]::after { right: auto; left: 50cqw; translate: -50% 0; top: calc(var(--inset) - 7px + max(0px, (100cqh - 2 * var(--inset) - 20px - var(--most)) / 2)); }\n[data-part=\"dial\"] [data-mark] { position: absolute; left: 0; right: 0; bottom: 0; height: 0; translate: 0 calc(var(--at, 0) * (20px - 100cqh)); }\n[data-part=\"dial\"][data-form=\"fader\"] > [data-el=\"surface\"] > * { --mid: calc(14px + var(--at, 0) * (100cqh - 28px)); --to: calc(var(--mid) - 14px * max(0, 1 - 12 * var(--at, 0)) + 14px * max(0, 12 * var(--at, 0) - 11)); } [data-part=\"dial\"][data-form=\"number\"] > [data-el=\"surface\"] > * { --to: calc(var(--at, 0) * (100cqh - 20px)); }/*part:meter*/\n[data-part=\"meter\"] { position: relative; box-sizing: border-box; container-type: size; min-width: 0; padding: 0; overflow: hidden; pointer-events: none; }\n[data-part=\"meter\"] > :is([data-el=\"level\"], [data-el=\"peak\"]) { position: absolute; left: 0; right: 0; bottom: 0; margin: 0; }\n[data-part=\"meter\"] > [data-el=\"level\"] { top: 0; clip-path: inset(calc(100% - var(--level, 0) * 100%) 0 0 0); }\n[data-part=\"meter\"] > [data-el=\"peak\"] { height: 3px; opacity: clamp(0, calc(var(--peak, 0) * 1000), 1); translate: 0 calc(var(--peak, 0) * (3px - 100cqh)); }/*part:step-grid*/\n[data-part=\"step-grid\"][data-el=\"step-grid\"] { position: relative; box-sizing: border-box; container-type: size; display: block; width: 100%; height: 100%; min-width: 0; margin: 0; padding: 0 !important; overflow: hidden; --step-beat: 4; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }\n[data-part=\"step-grid\"][data-beat=\"2\"] { --step-beat: 2; } [data-part=\"step-grid\"][data-beat=\"3\"] { --step-beat: 3; } [data-part=\"step-grid\"][data-beat=\"5\"] { --step-beat: 5; }\n[data-part=\"step-grid\"] > * { --step-names: 56px; --step-side: 12px; --step-head: 0px; --step-between: 10px; --step-fit: 4;\n--step-one: clamp(0, var(--step-fit) - var(--steps, 8) + 1, 1); --step-half: round(up, var(--steps, 8) / 2, var(--step-beat)); --step-two: clamp(0, var(--step-fit) - var(--step-half) + 1, 1); --step-line: calc(var(--step-one) * var(--steps, 8) + (1 - var(--step-one)) * (var(--step-two) * var(--step-half) + (1 - var(--step-two)) * round(up, var(--steps, 8) / 4, var(--step-beat)))); --step-lines: round(up, var(--steps, 8) / var(--step-line), 1);\n--step-wide: calc((100cqw - 2 * var(--step-side) - var(--step-names)) / var(--step-line)); --step-high: clamp(44px, (100cqh - 24px - (var(--rows, 1) - 1) * var(--step-between) - var(--rows, 1) * var(--step-head)) / (var(--rows, 1) * var(--step-lines)), 88px);\n--step-tall: calc(var(--rows, 1) * (var(--step-lines) * var(--step-high) + var(--step-head)) + (var(--rows, 1) - 1) * var(--step-between)); }\n[data-part=\"step-grid\"][data-names=\"over\"] > * { --step-names: 0px; --step-side: 8px; --step-head: 18px; --step-between: 8px; }\n[data-part=\"step-grid\"] > [data-el=\"row\"] { position: relative; box-sizing: border-box; display: flex; flex-wrap: wrap; align-content: flex-start; width: auto; min-width: 0; height: calc(var(--step-lines) * var(--step-high) + var(--step-head)); margin: 0 var(--step-side) var(--step-between); padding: var(--step-head) 0 0 var(--step-names); }\n[data-part=\"step-grid\"] > [data-el=\"row\"]:not([data-el=\"row\"] ~ [data-el=\"row\"]) { margin-top: max(12px, (100cqh - var(--step-tall)) / 2); }\n[data-part=\"step-grid\"] [data-el=\"name\"] { position: absolute; box-sizing: border-box; left: 0; top: 0; width: var(--step-names); height: 100%; margin: 0; padding: 0 6px 0 0; display: flex; align-items: center; overflow: hidden; overflow-wrap: anywhere; pointer-events: none; }\n[data-part=\"step-grid\"][data-names=\"over\"] [data-el=\"name\"] { white-space: nowrap; width: 100%; height: var(--step-head); }\n[data-part=\"step-grid\"] [data-el=\"step\"] { position: relative; box-sizing: border-box; flex: none; display: grid; place-items: center; width: calc(var(--step-wide) - .02px); height: var(--step-high); min-width: 0; min-height: 0; margin: 0; padding: 0; border: 0; border-radius: 0; touch-action: none; cursor: pointer; transform: none !important; translate: none !important; scale: none !important; rotate: none !important; -webkit-tap-highlight-color: transparent; }\n[data-part=\"step-grid\"] [data-el=\"step\"] * { pointer-events: none; }\n@container (min-width: 300px) { [data-part=\"step-grid\"]:not([data-names=\"over\"]) > * { --step-fit: 5; } }\n@container (min-width: 344px) { [data-part=\"step-grid\"]:not([data-names=\"over\"]) > * { --step-fit: 6; } }\n@container (min-width: 388px) { [data-part=\"step-grid\"]:not([data-names=\"over\"]) > * { --step-fit: 7; } }\n@container (min-width: 432px) { [data-part=\"step-grid\"]:not([data-names=\"over\"]) > * { --step-fit: 8; } }\n@container (min-width: 520px) { [data-part=\"step-grid\"]:not([data-names=\"over\"]) > * { --step-fit: 10; } }\n@container (min-width: 608px) { [data-part=\"step-grid\"]:not([data-names=\"over\"]) > * { --step-fit: 12; } }\n@container (min-width: 696px) { [data-part=\"step-grid\"]:not([data-names=\"over\"]) > * { --step-fit: 14; } }\n@container (min-width: 784px) { [data-part=\"step-grid\"]:not([data-names=\"over\"]) > * { --step-fit: 16; } }\n@container (min-width: 1136px) { [data-part=\"step-grid\"]:not([data-names=\"over\"]) > * { --step-fit: 24; } }\n@container (min-width: 1488px) { [data-part=\"step-grid\"]:not([data-names=\"over\"]) > * { --step-fit: 32; } }\n@container (min-width: 236px) { [data-part=\"step-grid\"][data-names=\"over\"] > * { --step-fit: 5; } }\n@container (min-width: 280px) { [data-part=\"step-grid\"][data-names=\"over\"] > * { --step-fit: 6; } }\n@container (min-width: 324px) { [data-part=\"step-grid\"][data-names=\"over\"] > * { --step-fit: 7; } }\n@container (min-width: 368px) { [data-part=\"step-grid\"][data-names=\"over\"] > * { --step-fit: 8; } }\n@container (min-width: 456px) { [data-part=\"step-grid\"][data-names=\"over\"] > * { --step-fit: 10; } }\n@container (min-width: 544px) { [data-part=\"step-grid\"][data-names=\"over\"] > * { --step-fit: 12; } }\n@container (min-width: 632px) { [data-part=\"step-grid\"][data-names=\"over\"] > * { --step-fit: 14; } }\n@container (min-width: 720px) { [data-part=\"step-grid\"][data-names=\"over\"] > * { --step-fit: 16; } }/*part:queued-switch*/\n[data-part=\"queued-switch\"][data-el=\"queued-switch\"] { position: relative; box-sizing: border-box; container-type: size; display: block; width: 100%; height: 100%; min-width: 0; margin: 0; padding: 0 !important; overflow: hidden; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }\n[data-part=\"queued-switch\"] > * { --item-gap: 8px; --item-high: clamp(56px, (100cqh - 24px - (var(--items, 1) - 1) * var(--item-gap)) / var(--items, 1), 84px); }\n[data-part=\"queued-switch\"] > [data-el=\"channel\"] { position: relative; box-sizing: border-box; display: block; height: var(--item-high); min-width: 0; margin: 0 max(12px, (100cqw - 328px) / 2) var(--item-gap); padding: 0; }\n[data-part=\"queued-switch\"] > [data-el=\"channel\"]:not([data-el=\"channel\"] ~ [data-el=\"channel\"]) { margin-top: max(12px, (100cqh - var(--items, 1) * var(--item-high) - (var(--items, 1) - 1) * var(--item-gap)) / 2); }\n[data-part=\"queued-switch\"] [data-el=\"switch\"] { position: absolute; box-sizing: border-box; inset: 0; display: block; width: 100%; height: 100%; min-width: 0; min-height: 0; margin: 0; padding: 0; touch-action: manipulation; cursor: pointer; transform: none !important; translate: none !important; scale: none !important; rotate: none !important; -webkit-tap-highlight-color: transparent; }\n[data-part=\"queued-switch\"] [data-lamp] { position: absolute; box-sizing: border-box; right: 12px; top: calc(50% - 16px); width: 56px; height: 32px; pointer-events: none; }\n[data-part=\"queued-switch\"] [data-el=\"words\"] { position: absolute; z-index: 1; inset: 0 80px 0 14px; display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 0; padding: 0; white-space: nowrap; pointer-events: none; }/*part:radar*/\n:where([data-part=\"radar\"]) { position: relative; box-sizing: border-box; container-type: size; height: 100%; margin: 0; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }\n[data-part=\"radar\"] > [data-el=\"surface\"] { position: absolute; top: 0; right: 0; bottom: 0; left: 0; margin: 0; touch-action: none; }\n[data-part=\"radar\"][data-swipe=\"page\"] > [data-el=\"surface\"] { touch-action: manipulation; cursor: pointer; }\n[data-part=\"radar\"] [data-el=\"mark\"] { --side: min(100cqw, 100cqh); position: absolute; box-sizing: border-box; width: 24px; height: 24px; min-width: 0; min-height: 0; margin: -12px 0 0 -12px; padding: 0; pointer-events: none;\nleft: calc(50% + var(--side) * .465 * sin(var(--turn, 0) * 1turn)); top: calc(50% - var(--side) * .465 * cos(var(--turn, 0) * 1turn)); }/*part:bloom*/\n:where([data-part=\"bloom\"]) { position: relative; box-sizing: border-box; height: 100%; margin: 0; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }\n[data-part=\"bloom\"] > [data-el=\"surface\"] { position: absolute; top: 0; right: 0; bottom: 0; left: 0; margin: 0; touch-action: none; }\n[data-part=\"bloom\"][data-swipe=\"page\"] > [data-el=\"surface\"] { touch-action: manipulation; cursor: pointer; }\n[data-part=\"bloom\"] > :is([data-el=\"stage\"], [data-el=\"line\"]) { position: absolute; top: 0; left: 0; width: 100%; height: 100%; margin: 0; opacity: 0; pointer-events: none; }/*part:strip*/\n:where([data-part=\"strip\"]) { position: relative; box-sizing: border-box; height: 28px; margin: 0; pointer-events: none; }\n[data-part=\"strip\"] > [data-el=\"notes\"] { position: absolute; top: 0; right: 0; bottom: 0; left: 0; margin: 0; padding: 0; overflow: hidden; opacity: 0; list-style: none; contain: strict; }/*part:sphere*/\n:where([data-part=\"sphere\"]) { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }\n[data-part=\"sphere\"][data-el=\"sphere\"] { position: relative; isolation: isolate; box-sizing: border-box; display: grid; grid-template: minmax(28px, auto) minmax(18px, auto) minmax(0, 1fr) auto / minmax(0, 1fr); gap: 0; place-content: stretch; place-items: stretch; text-align: left; height: 100%; padding: 12px !important; }\n[data-part=\"sphere\"] > :is([data-el=\"title\"], [data-el=\"note\"]) { z-index: 1; min-width: 0; margin: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; pointer-events: none; }\n[data-part=\"sphere\"] > [data-el=\"title\"] { min-height: 34px; margin-bottom: -6px; line-height: 28px; } [data-part=\"sphere\"] > [data-el=\"note\"] { min-height: 18px; line-height: 18px; }\n[data-part=\"sphere\"] > [data-el=\"stage\"] { position: relative; min-width: 0; min-height: 0; margin: 0 -12px; padding: 0; overflow: hidden; cursor: default; }\n[data-part=\"sphere\"] [data-el=\"ball\"] { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }\n[data-part=\"sphere\"] [data-el=\"grip\"] { position: absolute; left: 50%; top: 50%; width: var(--sphere-grip, 0); height: var(--sphere-grip, 0); translate: -50% -50%; border-radius: 50%; touch-action: none; cursor: grab; } [data-part=\"sphere\"][data-down] [data-el=\"grip\"] { cursor: grabbing; } [data-part=\"sphere\"][data-over]:not([data-down]) [data-el=\"grip\"] { cursor: pointer; }\n[data-part=\"sphere\"] [data-el=\"names\"] { position: absolute; inset: 0; margin: 0; pointer-events: none; }\n[data-part=\"sphere\"] [data-el=\"names\"] > * { position: absolute; left: 0; top: 0; box-sizing: border-box; max-width: 172px; margin: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; will-change: transform; }\n[data-part=\"sphere\"] [data-el=\"mark\"] { position: absolute; left: -22px; top: -22px; box-sizing: border-box; width: 44px; height: 44px; margin: 0; pointer-events: none; visibility: hidden; translate: none !important; rotate: none !important; scale: none !important; } [data-part=\"sphere\"][data-focus] [data-el=\"mark\"][data-on] { visibility: visible; }\n[data-part=\"sphere\"] [data-el=\"list\"] { position: absolute; inset: 0; margin: 0; padding: 0; overflow: hidden; list-style: none; opacity: 0; pointer-events: none; outline: 0; }\n[data-part=\"sphere\"] [data-el=\"list\"] > * { height: 20px; overflow: hidden; white-space: nowrap; }\n:where([data-part=\"sphere\"] [data-el=\"groups\"] > button) { appearance: none; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"sphere\"] > [data-el=\"groups\"] { position: relative; z-index: 1; display: flex; min-width: 0; overflow: auto hidden; scrollbar-width: none; } [data-part=\"sphere\"] > [data-el=\"groups\"]:empty { display: none; }\n[data-part=\"sphere\"] [data-el=\"groups\"] > button { box-sizing: border-box; flex: 1 0 auto; display: flex; align-items: center; justify-content: center; gap: 5px; min-width: 44px; height: 44px; margin: 0; padding: 0 3px; white-space: nowrap; touch-action: manipulation; cursor: pointer; }\n[data-part=\"sphere\"] [data-role=\"1\"] { --sign: circle(50%); } [data-part=\"sphere\"] [data-role=\"2\"] { --sign: inset(6%); } [data-part=\"sphere\"] [data-role=\"3\"] { --sign: polygon(50% 2%, 98% 90%, 2% 90%); } [data-part=\"sphere\"] [data-role=\"4\"] { --sign: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); } [data-part=\"sphere\"] [data-role=\"5\"] { --sign: polygon(34% 0, 66% 0, 66% 34%, 100% 34%, 100% 66%, 66% 66%, 66% 100%, 34% 100%, 34% 66%, 0 66%, 0 34%, 34% 34%); } [data-part=\"sphere\"] [data-role=\"6\"] { --sign: polygon(26% 4%, 74% 4%, 100% 50%, 74% 96%, 26% 96%, 0 50%); }/*part:picked-card*/\n[data-part=\"picked-card\"][data-el=\"picked-card\"] { position: relative; box-sizing: border-box; display: grid !important; gap: 0; grid-template: minmax(0, 1fr) / minmax(0, 1fr); align-items: end; height: 100%; margin: 0; padding: 12px !important; text-align: start; }\n[data-part=\"picked-card\"] > [data-el=\"empty\"] { align-self: center; margin: 0; text-align: center; }\n[data-part=\"picked-card\"] > [data-el=\"card\"] { position: relative; box-sizing: border-box; display: grid; grid-template-columns: minmax(0, 1fr); max-height: 100%; margin: 0; padding: 12px 14px 14px !important; overflow: hidden auto; overscroll-behavior: auto; scrollbar-width: thin; } \n[data-part=\"picked-card\"] :is([data-el=\"kind\"], [data-el=\"name\"], [data-el=\"line\"]) { min-width: 0; overflow-wrap: anywhere; } [data-part=\"picked-card\"] :is([data-el=\"kind\"], [data-el=\"name\"]) { padding-inline-end: 48px; }\n:where([data-part=\"picked-card\"] :is([data-el=\"kind\"], [data-el=\"name\"], [data-el=\"line\"])) { margin: 0; } :where([data-part=\"picked-card\"] [data-el=\"kind\"]) { line-height: 18px; } :where([data-part=\"picked-card\"] [data-el=\"name\"]) { line-height: 30px; } :where([data-part=\"picked-card\"] [data-el=\"line\"]) { line-height: 20px; }\n[data-part=\"picked-card\"] [data-el=\"name\"] { padding-top: 3px; } [data-part=\"picked-card\"] [data-el=\"line\"] { padding-top: 7px; }\n[data-part=\"picked-card\"] [data-el=\"near\"] { display: flex; flex-wrap: wrap; gap: 0 6px; margin: 7px 0 0; padding: 0; } [data-part=\"picked-card\"] [data-el=\"actions\"] { display: flex; gap: 6px; margin: 9px 0 0; padding: 0; }\n:where([data-part=\"picked-card\"] button) { appearance: none; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"picked-card\"] :is([data-el=\"tag\"], [data-el=\"action\"], [data-el=\"back\"]) { position: relative; box-sizing: border-box; display: flex; align-items: center; justify-content: center; min-width: 44px; height: 44px; margin: 0; white-space: nowrap; touch-action: manipulation; cursor: pointer; }\n[data-part=\"picked-card\"] [data-el=\"tag\"] { gap: 6px; max-width: 100%; padding: 0 11px; overflow: hidden; isolation: isolate; }\n[data-part=\"picked-card\"] [data-el=\"tag\"] > i { position: absolute; z-index: -1; inset: 5px 0; box-sizing: border-box; min-height: 0; height: auto; margin: 0; padding: 0; }\n[data-part=\"picked-card\"] [data-el=\"action\"] { flex: 1 1 0; min-width: 0; padding: 0 8px; overflow: hidden; }\n[data-part=\"picked-card\"] [data-el=\"back\"] { position: absolute; inset-inline-end: 6px; top: 6px; width: 44px; padding: 0; }\n[data-part=\"picked-card\"] [data-el=\"said\"] { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n[data-part=\"picked-card\"] [data-role=\"1\"] { --sign: circle(50%); } [data-part=\"picked-card\"] [data-role=\"2\"] { --sign: inset(6%); } [data-part=\"picked-card\"] [data-role=\"3\"] { --sign: polygon(50% 2%, 98% 90%, 2% 90%); } [data-part=\"picked-card\"] [data-role=\"4\"] { --sign: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); } [data-part=\"picked-card\"] [data-role=\"5\"] { --sign: polygon(34% 0, 66% 0, 66% 34%, 100% 34%, 100% 66%, 66% 66%, 66% 100%, 34% 100%, 34% 66%, 0 66%, 0 34%, 34% 34%); } [data-part=\"picked-card\"] [data-role=\"6\"] { --sign: polygon(26% 4%, 74% 4%, 100% 50%, 74% 96%, 26% 96%, 0 50%); }/*part:thread*/\n[data-part=\"thread\"][data-el=\"thread\"] { position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); gap: 0; place-content: stretch; place-items: stretch; height: 100%; padding: 12px 0 0 !important; text-align: left; }\n[data-part=\"thread\"] > [data-el=\"head\"] { z-index: 1; display: flex; align-items: center; justify-content: space-between; gap: 8px; min-width: 0; height: 44px; margin: 0; padding: 0 12px 4px; }\n[data-part=\"thread\"] [data-el=\"title\"] { min-width: 0; margin: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n:where([data-part=\"thread\"] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; text-align: left; }\n[data-part=\"thread\"] [data-el=\"turn\"] { box-sizing: border-box; flex: none; min-width: 44px; height: 44px; white-space: nowrap; touch-action: manipulation; cursor: pointer; }\n[data-part=\"thread\"] > [data-el=\"years\"] { position: relative; box-sizing: border-box; min-height: 0; margin: 0; padding: 12px 12px 32px; overflow: hidden auto; overscroll-behavior: auto; list-style: none; --thread-side: clamp(84px, 32cqw, 240px); --thread-x: 20px; }\n[data-part=\"thread\"] [data-el=\"years\"] > li { position: relative; margin: 0 0 -16px; padding: 8px 0; content-visibility: auto; --thread-high: max(96px, 2 * var(--thread-r) + 34px); contain-intrinsic-size: auto var(--thread-high); }\n[data-part=\"thread\"] [data-el=\"years\"] > [data-view=\"in\"] { content-visibility: visible; contain: layout style paint; }\n[data-part=\"thread\"] [data-line] { position: absolute; z-index: 0; left: var(--thread-x); top: 8px; bottom: 8px; width: 0; pointer-events: none; }\n[data-part=\"thread\"] [data-open] { position: relative; z-index: 1; box-sizing: border-box; display: block; width: 100%; height: max(var(--thread-high), 5em); touch-action: manipulation; cursor: pointer; }\n[data-part=\"thread\"] [data-open] * { pointer-events: none; }\n[data-part=\"thread\"] [data-stem] { position: absolute; left: var(--thread-x); top: 50%; width: calc(var(--thread-side) * var(--thread-long)); height: 0; transform-origin: 0 0; }\n[data-part=\"thread\"] [data-disc] { position: absolute; box-sizing: border-box; left: calc(var(--thread-x) + var(--thread-side) * var(--thread-long) - var(--thread-r)); top: calc(50% - var(--thread-r)); width: calc(2 * var(--thread-r)); height: calc(2 * var(--thread-r)); border-radius: 50%; }\n[data-part=\"thread\"] [data-moon] { position: absolute; left: 50%; top: 50%; width: 0; height: 0; rotate: var(--at); animation: thread-round var(--turn) linear infinite; } @keyframes thread-round { from { rotate: var(--at); } to { rotate: calc(var(--at) + 360deg); } }\n[data-part=\"thread\"] [data-moon] > i { position: absolute; box-sizing: border-box; left: calc(var(--thread-r) + var(--far) - 2.500px); top: -2.500px; width: 5px; height: 5px; }\n[data-part=\"thread\"] [data-words] { position: absolute; left: calc(var(--thread-x) + var(--thread-side) + 50px); right: 2px; top: 50%; translate: 0 -50%; display: grid; gap: 1px; }\n[data-part=\"thread\"] [data-words] > * { min-width: 0; overflow: hidden; } [data-part=\"thread\"] [data-top] { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; white-space: normal; overflow-wrap: anywhere; }\n[data-part=\"thread\"] [data-fold] { position: relative; z-index: 1; display: grid; grid-template-rows: 0fr; transition: grid-template-rows 1.2s cubic-bezier(.3, .7, .2, 1); } [data-part=\"thread\"] [data-unfolded] > [data-fold] { grid-template-rows: 1fr; }\n[data-part=\"thread\"] [data-fold] > div { min-height: 0; overflow: hidden; padding-left: calc(var(--thread-x) + 18px); }\n[data-part=\"thread\"] [data-month] { margin: 0; padding: 10px 0 2px; } [data-part=\"thread\"] [data-month] + * { margin: 0; padding: 0; list-style: none; }\n[data-part=\"thread\"] [data-item] { position: relative; box-sizing: border-box; contain: none; content-visibility: visible; display: grid; grid-template-rows: none; grid-template-columns: 14px auto minmax(0, 1fr); align-items: center; gap: 8px; width: 100%; min-height: 44px; padding: 4px !important; touch-action: manipulation; cursor: pointer; animation: thread-day .4s cubic-bezier(.2, .7, .2, 1) calc(var(--i) * 28ms) backwards; } @keyframes thread-day { from { opacity: 0; translate: -8px 0; } }\n[data-part=\"thread\"] [data-item] > i { box-sizing: border-box; justify-self: center; width: 8px; height: 8px; } [data-part=\"thread\"] [data-day] { min-width: 20px; }\n[data-part=\"thread\"] [data-gap] { box-sizing: border-box; display: flex; align-items: center; height: calc(50px + min(6, var(--years)) * 16px); } [data-part=\"thread\"] [data-gap] > span { padding-left: calc(var(--thread-x) + 18px); }\n[data-part=\"thread\"] [data-stem] { transition: scale .7s cubic-bezier(.2, .7, .2, 1); } [data-part=\"thread\"] [data-disc] { transition: scale .6s cubic-bezier(.2, .7, .2, 1) .35s; } [data-part=\"thread\"] [data-words] { transition: opacity .5s .5s; }\n[data-part=\"thread\"] [data-year]:not([data-seen]) :is([data-stem]) { scale: 0 1; } [data-part=\"thread\"] [data-year]:not([data-seen]) [data-disc] { scale: 0; } [data-part=\"thread\"] [data-year]:not([data-seen]) [data-words] { opacity: 0; }\n[data-part=\"thread\"][data-calm] :is([data-stem], [data-disc], [data-words], [data-fold]) { transition: none; } [data-part=\"thread\"][data-calm] :is([data-moon], [data-item]) { animation: none; }\n[data-part=\"thread\"] [data-role=\"1\"] { --sign: circle(50%); } [data-part=\"thread\"] [data-role=\"2\"] { --sign: inset(6%); } [data-part=\"thread\"] [data-role=\"3\"] { --sign: polygon(50% 2%, 98% 90%, 2% 90%); } [data-part=\"thread\"] [data-role=\"4\"] { --sign: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); } [data-part=\"thread\"] [data-role=\"5\"] { --sign: polygon(34% 0, 66% 0, 66% 34%, 100% 34%, 100% 66%, 66% 66%, 66% 100%, 34% 100%, 34% 66%, 0 66%, 0 34%, 34% 34%); } [data-part=\"thread\"] [data-role=\"6\"] { --sign: polygon(26% 4%, 74% 4%, 100% 50%, 74% 96%, 26% 96%, 0 50%); }/*part:filter-rail*/\n[data-part=\"filter-rail\"][data-el=\"filter-rail\"] { box-sizing: border-box; display: grid !important; place-content: center; min-height: 44px; height: 100%; margin: 0; padding: 0 !important; text-align: start; }\n:where([data-part=\"filter-rail\"] button) { appearance: none; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"filter-rail\"] > [data-el=\"rail\"] { box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-width: 44px; height: 44px; margin: 0; padding: 0 14px; white-space: nowrap; touch-action: manipulation; cursor: pointer; }\n[data-part=\"filter-rail\"] [data-el=\"marks\"] { display: flex; align-items: center; gap: 5px; pointer-events: none; } [data-part=\"filter-rail\"] [data-el=\"marks\"] > i { flex: none; box-sizing: border-box; width: 12px; height: 12px; }  [data-part=\"filter-rail\"] [data-el=\"marks\"] > :is(i:first-child:nth-last-child(n + 9), i:first-child:nth-last-child(n + 9) ~ i) { width: 8px; margin-right: -1px; }\n[data-part=\"filter-rail\"] > [data-el=\"list\"] { position: fixed; inset: auto; box-sizing: border-box; margin: 0; padding: 10px 12px 12px !important; overflow: hidden auto; overscroll-behavior: contain; scrollbar-width: thin; }\n[data-part=\"filter-rail\"] [data-section] + [data-section] { margin-top: 10px; } [data-part=\"filter-rail\"] [data-head] { display: flex; align-items: center; justify-content: space-between; min-height: 44px; } [data-part=\"filter-rail\"] [data-name] { margin: 0; }\n[data-part=\"filter-rail\"] [data-all] { box-sizing: border-box; min-width: 60px; height: 44px; margin: 0; padding: 0 10px; text-align: end; touch-action: manipulation; cursor: pointer; }\n[data-part=\"filter-rail\"] [role=\"group\"] > button { box-sizing: border-box; display: flex; align-items: center; gap: 10px; width: 100%; min-height: 44px; margin: 0; padding: 4px 10px; text-align: start; touch-action: manipulation; cursor: pointer; }\n[data-part=\"filter-rail\"] [role=\"group\"] > button > i { flex: none; box-sizing: border-box; width: 14px; height: 14px; } [data-part=\"filter-rail\"] [role=\"group\"] > button > span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n[data-part=\"filter-rail\"] [role=\"group\"] > button > :is(b, em) { flex: none; font-variant-numeric: tabular-nums; } [data-part=\"filter-rail\"] [data-items=\"order\"] > [aria-pressed=\"false\"] > em { visibility: hidden; }\n[data-part=\"filter-rail\"] [data-role=\"1\"] { --sign: circle(50%); } [data-part=\"filter-rail\"] [data-role=\"2\"] { --sign: inset(6%); } [data-part=\"filter-rail\"] [data-role=\"3\"] { --sign: polygon(50% 2%, 98% 90%, 2% 90%); } [data-part=\"filter-rail\"] [data-role=\"4\"] { --sign: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); } [data-part=\"filter-rail\"] [data-role=\"5\"] { --sign: polygon(34% 0, 66% 0, 66% 34%, 100% 34%, 100% 66%, 66% 66%, 66% 100%, 34% 100%, 34% 66%, 0 66%, 0 34%, 34% 34%); } [data-part=\"filter-rail\"] [data-role=\"6\"] { --sign: polygon(26% 4%, 74% 4%, 100% 50%, 74% 96%, 26% 96%, 0 50%); }\n[data-part=\"filter-rail\"] [data-item]:not([data-role]) { --sign: circle(50%); }\n[data-part=\"filter-rail\"] [aria-pressed=\"true\"][data-state=\"ring\"] > i { mask: radial-gradient(circle closest-side, #0000 64%, #000 70%); } [data-part=\"filter-rail\"] [aria-pressed=\"true\"][data-state=\"hole\"] > i { mask: radial-gradient(circle closest-side, #0000 20%, #000 28%); }\n[data-part=\"filter-rail\"] [aria-pressed=\"true\"][data-state=\"dashed\"] > i { mask: radial-gradient(circle closest-side, #0000 64%, #000 70%) intersect, repeating-conic-gradient(from -30deg, #000 0 60deg, #0000 0 90deg); }/*part:sphere-swap*/\n[data-part=\"sphere-swap\"][data-el=\"sphere-swap\"] { position: relative; isolation: isolate; box-sizing: border-box; display: grid !important; grid-template: minmax(0, 1fr) / minmax(0, 1fr); height: 100%; padding: 0 !important; overflow: hidden; }/*part:sphere*/\n[data-part=\"sphere-swap\"] > [data-part=\"sphere\"] { grid-area: 1 / 1; z-index: 0; min-width: 0; min-height: 0; margin: 0; border-color: transparent !important; background: none !important; box-shadow: none !important; } [data-part=\"sphere-swap\"] > [data-part=\"sphere\"][data-front] { z-index: 1; }\n[data-part=\"sphere-swap\"] > [data-part=\"sphere\"]::before, [data-part=\"sphere-swap\"] > [data-part=\"sphere\"]::after { content: none !important; }/*part:sphere-swap*/\n[data-part=\"sphere-swap\"]:not([data-laid]) > * { visibility: hidden; }/*part:sphere*/\n[data-part=\"sphere-swap\"] > [data-part=\"sphere\"] :is([data-el=\"title\"], [data-el=\"note\"], [data-el=\"groups\"], [data-el=\"names\"]) { opacity: var(--sphere-in, 1); }\n[data-part=\"sphere-swap\"] > [data-part=\"sphere\"][inert] { pointer-events: none; }\n[data-part=\"sphere-swap\"] > [data-part=\"sphere\"][inert] [data-el=\"list\"] { display: none; }/*part:sphere-swap*/\n:where([data-part=\"sphere-swap\"] > [data-el=\"swap\"]) { appearance: none; border: 0; border-radius: 50%; background: none; color: inherit; font: inherit; }\n[data-part=\"sphere-swap\"] > [data-el=\"swap\"] { position: absolute; z-index: 2; left: var(--swap-x, 0); top: var(--swap-y, 0); width: var(--swap-size, 44px); height: var(--swap-size, 44px); margin: 0; padding: 0; translate: -50% -50%; touch-action: manipulation; cursor: pointer; }\n[data-part=\"sphere-swap\"] [data-el=\"to\"] { position: absolute; right: 0; top: calc(100% + 2px); max-width: 132px; min-height: 20px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; line-height: 20px; pointer-events: none; }\n[data-part=\"sphere-swap\"][data-moving] [data-el=\"to\"] { visibility: hidden; }\n[data-part=\"sphere-swap\"] [data-el=\"said\"] { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }/*part:task-cards*/\n[data-part=\"task-cards\"][data-el=\"task-cards\"] { --card-in: 14px; position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); gap: 0; place-content: stretch; place-items: stretch; height: 100%; min-width: 0; padding: 0 !important; white-space: normal; overflow-wrap: anywhere; text-align: start; }\n[data-part=\"task-cards\"] :is(summary, button) { white-space: normal; } [data-part=\"task-cards\"] :is(ul, ol) { margin: 0; padding: 0; list-style: none; }\n[data-part=\"task-cards\"] > [data-el=\"cards\"] { box-sizing: border-box; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--cards-wide, 320px)), 1fr)); align-content: start; align-items: start; gap: 10px; min-height: 0; padding: 12px 12px calc(12px + var(--place-room, 0px)); } \n[data-part=\"task-cards\"] [data-card] { position: relative; min-width: 0; }\n[data-part=\"task-cards\"] [data-card] > details > summary { position: relative; box-sizing: border-box; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 4px 10px; min-height: 64px; padding: 11px var(--card-in); scroll-margin-top: 12px; list-style: none; cursor: pointer; touch-action: manipulation; -webkit-user-select: none; user-select: none; }\n[data-part=\"task-cards\"] [data-card] > details[open] > summary { position: sticky; z-index: 1; top: var(--cards-head, 0px); }\n[data-part=\"task-cards\"][data-holding] [data-card] > details > summary { position: relative; top: 0; }\n[data-part=\"task-cards\"][data-scroll] > [data-el=\"cards\"] { overflow: hidden auto; } [data-part=\"task-cards\"][data-scroll]:not([data-holding]) [data-card] > details[open] > summary { top: calc(var(--cards-head, 0px) - 12px); }\n[data-part=\"task-cards\"] summary::-webkit-details-marker { display: none; }\n[data-part=\"task-cards\"] [data-sign] { grid-area: 1 / 1; box-sizing: border-box; width: 14px; height: 14px; }\n[data-part=\"task-cards\"] summary > [data-name] { grid-area: 1 / 2; margin: 0; }\n[data-part=\"task-cards\"] [data-card] > details > summary > [data-turn] { grid-area: 1 / 3; }\n[data-part=\"task-cards\"] [data-facts] { grid-area: 2 / 2 / auto / -1; display: flex; flex-wrap: wrap; align-items: center; gap: 2px 14px; }\n[data-part=\"task-cards\"] [data-facts] > [data-length] { min-width: 4.3em; }\n[data-part=\"task-cards\"] [data-tags] { grid-area: 3 / 2 / auto / -1; display: flex; flex-wrap: wrap; gap: 5px 6px; padding-top: 3px; }\n[data-part=\"task-cards\"] [data-tag] { max-width: 100%; box-sizing: border-box; }\n[data-part=\"task-cards\"] [data-body] { display: grid; grid-template-columns: minmax(0, 1fr); gap: 14px; padding: 4px var(--card-in) var(--card-in); }\n[data-part=\"task-cards\"] :is([data-text], [data-head]) { margin: 0; }\n[data-part=\"task-cards\"] [data-warning] { box-sizing: border-box; margin: 0; padding: 9px 12px; }\n[data-part=\"task-cards\"] [data-head] { padding-bottom: 4px; }\n[data-part=\"task-cards\"] [data-step] { display: grid; grid-template-columns: 28px minmax(0, 1fr); gap: 1px 10px; padding: 7px 0; }\n[data-part=\"task-cards\"] [data-number] { box-sizing: border-box; grid-row: 1 / span 2; display: grid; place-items: center; width: 28px; height: 28px; }\n[data-part=\"task-cards\"] [data-step] > [data-text] { padding-top: 3px; }\n[data-part=\"task-cards\"] [data-by] { grid-column: 2; display: flex; flex-wrap: wrap; gap: 0 12px; }\n[data-part=\"task-cards\"] [data-links] a { box-sizing: border-box; display: flex; align-items: center; min-height: 44px; touch-action: manipulation; }/*part:ladder task-cards*/\n:is([data-part=\"task-cards\"], [data-part=\"ladder\"]) { & [data-role=\"1\"] { --sign: circle(50%); } & [data-role=\"2\"] { --sign: inset(6%); } & [data-role=\"3\"] { --sign: polygon(50% 2%, 98% 90%, 2% 90%); } & [data-role=\"4\"] { --sign: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); } & [data-role=\"5\"] { --sign: polygon(34% 0, 66% 0, 66% 34%, 100% 34%, 100% 66%, 66% 66%, 66% 100%, 34% 100%, 34% 66%, 0 66%, 0 34%, 34% 34%); } & [data-role=\"6\"] { --sign: polygon(26% 4%, 74% 4%, 100% 50%, 74% 96%, 26% 96%, 0 50%); } }/*part:task-cards*/\n[data-part=\"task-cards\"] details[data-opening] > [data-body] { animation: task-cards-in .22s ease-out; } @keyframes task-cards-in { from { opacity: 0; translate: 0 -6px; } }\n@media (prefers-reduced-motion: reduce) { [data-part=\"task-cards\"] details[data-opening] > [data-body] { animation-name: task-cards-calm; } @keyframes task-cards-calm { from { opacity: 0; } } }\n@media print { [data-part=\"task-cards\"][data-el=\"task-cards\"], [data-part=\"task-cards\"] > [data-el=\"cards\"] { display: block; height: auto; overflow: visible; } [data-part=\"task-cards\"] [data-card] { margin-bottom: 10px; } [data-part=\"task-cards\"] :is(summary, [data-step], [data-warning]) { break-inside: avoid; } [data-part=\"task-cards\"] [data-card] > details[open] > summary { position: static; } [data-part=\"task-cards\"] details::details-content { content-visibility: visible; } }/*part:role-rows*/\n[data-part=\"role-rows\"][data-el=\"role-rows\"] { box-sizing: border-box; display: grid; gap: 0; align-content: start; place-items: stretch; min-width: 0; white-space: normal; overflow-wrap: anywhere; text-align: start; }\n[data-part=\"role-rows\"][data-el=\"role-rows\"]:not([data-inside]) { position: relative; isolation: isolate; container-type: inline-size !important; grid-template: minmax(0, 1fr) / minmax(0, 1fr); place-content: stretch; height: 100%; padding: 0 !important; }\n[data-part=\"role-rows\"] > [data-el=\"scroll\"] { box-sizing: border-box; min-width: 0; min-height: 0; overflow: hidden auto; padding: 14px 16px calc(14px + var(--place-room, 0px)); }\n[data-part=\"role-rows\"] :is(summary, button) { white-space: normal; } [data-part=\"role-rows\"] :is(ul, ol) { margin: 0; padding: 0; list-style: none; }\n[data-part=\"role-rows\"] [data-row] { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 2px 12px; padding: 9px 0; }\n[data-part=\"role-rows\"] [data-does] { grid-column: 1 / -1; }/*part:role-rows task-cards*/\n:is([data-part=\"role-rows\"], [data-part=\"task-cards\"]) [data-scale] { display: inline-flex; align-items: center; gap: 8px; }\n:is([data-part=\"role-rows\"], [data-part=\"task-cards\"]) [data-pips] { flex: none; display: inline-flex; align-items: flex-end; gap: 3px; }\n:is([data-part=\"role-rows\"], [data-part=\"task-cards\"]) [data-pip] { flex: none; box-sizing: border-box; display: block; width: 9px; height: 14px; }/*part:role-rows*/\n[data-part=\"role-rows\"] [data-row] [data-word] { min-width: 4.6em; } [data-part=\"role-rows\"] [data-word] { overflow-wrap: normal; }\n[data-part=\"role-rows\"] [data-key] > summary { box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; list-style: none; cursor: pointer; touch-action: manipulation; }\n[data-part=\"role-rows\"] [data-key] > summary::-webkit-details-marker { display: none; }\n[data-part=\"role-rows\"] [data-steps] { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: 0 14px; } [data-part=\"role-rows\"] [data-steps] > li { display: grid; grid-template-columns: subgrid; grid-column: 1 / -1; align-items: baseline; padding: 6px 0; } [data-part=\"role-rows\"] [data-steps] [data-scale] { align-items: baseline; } [data-part=\"role-rows\"] [data-steps] [data-pips] { align-self: center; }\n[data-part=\"role-rows\"] [data-turn] { flex: none; pointer-events: none; }\n@container (max-width: 250px) { [data-part=\"role-rows\"] [data-row], [data-part=\"role-rows\"] [data-steps] { grid-template-columns: minmax(0, 1fr); } }\n@media print { [data-part=\"role-rows\"][data-el=\"role-rows\"]:not([data-inside]), [data-part=\"role-rows\"] > [data-el=\"scroll\"] { display: block; height: auto; overflow: visible; } [data-part=\"role-rows\"] [data-row] { break-inside: avoid; } }/*part:facets*/\n[data-part=\"facets\"][data-el=\"facets\"] { position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; gap: 0; place-content: stretch; place-items: stretch; padding: 0 !important; white-space: normal; overflow-wrap: anywhere; display: grid; grid-template: auto auto minmax(0, 1fr) / minmax(0, 1fr); grid-template-areas: \"bar\" \"chips\" \"results\"; height: 100%; min-width: 0; text-align: start; }\n[data-part=\"facets\"][data-el=\"facets\"][data-wide] { --facets-side: 288px; grid-template: auto auto minmax(0, 1fr) / var(--facets-side) minmax(0, 1fr); grid-template-areas: \"side bar\" \"side chips\" \"side results\"; }\n:where([data-part=\"facets\"] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"facets\"] :is(summary, button) { white-space: normal; } [data-part=\"facets\"] :is(ul, ol) { margin: 0; padding: 0; list-style: none; }\n[data-part=\"facets\"] > [data-el=\"bar\"] { grid-area: bar; display: flex; align-items: center; justify-content: space-between; gap: 12px; min-width: 0; min-height: 44px; padding: 12px 12px 8px; }\n[data-part=\"facets\"] [data-el=\"opener\"] { box-sizing: border-box; flex: none; display: inline-flex; align-items: center; gap: 8px; min-width: 88px; min-height: 44px; cursor: pointer; touch-action: manipulation; } [data-part=\"facets\"] [data-el=\"opener\"]::after { display: inline-grid; place-items: center; }\n[data-part=\"facets\"][data-wide] [data-el=\"opener\"] { display: none; }\n[data-part=\"facets\"] [data-el=\"left\"] { min-width: 0; margin: 0; }\n[data-part=\"facets\"] > [data-el=\"chips\"] { grid-area: chips; display: flex; flex-wrap: wrap; gap: 0 6px; padding: 0 12px 4px; }\n[data-part=\"facets\"] [data-chip], [data-part=\"facets\"] [data-all] { min-width: 0; max-width: 100%; }\n[data-part=\"facets\"] :is([data-off], [data-clear], [data-el=\"clear\"]) { box-sizing: border-box; display: inline-flex; align-items: center; gap: 6px; max-width: 100%; min-width: 44px; min-height: 44px; margin: 0; text-align: start; cursor: pointer; touch-action: manipulation; }\n[data-part=\"facets\"] [data-cross] { flex: none; width: 10px; height: 10px; }\n[data-part=\"facets\"] > [data-el=\"side\"] { grid-area: side; min-height: 0; overflow: hidden auto; padding: 12px 0 12px 12px; }\n[data-part=\"facets\"]:not([data-wide]) > [data-el=\"side\"] { display: none; }\n[data-part=\"facets\"] > [data-el=\"results\"] { grid-area: results; min-width: 0; min-height: 0; }\n[data-part=\"facets\"] > [data-el=\"sheet\"] { box-sizing: border-box; width: 100%; max-width: 560px; max-height: min(88dvh, 760px); margin: auto auto 0; padding: 0; overflow: hidden; }\n[data-part=\"facets\"] > [data-el=\"sheet\"][open] { display: grid; grid-template: auto minmax(0, 1fr) auto / minmax(0, 1fr); }\n[data-part=\"facets\"] > [data-el=\"sheet\"] { translate: 0 100%; transition: translate .24s cubic-bezier(.2, .8, .2, 1), opacity .16s, display .24s allow-discrete, overlay .24s allow-discrete; } [data-part=\"facets\"] > [data-el=\"sheet\"][open] { translate: 0 0; @starting-style { translate: 0 100%; } }\n@media (prefers-reduced-motion: reduce) { [data-part=\"facets\"] > [data-el=\"sheet\"] { translate: 0 0; opacity: 0; transition-property: opacity, display, overlay; } [data-part=\"facets\"] > [data-el=\"sheet\"][open] { opacity: 1; @starting-style { opacity: 0; } } }\n[data-part=\"facets\"] > [data-el=\"sheet\"] > [data-el=\"groups\"] { min-height: 0; overflow: hidden auto; overscroll-behavior: contain; padding: 0 16px 24px; }\n[data-part=\"facets\"] [data-el=\"top\"] { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 16px 8px; } [data-part=\"facets\"] [data-el=\"heading\"] { margin: 0; }\n[data-part=\"facets\"] [data-el=\"told\"] { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n[data-part=\"facets\"] [data-el=\"foot\"] { padding: 10px 16px calc(12px + env(safe-area-inset-bottom)); } [data-part=\"facets\"] [data-el=\"close\"] { box-sizing: border-box; display: grid; place-items: center; width: 100%; min-height: 48px; cursor: pointer; touch-action: manipulation; }\n[data-part=\"facets\"] [data-group] > summary { box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-height: 48px; list-style: none; cursor: pointer; touch-action: manipulation; } [data-part=\"facets\"] summary::-webkit-details-marker { display: none; }\n[data-part=\"facets\"] [data-group] > summary > [data-picked] { flex: 1; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; text-align: end; } [data-part=\"facets\"] [data-group][open] > summary > [data-picked] { visibility: hidden; }/*part:choice*/\n[data-part=\"facets\"] [data-group] > [data-part=\"choice\"] { display: flex; flex-wrap: wrap; gap: 8px; padding: 2px 0 14px; }/*part:facets*/\n[data-part=\"facets\"] [data-group] [data-el=\"item\"] { box-sizing: border-box; display: inline-flex; align-items: center; gap: 8px; max-width: 100%; min-width: 44px; min-height: 44px; margin: 0; text-align: start; cursor: pointer; touch-action: manipulation; }\n[data-part=\"facets\"] [data-group] [data-el=\"item\"][aria-disabled=\"true\"] { cursor: default; } [data-part=\"facets\"] [data-count] { flex: none; }\n[data-part=\"facets\"] label[data-group] { display: grid; gap: 4px; padding: 10px 0 14px; } [data-part=\"facets\"] [data-search] { box-sizing: border-box; width: 100%; min-height: 48px; margin: 0; }\n@media print { [data-part=\"facets\"][data-el=\"facets\"], [data-part=\"facets\"] > [data-el=\"results\"] { display: block; height: auto; } [data-part=\"facets\"] :is([data-el=\"opener\"], [data-el=\"side\"], [data-all], [data-cross]) { display: none; } }/*part:ladder*/\n[data-part=\"ladder\"][data-el=\"ladder\"] { --rung-line: 26px; position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); gap: 0; place-content: stretch; place-items: stretch; height: 100%; min-width: 0; padding: 0 !important; white-space: normal; overflow-wrap: anywhere; text-align: start; }\n:where([data-part=\"ladder\"] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"ladder\"] > [data-el=\"scroll\"] { box-sizing: border-box; min-width: 0; min-height: 0; overflow: hidden auto; padding: 14px 16px calc(14px + var(--place-room, 0px)); }\n[data-part=\"ladder\"] :is(summary, button) { white-space: normal; } [data-part=\"ladder\"] :is(ul, ol) { margin: 0; padding: 0; list-style: none; }\n[data-part=\"ladder\"] [data-el=\"here\"] { display: grid; gap: 8px; padding-bottom: 12px; } [data-part=\"ladder\"] [data-el=\"here\"] > p { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 12px; margin: 0; }\n[data-part=\"ladder\"] [data-way] { display: flex; align-items: center; gap: 4px; min-height: 14px; } [data-part=\"ladder\"] [data-way] > i { box-sizing: border-box; flex: 1; min-width: 0; height: var(--rung, 10px); }\n[data-part=\"ladder\"] [data-ask] { display: grid; grid-template-columns: 20px minmax(0, 1fr); align-items: start; gap: 10px; padding: 5px 0; } [data-part=\"ladder\"] [data-box] { box-sizing: border-box; width: 18px; height: 18px; margin: 2px 1px 0; } [data-part=\"ladder\"] [data-ask] a { display: flex; align-items: center; min-height: 44px; margin: -11px 0; touch-action: manipulation; }\n[data-part=\"ladder\"] [data-stage] { position: relative; } [data-part=\"ladder\"] [data-stage]::before { content: \"\"; position: absolute; z-index: 0; inset-inline-start: calc(var(--rung-line) / 2 + 2px); top: 28px; bottom: -28px; width: 0; pointer-events: none; } [data-part=\"ladder\"] [data-stage]:last-child::before { display: none; }\n[data-part=\"ladder\"] [data-stage] > details { position: relative; z-index: 1; }\n[data-part=\"ladder\"] [data-stage] > details > summary { box-sizing: border-box; display: grid; grid-template-columns: calc(var(--rung-line) + 4px) minmax(0, 1fr) auto 16px; align-items: center; gap: 0 10px; min-height: 56px; padding: 6px 0; padding-inline-end: 4px; scroll-margin-top: 12px; list-style: none; cursor: pointer; touch-action: manipulation; -webkit-user-select: none; user-select: none; } [data-part=\"ladder\"] summary::-webkit-details-marker { display: none; }\n[data-part=\"ladder\"] [data-rung] { grid-row: 1 / span 2; justify-self: center; box-sizing: border-box; width: 26px; height: 26px; }\n[data-part=\"ladder\"] summary > [data-name] { grid-column: 2; } [data-part=\"ladder\"] summary > [data-state] { grid-column: 3; overflow-wrap: normal; } [data-part=\"ladder\"] summary > [data-about] { grid-column: 2 / 4; grid-row: 2; } [data-part=\"ladder\"] summary > [data-turn] { grid-column: 4; grid-row: 1; justify-self: center; }\n[data-part=\"ladder\"] [data-stage] [data-body] { display: grid; gap: 10px; padding: 2px 4px 16px; padding-inline-start: calc(var(--rung-line) + 14px); } [data-part=\"ladder\"] [data-body] > [data-text] { margin: 0; }\n[data-part=\"ladder\"] [data-ways] { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 4px; } [data-part=\"ladder\"] [data-to] { box-sizing: border-box; flex: 1 1 110px; display: flex; align-items: center; justify-content: center; gap: 8px; min-width: 0; min-height: 44px; margin: 0; padding: 4px 10px; cursor: pointer; touch-action: manipulation; } [data-part=\"ladder\"] [data-to][data-go=\"after\"] { flex-direction: row-reverse; } [data-part=\"ladder\"] [data-to] > i { flex: none; width: 10px; height: 10px; } [data-part=\"ladder\"] [data-to] > span { min-width: 0; } [data-part=\"ladder\"]:dir(rtl) [data-to] > i { scale: -1 1; }\n@container (max-width: 270px) { [data-part=\"ladder\"] [data-stage] > details > summary { grid-template-columns: calc(var(--rung-line) + 4px) minmax(0, 1fr) 16px; } [data-part=\"ladder\"] summary > [data-state] { grid-column: 2; } [data-part=\"ladder\"] summary > [data-about] { grid-column: 2; grid-row: 3; } [data-part=\"ladder\"] summary > [data-turn] { grid-column: 3; } }\n@media print { [data-part=\"ladder\"][data-el=\"ladder\"], [data-part=\"ladder\"] > [data-el=\"scroll\"] { display: block; height: auto; overflow: visible; } [data-part=\"ladder\"] [data-ways] { display: none; } [data-part=\"ladder\"] [data-ask] { break-inside: avoid; } }/*part:glossary*/\n[data-part=\"glossary\"] [data-el=\"order\"] { grid-area: order; display: flex; }\n[data-part=\"glossary\"] [data-by] { box-sizing: border-box; min-width: 44px; min-height: 44px; padding: 0 12px; white-space: nowrap; cursor: pointer; touch-action: manipulation; }\n[data-part=\"glossary\"] [data-term] { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1px 14px; padding: 9px 0 10px; }\n[data-part=\"glossary\"] :where([data-el=\"order\"]):is([hidden], :has(> [data-by=\"letter\"][aria-checked=\"true\"])) ~ :where([data-el=\"strip\"]) [data-to] { justify-content: center; padding: 0; }\n[data-part=\"glossary\"] :where([data-el=\"order\"]):is([hidden], :has(> [data-by=\"letter\"][aria-checked=\"true\"])) ~ :where([data-el=\"strip\"]) [data-to] > [data-n] { display: none; }\n@container (min-width: 440px) {\n[data-part=\"glossary\"] [data-term] { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); }\n[data-part=\"glossary\"] :is(dt, [data-reading]) { grid-column: 1; }\n[data-part=\"glossary\"] [data-meaning] { grid-area: 1 / 2 / span 2; }\n}\n@container (min-width: 680px) {\n[data-part=\"glossary\"] [data-el=\"order\"] > [data-by] { flex: 1; }\n[data-part=\"glossary\"] :where([data-el=\"order\"]):is([hidden], :has(> [data-by=\"letter\"][aria-checked=\"true\"])) ~ [data-el=\"strip\"] { flex-flow: row wrap; align-content: start; }\n}\n@media print { [data-part=\"glossary\"] [data-term] { break-inside: avoid; } }/*part:picture-dictionary*/\n[data-part=\"picture-dictionary\"] [data-el=\"left\"] { grid-column: 1 / -1; min-height: 28px; }\n[data-part=\"picture-dictionary\"] [data-tiles] { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 12px 10px; padding: 2px 0 14px; }\n[data-part=\"picture-dictionary\"] [data-sign] { position: relative; box-sizing: border-box; display: grid; grid-template-rows: auto 1fr; align-content: start; gap: 6px; width: 100%; height: 100%; min-width: 0; text-align: center; cursor: pointer; touch-action: manipulation; }\n[data-part=\"picture-dictionary\"] [data-plate] { position: relative; box-sizing: border-box; display: grid; place-items: center; min-width: 0; min-height: 0; overflow: hidden; }\n[data-part=\"picture-dictionary\"] [data-sign] > [data-plate] { width: 100%; aspect-ratio: 1; padding: 8px; }\n[data-part=\"picture-dictionary\"] [data-plate] > img { grid-area: 1 / 1; display: block; width: 100%; height: 100%; min-width: 0; min-height: 0; object-fit: contain; -webkit-user-drag: none; }\n[data-part=\"picture-dictionary\"] [data-plate] > img[data-gone] { opacity: 0; }\n[data-part=\"picture-dictionary\"] [data-sign]:has([data-steps]) > [data-plate] { padding-block-start: 18px; }\n[data-part=\"picture-dictionary\"] [data-steps] { position: absolute; inset-block-start: 6px; inset-inline-end: 6px; display: flex; gap: 3px; pointer-events: none; }\n[data-part=\"picture-dictionary\"] [data-steps] > i { width: 6px; height: 6px; background: #111; }\n[data-part=\"picture-dictionary\"] [data-sign] > [data-name] { min-width: 0; padding: 0 2px; }\n:where(html:has([data-part=\"picture-dictionary\"] > [data-el=\"large\"]:modal)) { overflow: hidden; }\n[data-part=\"picture-dictionary\"] > [data-el=\"large\"] { box-sizing: border-box; width: 100%; height: 100dvh; max-width: none; max-height: none; margin: 0; padding: 0; overflow: hidden; }\n[data-part=\"picture-dictionary\"] > [data-el=\"large\"][open] { display: grid; grid-template: auto minmax(0, 1fr) auto auto / minmax(0, 1fr); }\n[data-part=\"picture-dictionary\"] [data-el=\"top\"] { display: flex; justify-content: flex-end; padding: calc(8px + env(safe-area-inset-top)) 12px 0; }\n[data-part=\"picture-dictionary\"] [data-el=\"close\"] { display: grid; place-items: center; width: 48px; height: 48px; cursor: pointer; touch-action: manipulation; } [data-part=\"picture-dictionary\"] [data-el=\"close\"] > [data-cross] { width: 16px; height: 16px; }\n[data-part=\"picture-dictionary\"] [data-el=\"stage\"] { display: grid; grid-template: minmax(0, 1fr) / repeat(var(--pictures, 1), minmax(0, 1fr)); gap: 10px; min-height: 0; padding: 4px 16px 12px; touch-action: pan-y pinch-zoom; user-select: none; -webkit-user-select: none; translate: var(--drag, 0px); }\n[data-part=\"picture-dictionary\"] [data-el=\"stage\"] > [data-plate] { padding: 10px; }\n@media (orientation: portrait) and (max-width: 699px) { [data-part=\"picture-dictionary\"] [data-el=\"stage\"][data-stack] { grid-template: repeat(var(--pictures), minmax(0, 1fr)) / minmax(0, 1fr); } }\n[data-part=\"picture-dictionary\"] [data-number] { position: absolute; inset-block-start: 0; inset-inline-start: 0; display: grid; place-items: center; min-width: 30px; height: 30px; }\n[data-part=\"picture-dictionary\"] [data-el=\"about\"] { display: grid; align-content: start; gap: 4px; min-height: 124px; max-height: 38dvh; overflow: hidden auto; padding: 0 16px 8px; }\n[data-part=\"picture-dictionary\"] [data-el=\"about\"] > [data-place] { display: flex; justify-content: space-between; gap: 12px; order: -1; }\n[data-part=\"picture-dictionary\"] [data-el=\"foot\"] { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 8px 16px calc(14px + env(safe-area-inset-bottom)); }\n[data-part=\"picture-dictionary\"] :is([data-el=\"before\"], [data-el=\"after\"]) { box-sizing: border-box; display: flex; align-items: center; justify-content: center; gap: 10px; min-width: 0; min-height: 52px; cursor: pointer; touch-action: manipulation; } [data-part=\"picture-dictionary\"] [data-el=\"after\"] { flex-direction: row-reverse; }\n[data-part=\"picture-dictionary\"] [aria-disabled=\"true\"] { cursor: default; }\n[data-part=\"picture-dictionary\"] [data-way] { flex: none; width: 12px; height: 12px; background: currentColor; clip-path: polygon(70% 0, 84% 14%, 48% 50%, 84% 86%, 70% 100%, 20% 50%); pointer-events: none; } [data-part=\"picture-dictionary\"] [data-el=\"after\"] > [data-way] { rotate: 180deg; } [data-part=\"picture-dictionary\"]:dir(rtl) [data-way] { rotate: 180deg; } [data-part=\"picture-dictionary\"]:dir(rtl) [data-el=\"after\"] > [data-way] { rotate: 0deg; }\n@media (min-width: 700px) and (min-height: 560px) { [data-part=\"picture-dictionary\"] > [data-el=\"large\"] { width: min(760px, 92vw); height: min(720px, 90dvh); margin: auto; } }\n@media (max-height: 480px) { [data-part=\"picture-dictionary\"] > [data-el=\"large\"][open] { grid-template-rows: auto minmax(132px, 1fr) auto auto; overflow: hidden auto; } [data-part=\"picture-dictionary\"] [data-el=\"about\"] { min-height: 0; max-height: none; } }\n@media (max-height: 480px) and (min-width: 560px) { [data-part=\"picture-dictionary\"] > [data-el=\"large\"][open] { grid-template: \"stage top\" auto \"stage about\" minmax(0, 1fr) \"stage foot\" auto / minmax(0, 1fr) minmax(0, 1fr); } [data-part=\"picture-dictionary\"] [data-el=\"stage\"] { grid-area: stage; padding-top: 12px; } [data-part=\"picture-dictionary\"] [data-el=\"top\"] { grid-area: top; } [data-part=\"picture-dictionary\"] [data-el=\"about\"] { grid-area: about; min-height: 0; max-height: none; } [data-part=\"picture-dictionary\"] [data-el=\"foot\"] { grid-area: foot; } }\n@media print { [data-part=\"picture-dictionary\"] [data-sign] { break-inside: avoid; } }/*part:film*/\n[data-part=\"film\"][data-el=\"film\"] { position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; display: block; height: 100%; min-width: 0; padding: 0 !important; white-space: normal; overflow-wrap: anywhere; text-align: start; }\n:where([data-part=\"film\"] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"film\"] :is(p, h2, h3, h4, ol) { margin: 0; padding: 0; }\n[data-part=\"film\"] > [data-el=\"box\"] { box-sizing: border-box; display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); height: 100%; min-width: 0; }\n[data-part=\"film\"] [data-el=\"frame\"] { position: relative; box-sizing: border-box; justify-self: center; width: min(100%, 68dvh * var(--film-wide, 1.7778)); aspect-ratio: var(--film-ratio, 16 / 9); overflow: hidden; contain: strict; }\n[data-part=\"film\"] [data-el=\"frame\"] > :is([data-still], [data-film]) { position: absolute; inset: 0; box-sizing: border-box; display: block; width: 100%; height: 100%; border: 0; object-fit: cover; }\n[data-part=\"film\"] [data-film] { z-index: 1; background: #000; }\n[data-part=\"film\"] [data-play] { position: absolute; inset: 0; z-index: 1; box-sizing: border-box; display: flex; align-items: flex-end; justify-content: flex-start; width: 100%; height: 100%; padding: 14px 16px; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }\n[data-part=\"film\"] [data-play] > * { box-sizing: border-box; min-height: 48px; display: flex; align-items: center; } [data-part=\"film\"] [data-play] > [data-word] { padding: 0 16px 0 2px; } [data-part=\"film\"] [data-play] > [data-length] { margin-inline-start: auto; padding: 0 12px; } [data-part=\"film\"] [data-length]:empty { display: none; }\n[data-part=\"film\"] [data-sign] { flex: none; justify-content: flex-end; width: 40px; padding-inline-end: 8px; } [data-part=\"film\"] [data-sign]::before { content: \"\"; width: 16px; height: 18px; background: currentColor; clip-path: polygon(0 0, 100% 50%, 0 100%); }\n[data-part=\"film\"] [data-el=\"beside\"] { min-width: 0; min-height: 0; overflow: hidden auto; padding: 12px 16px 16px; display: grid; grid-auto-rows: max-content; align-content: start; gap: 4px; }\n[data-part=\"film\"] [data-el=\"said\"] { min-height: 2lh; }\n[data-part=\"film\"] [data-el=\"ways\"] { display: flex; flex-wrap: wrap; align-items: center; gap: 0 14px; min-height: 48px; margin-block-end: 8px; }\n[data-part=\"film\"] :is([data-stop], [data-page]) { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 48px; cursor: pointer; touch-action: manipulation; } [data-part=\"film\"] [data-stop] { padding: 0 16px; }\n[data-part=\"film\"] [data-el=\"text\"] { display: grid; gap: 8px; } [data-part=\"film\"] [data-steps] { padding-inline-start: 1.6em; display: grid; gap: 6px; }\n@container (min-width: 640px) { [data-part=\"film\"] > [data-el=\"box\"] { grid-template: minmax(0, 1fr) / minmax(0, 3fr) minmax(0, 2fr); } [data-part=\"film\"] [data-el=\"frame\"] { align-self: start; } [data-part=\"film\"] [data-el=\"beside\"] { padding: 4px 18px 16px; } }\n@media print { [data-part=\"film\"][data-el=\"film\"], [data-part=\"film\"] > [data-el=\"box\"], [data-part=\"film\"] [data-el=\"beside\"] { display: block; height: auto; overflow: visible; } [data-part=\"film\"] :is([data-play], [data-stop], [data-film]) { display: none; } [data-part=\"film\"] [data-page]::after { content: \" (\" attr(href) \")\"; } }/*part:language*/\n[data-part=\"language\"][data-el=\"language\"] { position: relative; box-sizing: border-box; display: block; min-width: 0; padding: 0 !important; white-space: normal; text-align: start; }\n:where([data-part=\"language\"] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"language\"] [data-el=\"choices\"] { display: flex; flex-wrap: wrap; }\n[data-part=\"language\"] [data-el=\"choices\"] > [data-to] { box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 0 14px; white-space: nowrap; cursor: pointer; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }\n[data-part=\"language\"] [data-el=\"said\"] { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n[data-part=\"language\"][data-el=\"language\"]:has(> [data-el=\"page\"]) { isolation: isolate; container-type: inline-size !important; display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); gap: 0; place-content: stretch; place-items: stretch; height: 100%; }\n[data-part=\"language\"]:has(> [data-el=\"page\"]) > [data-el=\"bar\"] { position: sticky; z-index: 2; top: 0; padding: 12px 14px 8px; }\n[data-part=\"language\"] > [data-el=\"page\"] { min-width: 0; min-height: 0; overflow: hidden auto; padding: 0 16px 18px; overflow-wrap: anywhere; }\n[data-part=\"language\"] > [data-el=\"page\"] :is(h2, h3, p, ol, ul) { margin: 0; }\n@media print { [data-part=\"language\"] > [data-el=\"bar\"] { display: none; } [data-part=\"language\"][data-el=\"language\"], [data-part=\"language\"] > [data-el=\"page\"] { display: block; height: auto; overflow: visible; } }/*part:trail-reader*/\n[data-el=\"stage\"]:has(> [data-part=\"trail-reader\"]) { --reader-high: 74%; --reader-wide: min(440px, 62%); position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); gap: 0; place-content: stretch; place-items: stretch; height: 100%; min-width: 0; padding: 0 !important; overflow: clip; white-space: normal; overflow-wrap: anywhere; text-align: start; }\n[data-el=\"stage\"]:has(> [data-part=\"trail-reader\"]) > [data-el=\"beside\"] { box-sizing: border-box; min-width: 0; min-height: 0; height: 100%; overflow: hidden auto; }\n[data-el=\"stage\"]:has(> [data-part=\"trail-reader\"]:not([hidden])) > [data-el=\"beside\"] { scroll-padding-block-end: var(--reader-high); &::after { content: \"\"; display: block; height: var(--reader-high); } }\n:where([data-part=\"trail-reader\"] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"trail-reader\"][data-el=\"trail-reader\"] { position: absolute; z-index: 1; inset: auto 0 0; box-sizing: border-box; height: var(--reader-high); min-width: 0; display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); translate: 0 0; transition: translate .26s cubic-bezier(.2, .8, .2, 1), opacity .16s, display .26s allow-discrete; }\n[data-part=\"trail-reader\"][data-el=\"trail-reader\"][hidden] { translate: 0 100%; }/*part:*/ @starting-style { [data-part=\"trail-reader\"][data-el=\"trail-reader\"]:not([hidden]) { translate: 0 100%; } }/*part:trail-reader*/\n[data-part=\"trail-reader\"] > [data-el=\"top\"] { display: grid; grid-template-columns: 44px minmax(0, 1fr) 44px; align-items: center; gap: 8px; min-height: 52px; padding: 4px 8px; box-sizing: border-box; }\n[data-part=\"trail-reader\"] :is([data-el=\"back\"], [data-el=\"close\"]) { box-sizing: border-box; display: grid; place-items: center; width: 44px; height: 44px; cursor: pointer; touch-action: manipulation; } [data-part=\"trail-reader\"] [data-el=\"back\"][aria-disabled=\"true\"] { cursor: default; }\n[data-part=\"trail-reader\"] [data-el=\"kind\"] { min-width: 0; text-align: center; }\n[data-part=\"trail-reader\"] > [data-el=\"body\"] { box-sizing: border-box; min-width: 0; min-height: 0; overflow: hidden auto; overscroll-behavior: auto; padding: 6px 20px 28px; }\n[data-part=\"trail-reader\"] > [data-el=\"body\"] > :first-child { margin-top: 0; }\n[data-part=\"trail-reader\"] a[data-el=\"link\"] { padding-block: 11px; touch-action: manipulation; }\n[data-part=\"trail-reader\"] > [data-el=\"told\"] { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }/*part:*/\n@container (min-width: 600px) {\n[data-part=\"trail-reader\"][data-el=\"trail-reader\"] { inset: 0 0 0 auto; inset-inline: auto 0; width: var(--reader-wide); height: 100%; }\n[data-part=\"trail-reader\"][data-el=\"trail-reader\"][hidden] { translate: 100% 0; } [data-part=\"trail-reader\"][data-el=\"trail-reader\"][hidden]:dir(rtl) { translate: -100% 0; }\n@starting-style { [data-part=\"trail-reader\"][data-el=\"trail-reader\"]:not([hidden]) { translate: 100% 0; } [data-part=\"trail-reader\"][data-el=\"trail-reader\"]:not([hidden]):dir(rtl) { translate: -100% 0; } }\n[data-el=\"stage\"]:has(> [data-part=\"trail-reader\"]:not([hidden])) > [data-el=\"beside\"] { scroll-padding-block-end: 0; padding-inline-end: var(--reader-wide); &::after { display: none; } }\n}/*part:trail-reader*/\n[data-part=\"trail-reader\"]:dir(rtl) [data-el=\"back\"] > * { scale: -1 1; }/*part:*/\n@media (prefers-reduced-motion: reduce) { [data-part=\"trail-reader\"][data-el=\"trail-reader\"] { translate: 0 0 !important; transition-property: opacity, display; } [data-part=\"trail-reader\"][data-el=\"trail-reader\"][hidden] { opacity: 0; } @starting-style { [data-part=\"trail-reader\"][data-el=\"trail-reader\"]:not([hidden]) { opacity: 0; } } }/*part:trail-reader*/\n@media print { [data-el=\"stage\"]:has(> [data-part=\"trail-reader\"]) { display: block; height: auto; overflow: visible; } [data-el=\"stage\"]:has(> [data-part=\"trail-reader\"]:not([hidden])) > [data-el=\"beside\"], [data-part=\"trail-reader\"] > [data-el=\"top\"] { display: none; } [data-part=\"trail-reader\"][data-el=\"trail-reader\"] { position: static; display: block; width: auto; height: auto; } [data-part=\"trail-reader\"] > [data-el=\"body\"] { overflow: visible; } }/*part:find-all*/\n[data-part=\"find-all\"][data-el=\"find-all\"] { --find-in: 14px; position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); gap: 0; place-content: stretch; place-items: stretch; height: 100%; min-width: 0; padding: 0 !important; white-space: normal; overflow-wrap: anywhere; text-align: start; }\n[data-part=\"find-all\"] > [data-el=\"input\"]::-webkit-search-cancel-button { -webkit-appearance: none; appearance: none; box-sizing: border-box; width: 44px; height: 44px; margin-block: -10px; margin-inline: 4px -12px; background: var(--find-cross, currentColor); -webkit-mask: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M1.7 0 6 4.3 10.3 0 12 1.7 7.7 6 12 10.3 10.3 12 6 7.7 1.7 12 0 10.3 4.3 6 0 1.7z'/%3E%3C/svg%3E\") 50% / 12px no-repeat; mask: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M1.7 0 6 4.3 10.3 0 12 1.7 7.7 6 12 10.3 10.3 12 6 7.7 1.7 12 0 10.3 4.3 6 0 1.7z'/%3E%3C/svg%3E\") 50% / 12px no-repeat; cursor: pointer; }\n@media (forced-colors: active) { [data-part=\"find-all\"] > [data-el=\"input\"]::-webkit-search-cancel-button { forced-color-adjust: none; background: FieldText; } }\n:where([data-part=\"find-all\"] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"find-all\"] :is(summary, button) { white-space: normal; } [data-part=\"find-all\"] :is(h3, p) { margin: 0; }\n[data-part=\"find-all\"] > [data-el=\"input\"] { box-sizing: border-box; justify-self: stretch; width: auto; min-width: 0; min-height: 48px; margin: 12px var(--find-in) 10px; }\n[data-part=\"find-all\"] > [data-el=\"count\"] { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n[data-part=\"find-all\"] > [data-el=\"list\"] { box-sizing: border-box; min-width: 0; min-height: 0; overflow: hidden auto; padding: 0 var(--find-in) calc(14px + var(--place-room, 0px)); }\n[data-part=\"find-all\"] summary { box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-height: 44px; list-style: none; cursor: pointer; touch-action: manipulation; -webkit-user-select: none; user-select: none; } [data-part=\"find-all\"] summary::-webkit-details-marker { display: none; }\n[data-part=\"find-all\"] summary > :is([data-el=\"name\"], [data-name]) { flex: 1; min-width: 0; } [data-part=\"find-all\"] [data-turn] { flex: none; pointer-events: none; }\n[data-part=\"find-all\"] [data-el=\"name\"] { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 10px; }\n[data-part=\"find-all\"] [data-filters] > [data-group] { display: grid; gap: 4px; padding: 2px 0 10px; } [data-part=\"find-all\"] [data-filter] { display: flex; flex-wrap: wrap; gap: 8px; }\n[data-part=\"find-all\"] [data-el=\"item\"], [data-part=\"find-all\"] [data-put] { box-sizing: border-box; display: inline-flex; align-items: center; gap: 8px; max-width: 100%; min-width: 44px; min-height: 44px; text-align: start; cursor: pointer; touch-action: manipulation; }\n[data-part=\"find-all\"] > [data-el=\"list\"] > [data-el=\"say\"] { display: flex; flex-wrap: wrap; gap: 8px; padding: 10px 0; } [data-part=\"find-all\"] [data-el=\"say\"][hidden] { display: none; } [data-part=\"find-all\"] [data-el=\"say\"] > :is(p, progress) { flex: 1 0 100%; box-sizing: border-box; min-width: 0; width: 100%; }\n[data-part=\"find-all\"] [data-rows] { display: grid; }\n[data-part=\"find-all\"] [data-el=\"row\"] { box-sizing: border-box; display: grid; align-content: center; gap: 1px; width: 100%; min-width: 0; min-height: 54px; padding: 7px 10px; text-align: start; cursor: pointer; touch-action: manipulation; scroll-margin: 12px 0; } [data-part=\"find-all\"] [data-el=\"row\"] > * { min-width: 0; }\n[data-part=\"find-all\"] [data-el=\"trouble\"] { margin: 10px 0 0; } [data-part=\"find-all\"] [data-el=\"trouble\"]:empty { display: none; }\n[data-part=\"find-all\"] [data-el=\"more\"] { box-sizing: border-box; display: grid; place-items: center; width: 100%; min-height: 48px; margin-top: 12px; cursor: pointer; touch-action: manipulation; }\n@media print { [data-part=\"find-all\"][data-el=\"find-all\"], [data-part=\"find-all\"] > [data-el=\"list\"] { display: block; height: auto; overflow: visible; } [data-part=\"find-all\"] :is([data-el=\"filters\"], [data-el=\"more\"]) { display: none; } [data-part=\"find-all\"] [data-el=\"row\"] { break-inside: avoid; } }/*part:cited-answer*/\n[data-part=\"cited-answer\"][data-el=\"cited-answer\"] { --mark-ink: 20px; position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); gap: 0; place-content: stretch; place-items: stretch; height: 100%; min-width: 0; padding: 0 !important; white-space: normal; overflow-wrap: anywhere; text-align: start; }\n:where([data-part=\"cited-answer\"] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"cited-answer\"] > [data-el=\"text\"] { box-sizing: border-box; min-width: 0; min-height: 0; overflow: hidden auto; padding: var(--answer-in, 16px 18px); } [data-part=\"cited-answer\"] [data-el=\"text\"] > p { margin: 0 0 .8em; } [data-part=\"cited-answer\"] [data-el=\"text\"] > p:last-child { margin-bottom: 0; }\n[data-part=\"cited-answer\"] [data-fact] { white-space: nowrap; } [data-part=\"cited-answer\"] [data-fact=\"long\"] { white-space: normal; }\n[data-part=\"cited-answer\"] [data-marks] { display: inline; }\n[data-part=\"cited-answer\"] [data-el=\"mark\"] { position: relative; z-index: 1; box-sizing: border-box; display: inline-grid; place-items: center; width: 44px; height: 44px; margin-block: -14px; margin-inline: calc((var(--mark-ink) - 44px) / 2 + 3px) calc((var(--mark-ink) - 44px) / 2 + 1px); vertical-align: middle; cursor: pointer; touch-action: manipulation; }\n[data-part=\"cited-answer\"] [data-marks] > [data-el=\"mark\"]:not(:last-child) { margin-inline-end: 0; } [data-part=\"cited-answer\"] [data-marks] > [data-el=\"mark\"]:not(:first-child) { margin-inline-start: 0; }\n[data-part=\"cited-answer\"] [data-marks] > [data-el=\"mark\"]:first-child:not(:last-child) { justify-items: end; padding-inline-end: 2px; margin-inline-start: calc(var(--mark-ink) - 39px); } [data-part=\"cited-answer\"] [data-marks] > [data-el=\"mark\"]:last-child:not(:first-child) { justify-items: start; padding-inline-start: 2px; margin-inline-end: calc(var(--mark-ink) - 41px); }\n[data-part=\"cited-answer\"] [data-ink] { box-sizing: border-box; display: inline-grid; place-items: center; min-width: var(--mark-ink); min-height: var(--mark-ink); padding: 0 3px; line-height: 1; white-space: nowrap; }\n[data-part=\"cited-answer\"] [data-gone] { display: inline-grid; min-height: var(--mark-ink); margin: -3px 1px -3px 3px; vertical-align: middle; }\n[data-part=\"cited-answer\"] [data-el=\"text\"] a { position: relative; z-index: 2; }\n[data-part=\"cited-answer\"] > [data-el=\"source\"] { box-sizing: border-box; width: 100%; max-width: 560px; max-height: min(82dvh, 720px); margin: auto auto 0; padding: 0; overflow: hidden; }\n[data-part=\"cited-answer\"] > [data-el=\"source\"][open] { display: grid; grid-template: auto minmax(0, 1fr) / minmax(0, 1fr); }\n[data-part=\"cited-answer\"] > [data-el=\"source\"] { translate: 0 100%; transition: translate .24s cubic-bezier(.2, .8, .2, 1), opacity .16s, display .24s allow-discrete, overlay .24s allow-discrete; } [data-part=\"cited-answer\"] > [data-el=\"source\"][open] { translate: 0 0; @starting-style { translate: 0 100%; } }\n@media (prefers-reduced-motion: reduce) { [data-part=\"cited-answer\"] > [data-el=\"source\"] { translate: 0 0; opacity: 0; transition-property: opacity, display, overlay; } [data-part=\"cited-answer\"] > [data-el=\"source\"][open] { opacity: 1; @starting-style { opacity: 0; } } }\n[data-part=\"cited-answer\"] [data-el=\"top\"] { display: grid; grid-template-columns: minmax(0, 1fr) 44px; align-items: center; gap: 12px; padding: 12px 10px 8px 18px; } [data-part=\"cited-answer\"] [data-el=\"heading\"] { margin: 0; }\n[data-part=\"cited-answer\"] [data-el=\"close\"] { box-sizing: border-box; display: grid; place-items: center; width: 44px; height: 44px; cursor: pointer; touch-action: manipulation; }\n[data-part=\"cited-answer\"] [data-el=\"told\"] { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n[data-part=\"cited-answer\"] [data-el=\"page\"] { grid-row: 2; box-sizing: border-box; min-height: 96px; overflow: hidden auto; overscroll-behavior: contain; padding: 4px 18px calc(24px + env(safe-area-inset-bottom)); } [data-part=\"cited-answer\"] [data-el=\"page\"] > :first-child { margin-top: 0; }\n@media print { [data-part=\"cited-answer\"][data-el=\"cited-answer\"], [data-part=\"cited-answer\"] > [data-el=\"text\"] { display: block; height: auto; overflow: visible; } }/*part:line-in-place*/\n[data-part=\"line-in-place\"][data-el=\"line-in-place\"] { --line-side: 12px; position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; display: grid; grid-template: minmax(0, 1fr) auto auto / minmax(0, 1fr); gap: 0; place-content: stretch; place-items: stretch; height: 100%; min-width: 0; padding: 0 !important; white-space: normal; overflow-wrap: anywhere; text-align: start; }\n:where([data-part=\"line-in-place\"] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"line-in-place\"] > [data-el=\"scroll\"] { box-sizing: border-box; min-width: 0; min-height: 0; overflow: hidden auto; padding: 10px 12px calc(10px + var(--place-room, 0px)); }\n[data-part=\"line-in-place\"] [data-el=\"lines\"] { display: grid; }\n[data-part=\"line-in-place\"] [data-el=\"lines\"] > p { position: relative; box-sizing: border-box; min-width: 0; margin: 0; padding: 8px 10px; padding-inline-start: calc(var(--line-side) + 11px); }\n[data-part=\"line-in-place\"] [data-el=\"line\"] > em { display: block; }\n[data-part=\"line-in-place\"] [data-el=\"line\"] > [data-text] { white-space: pre-wrap; }\n[data-part=\"line-in-place\"] [data-el=\"line\"][aria-current=\"true\"]::before { content: \"\"; position: absolute; inset-block: 0; inset-inline-start: 0; width: var(--line-side); pointer-events: none; }\n[data-part=\"line-in-place\"] > [data-el=\"trouble\"] { margin: 8px 14px 0; } [data-part=\"line-in-place\"] > [data-el=\"trouble\"]:empty { display: none; }\n[data-part=\"line-in-place\"] > [data-el=\"more\"] { grid-row: 3; box-sizing: border-box; display: grid; place-items: center; min-height: 48px; margin: 8px 14px 14px; padding: 4px 14px; cursor: pointer; touch-action: manipulation; }\n[data-part=\"line-in-place\"] > [data-el=\"told\"] { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n@media print { [data-part=\"line-in-place\"][data-el=\"line-in-place\"], [data-part=\"line-in-place\"] > [data-el=\"scroll\"] { display: block; height: auto; overflow: visible; } [data-part=\"line-in-place\"] > [data-el=\"more\"] { display: none; } [data-part=\"line-in-place\"] [data-el=\"line\"] { break-inside: avoid; } }/*part:work-steps*/\n[data-part=\"work-steps\"][data-el=\"work-steps\"] { --steps-side: var(--steps-in, 18px);  position: relative; isolation: isolate; box-sizing: border-box; container-type: inline-size !important; display: grid; grid-template: auto auto / minmax(0, 1fr) auto; gap: 0; align-content: start; justify-content: stretch; place-items: stretch; height: 100%; min-width: 0; padding: min(8px, var(--steps-side)) 0 0 !important; overflow: hidden auto; white-space: normal; overflow-wrap: anywhere; text-align: start; }\n:where([data-part=\"work-steps\"] button) { appearance: none; margin: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; font: inherit; }\n[data-part=\"work-steps\"] > [data-el=\"fold\"] { grid-area: 1 / 1 / 2 / -1; box-sizing: border-box; min-width: 0; padding: 0 var(--steps-side); }\n[data-part=\"work-steps\"] > [data-el=\"fold\"] > summary { box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-height: 44px; list-style: none; cursor: pointer; touch-action: manipulation; -webkit-user-select: none; user-select: none; } [data-part=\"work-steps\"] summary::-webkit-details-marker { display: none; }\n[data-part=\"work-steps\"] [data-turn] { flex: none; pointer-events: none; }\n[data-part=\"work-steps\"] > [data-el=\"now\"] { grid-area: 1 / 1; box-sizing: border-box; display: flex; align-items: center; gap: 10px; min-width: 0; height: 44px; margin: 0; padding: 0 var(--steps-side); } [data-part=\"work-steps\"] [data-el=\"now\"] > [data-text] { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; } [data-part=\"work-steps\"] [data-run] { flex: none; box-sizing: border-box; width: 14px; height: 14px; }\n[data-part=\"work-steps\"] > [data-el=\"stop\"] { grid-area: 1 / 2; align-self: center; box-sizing: border-box; min-width: 64px; height: 44px; margin-inline-end: var(--steps-side); padding: 0 14px; cursor: pointer; touch-action: manipulation; }\n[data-part=\"work-steps\"] [data-el=\"steps\"] { display: grid; margin: 0; padding: 2px 0 10px; list-style: none; counter-reset: step; } [data-part=\"work-steps\"] [data-step] { counter-increment: step; display: block; position: relative; padding: 5px 0; padding-inline-start: 34px; } [data-part=\"work-steps\"] [data-step]::before { content: counter(step) / \"\"; position: absolute; inset-inline-start: 0; top: 5px; min-width: 22px; text-align: center; }\n[data-part=\"work-steps\"] > [data-el=\"answer\"] { grid-area: 2 / 1 / 3 / -1; box-sizing: border-box; min-width: 0; padding: 4px var(--steps-side) 16px; } [data-part=\"work-steps\"] [data-el=\"answer\"] > p { margin: 0 0 .8em; }\n[data-part=\"work-steps\"] > [data-el=\"told\"] { position: absolute; width: 1px; height: 1px; margin: 0; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }\n@media print { [data-part=\"work-steps\"][data-el=\"work-steps\"] { display: block; height: auto; overflow: visible; } [data-part=\"work-steps\"] > :is([data-el=\"fold\"], [data-el=\"stop\"]) { display: none; } }","bare":{"handpan":"<div data-part=\"handpan\" data-el=\"handpan\" aria-label=\"Handpan, D Kurd\"><p data-el=\"tuning\">D Kurd</p><button data-el=\"field\" data-centre type=\"button\" value=\"50\" aria-keyshortcuts=\"1\"><span data-el=\"note\">D</span><span data-el=\"octave\">3</span></button><button data-el=\"field\" type=\"button\" value=\"57\" aria-keyshortcuts=\"2\"><span data-el=\"note\">A</span><span data-el=\"octave\">3</span></button><button data-el=\"field\" type=\"button\" value=\"58\" aria-keyshortcuts=\"3\"><span data-el=\"note\">B♭</span><span data-el=\"octave\">3</span></button><button data-el=\"field\" type=\"button\" value=\"60\" aria-keyshortcuts=\"4\"><span data-el=\"note\">C</span><span data-el=\"octave\">4</span></button><button data-el=\"field\" type=\"button\" value=\"62\" aria-keyshortcuts=\"5\"><span data-el=\"note\">D</span><span data-el=\"octave\">4</span></button><button data-el=\"field\" type=\"button\" value=\"64\" aria-keyshortcuts=\"6\"><span data-el=\"note\">E</span><span data-el=\"octave\">4</span></button><button data-el=\"field\" type=\"button\" value=\"65\" aria-keyshortcuts=\"7\"><span data-el=\"note\">F</span><span data-el=\"octave\">4</span></button><button data-el=\"field\" type=\"button\" value=\"67\" aria-keyshortcuts=\"8\"><span data-el=\"note\">G</span><span data-el=\"octave\">4</span></button><button data-el=\"field\" type=\"button\" value=\"69\" aria-keyshortcuts=\"9\"><span data-el=\"note\">A</span><span data-el=\"octave\">4</span></button></div>","touch-pad":"<div data-part=\"touch-pad\" data-el=\"touch-pad\" aria-label=\"Filter\" data-release=\"stay\"><div data-el=\"surface\"><i data-el=\"finger\"></i><i data-el=\"finger\"></i><i data-el=\"finger\"></i><i data-el=\"finger\"></i><span data-el=\"x-label\">Tone</span><output data-el=\"x-value\">70</output><span data-el=\"y-label\">Edge</span><output data-el=\"y-value\">20</output><input data-el=\"x\" type=\"range\" min=\"0\" max=\"100\" value=\"70\"><input data-el=\"y\" type=\"range\" min=\"0\" max=\"100\" value=\"20\"></div></div>","harmony-pad":"<div data-part=\"touch-pad\" data-el=\"touch-pad\" aria-label=\"Harmony\" data-release=\"none\"><p data-el=\"chord\"><span data-el=\"now\">D</span> <span data-el=\"next\">A</span></p><div data-el=\"surface\"><span data-el=\"lane\" data-value=\"62\" data-wide><span data-el=\"name\">D · root</span></span><span data-el=\"lane\" data-value=\"64\"><span data-el=\"name\">E</span></span><span data-el=\"lane\" data-value=\"66\" data-wide><span data-el=\"name\">F# · 3rd</span></span><span data-el=\"lane\" data-value=\"67\"><span data-el=\"name\">G</span></span><span data-el=\"lane\" data-value=\"69\" data-wide><span data-el=\"name\">A · 5th</span></span><span data-el=\"lane\" data-value=\"71\"><span data-el=\"name\">B</span></span><span data-el=\"lane\" data-value=\"73\"><span data-el=\"name\">C#</span></span><span data-el=\"lane\" data-value=\"74\" data-wide><span data-el=\"name\">D · root</span></span><i data-el=\"finger\"></i><i data-el=\"finger\"></i><i data-el=\"finger\"></i><i data-el=\"finger\"></i><input data-el=\"x\" type=\"range\" min=\"0\" max=\"100\" value=\"50\" aria-label=\"Expression\"><input data-el=\"y\" type=\"range\" min=\"0\" max=\"1\" step=\"any\" value=\"0.2\" aria-label=\"Note\"></div></div>","dial":"<div data-part=\"dial\" data-el=\"dial\" data-text=\"{value} %\"><span data-el=\"label\">Tone</span><output data-el=\"value\">40 %</output><div data-el=\"surface\"><input data-el=\"input\" type=\"range\" min=\"0\" max=\"100\" value=\"40\"></div></div>","fader":"<div data-part=\"dial\" data-el=\"dial\" data-form=\"fader\" data-text=\"{value}\"><span data-el=\"label\">Bass</span><output data-el=\"value\">70</output><div data-el=\"surface\"><i data-thumb></i><input data-el=\"input\" type=\"range\" min=\"0\" max=\"100\" value=\"70\"></div><div data-part=\"meter\" data-el=\"meter\" aria-label=\"Level of bass\"><i data-el=\"level\"></i><i data-el=\"peak\"></i></div></div>","number-drag":"<div data-part=\"dial\" data-el=\"dial\" data-form=\"number\"><span data-el=\"label\">Tempo</span><span data-el=\"unit\">bpm</span><div data-el=\"surface\"><input data-el=\"input\" type=\"number\" inputmode=\"decimal\" min=\"60\" max=\"180\" value=\"96\"></div></div>","step-grid":"<div data-part=\"step-grid\" data-el=\"step-grid\" data-beat=\"2\" data-text=\"{row}, step {step}\" aria-label=\"Beat\"><div data-el=\"row\"><span data-el=\"name\">Kick</span><button data-el=\"step\" type=\"button\" aria-pressed=\"true\">1</button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\"></button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\">2</button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\"></button><button data-el=\"step\" data-now type=\"button\" aria-pressed=\"true\">3</button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\"></button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\">4</button><button data-el=\"step\" type=\"button\" aria-pressed=\"true\"></button></div><div data-el=\"row\"><span data-el=\"name\">Snare</span><button data-el=\"step\" type=\"button\" aria-pressed=\"false\">1</button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\"></button><button data-el=\"step\" type=\"button\" aria-pressed=\"true\">2</button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\"></button><button data-el=\"step\" data-now type=\"button\" aria-pressed=\"false\">3</button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\"></button><button data-el=\"step\" type=\"button\" aria-pressed=\"true\">4</button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\"></button></div><div data-el=\"row\"><span data-el=\"name\">Hats</span><button data-el=\"step\" type=\"button\" aria-pressed=\"true\">1</button><button data-el=\"step\" type=\"button\" aria-pressed=\"true\"></button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\">2</button><button data-el=\"step\" type=\"button\" aria-pressed=\"true\"></button><button data-el=\"step\" data-now type=\"button\" aria-pressed=\"true\">3</button><button data-el=\"step\" type=\"button\" aria-pressed=\"true\"></button><button data-el=\"step\" type=\"button\" aria-pressed=\"false\">4</button><button data-el=\"step\" type=\"button\" aria-pressed=\"true\"></button></div></div>","queued-switch":"<div data-part=\"queued-switch\" data-el=\"queued-switch\" data-words=\"Off|On|Next bar\" aria-label=\"Instruments\"><div data-el=\"channel\"><button data-el=\"switch\" type=\"button\" aria-checked=\"true\"><i data-lamp></i></button><p data-el=\"words\"><span data-el=\"label\">Drums</span><span data-el=\"state\">On</span></p></div><div data-el=\"channel\"><button data-el=\"switch\" type=\"button\" aria-checked=\"false\"><i data-lamp></i></button><p data-el=\"words\"><span data-el=\"label\">Bass</span><span data-el=\"state\">Off</span></p></div><div data-el=\"channel\" data-waiting=\"on\"><button data-el=\"switch\" type=\"button\" aria-checked=\"false\"><i data-lamp></i></button><p data-el=\"words\"><span data-el=\"label\">Keys</span><span data-el=\"state\">Next bar</span></p></div><div data-el=\"channel\" data-waiting=\"off\"><button data-el=\"switch\" type=\"button\" aria-checked=\"true\"><i data-lamp></i></button><p data-el=\"words\"><span data-el=\"label\">Voice</span><span data-el=\"state\">Next bar</span></p></div></div>","radar":"<div data-part=\"radar\" data-el=\"radar\" aria-label=\"Radar: five rings and eight marks\"><div data-el=\"surface\"></div><button data-el=\"mark\" type=\"button\" aria-pressed=\"true\" aria-label=\"Mark 1\"></button><button data-el=\"mark\" type=\"button\" aria-pressed=\"false\" aria-label=\"Mark 2\"></button><button data-el=\"mark\" type=\"button\" aria-pressed=\"false\" aria-label=\"Mark 3\"></button><button data-el=\"mark\" type=\"button\" aria-pressed=\"false\" aria-label=\"Mark 4\"></button><button data-el=\"mark\" type=\"button\" aria-pressed=\"false\" aria-label=\"Mark 5\"></button><button data-el=\"mark\" type=\"button\" aria-pressed=\"false\" aria-label=\"Mark 6\"></button><button data-el=\"mark\" type=\"button\" aria-pressed=\"false\" aria-label=\"Mark 7\"></button><button data-el=\"mark\" type=\"button\" aria-pressed=\"false\" aria-label=\"Mark 8\"></button></div>","bloom":"<div data-part=\"bloom\" data-el=\"bloom\" aria-label=\"Six chords, one line for each voice\"><div data-el=\"surface\"></div><input data-el=\"stage\" type=\"range\" min=\"0\" max=\"6\" value=\"0\" aria-label=\"Stage\" data-text=\"{value} of {max}\" data-none=\"none\"><input data-el=\"line\" type=\"range\" min=\"0\" max=\"8\" value=\"0\" aria-label=\"Voice\" data-text=\"{value} of {max}\" data-none=\"all\"></div>","strip":"<div data-part=\"strip\" data-el=\"strip\" aria-label=\"The notes that sound\"><ul data-el=\"notes\" role=\"list\"><li data-el=\"entry\">Voice 1 <span data-el=\"note\">C3</span></li><li data-el=\"entry\">Voice 2 <span data-el=\"note\">E3</span></li><li data-el=\"entry\">Voice 3 <span data-el=\"note\">A3</span></li><li data-el=\"entry\">Voice 4 <span data-el=\"note\">D4</span></li><li data-el=\"entry\" data-other>Bass <span data-el=\"note\">A1</span></li></ul></div>","sphere":"<div data-part=\"sphere\" data-el=\"sphere\" aria-label=\"Garden\"><p data-el=\"title\">Garden</p><p data-el=\"note\">Tap a plant</p><div data-el=\"stage\"><canvas data-el=\"ball\" aria-hidden=\"true\"></canvas><div data-el=\"grip\"></div><div data-el=\"names\" aria-hidden=\"true\"></div><i data-el=\"mark\"></i><ul data-el=\"list\"></ul></div><div data-el=\"groups\"></div></div>","picked-card":"<div data-part=\"picked-card\" data-el=\"picked-card\"><p data-el=\"empty\">Tap a plant</p><div data-el=\"card\" hidden><p data-el=\"kind\">Kind</p><h3 data-el=\"name\">Name</h3><p data-el=\"line\">Line</p><div data-el=\"near\" role=\"group\" aria-label=\"Near\"><button data-el=\"tag\" type=\"button\" hidden>1</button><button data-el=\"tag\" type=\"button\" hidden>2</button><button data-el=\"tag\" type=\"button\" hidden>3</button><button data-el=\"tag\" type=\"button\" hidden>4</button><button data-el=\"tag\" type=\"button\" hidden>5</button><button data-el=\"tag\" type=\"button\" hidden>6</button></div><div data-el=\"actions\"><button data-el=\"action\" type=\"button\" hidden>1</button><button data-el=\"action\" type=\"button\" hidden>2</button><button data-el=\"action\" type=\"button\" hidden>3</button></div><button data-el=\"back\" type=\"button\" aria-label=\"Close\">×</button></div><p data-el=\"said\" role=\"status\">&nbsp;</p></div>","thread":"<div data-part=\"thread\" data-el=\"thread\" aria-label=\"Garden diary\" data-gaps><div data-el=\"head\"><p data-el=\"title\">Diary</p><button data-el=\"turn\" type=\"button\">Oldest first</button></div><ol data-el=\"years\"></ol></div>","filter-rail":"<div data-part=\"filter-rail\" data-el=\"filter-rail\"><button data-el=\"rail\" type=\"button\" aria-label=\"Filter\"><span data-el=\"marks\"></span><span data-el=\"count\">All</span></button><div data-el=\"list\" popover=\"auto\" aria-label=\"Filter\"></div></div>","sphere-swap":"<div data-part=\"sphere-swap\" data-el=\"sphere-swap\"><div data-part=\"sphere\" data-arcs data-el=\"sphere\" data-value=\"garden\" aria-label=\"Garden\"><p data-el=\"title\">Garden</p><p data-el=\"note\">Tap a plant</p><div data-el=\"stage\"><canvas data-el=\"ball\" aria-hidden=\"true\"></canvas><div data-el=\"grip\"></div><div data-el=\"names\" aria-hidden=\"true\"></div><i data-el=\"mark\"></i><ul data-el=\"list\"></ul></div><div data-el=\"groups\" hidden></div></div><div data-part=\"sphere\" data-arcs data-el=\"sphere\" data-value=\"kitchen\" aria-label=\"Kitchen\"><p data-el=\"title\">Kitchen</p><p data-el=\"note\">Tap a dish</p><div data-el=\"stage\"><canvas data-el=\"ball\" aria-hidden=\"true\"></canvas><div data-el=\"grip\"></div><div data-el=\"names\" aria-hidden=\"true\"></div><i data-el=\"mark\"></i><ul data-el=\"list\"></ul></div><div data-el=\"groups\" hidden></div></div><button data-el=\"swap\" type=\"button\"><span data-el=\"to\">Kitchen</span></button><p data-el=\"said\" role=\"status\">Garden</p></div>","task-cards":"<div data-part=\"task-cards\" data-el=\"task-cards\" aria-label=\"Tasks\"><ul data-el=\"cards\"></ul></div>","role-rows":"<div data-part=\"role-rows\" data-el=\"role-rows\" aria-label=\"Who does what\"><div data-el=\"scroll\"><ul data-el=\"rows\"></ul><div data-el=\"key\"></div></div></div>","facets":"<div data-part=\"facets\" data-el=\"facets\" aria-label=\"Find a task\"><div data-el=\"bar\"><button data-el=\"opener\" type=\"button\">Filter</button><p data-el=\"left\" role=\"status\"></p></div><ul data-el=\"chips\" aria-label=\"Filters that are on\"></ul><div data-el=\"side\"></div><dialog data-part=\"sheet\" data-el=\"sheet\"><div data-el=\"top\"><h2 data-el=\"heading\">Filter</h2><button data-el=\"clear\" type=\"button\">Clear all</button></div><div data-el=\"groups\"></div><div data-el=\"foot\"><p data-el=\"told\" role=\"status\"></p><button data-el=\"close\" type=\"button\">Show</button></div></dialog><div data-el=\"results\"></div></div>","ladder":"<div data-part=\"ladder\" data-el=\"ladder\" aria-label=\"Pottery course\"><div data-el=\"scroll\"><div data-el=\"here\"></div><ol data-el=\"stages\"></ol></div></div>","glossary":"<div data-part=\"glossary\" data-finder data-el=\"glossary\" aria-label=\"Glossary\"><div data-el=\"box\"><div data-el=\"head\"><div data-el=\"find\"><i data-lens></i><input data-el=\"search\" type=\"search\"><button data-el=\"empty\" type=\"button\" hidden><i data-cross></i></button></div><p data-el=\"left\" role=\"status\"></p><div data-el=\"order\"></div><div data-el=\"strip\"></div></div><div data-el=\"list\"></div></div></div>","picture-dictionary":"<div data-part=\"picture-dictionary\" data-finder data-el=\"picture-dictionary\" aria-label=\"Signs\"><div data-el=\"box\"><div data-el=\"head\"><div data-el=\"find\"><i data-lens></i><input data-el=\"search\" type=\"search\"><button data-el=\"empty\" type=\"button\" hidden><i data-cross></i></button></div><p data-el=\"left\" role=\"status\"></p><div data-el=\"strip\"></div></div><div data-el=\"list\"></div></div><dialog data-el=\"large\"><div data-el=\"top\"><button data-el=\"close\" type=\"button\"><i data-cross></i></button></div><div data-el=\"stage\"></div><div data-el=\"about\" role=\"status\"></div><div data-el=\"foot\"><button data-el=\"before\" type=\"button\"><i data-way></i></button><button data-el=\"after\" type=\"button\"><i data-way></i></button></div></dialog></div>","film":"<div data-part=\"film\" data-el=\"film\"><div data-el=\"box\"><div data-el=\"frame\"></div><div data-el=\"beside\"><h3 data-el=\"name\"></h3><p data-el=\"said\" role=\"status\"></p><div data-el=\"ways\"></div><div data-el=\"text\"></div></div></div></div>","language":"<div data-part=\"language\" data-el=\"language\"><div data-el=\"bar\"><div data-el=\"choices\"></div><p data-el=\"said\" role=\"status\"></p></div><div data-el=\"page\"></div></div>","trail-reader":"<div data-el=\"stage\"><div data-el=\"beside\"></div><aside data-part=\"trail-reader\" data-el=\"trail-reader\" aria-label=\"Page\" hidden><header data-el=\"top\"><button data-el=\"back\" type=\"button\" aria-label=\"Back\" aria-disabled=\"true\"></button><span data-el=\"kind\"></span><button data-el=\"close\" type=\"button\" aria-label=\"Close\"></button></header><p data-el=\"told\" role=\"status\"></p><div data-el=\"body\" tabindex=\"0\"></div></aside></div>","find-all":"<div data-part=\"find-all\" data-el=\"find-all\" aria-label=\"Look through the club\"><input data-el=\"input\" type=\"search\" placeholder=\"What am I looking for?\" autocomplete=\"off\" enterkeyhint=\"search\"><p data-el=\"count\" role=\"status\"></p><div data-el=\"list\"><div data-el=\"filters\"></div><div data-el=\"say\"></div><div data-el=\"groups\"></div><button data-el=\"more\" type=\"button\" hidden>30 more</button><p data-el=\"trouble\"></p></div></div>","cited-answer":"<article data-part=\"cited-answer\" data-el=\"cited-answer\" aria-label=\"Answer\"><div data-el=\"text\" tabindex=\"0\"></div><dialog data-part=\"sheet\" data-el=\"source\"><div data-el=\"top\"><h2 data-el=\"heading\">Source</h2><button data-el=\"close\" type=\"button\" aria-label=\"Close\"></button></div><p data-el=\"told\" role=\"status\"></p><div data-el=\"page\" tabindex=\"0\"></div></dialog></article>","line-in-place":"<section data-part=\"line-in-place\" data-el=\"line-in-place\" aria-label=\"Log of the lighthouse\"><div data-el=\"scroll\" tabindex=\"0\"><div data-el=\"lines\"></div></div><p data-el=\"told\" role=\"status\"></p><p data-el=\"trouble\"></p><button data-el=\"more\" type=\"button\">More of the log</button></section>","work-steps":"<div data-part=\"work-steps\" data-el=\"work-steps\" role=\"group\" aria-label=\"Answer of the helper\"><details data-part=\"disclosure\" data-el=\"fold\" hidden><summary data-el=\"head\"></summary><ol data-el=\"steps\"></ol></details><p data-el=\"now\" hidden></p><button data-el=\"stop\" type=\"button\" hidden>Stop</button><p data-el=\"told\" role=\"status\"></p><div data-el=\"answer\"></div></div>"}},"fronts":{"minimal":{"name":"minimal","new":{"modes":[],"parts":[]},"invented":true},"esc":{"name":"esc","new":{"modes":["light"],"parts":["switch","pager","field","row","toast"]}},"ram":{"name":"ram","new":{"modes":["dark"],"parts":["switch","slider"]}},"wado":{"name":"wado","new":{"modes":[],"parts":["switch","slider","tabs","pager","toast"]}},"rdr":{"name":"rdr","new":{"modes":["light"],"parts":["switch","sheet","disclosure","field","row","toast"]}},"academy":{"name":"academy","new":{"modes":[],"parts":["choice","switch","slider","field","toast"]}},"rstr":{"name":"rstr","new":{"modes":["light"],"parts":["disclosure","row","toast"]}},"rlx":{"name":"rlx","new":{"modes":[],"parts":["button","choice","switch","slider","tabs","sheet","disclosure","pager","field","card","row","toast"]}},"grv":{"name":"grv","new":{"modes":["dark"],"parts":["disclosure","row","toast"]}},"portfolio":{"name":"portfolio","new":{"modes":[],"parts":["choice","switch","slider","sheet","field","toast"]}},"rcl":{"name":"rcl","new":{"modes":[],"parts":["slider","toast"]}},"fantasy":{"name":"fantasy","new":{"modes":[],"parts":[]},"invented":true},"scifi":{"name":"scifi","new":{"modes":[],"parts":[]},"invented":true},"eightbit":{"name":"eightbit","new":{"modes":[],"parts":[]},"invented":true},"tube":{"name":"tube","new":{"modes":[],"parts":[]},"invented":true}}}, base = new URL('../looks/', document.currentScript.src), live = document.getElementById('live');
  const names = [...live.querySelectorAll('.played-cap')].map(cap => cap.slot);
  if (names.length) data.played.bare = Object.fromEntries(names.map(name => [name, data.played.bare[name]])); else delete data.played;
  document.head.append(Object.assign(document.createElement('script'), { type: 'application/json', id: 'fronts', textContent: JSON.stringify(data) }));

  const KEY = 'library look', kept = (() => { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } })();
  if (data.fronts[kept?.theme] && !new URLSearchParams(location.search).has('theme')) try { history.replaceState(null, '', `?${new URLSearchParams(kept)}${location.hash}`); } catch { /* a page with no address of its own */ }

  const get = async (path, as) => { const r = await fetch(new URL(path, base)); if (!r.ok) throw new Error(`${path}: ${r.status}`); return r[as](); };
  const came = (tag, more) => new Promise((done, no) => { document.head.append(Object.assign(document.createElement(tag), more, { onload: done, onerror() { this.remove(); no(new Error(more.href ?? more.src)); } })); });
  const faces = name => { const { href } = new URL(`${name}/page.css`, base); return [...document.querySelectorAll('link[rel="stylesheet"]')].some(link => link.href === href) ? null : came('link', { rel: 'stylesheet', href }); };
  const line = document.getElementById('look-line'), bar = document.getElementById('themes');
  globalThis.switchboard = {
    async load(name) {
      const [css, look] = await Promise.all([get(`${name}/${live.dataset.css ?? 'look'}.css`, 'text'), get(`${name}/${live.dataset.page}.json`, 'json'), faces(name)]);
      if (names.length && !globalThis.switchboardLooks?.[name]) await came('script', { src: new URL(`${name}/instruments.js`, base).href });
      return { css, ...look };
    },
    shown({ theme, mode }) {
      const look = data.fronts[theme], chip = bar.querySelector(`[value="${theme}"]`);
      const text = look.invented ? 'A theme made for armory, yours to take' : 'The theme of an app, yours to take';
      if (line.textContent !== text) line.textContent = text;
      try { sessionStorage.setItem(KEY, JSON.stringify({ theme, mode })); } catch { /* private: the look stays for this page */ }
      if (chip && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: chip.getBoundingClientRect().left - bar.getBoundingClientRect().left + bar.scrollLeft - (bar.clientWidth - chip.offsetWidth) / 2 });
    },
  };
}
'use strict';
{
const $core = (() => {
const PARTS = new Map(), KEY = Symbol.for('toolkit.lib.roots');
const EACH = '[data-part]';
const STATE = ['aria-checked', 'aria-pressed', 'aria-selected', 'aria-controls', 'disabled', 'aria-busy', 'hidden', 'min', 'max', 'data-text', 'data-at', 'data-count', 'data-is', 'data-controlled', 'src'];
let ids = 0;

function define(name, part) { PARTS.set(name, part); }

const all = (el, selector) => [...el.querySelectorAll(selector)];
const within = (el, selector) => [...el.matches?.(selector) ? [el] : [], ...all(el, selector)];
const named = (el, name) => el.querySelector(`[data-el="${name}"]`);
const set = (el, name, value) => { if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value); };
const give = (el, name, value) => { if (!el.hasAttribute(name)) el.setAttribute(name, value); };
const partOf = (e, name) => e.target.closest?.(`[data-part="${name}"]`);
const idOf = (el, root) => { while (!el.id) { const id = `part-${++ids}`; if (!root.getElementById(id)) el.id = id; } return el.id; };
const isSeen = el => el.checkVisibility ? el.checkVisibility({ visibilityProperty: true }) : el.getClientRects().length > 0 && getComputedStyle(el).visibility === 'visible' && !el.closest('details:not([open]) > :not(summary)');
const holdTop = (box, top = box.scrollTop) => { setTimeout(() => setTimeout(() => { if (box.scrollTop !== top) box.scrollTop = top; })); };
const is = (el, name) => el.getAttribute(name) === 'true';
const isOff = el => el.disabled || is(el, 'aria-disabled');
const isControlled = el => el.hasAttribute('data-controlled');
const send = (el, detail) => el.dispatchEvent(new CustomEvent('partchange', { bubbles: true, cancelable: true, detail })) && !isControlled(el);
const write = (el, text) => {
  const node = [...el?.childNodes ?? []].find(n => n.nodeType === 3);
  if (node && node.data !== text) node.data = text;
};
function turn(el, state) {
  if (!el || isOff(el)) return;
  const on = !is(el, state);
  if (send(el, { on })) set(el, state, on);
}

function redrawn(el, item, id, root, focused, find) {
  const now = el.isConnected ? el : id && root.getElementById(id);
  if (now === el && el.contains(item)) return false;
  if (now) {
    sync(now);
    if (focused && (!root.activeElement || root.activeElement === document.body)) find(now)?.focus();
  }
  return true;
}

const free = item => !isOff(item) && !item.hidden;
const chosen = (items, state) => items.find(i => is(i, state));
function rove(items, on) {
  const stop = on && free(on) ? on : items.find(free);
  for (const item of items) set(item, 'tabindex', item === stop ? 0 : -1);
}
const valueOf = item => item.getAttribute('value') ?? item.dataset.value ?? (item.id || item.textContent.trim());
function pick(group, item, root, { items, state, many = false }) {
  if (isOff(item) || (!many && is(item, state))) return;
  const value = valueOf(item), on = !many || !is(item, state), focused = item === root.activeElement, id = group.id, go = send(group, { value, on, item });
  if (redrawn(group, item, id, root, focused, now => all(now, items).find(i => valueOf(i) === value)) || !go) return;
  if (many) set(item, state, on);
  else for (const other of all(group, items)) set(other, state, other === item);
  sync(group);
}
function arrows(e, group, root, kind) {
  const item = e.target.closest?.(kind.items);
  if (!item || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const list = all(group, kind.items).filter(free), at = list.indexOf(item), next = getComputedStyle(group).direction === 'rtl' ? -1 : 1;
  const to = { ArrowRight: at + next, ArrowLeft: at - next, Home: 0, End: list.length - 1, ...kind.upDown && { ArrowDown: at + 1, ArrowUp: at - 1 } }[e.key];
  if (to === undefined || !list.length) return;
  e.preventDefault();
  const goal = list[(to + list.length) % list.length];
  goal.focus();
  if (!kind.many) pick(group, goal, root, kind);
}

const owed = new Set();
const pay = one => { if (owed.delete(one) && !one.e.defaultPrevented) one.run(); };
function afterReset(e, run) { const one = { e, run }; owed.add(one); setTimeout(resetDone); }
const resetDone = () => { for (const one of owed) if (!one.e.eventPhase) pay(one); };

const ASKED = new WeakMap(), waits = new Set();
let art, coming;
function asked(root) {
  const at = root.documentElement ?? root.querySelector?.('[data-place]'), names = at && getComputedStyle(at).getPropertyValue('--a-art').trim();
  if (at) ASKED.set(root, names === 'none' ? '' : names);
}
function adorn(el, root) {
  if (!ASKED.has(root)) asked(root);
  const names = ASKED.get(root);
  if (art) art.adorn(el, names);
  else if (names) {
    waits.add(root);
    coming ??= import('./art.js').then(file => { art = file; for (const one of waits) for (const el of all(one, EACH)) adorn(el, one); waits.clear(); }, error => { console.error(error); coming = undefined; }); // it did not come: the next look at a part asks again
  }
}

const look = (el, root) => { adorn(el, root); const part = PARTS.get(el.dataset.part); part?.strokes?.(el); if (!isControlled(el)) part?.sync?.(el, root); };
function sync(el) {
  resetDone();
  const root = el.getRootNode();
  if (el === root) asked(root);
  for (const one of within(el, EACH)) look(one, root);
  for (const part of PARTS.values()) part.opens?.(el, root);
}

function turned(e) {
  const at = e.target, back = e.key === 'ArrowRight';
  if (!back && e.key !== 'ArrowLeft' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !at.matches?.('input:is([type="range"], [type="radio"])') || getComputedStyle(at).direction !== 'rtl' || getComputedStyle(at).writingMode !== 'horizontal-tb') return; // one that stands upright has its least value below with rtl
  if (at.type === 'radio') {
    const list = all(at.getRootNode(), 'input[type="radio"]').filter(one => one === at || one.name && one.name === at.name && one.form === at.form && !one.matches(':disabled') && isSeen(one)), to = list[(list.indexOf(at) + (back ? -1 : 1) + list.length) % list.length];
    e.preventDefault();
    if (to !== at) { to.focus(); to.click(); }
    return;
  }
  if (at.step === 'any') return;
  e.preventDefault();
  const was = at.value;
  if (back) at.stepDown(); else at.stepUp();
  if (at.value !== was) for (const type of ['input', 'change']) at.dispatchEvent(new Event(type, { bubbles: true, composed: type === 'input' }));
}

function mount(root = document) {
  const roots = globalThis[KEY] ??= new Set();
  if (roots.has(root)) throw new Error('toolkit parts: this root is mounted already (are two copies of the library in the page?)');
  roots.add(root);
  const off = new AbortController(), { signal } = off;
  for (const type of new Set([...PARTS.values()].flatMap(part => Object.keys(part.on ?? {})))) root.addEventListener(type, resetDone, { signal, capture: true });
  for (const part of PARTS.values()) for (const [type, handler] of Object.entries(part.on ?? {})) {
    root.addEventListener(type, e => handler(e, root), { signal, capture: ['close', 'cancel', 'invalid', 'submit', 'beforetoggle', 'toggle', 'load', 'error'].includes(type) });
  }
  root.addEventListener('keydown', turned, { signal });
  sync(root);
  root.addEventListener('reset', /** @param {any} e */ ({ target }) => setTimeout(() => { if (target.isConnected) sync(target); }), { signal });
  addEventListener('pageshow', () => sync(root), { signal });
  const seen = new MutationObserver(records => {
    resetDone();
    const added = new Set(), changed = new Set();
    const round = el => { for (let up = el?.closest(EACH); up; up = up.parentElement?.closest(EACH)) changed.add(up); };
    const spoken = out => { if (out) round(root.getElementById(out.getAttribute('for'))); };
    for (const r of records) {
      if (ASKED.get(root) && ((r.target.nodeType === 1 ? r.target : r.target.parentElement)?.closest('[data-art]') || r.addedNodes.length && [...r.addedNodes].every(node => /** @type {any} */ (node).hasAttribute?.('data-art')))) continue;
      const at = /** @type {any} */ (r.target.nodeType === 1 ? r.target : r.target.parentElement);
      round(at);
      spoken(at?.closest('output[for]'));
      for (const node of r.removedNodes) if (node.nodeType === 1) for (const el of within(node, EACH)) if (!el.isConnected) { art?.unart(el); PARTS.get(el.dataset.part)?.gone?.(el); }
      for (const node of r.addedNodes) if (node.nodeType === 1) { added.add(node); within(node, 'output[for]').forEach(spoken); }
    }
    const inAdded = el => !!el && (added.has(el) || inAdded(el.parentElement));
    for (const el of added) if (el.isConnected && !inAdded(el.parentElement)) sync(el);
    for (const el of changed) if (el.isConnected && !inAdded(el)) look(el, root);
  });
  seen.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: STATE });
  return () => { off.abort(); seen.disconnect(); waits.delete(root); if (art) for (const el of all(root, EACH)) art.unart(el); roots.delete(root); };
}
return { define, all, within, named, set, give, partOf, idOf, isSeen, holdTop, isOff, isControlled, send, write, turn, redrawn, chosen, rove, pick, arrows, afterReset, resetDone, sync, mount };
})();
const $strokes = (() => {
const drawnOn = new WeakMap(); // part -> where a stroke begins on it: [{ what, side }]

function noThrow(part, what, side = false) {
  const places = drawnOn.get(part) ?? [], heard = places.length;
  if (!places.some(o => o.what === what && o.side === side)) places.push({ what, side });
  if (heard) return;
  drawnOn.set(part, places);
  const from = new Map(); // finger -> where it came down, and in which places
  const placesAt = el => places.filter(o => el.closest(o.what)), isMany = e => e.touches.length > 1;
  const move = e => {
    const two = isMany(e);
    for (const t of e.changedTouches) {
      const at = from.get(t.identifier), x = t.clientX - at?.x, y = t.clientY - at?.y;
      if (!at || Math.hypot(x, y) <= (at.many || two ? 0 : 5)) continue;
      at.far = true;
      const lead = Math.abs(x) - Math.abs(y);
      if (two) at.pair = at.shut && (lead > 0 || at.pair !== false && lead > -5); else if (lead > 0) at.side = true;
    }
    if (!e.cancelable || e.defaultPrevented) return;
    const goes = side => [...e.changedTouches].some(t => { const at = from.get(t.identifier) ?? { far: true, side: true }; return side ? two ? at.pair : at.side : at.far; });
    if ((from.get(e.changedTouches[0].identifier)?.held ?? placesAt(e.target)).some(o => goes(o.side)) || goes(false) && isStuck(e.target.isConnected ? e.target : part)) e.preventDefault();
  };
  const second = e => { if (isMany(e)) for (const at of from.values()) at.many = true; }; // anywhere on the page
  const leave = e => {
    for (const t of e.changedTouches) from.delete(t.identifier);
    if (!from.size) part.ownerDocument.removeEventListener('touchstart', second, true);
    if (e.target === part || e.targetTouches.length) return;
    hears(e.target, 'removeEventListener');
  };
  const hears = (el, how = 'addEventListener') => { el[how]('touchmove', move, { passive: false }); for (const end of ['touchend', 'touchcancel']) el[how](end, leave, { passive: true }); };
  part.addEventListener('touchstart', e => {
    const { target } = e, held = placesAt(target), shut = held.some(o => o.side) && isStuck(target, /^(none|pan[^z]*)$/);
    for (const t of e.changedTouches) from.set(t.identifier, { x: t.clientX, y: t.clientY, held, many: isMany(e), shut });
    part.ownerDocument.addEventListener('touchstart', second, { capture: true, passive: true });
    if (target !== part) hears(target);
  }, { passive: true });
  hears(part);
}
const isStuck = (el, no = /none/) => el?.nodeType === 1 && (no.test(getComputedStyle(el).touchAction) || isStuck(el.parentElement ?? el.getRootNode().host, no));
return { noThrow };
})();
const $entry = (() => {
const { afterReset, all, give, idOf, isControlled, named, partOf, send, set } = $core;

const outside = (form, selector) => form.localName !== 'form' ? [] : [...Object.getOwnPropertyDescriptor(HTMLFormElement.prototype, 'elements').get.call(form)].filter(one => !form.contains(one)).map(one => one.closest(selector)).filter(Boolean);

function withSets(selector, again) {
  const watched = new WeakSet();
  return el => { for (let set = el.parentElement?.closest('fieldset'); set; set = set.parentElement?.closest('fieldset')) {
    if (watched.has(set)) continue;
    const here = set;
    watched.add(here);
    new MutationObserver(() => all(here, selector).forEach(again)).observe(here, { attributeFilter: ['disabled'] });
  } };
}

const judge = (el, late) => {
  const input = el && named(el, 'input'), error = el && named(el, 'error');
  if (!input || !error) return;
  const valid = input.validity.valid;
  if (valid !== error.hidden && (valid || late) && send(el, { valid })) error.hidden = valid;
};

const entry = name => ({
  sync(el, root) {
    const input = named(el, 'input'), label = named(el, 'label'), error = named(el, 'error');
    if (!input) return;
    if (label?.localName === 'label' && !label.contains(input)) give(label, 'for', idOf(input, root));
    const wrong = !!error && !error.hidden && error.textContent.trim() !== '';
    if (error) give(error, 'role', 'alert');
    const own = [named(el, 'hint'), error].filter(Boolean).map(x => idOf(x, root)), others = (input.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(id => id && !own.includes(id));
    const ids = [...others, ...own.filter(id => { const x = root.getElementById(id); return x && !x.hidden && x.textContent.trim(); })].join(' ');
    if (ids) set(input, 'aria-describedby', ids); else input.removeAttribute('aria-describedby');
    if (error) set(input, 'aria-invalid', wrong);
  },
  on: {
    input(e) { judge(partOf(e, name), false); },
    change(e) { judge(partOf(e, name), true); },
    invalid(e) { judge(partOf(e, name), true); },
    reset(e) { const { target } = e; afterReset(e, () => { const mine = `[data-part="${name}"]`; for (const el of [...all(target, mine), ...outside(target, mine)]) { const error = named(el, 'error'); if (error && !isControlled(el)) error.hidden = true; } }); },
  },
});
return { outside, withSets, judge, entry };
})();
const $hang = (() => {
const { all, isControlled, send, set } = $core;

const GAP = 4, EDGE = 8, OPEN = ':popover-open'; // px: between the button and the box, and from the box to the edge of the window
const hung = new WeakMap(); // box -> what ends its hold
const used = new WeakMap(); // box -> what it was opened at: the focus goes back to there
const pressed = new WeakMap(); // box -> the one of its buttons that opened it
const given = new WeakSet(); // the boxes that hide() has closed: the focus is back already, and the browser tells of it later
const alone = new WeakSet(); // the boxes that had one button when they opened: the next one that is alone is that one, whatever its value
const open = []; // the boxes that are open, the last one on top: { box, close }

const openersOf = (box, root) => all(root, `[popovertarget="${CSS.escape(box.id)}"]`).filter(button => box.id && !box.contains(button));
const kindOf = name => name.startsWith('[') ? name : `[data-part="${name}"]`;
const boxOf = (button, name, root) => { const box = button && root.getElementById(button.getAttribute('popovertarget')); return box?.matches(kindOf(name)) && !box.contains(button) ? box : null; };
const isOpen = box => box.matches(OPEN);

const PAIR = '[data-part="split-button"]';
const holderOf = (box, at) => { const pair = box.matches(`${PAIR} > [data-part="menu"]`) && box.parentElement; return pair && at.nodeType === 1 && pair.contains(at) ? pair : at; };
const above = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
function inView(at) {
  let { left, top, right, bottom } = at.getBoundingClientRect();
  const cut = r => { left = Math.max(left, r.left); top = Math.max(top, r.top); right = Math.min(right, r.right); bottom = Math.min(bottom, r.bottom); };
  const { clientWidth, clientHeight } = document.documentElement;
  cut({ left: 0, top: 0, right: clientWidth, bottom: clientHeight });
  const point = at.nodeType !== 1;
  for (let el = point ? at.of : at, on = true, out = false; on && el; el = above(el)) {
    const s = getComputedStyle(el);
    if (out && s.position === 'static' && s.transform === 'none' && s.translate === 'none' && s.scale === 'none' && s.rotate === 'none' && s.filter === 'none' && !/paint|layout|strict|content/.test(s.contain)) continue;
    out = s.position === 'absolute';
    if (el !== at && el !== document.body && el !== document.documentElement && (s.overflowX !== 'visible' || s.overflowY !== 'visible')) cut(el.getBoundingClientRect());
    on = s.position !== 'fixed'; // what is over the page is fixed too
  }
  return point ? right >= left && bottom >= top : right > left && bottom > top;
}

const own = new WeakMap(); // box -> its own size, with no limit but the window
function measure(box, put) {
  const scrolled = [box, ...all(box, '*')].filter(el => el.scrollTop || el.scrollLeft).map(el => [el, el.scrollTop, el.scrollLeft]);
  put('--hang-high', 'none');
  own.set(box, [box.offsetWidth, box.offsetHeight]);
  return () => { for (const [el, top, left] of scrolled) { if (el.scrollTop !== top) el.scrollTop = top; if (el.scrollLeft !== left) el.scrollLeft = left; } };
}
function place(box, at, anew = true) {
  const r = holderOf(box, at).getBoundingClientRect(), { clientWidth: wide, clientHeight: high } = document.documentElement, rtl = getComputedStyle(at.nodeType === 1 ? at : box).direction === 'rtl';
  const fits = { over: r.top - GAP - EDGE, under: high - EDGE - r.bottom - GAP, left: r.left - GAP - EDGE, right: wide - EDGE - r.right - GAP };
  const put = (name, value) => { if (box.style.getPropertyValue(name) !== value) box.style.setProperty(name, value); };
  put('--hang-wide', `${Math.max(0, wide - 2 * EDGE)}px`);
  put('--hang-at', `${r.width}px`); // for a box that is as wide as what it hangs on
  const restore = anew || !own.has(box) ? measure(box, put) : null, [w, h] = own.get(box), [ahead, back] = rtl ? ['left', 'right'] : ['right', 'left'];
  const beside = box.dataset.side === 'beside' ? fits[ahead] >= w ? ahead : fits[back] >= w ? back : null : null;
  const [first, other] = box.dataset.side === 'over' ? ['over', 'under'] : ['under', 'over'], side = beside ?? (fits[first] >= h || fits[first] >= fits[other] ? first : other);
  const most = Math.max(0, beside ? high - 2 * EDGE : fits[side]), tall = Math.min(h, most);
  const keep = (v, size, room) => Math.round(Math.max(EDGE, Math.min(v, room - EDGE - size)));
  put('--hang-high', `${Math.floor(most)}px`);
  put('left', `${keep(side === 'left' ? r.left - GAP - w : side === 'right' ? r.right + GAP : rtl !== (at.nodeType === 1 && box.dataset.from === 'end') ? r.right - w : r.left, w, wide)}px`);
  put('top', `${keep(side === 'over' ? r.top - GAP - tall : side === 'under' ? r.bottom + GAP : r.top, tall, high)}px`);
  restore?.();
  set(box, 'data-hangs', side);
}

const usedBy = box => pressed.get(box) ?? used.get(box);
const press = (box, button) => { used.set(box, button); pressed.set(box, button); };
function drawn(old, all) {
  const value = old.getAttribute('value'), same = all.filter(button => value !== null ? button.getAttribute('value') === value : !button.hasAttribute('value'));
  return (old.id && all.find(button => button.id === old.id)) || (same.length === 1 ? same[0] : null);
}
const tell = (box, root, on) => { if (isControlled(box)) return; const all = openersOf(box, root), one = pressed.get(box); for (const button of all) set(button, 'aria-expanded', on && (button === one || !all.includes(one))); };
function hang(box, at, close = () => hide(box)) {
  hung.get(box)?.();
  const off = new AbortController();
  const isEl = at.nodeType === 1, home = (isEl ? at : box).getRootNode();
  let asked = 0, looked = 0, last = '';
  const stop = () => { off.abort(); sizes.disconnect(); cancelAnimationFrame(asked); cancelAnimationFrame(looked); hung.delete(box); leave(box); };
  const again = (anew = true) => {
    if (!box.isConnected) { tell(box, home, false); return stop(); }
    if (!isOpen(box)) return stop();
    const old = pressed.get(box);
    if (old && !old.isConnected) {
      const all = openersOf(box, home), now = alone.has(box) && all.length === 1 ? all[0] : drawn(old, all), held = used.get(box);
      if (!now) return close();
      pressed.set(box, now);
      if (!held || held.nodeType === 1 && !held.isConnected) used.set(box, now);
      if (isEl && !at.isConnected) at = now;
      tell(box, home, true);
    }
    if (inView(at)) place(box, at, anew); else close();
  };
  const look = () => { looked = requestAnimationFrame(look); const r = holderOf(box, at).getBoundingClientRect(), now = [r.x, r.y, r.width, r.height, at.isConnected, pressed.get(box)?.isConnected, box.isConnected].join(); if (now !== last) { const first = !last; last = now; if (!first) again(false); } };
  const sizes = new ResizeObserver(() => { cancelAnimationFrame(asked); asked = requestAnimationFrame(() => again()); });
  hung.set(box, stop);
  enter(box, close);
  addEventListener('resize', () => again(), { signal: off.signal });
  box.addEventListener('beforetoggle', e => { if (e.target === box && e.newState === 'closed') stop(); }, { signal: off.signal });
  sizes.observe(box);
  place(box, at);
  look();
  return stop;
}
const leave = box => { const i = open.findIndex(one => one.box === box); if (i >= 0) open.splice(i, 1); if (!open.length) document.removeEventListener('keydown', escape, true); };
function enter(box, close) { leave(box); open.push({ box, close }); document.addEventListener('keydown', escape, true); }
function escape(e) {
  while (open.length && !isOpen(open.at(-1).box)) leave(open.at(-1).box);
  const top = open.at(-1);
  if (e.key !== 'Escape' || e.isComposing || !top || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  top.close();
}

function show(box, at) {
  if (at) used.set(box, at);
  if (at && !isOpen(box)) { if (at.nodeType === 1 && openersOf(box, box.getRootNode()).includes(at)) pressed.set(box, at); else pressed.delete(box); }
  if (!isOpen(box)) box.showPopover(at?.nodeType === 1 ? { source: at } : {});
  if (!isOpen(box)) return false;
  if (!hung.has(box)) hold(box, box.getRootNode());
  return true;
}
function hide(box) {
  if (!isOpen(box)) return;
  box.hidePopover();
  back(box);
  given.add(box);
}
const openerOf = (box, root) => { const at = used.get(box); return at && (at.nodeType !== 1 || at.isConnected) ? at : openersOf(box, root)[0]; };
function hold(box, root) {
  const all = openersOf(box, root);
  if (pressed.get(box)?.isConnected === false) pressed.delete(box);
  const at = openerOf(box, root);
  if (!pressed.has(box) && all.includes(at)) pressed.set(box, at);
  if (all.length === 1) alone.add(box); else alone.delete(box);
  if (at) hang(box, at);
}
function back(box) {
  const root = box.getRootNode(), at = root.activeElement, opener = openerOf(box, root);
  if ((!at || at === document.body || box.contains(at)) && (root.nodeType !== 9 || !document.activeElement || document.activeElement === document.body || box.contains(document.activeElement))) opener?.focus?.({ preventScroll: true });
}

const holds = (box, el) => box.contains(el) || open.some(one => one.box !== box && one.box.contains(el) && used.get(one.box)?.nodeType === 1 && box.contains(used.get(one.box)));
const listens = (name, refuses = () => false, more = _ => ({})) => ({
  click(e, root) { const button = e.target.closest?.('[popovertarget]'), box = boxOf(button, name, root); if (box) press(box, button); },
  beforetoggle(e, root) {
    const box = e.target, on = e.newState === 'open';
    if (!box.matches?.(kindOf(name)) || on && isOpen(box)) return;
    if (on && refuses(box)) return e.preventDefault();
    const go = send(box, { open: on, ...more(box) });
    if (on && !go && !isControlled(box)) return e.preventDefault();
    tell(box, root, on);
    if (on) { given.delete(box); enter(box, () => hide(box)); }
    if (on) requestAnimationFrame(() => { if (box.isConnected && isOpen(box) && !hung.has(box)) hold(box, root); });
    else { hung.get(box)?.(); leave(box); }
  },
  toggle(e) { if (e.target.matches?.(kindOf(name)) && e.newState === 'closed' && !isOpen(e.target) && !given.delete(e.target)) back(e.target); },
  focusout(e, root) {
    const to = e.relatedTarget;
    if (!to) return;
    for (let box = e.target.closest?.(kindOf(name)); box; box = box.parentElement?.closest(kindOf(name))) if (isOpen(box) && !holds(box, to) && !openersOf(box, root).includes(to)) box.hidePopover();
  },
});
return { openersOf, boxOf, isOpen, place, usedBy, hang, show, hide, listens };
})();
const $skip = (() => {
const { give } = $core;

function skip(e, link) {
  const [page, id] = link?.getAttribute('href')?.split('#') ?? [], root = link?.getRootNode();
  if (!id || page && link.href.split('#')[0] !== location.href.split('#')[0]) return;
  let goal = root.getElementById(id);
  try { goal ??= root.getElementById(decodeURIComponent(id)); } catch { /* a % that stands for itself */ }
  if (!goal || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  give(goal, 'tabindex', -1);
  goal.focus({ preventScroll: true });
  goal.scrollIntoView({ block: 'start' });
}
return { skip };
})();
const $button = (() => {
const { define, partOf, turn } = $core;

define('button', {
  on: { click(e) { const el = partOf(e, 'button'); if (el?.hasAttribute('aria-pressed')) turn(el, 'aria-pressed'); } },
});
return {  };
})();
const $choice = (() => {
const { all, arrows, chosen, define, give, isControlled, named, partOf, pick, rove, set, sync } = $core;

const PART = 'choice', ITEMS = '[data-el="item"]';
const kind = el => { const many = el.hasAttribute('data-many'); return { items: ITEMS, state: many ? 'aria-pressed' : 'aria-checked', many, upDown: true }; };
const valueOf = item => item.getAttribute('value') ?? item.dataset.value ?? (item.id || item.textContent.trim());
const carrierOf = el => { const one = named(el, 'value'); return one?.localName === 'textarea' ? one : null; };
const linesOf = carrier => carrier.value.split('\n').filter(Boolean);
const said = new WeakMap(); // the textarea -> the lines that it and the items last said

function agree(el, items, { state, many }) {
  const carrier = carrierOf(el), on = () => items.filter(item => item.getAttribute(state) === 'true').map(valueOf).join('\n');
  if (!carrier || !items.length) return;
  give(carrier, 'autocomplete', 'off');
  const had = said.get(carrier);
  if (had === undefined && !carrier.value) carrier.defaultValue = on();
  else if (carrier.value !== had) {
    const lines = linesOf(carrier), now = items.filter(item => lines.includes(valueOf(item)));
    for (const item of items) set(item, state, many ? now.includes(item) : item === now[0]);
  }
  if (carrier.value !== on()) carrier.value = on();
  said.set(carrier, carrier.value);
}
function heard(el, does) {
  if (!isControlled(el)) agree(el, all(el, ITEMS), kind(el));
  const carrier = carrierOf(el), had = carrier?.value;
  does();
  if (carrier?.isConnected && !isControlled(el) && carrier.value !== had) carrier.dispatchEvent(new Event('change', { bubbles: true }));
}

define(PART, {
  sync(el) {
    const how = kind(el), { state, many } = how, items = all(el, ITEMS);
    give(el, 'role', many ? 'group' : 'radiogroup');
    for (const item of items) { if (!many) give(item, 'role', 'radio'); give(item, state, false); }
    agree(el, items, how);
    if (!many) rove(items, chosen(items, state));
  },
  on: {
    click(e, root) { const el = partOf(e, PART), item = el && e.target.closest(ITEMS); if (item) heard(el, () => pick(el, item, root, kind(el))); },
    keydown(e, root) { const el = partOf(e, PART); if (el) heard(el, () => arrows(e, el, root, kind(el))); },
    formdata(e, root) {
      for (const el of all(root, `[data-part="${PART}"]`)) {
        const carrier = carrierOf(el), name = carrier?.name;
        if (!name || carrier.form !== e.target || carrier.disabled) continue;
        const had = e.formData.getAll(name), at = had.findIndex(one => typeof one === 'string' && one.replaceAll('\r\n', '\n') === carrier.value);
        if (at < 0) continue;
        e.formData.delete(name);
        for (const one of [...had.slice(0, at), ...linesOf(carrier), ...had.slice(at + 1)]) e.formData.append(name, one);
      }
    },
    reset({ target }, root) { setTimeout(() => { for (const el of all(root, `[data-part="${PART}"]`)) if (carrierOf(el)?.form === target && !target.contains(el)) sync(el); }); },
  },
});
return {  };
})();
const $switch = (() => {
const { define, give, partOf, turn } = $core;

define('switch', {
  sync(el) { give(el, 'role', 'switch'); give(el, 'aria-checked', false); },
  on: { click(e) { turn(partOf(e, 'switch'), 'aria-checked'); } },
});
return {  };
})();
const $slider = (() => {
const { define, give, named, partOf, send, set, sync, within, write } = $core;

const last = new WeakMap(), held = new Set(); // range -> the step that its value was in; the sliders with a finger on them
function stepOf(part, range) {
  const min = +(range.min || 0), max = +(range.max || 100), n = +part.dataset.ticks;
  return max > min && n > 0 ? Math.floor((range.value - min) * n / (max - min)) : 0;
}
const ticked = e => { const part = partOf(e, 'slider'); return part?.hasAttribute('data-ticks') && named(part, 'input') === e.target ? part : null; };
const read = e => { const part = ticked(e); if (part) last.set(e.target, stepOf(part, e.target)); return part; };
const letGo = () => { for (const part of held) part.removeAttribute('data-held'); held.clear(); };

define('slider', {
  sync(el, root) {
    const range = named(el, 'input');
    if (!range) return;
    const out = named(el, 'output') ?? (range.id && root.querySelector(`output[for="${CSS.escape(range.id)}"]`));
    const min = +(range.min || 0), max = +(range.max || 100), at = max > min ? (range.value - min) / (max - min) : 0;
    if (el.style.getPropertyValue('--at') !== String(at)) el.style.setProperty('--at', at);
    if (!out) return;
    if (el.dataset.text) write(out, el.dataset.text.replace('{value}', range.value));
    give(out, 'aria-live', 'off');
    const words = out.textContent.trim();
    if (words) set(range, 'aria-valuetext', words); else range.removeAttribute('aria-valuetext');
  },
  opens(el) { for (const part of within(el, '[data-part="slider"][data-ticks]')) { const range = named(part, 'input'); if (range && !last.has(range)) last.set(range, stepOf(part, range)); } },
  on: {
    input(e) {
      const el = partOf(e, 'slider'), part = ticked(e);
      if (el) sync(el);
      if (!part) return;
      const from = last.get(e.target), tick = stepOf(part, e.target);
      last.set(e.target, tick);
      if (from !== undefined && tick !== from) send(part, { tick, from, value: e.target.value });
    },
    pointerdown(e) { const part = read(e); if (part) { held.add(part); set(part, 'data-held', ''); } },
    pointerup: letGo,
    pointercancel: letGo,
    keydown: read,
  },
});
return {  };
})();
const $tabs = (() => {
const { all, arrows, chosen, define, give, idOf, isControlled, isOff, partOf, pick, rove, set, sync } = $core;

const KIND = { items: '[data-el="tab"]', state: 'aria-selected' };
const panelOf = (tab, root) => root.getElementById(tab.getAttribute('aria-controls') ?? '');

define('tabs', {
  sync(el, root) {
    const tabs = all(el, KIND.items), on = chosen(tabs, KIND.state) ?? tabs.find(t => !isOff(t) && !t.hidden), panels = new Map();
    give(el, 'role', 'tablist');
    for (const tab of tabs) {
      give(tab, 'role', 'tab');
      set(tab, KIND.state, tab === on);
      const panel = panelOf(tab, root);
      if (panel && (tab === on || !panels.has(panel))) panels.set(panel, tab);
    }
    rove(tabs, on);
    for (const [panel, tab] of panels) {
      give(panel, 'role', 'tabpanel');
      set(panel, 'aria-labelledby', idOf(tab, root));
      if (panel.hidden !== (tab !== on)) panel.hidden = tab !== on;
    }
  },
  opens(el, root) {
    if (!root.querySelectorAll || el === root) return;
    for (const bar of all(root, '[data-part="tabs"]')) if (!isControlled(bar) && !el.contains(bar) && all(bar, KIND.items).some(tab => { const panel = panelOf(tab, root); return panel && el.contains(panel) && !panel.hasAttribute('aria-labelledby'); })) sync(bar);
  },
  on: {
    click(e, root) { const el = partOf(e, 'tabs'), item = el && e.target.closest(KIND.items); if (item) pick(el, item, root, KIND); },
    keydown(e, root) { const el = partOf(e, 'tabs'); if (el) arrows(e, el, root, KIND); },
  },
});
return {  };
})();
const $sheet = (() => {
const { all, define, give, idOf, isControlled, isSeen, named, partOf, send, set, within } = $core;

const LIGHT = 'closedBy' in (globalThis.HTMLDialogElement?.prototype ?? {});
const MODAL = CSS.supports('selector(:modal)') ? ':modal' : '[open]';
const FOCUS = 'a[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]';
const stopsIn = sheet => {
  const list = all(sheet, FOCUS).filter(x => x.tabIndex >= 0 && !x.matches(':disabled') && !x.closest('[inert]') && isSeen(x));
  return list.filter(x => x.type !== 'radio' || x.checked || !list.some(y => y.type === 'radio' && y.checked && y.name === x.name && y.form === x.form));
};
const isModal = el => el.matches(MODAL);
const onScrim = (e, name) => {
  if (!e.target.matches?.(`[data-part="${name}"]${MODAL}`)) return false;
  const r = e.target.getBoundingClientRect();
  return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
};
const used = new WeakMap();
const openerOf = (el, root) => { const was = used.get(el); return was && !was.isConnected ? was.id && root.getElementById(was.id) || null : was ?? null; };
const openersOf = (el, root) => all(root, `[data-opens="${CSS.escape(el.id)}"]`);
const listens = () => {};
function begin(el, opener) {
  if (!opener) return;
  used.set(el, opener);
  const root = el.getRootNode(), at = openerOf(el, root);
  if (root.activeElement !== at) at?.focus({ preventScroll: true });
}
function placeIn(root) {
  const at = root.activeElement, marks = at?.isContentEditable && (root.getSelection?.() ?? document.getSelection()), range = marks?.rangeCount ? marks.getRangeAt(0).cloneRange() : null;
  return () => { if (range && root.activeElement === at && at.contains(range.startContainer)) { marks.removeAllRanges(); marks.addRange(range); } };
}
function back(el, root) {
  const takes = to => { to?.focus(); return !!to && root.activeElement === to; };
  const opener = openerOf(el, root), menu = opener?.closest('[popover]');
  if ([opener, ...menu?.id ? all(root, `[popovertarget="${CSS.escape(menu.id)}"]`) : [], ...openersOf(el, root)].some(takes)) return;
  all(root, 'dialog[open]').filter(other => other !== el).some(other => takes(named(other, 'heading')) || takes(stopsIn(other)[0]));
}

const drawnAgain = (el, root) => el.isConnected ? el : el.id && root.getElementById(el.id) || null;

function modal(name, { open = el => el.showModal(), close = (el, value) => el.close(value), again, tells = false } = {}) {
  const may = (el, detail) => tells ? send(el, detail) : !isControlled(el) || send(el, detail);
  const shut = (el, root, value) => {
    const now = drawnAgain(el, root);
    if (!now) return;
    if (now !== el && used.has(el)) used.set(now, used.get(el));
    close(now, value);
    if (now !== el && [null, document.body].includes(root.activeElement)) back(now, root);
  };
  const leave = (el, value) => { const root = el.getRootNode(); if (may(el, { open: false })) shut(el, root, value); };
  const ask = el => { if (el.requestClose && !isControlled(el)) el.requestClose(); else leave(el); };
  let down = false;
  return {
    may, leave,
    sync(el, root) {
      if (LIGHT) give(el, 'closedby', 'any');
      const head = named(el, 'heading'), known = (el.getAttribute('aria-labelledby') ?? '').split(/\s+/).some(id => id && root.getElementById(id));
      if (head && !known && !el.hasAttribute('aria-label')) set(el, 'aria-labelledby', idOf(head, root));
    },
    opens(el) {
      for (const opener of within(el, '[data-opens]')) give(opener, 'aria-haspopup', 'dialog');
      for (const one of within(el, `[data-part="${name}"]`)) one.addEventListener('click', listens);
    },
    on: {
      pointerdown(e) { down = !(LIGHT && e.target.closedBy === 'any') && onScrim(e, name) && (!tells || e.target.getAttribute('closedby') === 'any'); },
      click(e, root) {
        if (down && onScrim(e, name)) return ask(e.target);
        const opener = e.target.closest?.('[data-opens]'), el = opener && root.getElementById(opener.dataset.opens);
        if (el?.dataset.part === name) {
          if (el.open) again?.(el, opener, e);
          else if (may(el, tells ? { open: true, item: opener } : { open: true })) { const now = drawnAgain(el, root); if (now) { used.set(now, opener); open(now, opener); } }
        }
        const button = e.target.closest?.('[data-el="close"]'), own = button?.closest('dialog[data-part], [data-part="toast"]');
        if (own?.dataset.part === name) leave(own, button.value);
      },
      cancel(e, root) {
        if (e.target.dataset?.part !== name) return;
        if (!may(e.target, { open: false })) e.preventDefault(); else if (!e.target.isConnected) shut(e.target, root);
      },
      keydown(e, root) {
        const el = partOf(e, name);
        if (e.key !== 'Tab' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || !el?.matches(MODAL) || e.target.closest('dialog') !== el) return;
        const stops = stopsIn(el), at = root.activeElement;
        if (stops.length && at !== (e.shiftKey ? stops[0] : stops.at(-1)) && !(e.shiftKey && at === el)) return;
        e.preventDefault();
        (e.shiftKey ? stops.at(-1) : stops[0])?.focus();
      },
      close(e, root) {
        const el = e.target, at = root.activeElement;
        if (el.dataset?.part === name && !el.open && (!at || at === document.body || el.contains(at))) back(el, root);
      },
    },
  };
}

define('sheet', modal('sheet'));
return { stopsIn, isModal, used, openerOf, openersOf, begin, placeIn, back, drawnAgain, modal };
})();
const $disclosure = (() => {
const { all, define, give, idOf, isOff, partOf, send, set } = $core;

const folds = new WeakMap(); // the fold that a details waits for

const elementOf = (el, name) => all(el, `[data-el="${name}"]`).find(x => x.parentElement.closest('[data-part]') === el);
const isOpen = button => button.getAttribute('aria-expanded') === 'true';
function sync(el, root) {
  const button = el.localName !== 'details' && elementOf(el, 'head'), body = button && elementOf(el, 'body');
  if (!body) return;
  give(button, 'aria-expanded', false);
  give(button, 'aria-controls', idOf(body, root));
  body.inert = !isOpen(button);
  el.toggleAttribute('data-open', isOpen(button));
}

define('disclosure', {
  sync,
  on: {
    click(e, root) {
      const head = e.defaultPrevented ? null : e.target.closest?.('[data-el="head"]'), part = head && partOf(e, 'disclosure');
      if (part && part.localName !== 'details' && elementOf(part, 'head') === head) {
        const open = !isOpen(head);
        if (!isOff(head) && send(part, { open })) { set(head, 'aria-expanded', open); sync(part, root); }
        return;
      }
      const summary = e.target.closest?.('summary'), el = summary?.parentElement;
      if (!el || el !== partOf(e, 'disclosure') || e.defaultPrevented) return;
      const own = e.target.closest('a[href], button, input, select, textarea');
      if (own && summary.contains(own)) return;
      const fold = { open: !el.open || folds.has(el) };
      if (!send(el, fold)) return e.preventDefault();
      folds.delete(el);
      if (fold.open ? el.open : fold.until) e.preventDefault();
      if (fold.open || !fold.until) return;
      folds.set(el, fold);
      const end = () => { if (folds.get(el) === fold) { folds.delete(el); el.open = false; } };
      Promise.resolve(fold.until).then(end, end);
    },
  },
});
return {  };
})();
const $pager = (() => {
const { all, define, give, isOff, named, partOf, redrawn, send, set, sync, write } = $core;

const place = el => {
  const count = el.hasAttribute('data-count') ? +el.dataset.count || 0 : Infinity;
  return { count, at: Math.min(Math.max(+el.dataset.at || 1, 1), count) };
};

define('pager', {
  sync(el) {
    const { at, count } = place(el), text = el.dataset.text;
    give(el, 'role', 'group');
    for (const button of all(el, '[data-step]')) { const to = at + +button.dataset.step; set(button, 'aria-disabled', to < 1 || to > count); }
    if (text && (count < Infinity || !text.includes('{count}'))) write(named(el, 'output'), text.replace('{at}', at).replace('{count}', count));
  },
  on: {
    click(e, root) {
      const el = partOf(e, 'pager'), button = el && e.target.closest('[data-step]');
      if (!button || isOff(button)) return;
      const { step } = button.dataset, at = place(el).at + +step, focused = button === root.activeElement, id = el.id, go = send(el, { at });
      if (redrawn(el, button, id, root, focused, now => now.querySelector(`[data-step="${CSS.escape(step)}"]`)) || !go) return;
      el.dataset.at = at;
      sync(el);
    },
  },
});
return {  };
})();
const $field = (() => {
const { define } = $core;
const { entry } = $entry;

define('field', entry('field'));
return {  };
})();
const $toast = (() => {
const { define, give, isControlled, isOff, named, partOf, send, write } = $core;

const TIME = 6000, timers = new WeakMap(), from = new WeakMap();
const noteOf = el => named(el, 'note');
const isOpen = el => !!noteOf(el)?.matches(':popover-open');
const stop = el => { clearTimeout(timers.get(el)); timers.delete(el); };

function hide(el, why, root) {
  stop(el);
  if (!isOpen(el) || !send(el, { open: false, why })) return;
  const note = noteOf(el), had = note.contains(root.activeElement), back = from.get(el);
  note.hidePopover();
  if (had && back?.isConnected) back.focus();
}
function start(el) {
  stop(el);
  const time = +(el.dataset.time ?? TIME), root = el.getRootNode(), note = noteOf(el);
  if (!time || !note || note.contains(root.activeElement) || note.matches(':hover')) return;
  timers.set(el, setTimeout(() => { if (el.isConnected) document.hidden ? start(el) : hide(el, 'time', root); }, time));
}
const shown = new Set();
let later;
const through = (value, e) => { clearTimeout(later); for (const note of shown) if (!e?.composedPath().includes(note)) note.style.pointerEvents = note.isConnected ? value : (shown.delete(note), ''); };
const down = e => { through(''); through('none', e); }, click = () => through('');
const up = () => { later = setTimeout(click, 400); }; // the click of a touch comes after this, and a swipe has none
function slipsIn(note) {
  shown.add(note);
  for (const [type, on] of Object.entries({ pointerdown: down, click, pointerup: up, pointercancel: up })) document.addEventListener(type, on, true); // the same one is added one time only
}
function toast(el, text, opener) {
  if (opener) from.set(el, opener);
  if (!send(el, { open: true, text })) return;
  const note = noteOf(el);
  if (!isOpen(el)) note.showPopover();
  slipsIn(note);
  if (text) write(named(el, 'text'), text);
  start(el);
}
const inNote = e => { const el = partOf(e, 'toast'); return el && !isControlled(el) && isOpen(el) ? el : null; };

define('toast', {
  sync(el) { give(el, 'role', 'status'); },
  on: {
    click(e, root) {
      const opener = e.target.closest?.('[data-toasts]'), el = opener && root.getElementById(opener.dataset.toasts);
      if (el && !isOff(opener)) toast(el, opener.dataset.text, opener);
      const button = e.target.closest?.('[data-el="close"], [data-el="action"]'), own = button && partOf(e, 'toast');
      if (own) hide(own, button.dataset.el, root);
    },
    keydown(e, root) { const el = partOf(e, 'toast'); if (el && e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); hide(el, 'close', root); } },
    focusin(e) { const el = inNote(e); if (el) stop(el); },
    focusout(e) { const el = inNote(e); if (el && !el.contains(e.relatedTarget)) queueMicrotask(() => start(el)); },
    pointerover(e) { const el = inNote(e); if (el) stop(el); },
    pointerout(e) { const el = inNote(e); if (el && !el.contains(e.relatedTarget)) queueMicrotask(() => start(el)); },
  },
});
return { slipsIn, toast };
})();
const $select = (() => {
const { define } = $core;
const { entry } = $entry;

define('select', entry('select'));
return {  };
})();
const $search = (() => {
const { define, give, isControlled, named, partOf, send } = $core;

const show = el => { const input = named(el, 'input'), clear = named(el, 'clear'); if (input && clear && clear.hidden !== !input.value) clear.hidden = !input.value; };
function empty(el) {
  const input = named(el, 'input');
  if (!input.value || input.disabled || input.readOnly) return;
  if (send(el, { value: '' })) { input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true })); }
  input.focus();
}

define('search', {
  sync(el) { const found = named(el, 'found'); if (found) give(found, 'role', 'status'); show(el); },
  on: {
    input(e) { const el = partOf(e, 'search'); if (el && !isControlled(el)) show(el); },
    click(e) { if (e.target.closest?.('[data-el="clear"]')) { const el = partOf(e, 'search'); if (el) empty(el); } },
    keydown(e) { const el = e.key === 'Escape' && !e.isComposing && !e.defaultPrevented && partOf(e, 'search'); if (el && e.target === named(el, 'input') && e.target.value) { e.preventDefault(); empty(el); } },
  },
});
return {  };
})();
const $checkbox = (() => {
const { all, define, isControlled, partOf, send } = $core;

const LEADER = '[data-el="box"][data-all]';
const others = el => all(el, '[data-el="box"]:not([data-all])').filter(box => !box.disabled);
const follow = el => {
  const boxes = others(el), on = boxes.filter(box => box.checked).length, some = on > 0 && on < boxes.length;
  if (boxes.length) for (const lead of all(el, LEADER)) { if (lead.checked !== (on === boxes.length)) lead.checked = !lead.checked; if (lead.indeterminate !== some) lead.indeterminate = some; }
};

define('checkbox', {
  sync: follow,
  on: {
    change(e) {
      const el = partOf(e, 'checkbox');
      if (!el) return;
      const on = e.target.checked;
      if (e.target.matches(LEADER) && send(el, { on })) for (const box of others(el)) box.checked = on;
      if (!isControlled(el)) follow(el);
    },
  },
});
return {  };
})();
const $table = (() => {
const { all, define, give, idOf, named, partOf, send } = $core;

const word = (row, at) => { const cell = row.cells[at]; return cell?.dataset.value ?? cell?.textContent.trim() ?? ''; };
function compare(a, b, number, down) {
  const [x, y] = number ? [a, b].map(v => v === '' ? NaN : Number(v)) : [a, b], none = v => number ? Number.isNaN(v) : v === '';
  if (none(x) || none(y)) return none(x) - none(y);
  return (number ? x - y : x.localeCompare(y, undefined, { numeric: true })) * (down ? -1 : 1);
}
const together = rows => { const out = []; for (const row of rows) if (row.hasAttribute('data-more') && out.length) out.at(-1).push(row); else out.push([row]); return out; };

define('table', {
  sync(el, root) {
    const caption = named(el, 'grid')?.caption;
    give(el, 'tabindex', 0);
    give(el, 'role', 'region');
    if (caption && !el.hasAttribute('aria-label')) give(el, 'aria-labelledby', idOf(caption, root));
  },
  on: {
    click(e) {
      const el = partOf(e, 'table'), head = e.target.closest?.('button') && e.target.closest('thead th');
      if (!el || !head) return;
      const at = head.cellIndex, order = head.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
      if (!send(el, { column: at, order })) return;
      for (const th of all(head.closest('thead'), 'th')) if (th === head) th.setAttribute('aria-sort', order); else th.removeAttribute('aria-sort');
      const number = head.hasAttribute('data-number');
      for (const body of head.closest('table').tBodies) body.append(...together(body.rows).sort(([a], [b]) => compare(word(a, at), word(b, at), number, order === 'descending')).flat());
    },
  },
});
return {  };
})();
const $tooltip = (() => {
const { define, give, isControlled, send } = $core;
const { hang, isOpen } = $hang;

const WAIT = 500, LEAVE = 200, WARM = 400; // ms: the mouse rests this long, has this long for the way to the words, and the next control answers at once so long after one was read
let now = null, next, end, warm = -Infinity, pressed = null, hand = null; // now: { el, at, stop }. hand: the control that a pointer took last, until a key is pressed

function of(e, root) {
  for (let at = e.target.closest?.('[aria-describedby], [aria-labelledby]'); at; at = at.parentElement?.closest('[aria-describedby], [aria-labelledby]'))
    for (const id of `${at.getAttribute('aria-describedby') ?? ''} ${at.getAttribute('aria-labelledby') ?? ''}`.split(/\s+/).filter(Boolean)) { const el = root.getElementById(id); if (el?.dataset.part === 'tooltip') return { el, at }; }
  return null;
}
const same = one => one && now?.at === one.at;
function show(el, at) {
  clearTimeout(next); clearTimeout(end);
  if (now?.el === el && now.at === at) return;
  close();
  if (!at.isConnected || !el.isConnected || !send(el, { open: true }) && !isControlled(el)) return;
  el.showPopover();
  now = { el, at };
  now.stop = hang(el, at, close);
}
function close() {
  clearTimeout(next); clearTimeout(end);
  if (!now) return;
  const { el, stop } = now;
  now = null;
  stop?.();
  warm = performance.now();
  if (!el.isConnected || !isOpen(el)) return;
  send(el, { open: false });
  el.hidePopover();
}
const inWords = (e, to = e.target) => !!now && to?.nodeType === 1 && now.el.contains(to);

define('tooltip', {
  sync(el) { give(el, 'role', 'tooltip'); },
  on: {
    pointerover(e, root) {
      if (e.pointerType === 'touch') return;
      const one = of(e, root);
      if (inWords(e) || same(one)) return clearTimeout(end);
      if (!one || one.at === pressed || !one.el.hasAttribute('popover')) return;
      clearTimeout(next);
      next = setTimeout(show, now || performance.now() - warm < WARM ? 0 : WAIT, one.el, one.at);
    },
    pointerout(e, root) {
      const one = of(e, root), to = e.relatedTarget;
      if (one && one.at.contains(to) || inWords(e, to)) return;
      if (one) { clearTimeout(next); pressed = null; }
      if ((same(one) || inWords(e)) && !(now.at === root.activeElement && now.at.matches(':focus-visible'))) { clearTimeout(end); end = setTimeout(close, LEAVE); }
    },
    focusin(e, root) { const one = of(e, root); if (one && one.at === e.target && one.at !== hand && one.at.matches(':focus-visible')) { clearTimeout(next); next = setTimeout(() => { if (one.at.getRootNode().activeElement === one.at) show(one.el, one.at); }); } },
    focusout(e) { if (now?.at === e.target) close(); },
    pointerdown(e, root) { const one = of(e, root); clearTimeout(next); hand = one?.at ?? null; if (one) { pressed = one.at; if (same(one)) close(); } },
    keydown() { hand = null; },
    click(e, root) { const one = of(e, root); if (same(one)) close(); },
  },
});
return { show, close };
})();
const $top_bar = (() => {
const { all, define, isControlled, named, partOf, set } = $core;
const { hide, isOpen, listens } = $hang;
const { skip } = $skip;

const PART = 'top-bar', BAR = `[data-part="${PART}"]`, FOLD = `${BAR} [data-el="fold"]`, AWAY = 'data-away', CAN = 'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';
const widths = new WeakMap(), shared = listens(FOLD);
const NOW = '[aria-current]:not([aria-current="false"])';
const buttonOf = (el, fold) => fold.id ? all(el, `[data-el="open"][popovertarget="${CSS.escape(fold.id)}"]`)[0] : undefined;
const pairs = el => all(el, FOLD).flatMap(fold => { const button = buttonOf(el, fold); return button ? [[fold, button]] : []; });
const put = (one, away) => { if (one.hasAttribute(AWAY) !== away) one.toggleAttribute(AWAY, away); };
function fold(box, button, on) {
  if (box.hasAttribute('popover') !== on) { if (on) box.setAttribute('popover', ''); else box.removeAttribute('popover'); }
  put(button, !on);
}
function isOver(el) {
  const s = getComputedStyle(el), r = el.getBoundingClientRect(), px = name => parseFloat(s[name]), left = r.left + px('borderLeftWidth') + px('paddingLeft'), right = r.right - px('borderRightWidth') - px('paddingRight');
  return [...el.children].some(one => {
    if (one.hasAttribute('popover') || !one.getClientRects().length || /absolute|fixed/.test(getComputedStyle(one).position)) return false;
    const { left: a, right: b } = one.getBoundingClientRect();
    return a < left - .5 || b > right + .5;
  });
}
function fit(el) {
  if (isControlled(el) || !el.getClientRects().length) return;
  const list = pairs(el), wide = el.clientWidth;
  if (list.some(([box]) => box.hasAttribute('popover') && isOpen(box)) && widths.get(el) === wide) return;
  widths.set(el, wide);
  el.toggleAttribute('data-row', true); // from now on it is one row: with no script it is as many as it needs
  const at = el.getRootNode().activeElement, held = at && list.find(([box, button]) => box.contains(at) || button.contains(at));
  for (const [box, button] of list) fold(box, button, false);
  for (const [box, button] of list.toReversed()) { if (!isOver(el)) break; fold(box, button, true); }
  if (held) { const [box, button] = held, on = box.hasAttribute('popover'); if (on !== button.contains(at)) (on ? button : box.querySelector(NOW) ?? box.querySelector(CAN))?.focus({ preventScroll: true }); }
}
function tell(el) {
  for (const [box, button] of pairs(el)) {
    set(button, 'aria-expanded', box.hasAttribute('popover') && isOpen(box));
    const now = named(button, 'now'), current = now && box.querySelector(NOW);
    if (now) { const words = current?.textContent.trim().replace(/\s+/g, ' ') ?? ''; if (now.textContent !== words) now.textContent = words; }
  }
}
const seen = new WeakSet(), waits = new Set();
let sizes, marks, frame = 0;
function watch(el) {
  sizes ??= new ResizeObserver(records => {
    for (const { target } of records) { if (target.isConnected) waits.add(target.closest(BAR)); else { sizes.unobserve(target); seen.delete(target); } }
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => { for (const one of waits) if (one?.isConnected) fit(one); waits.clear(); });
  });
  marks ??= new MutationObserver(records => { for (const one of new Set(records.map(r => r.target.closest(BAR)))) if (one && !isControlled(one)) tell(one); });
  if (!seen.has(el)) marks.observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
  for (const one of [el, ...el.children]) if (!seen.has(one)) { seen.add(one); sizes.observe(one); }
}

define(PART, {
  sync(el) { tell(el); fit(el); watch(el); },
  on: {
    ...shared,
    click(e, root) {
      shared.click(e, root);
      skip(e, partOf(e, PART) && e.target.closest('[data-el="skip"]'));
      const box = e.target.closest?.(`${FOLD}[popover]`);
      if (box && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.target.closest('a[href]')) hide(box);
    },
    toggle(e, root) {
      shared.toggle(e, root);
      const box = e.target, field = e.newState === 'open' && box.matches(FOLD) && isOpen(box) && !box.querySelector('a[href]') && box.querySelector('input:not([type="hidden"], :disabled)');
      if (field) field.focus({ preventScroll: true });
    },
  },
});
return {  };
})();
const $side_nav = (() => {
const { all, define, give, idOf, isControlled, isSeen, named, partOf, send, set, within } = $core;
const { hide, isOpen, listens, openersOf } = $hang;
const { close } = $tooltip;

const PART = 'side-nav', NAV = `[data-part="${PART}"]`, BODY = `${NAV} [data-el="body"]`, RAIL = 'data-rail', AWAY = 'data-away', NOW = '[aria-current]:not([aria-current="false"])';
const kept = new WeakMap(); // the head of a group -> did it stand open before the menu became a rail?
const heard = new WeakMap(); // root -> the media queries that it hears
const shared = listens(BODY);
const isSide = el => !el.dataset.side || matchMedia(el.dataset.side).matches;
const isRail = el => el.hasAttribute(RAIL) && !el.hasAttribute('popover');
const groups = el => all(el, '[data-el="group"]').flatMap(group => { const head = named(group, 'head'), body = named(group, 'body'); return head && body ? [[head, body]] : []; });
const drop = (one, ...names) => { for (const name of names) one.removeAttribute(name); };
function unhang(box) { for (const name of ['left', 'top', '--hang-wide', '--hang-high', '--hang-at']) box.style.removeProperty(name); drop(box, 'data-hangs', ...box.getAttribute('style') ? [] : ['style']); }
const startOf = el => [...all(el, NOW), ...all(el, '[data-el="link"], [data-el="head"]')].find(isSeen);

function stand(el, root) {
  const side = isSide(el), openers = openersOf(el, root), at = root.activeElement, held = !!at && el.contains(at), turns = el.hasAttribute('popover') === side;
  if (turns) { if (side) el.removeAttribute('popover'); else el.setAttribute('popover', ''); }
  for (const button of openers) { if (button.hasAttribute(AWAY) !== side) button.toggleAttribute(AWAY, side); set(button, 'aria-expanded', !side && isOpen(el)); }
  if (!turns || !held && !openers.includes(at)) return;
  const goal = side ? held && isSeen(at) ? at : startOf(el) : openers.find(isSeen);
  if (goal !== root.activeElement) goal?.focus({ preventScroll: true });
}
function names(el, rail) {
  for (const row of all(el, '[data-el="link"], [data-el="head"], [data-el="rail"]')) {
    const words = named(row, 'words'), is = words?.dataset.part === 'tooltip';
    if (!words || row.closest('[data-el="body"]') || is === rail) continue;
    if (rail) { set(words, 'data-part', 'tooltip'); set(words, 'role', 'tooltip'); set(words, 'popover', 'manual'); give(words, 'data-side', 'beside'); set(row, 'aria-labelledby', idOf(words, el.getRootNode())); }
    else { close(); drop(words, 'data-part', 'role', 'popover', 'data-side'); unhang(words); drop(row, 'aria-labelledby'); }
  }
}
function boxes(el, rail) {
  const at = el.getRootNode().activeElement;
  for (const [head, body] of groups(el)) {
    const is = body.hasAttribute('popover'), held = is !== rail && body.contains(at);
    if (rail && !is) {
      kept.set(head, head.getAttribute('aria-expanded') === 'true');
      set(body, 'popover', ''); give(body, 'data-side', 'beside'); set(head, 'popovertarget', idOf(body, el.getRootNode()));
    } else if (!rail && is) {
      drop(body, 'popover', 'data-side'); unhang(body); drop(head, 'popovertarget');
      set(head, 'aria-expanded', !!kept.get(head));
    }
    if (rail) set(head, 'aria-expanded', isOpen(body)); else give(head, 'aria-expanded', false);
    if (held && !isSeen(at)) head.focus({ preventScroll: true });
  }
}
function tell(el) {
  for (const [head, body] of groups(el)) {
    if (body.querySelector(NOW) && (isRail(el) || head.getAttribute('aria-expanded') !== 'true')) set(head, 'aria-current', 'true');
    else if (head.getAttribute('aria-current') === 'true') head.removeAttribute('aria-current');
  }
}
function draw(el, root = el.getRootNode()) {
  stand(el, root);
  const rail = isRail(el), button = named(el, 'rail');
  if (button) set(button, 'aria-expanded', !rail);
  names(el, rail);
  boxes(el, rail);
  tell(el);
}

const seen = new WeakSet();
let marks;
function watch(el) {
  marks ??= new MutationObserver(records => { for (const one of new Set(records.map(r => r.target.closest(NAV)))) if (one?.isConnected && !isControlled(one)) draw(one); });
  if (!seen.has(el)) { seen.add(el); marks.observe(el, { subtree: true, attributes: true, attributeFilter: ['aria-current', RAIL] }); }
}
const navOf = e => e.target.matches?.(NAV) ? e.target : null;

define(PART, {
  sync(el, root) {
    const media = el.dataset.side, known = heard.get(root) ?? heard.set(root, new Set()).get(root);
    if (media && !known.has(media)) { known.add(media); matchMedia(media).addEventListener('change', () => { for (const one of all(root, NAV)) if (one.dataset.side === media && !isControlled(one)) draw(one, root); }); }
    draw(el, root);
    watch(el);
  },
  opens(el, root) { for (const button of within(el, '[popovertarget]')) { const nav = root.getElementById(button.getAttribute('popovertarget')); if (nav?.matches(NAV) && !nav.contains(button) && !isControlled(nav)) stand(nav, root); } },
  on: {
    ...shared,
    click(e, root) {
      shared.click(e, root);
      const el = partOf(e, PART);
      if (!el || e.button) return;
      const head = e.target.closest('[data-el="head"]'), body = head && named(head.closest('[data-el="group"]'), 'body');
      if (e.target.closest('[data-el="rail"]')) { const rail = !el.hasAttribute(RAIL); if (send(el, { rail })) el.toggleAttribute(RAIL, rail); }
      else if (e.target.closest('[data-el="close"]')) hide(el);
      else if (body && !body.hasAttribute('popover')) { const open = head.getAttribute('aria-expanded') !== 'true'; if (send(body, { open }) && !isControlled(el)) { set(head, 'aria-expanded', open); tell(el); } }
      else if (e.target.closest('a[href]') && !e.ctrlKey && !e.metaKey && !e.shiftKey) { const box = e.target.closest(`${BODY}[popover]`); if (box) hide(box); else if (el.hasAttribute('popover')) hide(el); }
    },
    partchange(e) { if (e.detail?.open && e.target.dataset.part === 'tooltip' && e.target.closest(`${NAV} [data-el="head"][aria-expanded="true"]`)) e.preventDefault(); },
    beforetoggle(e, root) {
      const el = navOf(e), open = e.newState === 'open';
      if (!el) return shared.beforetoggle(e, root);
      const go = send(el, { open });
      if (open && !go && !isControlled(el)) return e.preventDefault();
      if (!isControlled(el)) for (const button of openersOf(el, root)) set(button, 'aria-expanded', open);
    },
    toggle(e, root) {
      const el = navOf(e);
      if (!el) return shared.toggle(e, root);
      const on = isOpen(el), at = root.activeElement;
      if (e.newState === 'open' && on && !el.contains(at)) startOf(el)?.focus();
      else if (e.newState === 'closed' && !on && (!at || at === document.body || el.contains(at)) && [null, document.body, root.host].includes(document.activeElement)) openersOf(el, root).find(isSeen)?.focus({ preventScroll: true });
    },
    focusout(e, root) {
      shared.focusout(e, root);
      const el = partOf(e, PART), to = e.relatedTarget;
      if (to && el?.hasAttribute('popover') && isOpen(el) && !el.contains(to) && !openersOf(el, root).includes(to)) el.hidePopover();
    },
  },
});
return {  };
})();
const $frames = (() => {
const low = matchMedia('(prefers-reduced-motion: reduce)');
const still = part => low.matches || part.hasAttribute('data-still');

function drawings(draw, base) {
  const worn = new WeakMap(); // part -> { look, raf, off() }
  function paint(part) {
    let on = worn.get(part);
    if (base && (!on || on.base)) {
      const look = base(part);
      if (look !== on?.look) {
        on?.off();
        if (look?.frame) { wear(part, look); worn.get(part).base = true; }
        return;
      }
    }
    if (!on || on.raf || !on.look.frame) return;
    on.raf = requestAnimationFrame(now => {
      on.raf = 0;
      if (part.isConnected && draw(part, on, now)) paint(part);
    });
  }
  function wear(part, look) {
    worn.get(part)?.off();
    if (!look) { begun.delete(part); begin(part); return () => {}; } // in a frame of its own: in the frame of a change of look the question alone would make the browser work out all styles
    const size = new ResizeObserver(() => paint(part)), on = { look, raf: 0, off() { size.disconnect(); cancelAnimationFrame(on.raf); if (worn.get(part) === on) worn.delete(part); } };
    worn.set(part, on);
    size.observe(part);
    paint(part);
    return on.off;
  }
  const begun = new WeakSet();
  function begin(part) { if (!base || begun.has(part)) return; begun.add(part); requestAnimationFrame(() => { if (part.isConnected) paint(part); }); }
  return { paint, wear, begin, lookOf: part => worn.get(part)?.look ?? base?.(part) };
}

function loop(part, draw) {
  let raf = 0, seen = true; // until the browser says where it is
  const run = now => { raf = 0; if (part.isConnected && draw(now) === true) go(); };
  const go = () => { if (seen) raf ||= requestAnimationFrame(run); };
  const size = new ResizeObserver(go), view = new IntersectionObserver(list => { seen = list.at(-1).isIntersecting; go(); }, { rootMargin: '20% 0px' });
  size.observe(part);
  view.observe(part);
  return { go, stop() { seen = false; size.disconnect(); view.disconnect(); cancelAnimationFrame(raf); raf = 0; } };
}
return { still, drawings, loop };
})();
const $ink = (() => {
let files, theirs = null;
const heard = new WeakMap(); // canvas -> what draws it again
function themes(again) {
  files ??= Promise.resolve({ instruments: async () => ({}) }).then(art => art.instruments()).then(all => { theirs = all; }, error => { theirs = {}; console.error(error); });
  files.then(again);
}
function drawnBy(part, name, plain, again) {
  const by = getComputedStyle(part).getPropertyValue('--ink').trim();
  if (!by) { part.querySelector(':scope > canvas[data-ink]')?.remove(); return undefined; }
  if (by !== 'theme') return plain;
  if (!theirs) { themes(again); return plain; }
  return theirs[name] ?? plain;
}
function hears(canvas, again) {
  const was = heard.get(canvas);
  heard.set(canvas, again);
  if (!was) canvas.addEventListener('transitionrun', () => heard.get(canvas)());
}
function canvasOf(part, again) {
  let canvas = part.querySelector(':scope > canvas[data-ink]');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.dataset.ink = '';
    canvas.setAttribute('aria-hidden', 'true');
    part.prepend(canvas);
  }
  if (again) hears(canvas, again);
  return canvas;
}
function inksOf(canvas) {
  const s = getComputedStyle(canvas);
  return { ink: s.color, loud: s.fill, edge: s.caretColor, line: s.stroke, under: s.outlineColor, quiet: s.columnRuleColor, soft: s.textDecorationColor, thin: Math.max(1, parseFloat(s.strokeWidth) || 1) };
}
function pen(part, { w, h }, again) {
  const canvas = canvasOf(part, again), k = Math.min(2, devicePixelRatio || 1), W = Math.round(w * k), H = Math.round(h * k);
  if (W < 9 || H < 9) return [];
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const g = canvas.getContext('2d');
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  Object.assign(g, { globalAlpha: 1, lineCap: 'butt', lineJoin: 'round' });
  return [g, inksOf(canvas)];
}
function redraws(draw) {
  const last = new WeakMap(); // part -> { now, raf, again }
  return (part, name, plain, now) => {
    let one = last.get(part);
    if (!one) last.set(part, one = { raf: 0, again: () => { one.raf ||= requestAnimationFrame(() => { one.raf = 0; if (part.isConnected) draw(part, one.now); }); } });
    one.now = now;
    const look = drawnBy(part, name, plain, one.again);
    return look?.frame && ((view, still) => look.frame(part, view, still, now, box => pen(part, box, one.again)));
  };
}
const TAU = Math.PI * 2;
const disc = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); };
const spot = (g, c, x, y, r) => { fill(g, c.loud, () => disc(g, x, y, r)); if (c.edge !== c.loud) line(g, c.edge, 1.25, () => disc(g, x, y, r)); };
const fill = (g, ink, path) => { g.fillStyle = ink; g.beginPath(); path(); g.fill(); };
const line = (g, ink, wide, path) => { g.strokeStyle = ink; g.lineWidth = wide; g.beginPath(); path(); g.stroke(); };
return { drawnBy, hears, canvasOf, inksOf, pen, redraws, TAU, disc, spot, fill, line };
})();
const $handpan_ink = (() => {
const moves = new WeakMap();
const plain = {
  hit(field, note, still) {
    const from = { opacity: 0.35 + 0.65 * note.strength };
    moves.get(field)?.cancel();
    moves.set(field, field.animate(still ? [from, from] : [{ ...from, scale: 1 }, { opacity: 0, scale: 0.5 }], { pseudoElement: '::after', duration: still ? 260 : 900, easing: 'ease-out' }));
  },
};
function pan(part) {
  if (part.querySelector(':scope > [data-pan]')) return;
  const el = document.createElement('i');
  el.dataset.pan = '';
  el.setAttribute('aria-hidden', 'true');
  part.prepend(el);
}
return { plain, pan };
})();
const $handpan = (() => {
const { all, define, give, isOff, partOf, rove, send, set } = $core;
const { noThrow } = $strokes;
const { drawnBy } = $ink;
const { pan, plain } = $handpan_ink;
const { drawings, still } = $frames;

const FIELDS = '[data-el="field"]', HAND = 0.8, SLIDE = 0.75, RING = 1.4;
const fingers = new Map(), keys = new Map(); // what is down now: pointerId -> { part, last, over }, code -> field
const notes = new WeakMap(), taps = new WeakMap(); // field -> its last hit; field -> the time of its last touch

const fieldsOf = part => all(part, FIELDS);
const isStill = still;
const ringOf = part => +part.dataset.ring || RING;
const property = (el, name, value) => { if (el.style.getPropertyValue(name) !== String(value)) el.style.setProperty(name, value); };
const levelOf = (note, now, ring) => note ? note.strength * Math.max(0, 1 - Math.max(0, now - note.time) / 1000 / ring) ** 2 : 0;

const { paint, wear: dress, begin, lookOf } = drawings((part, on, now) => {
  const ring = ringOf(part), fields = fieldsOf(part).map(el => ({ el, note: notes.get(el), level: levelOf(notes.get(el), now, ring), down: el.hasAttribute('data-down') }));
  on.late = on.look.frame(part, fields, isStill(part), now) === false ? (on.late ?? 0) + 1 : 0;
  return fields.some(f => f.level > 0) || on.late && on.late < 60;
}, part => { const look = drawnBy(part, 'handpan', plain, () => paint(part)); if (look) pan(part); return look; });
const wear = dress;

function show(part, field, note) {
  clearTimeout(notes.get(field)?.end);
  notes.set(field, note);
  note.time = performance.now();
  note.end = setTimeout(() => { field.removeAttribute('data-hit'); paint(part); }, ringOf(part) * 1000);
  set(field, 'data-hit', note.by === 'app' ? 'app' : 'hand');
  property(field, '--strength', note.strength);
  lookOf(part)?.hit?.(field, note, isStill(part));
  paint(part);
}
const valueOf = field => field.getAttribute('value') ?? field.textContent.trim();
function play(part, value, strength = HAND) {
  const field = value?.nodeType ? value : fieldsOf(part).find(f => valueOf(f) === String(value));
  if (field) show(part, field, { strength, at: { x: 0, y: 0 }, by: 'app' });
}
const clamp = v => Math.min(1, Math.max(-1, v));
function strike(part, field, by, strength, e) {
  if (isOff(field)) return;
  const r = field.getBoundingClientRect();
  const at = e ? { x: clamp((e.clientX - r.left) / r.width * 2 - 1), y: clamp((e.clientY - r.top) / r.height * 2 - 1) } : { x: 0, y: 0 };
  if (send(part, { value: valueOf(field), strength, at, by, item: field })) show(part, field, { strength, at, by });
}
const press = (part, field, on) => { if (field && field.toggleAttribute('data-down', on) === on) paint(part); };
const isDown = field => [...fingers.values()].some(f => f.over === field) || [...keys.values()].includes(field);
function over(finger, field) {
  const was = finger.over;
  finger.over = field;
  if (was && was !== field && !isDown(was)) press(finger.part, was, false);
  if (field && !isOff(field)) press(finger.part, field, true);
}
function lift(e) {
  const finger = fingers.get(e.pointerId);
  if (!finger) return;
  if (finger.over && e.type === 'pointerup') taps.set(finger.over, e.timeStamp);
  fingers.delete(e.pointerId);
  over(finger, null);
}
function letGo(code) { const field = keys.get(code); keys.delete(code); if (field && !isDown(field)) press(field.closest('[data-part]'), field, false); }

define('handpan', {
  strokes(part) { noThrow(part, '[data-el="field"], [data-pan]'); },
  sync(part) {
    begin(part);
    const fields = fieldsOf(part), ring = fields.filter(f => !f.hasAttribute('data-centre'));
    give(part, 'role', 'group');
    rove(fields, fields.find(f => f.getAttribute('tabindex') === '0'));
    property(part, '--fields', fields.length);
    ring.forEach((field, i) => property(field, '--turn', field.dataset.turn ?? +((Math.floor(i / 2) + 0.5) / ring.length * (i % 2 ? 1 : -1)).toFixed(5)));
    fields.forEach((field, i) => property(field, '--rank', i));
    paint(part);
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, 'handpan');
      if (!part || e.button) return;
      const field = e.target.closest(FIELDS), finger = { part, last: field, over: null };
      fingers.set(e.pointerId, finger);
      if (!field) return;
      strike(part, field, 'hand', e.pointerType === 'pen' && e.pressure ? 0.3 + 0.7 * e.pressure : HAND, e);
      over(finger, field);
    },
    pointermove(e, root) {
      const finger = fingers.get(e.pointerId);
      if (!finger) return;
      if (!e.buttons) return lift(e); // the mouse was let go outside the window
      const way = e.getCoalescedEvents?.() ?? [];
      for (const p of way.length ? way : [e]) {
        const field = root.elementFromPoint(p.clientX, p.clientY)?.closest(FIELDS) ?? null, own = field && finger.part.contains(field) ? field : null;
        if (own === finger.over) continue;
        if (own && own !== finger.last) { finger.last = own; strike(finger.part, own, 'slide', SLIDE, p); }
        over(finger, own);
      }
    },
    pointerup: lift,
    pointercancel: lift,
    click(e) {
      const part = partOf(e, 'handpan'), field = part && e.target.closest(FIELDS);
      if (!field) return;
      const last = taps.get(field);
      taps.delete(field);
      if (last === undefined || e.timeStamp - last > 700) strike(part, field, 'click', HAND);
    },
    keydown(e) {
      const part = partOf(e, 'handpan'), at = part && e.target.closest(FIELDS);
      if (!at || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const fields = fieldsOf(part), free = fields.filter(f => !isOff(f)), i = free.indexOf(at);
      const to = { ArrowRight: i + 1, ArrowUp: i + 1, ArrowLeft: i - 1, ArrowDown: i - 1, Home: 0, End: free.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); return free.at(to % free.length)?.focus(); }
      const own = e.key === 'Enter' || e.key === ' ', field = own ? at : fields.find(f => f.getAttribute('aria-keyshortcuts')?.toLowerCase() === e.key.toLowerCase());
      if (!field) return;
      e.preventDefault(); // no click after it
      if (e.repeat || keys.has(e.code)) return;
      strike(part, field, 'key', HAND);
      if (isOff(field)) return;
      keys.set(e.code, field);
      press(part, field, true);
    },
    keyup(e) { if (keys.has(e.code)) { e.preventDefault(); letGo(e.code); } },
    focusin(e) { const part = partOf(e, 'handpan'), field = part && e.target.closest(FIELDS); if (field && field.getAttribute('tabindex') !== '0') rove(fieldsOf(part), field); },
    focusout(e) { const part = partOf(e, 'handpan'); if (part && !part.contains(e.relatedTarget)) for (const code of [...keys.keys()]) letGo(code); },
  },
});
return { fieldsOf, isStill, levelOf, wear, play };
})();
const $touch_pad = (() => {
const { all, define, give, idOf, isControlled, isOff, named, partOf, send, set, write } = $core;
const { noThrow } = $strokes;
const { drawnBy } = $ink;
const { drawings, still } = $frames;

const PART = 'touch-pad', AXES = ['x', 'y'], SPOKEN = 400; // ms that a change of a screen reader holds the pad
const fingers = new Map(), codes = new Set(), lanes = new WeakMap(); // pointerId, or KEYS -> finger; keys that are down; part -> its lanes as last seen
const KEYS = 'keys', ROOTS = Symbol.for('toolkit.lib.roots');
let spoken = 0, turns = 0, tapped = false, watch = 0;

const isStill = still;
const lanesOf = part => all(part, '[data-el="lane"]');
const fingersOf = part => [...fingers.values()].filter(f => f.part === part).sort((a, b) => a.slot - b.slot);
const clamp = v => Math.min(1, Math.max(0, v));
const property = (el, name, value) => { if (el.style.getPropertyValue(name) !== String(value)) el.style.setProperty(name, value); };
const offPart = part => isOff(part) || AXES.some(a => !named(part, a) || isOff(named(part, a)));

const ends = range => [+(range.min || 0), +(range.max || 100)];
const placeOf = (range, value = range.value) => { const [min, max] = ends(range); return max > min ? clamp((value - min) / (max - min)) : 0; };
const stepOf = range => { const [min, max] = ends(range); return range.step === 'any' ? (max - min) / 100 : +(range.step || 1); };
function valueAt(range, at) {
  const [min, max] = ends(range), v = min + at * (max - min);
  return range.step === 'any' ? v : Math.min(max, +(min + Math.round((v - min) / stepOf(range)) * stepOf(range)).toFixed(6));
}
const homeOf = range => placeOf(range, range.getAttribute('value') ?? (ends(range)[0] + ends(range)[1]) / 2);

const WIDE = 3;
function places(range, list) {
  const at = list.map(l => l.dataset.at === undefined ? null : placeOf(range, l.dataset.at)), own = !at.includes(null), all = list.reduce((n, l) => n + (l.hasAttribute('data-wide') ? WIDE : 1), 0);
  let from = 0;
  list.forEach((lane, i) => {
    const to = i === list.length - 1 ? 1 : own ? (at[i] + at[i + 1]) / 2 : from + (lane.hasAttribute('data-wide') ? WIDE : 1) / all;
    property(lane, '--from', +from.toFixed(5)); property(lane, '--share', +(to - from).toFixed(5));
    if (own) property(lane, '--at', at[i]);
    from = to;
  });
}
const laneValue = lane => lane?.dataset.value ?? lane?.textContent.trim();
function laneAt(part, at) {
  const r = named(part, 'surface').getBoundingClientRect(), y = r.bottom - at * r.height;
  let best = null, far = Infinity;
  for (const lane of lanesOf(part)) {
    const b = lane.getBoundingClientRect(), d = Math.max(b.top - y, y - b.bottom, 0);
    if (d < far) { best = lane; far = d; }
  }
  return best;
}
const middleOf = (part, lane) => { if (lane.dataset.at !== undefined) return placeOf(named(part, 'y'), lane.dataset.at); const r = named(part, 'surface').getBoundingClientRect(), b = lane.getBoundingClientRect(); return clamp((r.bottom - (b.top + b.bottom) / 2) / r.height); };

const { paint, wear: dress, begin, lookOf } = drawings((part, on, now) => { const down = fingersOf(part); return on.look.frame(part, down, isStill(part), now) || down.length; }, part => drawnBy(part, named(part, 'lane') ? 'harmony-pad' : 'touch-pad', undefined, () => paint(part)));
const wear = dress;

function words(part, lane) {
  for (const a of AXES) {
    const range = named(part, a), text = range.dataset.text?.replace('{value}', range.value), said = a === 'y' && lane ? lane.textContent.trim() : text;
    property(part, `--${a}`, placeOf(range));
    write(named(part, `${a}-value`), said ?? range.value);
    if (said) set(range, 'aria-valuetext', said); else range.removeAttribute('aria-valuetext');
  }
  const seen = lanes.get(part);
  if (seen) seen.said = null; // the next sync() looks again: a reset can put the same values in as it saw last
}
function choose(part) {
  const on = part.hasAttribute('data-focus') ? laneAt(part, placeOf(named(part, 'y'))) : null;
  for (const lane of lanesOf(part)) lane.toggleAttribute('data-chosen', lane === on);
}
function mark(part, axis) {
  if (axis) set(part, 'data-focus', axis); else part.removeAttribute('data-focus');
  choose(part);
  paint(part);
}
function show(part, by) {
  const down = fingersOf(part), hit = new Set(down.map(f => f.lane)), marks = all(part, '[data-el="finger"]');
  marks.forEach((el, slot) => {
    const f = down.find(d => d.slot === slot);
    if (f) for (const a of AXES) property(el, `--${a}`, f[a]);
    el.toggleAttribute('data-down', !!f);
  });
  part.toggleAttribute('data-down', !!down.length);
  choose(part);
  if (by === 'app') hit.add(laneAt(part, placeOf(named(part, 'y')))), set(part, 'data-hit', 'app');
  else if (down.length) set(part, 'data-hit', 'hand'); else part.removeAttribute('data-hit');
  for (const lane of lanesOf(part)) if (hit.has(lane)) set(lane, 'data-hit', by === 'app' ? 'app' : 'hand'); else lane.removeAttribute('data-hit');
  paint(part);
}
const put = (part, places) => { for (const a of AXES) named(part, a).value = valueAt(named(part, a), places[a]); };

function tell(finger, phase, by, to) {
  const { part, slot } = finger, lane = laneAt(part, to.y), x = valueAt(named(part, 'x'), to.x), y = valueAt(named(part, 'y'), to.y);
  const detail = { phase, finger: slot, x, y, at: { ...to }, lane: laneValue(lane), crossed: !!lane && lane !== finger.lane, by, item: lane };
  if (!send(part, detail) && !isControlled(part)) return false;
  Object.assign(finger, to, { lane, by, turn: ++turns });
  if (isControlled(part)) return true;
  put(part, to);
  words(part, lane);
  show(part);
  lookOf(part)?.move?.(part, finger, detail, isStill(part));
  return true;
}
function down(id, part, by, to) {
  const taken = fingersOf(part).map(f => f.slot), slot = all(part, '[data-el="finger"]').findIndex((_, i) => !taken.includes(i));
  if (slot < 0 && (taken.length || all(part, '[data-el="finger"]').length)) return false;
  const finger = { part, id, slot: Math.max(0, slot), since: performance.now(), lane: null };
  fingers.set(id, finger);
  watch ||= requestAnimationFrame(gone);
  if (tell(finger, 'down', by, to)) return true;
  fingers.delete(id);
  return false;
}
function up(id) {
  const finger = fingers.get(id);
  if (!finger) return;
  fingers.delete(id);
  const { part, slot, lane, by } = finger, left = fingersOf(part).sort((a, b) => b.turn - a.turn)[0], home = part.dataset.release === 'home' && !left;
  const to = home ? { x: homeOf(named(part, 'x')), y: homeOf(named(part, 'y')) } : { x: (left ?? finger).x, y: (left ?? finger).y };
  const detail = { phase: 'up', finger: slot, x: valueAt(named(part, 'x'), to.x), y: valueAt(named(part, 'y'), to.y), at: to, lane: laneValue(lane), crossed: false, by, item: lane };
  const go = send(part, detail);
  if (isControlled(part)) return;
  if (go && (home || left)) { put(part, to); words(part, lanesOf(part).length ? laneAt(part, to.y) : null); }
  show(part);
  lookOf(part)?.move?.(part, finger, detail, isStill(part));
}
function gone() {
  watch = 0;
  for (const [id, { part }] of fingers) if (!globalThis[ROOTS].has(part.getRootNode()) || !part.isConnected) id === KEYS ? letGo() : up(id);
  if (fingers.size) watch = requestAnimationFrame(gone);
}
function place(part, x, y) {
  if (fingersOf(part).length) return;
  if (x === undefined) return show(part);
  named(part, 'x').value = x; named(part, 'y').value = y;
  words(part, laneAt(part, placeOf(named(part, 'y'))));
  show(part, 'app');
}

const under = e => {
  const r = named(partOf(e, PART), 'surface').getBoundingClientRect();
  return { x: clamp((e.clientX - r.left) / r.width), y: clamp(1 - (e.clientY - r.top) / r.height) };
};
const whereNow = part => fingers.get(KEYS)?.part === part ? { x: fingers.get(KEYS).x, y: fingers.get(KEYS).y } : { x: placeOf(named(part, 'x')), y: placeOf(named(part, 'y')) };
const byKeys = (part, by, to) => fingers.get(KEYS)?.part === part ? tell(fingers.get(KEYS), 'move', by, to) : (up(KEYS), down(KEYS, part, by, to));
function letGo() { clearTimeout(spoken); codes.clear(); up(KEYS); }
const lift = e => up(e.pointerId);
const axisOf = (e, part) => part && AXES.find(a => e.target === named(part, a));

define(PART, {
  strokes(part) { noThrow(part, '[data-el="surface"]'); },
  sync(part) {
    const ranges = AXES.map(a => named(part, a)), root = part.getRootNode();
    if (!named(part, 'surface') || ranges.includes(null)) return;
    begin(part);
    give(part, 'role', 'group');
    ranges.forEach((range, i) => {
      const label = named(part, `${AXES[i]}-label`);
      if (label && !range.hasAttribute('aria-label')) give(range, 'aria-labelledby', idOf(label, root));
      const out = named(part, `${AXES[i]}-value`);
      if (out) give(out, 'aria-live', 'off'); // the range says it: not a second time
    });
    give(ranges[1], 'aria-orientation', 'vertical');
    if (!ranges.some(r => r.getAttribute('tabindex') === '0') || ranges.every(r => r.getAttribute('tabindex') === '0')) ranges.forEach((r, i) => set(r, 'tabindex', i ? -1 : 0));
    const now = lanesOf(part), was = lanes.get(part), fresh = now.map(l => `${laneValue(l)} ${l.textContent} ${l.hasAttribute('data-wide')} ${l.dataset.at}`).join('|');
    const said = () => ranges.map(r => [r.value, r.min, r.max, r.dataset.text, r.getAttribute('aria-valuetext')].join(' ')).join('|');
    if (was?.fresh === fresh && was.list.every((l, i) => l === now[i])) {
      if (was.said !== said() && !fingersOf(part).length) { words(part, now.length ? laneAt(part, placeOf(ranges[1])) : null); was.said = said(); }
      return;
    }
    lanes.set(part, { fresh, list: now });
    places(ranges[1], now);
    const held = fingersOf(part);
    if (was && !offPart(part)) for (const f of held) { const lane = laneAt(part, f.y); if (laneValue(lane) !== laneValue(f.lane) || !f.lane) tell(f, 'move', 'app', { x: f.x, y: f.y }); else f.lane = lane; }
    if (!held.length) words(part, now.length ? laneAt(part, placeOf(ranges[1])) : null);
    show(part, !held.length && part.dataset.hit === 'app' ? 'app' : undefined);
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, PART), surface = part && named(part, 'surface');
      if (!surface?.contains(e.target) || e.button || offPart(part)) return;
      if (fingers.has(e.pointerId)) up(e.pointerId);
      if (!down(e.pointerId, part, 'hand', under(e))) return;
      try { surface.setPointerCapture(e.pointerId); } catch { /* an event that a script made has no pointer */ }
    },
    pointermove(e) {
      const finger = fingers.get(e.pointerId);
      if (!finger) return;
      if (!e.buttons || !finger.part.isConnected) return lift(e);
      const r = named(finger.part, 'surface').getBoundingClientRect();
      tell(finger, 'move', 'hand', { x: clamp((e.clientX - r.left) / r.width), y: clamp(1 - (e.clientY - r.top) / r.height) });
    },
    pointerup: lift,
    pointercancel: lift,
    lostpointercapture: lift,
    mousedown(e) {
      const part = partOf(e, PART);
      if (!part || e.button || offPart(part) || !named(part, 'surface')?.contains(e.target)) return;
      e.preventDefault();
      mark(part);
      tapped = true;
      AXES.map(a => named(part, a)).find(r => r.tabIndex === 0)?.focus({ preventScroll: true });
      tapped = false;
    },
    keydown(e) {
      const part = partOf(e, PART), axis = axisOf(e, part);
      if (!axis || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || offPart(part)) return;
      const to = whereNow(part), ways = { ArrowRight: ['x', 1], ArrowLeft: ['x', -1], ArrowUp: ['y', 1], ArrowDown: ['y', -1], PageUp: [axis, 10], PageDown: [axis, -10], Home: [axis, -Infinity], End: [axis, Infinity] }[e.key];
      mark(part, axis);
      if (!ways && e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (ways) {
        const [a, by] = ways, range = named(part, a), list = lanesOf(part), [min, max] = ends(range);
        if (a === 'y' && list.length) {
          const heights = list.map(l => middleOf(part, l)).sort((p, q) => p - q), at = heights.indexOf(middleOf(part, laneAt(part, to.y)));
          to.y = heights[Math.min(heights.length - 1, Math.max(0, at + (Math.abs(by) === 10 ? Math.sign(by) * 3 : by)))];
        } else if (Math.abs(by) === Infinity) to[a] = by > 0 ? 1 : 0;
        else to[a] = clamp(to[a] + (Math.abs(by) === 10 || e.shiftKey ? Math.sign(by) * Math.max(0.1, stepOf(range) / (max - min)) : by * stepOf(range) / (max - min)));
        if (range !== e.target) range.focus({ preventScroll: true }); // the axis that moves says its name and its value
      } else if (e.repeat || codes.has(e.code)) return;
      clearTimeout(spoken);
      if (byKeys(part, 'key', to)) codes.add(e.code);
    },
    keyup(e) { if (!codes.delete(e.code)) return; e.preventDefault(); if (!codes.size) letGo(); },
    input(e) {
      const part = partOf(e, PART), axis = axisOf(e, part);
      if (!axis || isControlled(part)) return;
      const range = e.target, was = whereNow(part), old = part.style.getPropertyValue(`--${axis}`), to = { ...was, [axis]: placeOf(range) };
      if (offPart(part) || !byKeys(part, 'click', to)) { range.value = valueAt(range, +old); return; }
      clearTimeout(spoken);
      spoken = setTimeout(() => { if (!codes.size) letGo(); }, SPOKEN); // a key that is held has the finger until it goes up
    },
    focusin(e) { const part = partOf(e, PART), axis = axisOf(e, part); if (!axis) return; for (const a of AXES) set(named(part, a), 'tabindex', a === axis ? 0 : -1); if (!tapped) mark(part, axis); },
    focusout(e) { const part = partOf(e, PART); if (!part || part.contains(e.relatedTarget)) return; mark(part); if (fingers.get(KEYS)?.part === part) letGo(); },
  },
});
return { isStill, lanesOf, fingersOf, wear, place };
})();
const $dial = (() => {
const { define, give, idOf, isControlled, isOff, named, partOf, send, set, write } = $core;
const { noThrow } = $strokes;

const PART = 'dial', ROOTS = Symbol.for('toolkit.lib.roots');
const WAY = 220, NUMBER_WAY = 400;     // px from one end to the other
const SLOP = 3;                        // px that a finger that taps may move
const ASIDE = 72, FINE = 0.2;          // px to the side that make a drag fine, and how much of it counts then
const COVER = 26;                      // px round the value where a finger is on it
const BESIDE = 96;                     // px that the words beside a finger need, from the middle of the part
const TWICE = 350, NEAR = 24;          // ms and px between two taps that are one double tap
const fingers = new Map(), taps = new WeakMap(), rolled = new WeakMap(), before = new WeakMap(), heard = new WeakSet(); // pointerId -> finger; part -> its last tap; part -> the rest of the wheel; part -> the value before one types; elements with a listener of their own
let own = false, tapped = false;       // a change that the library itself sends; a focus that comes from a tap

const inputOf = part => named(part, 'input');
const isNumber = input => input.type === 'number';
const clamp = v => Math.min(1, Math.max(0, v));
const ends = input => [+(input.min || 0), +(input.max || 100)];
const stepOf = input => { const [min, max] = ends(input); return input.step === 'any' ? (max - min) / 100 : +(input.step || 1); };
const placeOf = (input, value = input.value) => { const [min, max] = ends(input); return max > min ? clamp((value - min) / (max - min)) : 0; };
function near(input, value) {
  const [min, max] = ends(input), v = Math.min(max, Math.max(min, value));
  return input.step === 'any' ? v : Math.min(max, +(min + Math.round((v - min) / stepOf(input)) * stepOf(input)).toFixed(6));
}
const homeOf = input => { const [min, max] = ends(input), first = input.getAttribute('value'); return near(input, first === null || first === '' ? (min + max) / 2 : +first); };
const isMounted = part => globalThis[ROOTS]?.has(part.getRootNode());
const isTyping = part => part.hasAttribute('data-typing');
const offPart = part => isOff(part) || !inputOf(part) || isOff(inputOf(part));

function show(part) {
  const input = inputOf(part), out = named(part, 'value'), at = String(+placeOf(input).toFixed(5));
  if (part.style.getPropertyValue('--at') !== at) part.style.setProperty('--at', at);
  if (part.dataset.text) out ? write(out, part.dataset.text.replace('{value}', input.value)) : set(input, 'aria-valuetext', part.dataset.text.replace('{value}', input.value));
  const words = out?.textContent.trim();
  if (words) set(input, 'aria-valuetext', words);
  if (part.hasAttribute('data-said')) say(part);
}
function change(part, value, by, fine = false) {
  const input = inputOf(part), to = near(input, value), was = by === 'type' || by === 'click' ? before.get(part) : +input.value;
  if (to === was) return false;
  if (!send(part, { value: to, at: placeOf(input, to), by, fine, item: input })) return false;
  input.value = to;
  before.set(part, to);
  show(part);
  return true;
}
function done(part) { own = true; try { inputOf(part).dispatchEvent(new Event('change', { bubbles: true })); } finally { own = false; } }
const once = (part, value, by) => { const other = change(part, value, by); if (other) done(part); return other; };

function placeOfValue(part) {
  const input = inputOf(part), r = (named(part, 'value') ?? input).getBoundingClientRect();
  return isNumber(input) ? { left: r.left, right: r.left + r.width * 0.62, top: r.top, bottom: r.bottom } : { left: r.left, right: r.right, top: r.top - COVER, bottom: r.bottom + COVER };
}
const say = part => set(part, 'data-said', named(part, 'value')?.textContent.trim() ?? inputOf(part).value);
function edgeOf(part) {
  for (let up = part.parentElement; up; up = up.parentElement) if (getComputedStyle(up).overflowX !== 'visible') return up.getBoundingClientRect().left;
  return 0;
}
function cover(part, f, e) {
  if (part.hasAttribute('data-said')) return;
  const { left, right, top, bottom } = f.words, over = e.pointerType !== 'mouse' && e.clientX > left && e.clientX < right && e.clientY > top && e.clientY < bottom;
  if (!over) return;
  part.toggleAttribute('data-right', (left + right) / 2 - BESIDE < edgeOf(part));
  say(part);
}
const isPlain = part => part.hasAttribute('data-plain');
const wayOf = (part, input) => {
  if (part.dataset.way === 'surface') return named(part, 'surface').getBoundingClientRect().height || WAY;
  const track = part.querySelector('[data-thumb]');
  return +part.dataset.way || (track ? named(part, 'surface').clientHeight - track.offsetHeight : 0) || (isNumber(input) ? NUMBER_WAY : WAY);
};
function lift(e, whole = true) {
  const f = fingers.get(e.pointerId);
  if (!f) return;
  fingers.delete(e.pointerId);
  const { part } = f;
  part.removeAttribute('data-down');
  part.removeAttribute('data-fine');
  part.removeAttribute('data-said');
  part.removeAttribute('data-right');
  if (f.told) done(part);
  if (f.moved || !whole || !part.isConnected || offPart(part)) return;
  if (isPlain(part)) return; // a tap changes nothing
  const last = taps.get(part), now = { at: e.timeStamp, x: e.clientX, y: e.clientY };
  if (last && now.at - last.at < TWICE && Math.hypot(now.x - last.x, now.y - last.y) < NEAR) { taps.delete(part); once(part, homeOf(inputOf(part)), 'home'); }
  else taps.set(part, now);
  if (isNumber(inputOf(part)) && !isControlled(part)) type(part);
}
function type(part) {
  const input = inputOf(part);
  input.focus({ preventScroll: true });
  input.select();
}
function typed(part) {
  const input = inputOf(part), text = input.value, was = before.get(part);
  if (text !== '' && +text !== was) { if (change(part, +text, 'type')) return true; }
  if (was !== undefined && input.value !== String(was)) input.value = was;
  show(part);
  return false;
}
function typedNow(e) {
  const part = partOf(e, PART);
  if (own || !part || e.target !== inputOf(part) || !isMounted(part) || isControlled(part)) return;
  if (offPart(part) || (isNumber(e.target) && !typed(part))) e.stopImmediatePropagation();
}
function wheel(e) {
  const part = partOf(e, PART), input = part && inputOf(part), root = part?.getRootNode();
  if (!input || e.ctrlKey || root.activeElement !== input || offPart(part) || !isMounted(part)) return;
  e.preventDefault();
  if (isTyping(part)) typed(part);
  const [min, max] = ends(input), notch = e.shiftKey ? stepOf(input) : Math.max(stepOf(input), (max - min) / 50), way = -(e.deltaY || e.deltaX) * (e.deltaMode ? 33 : 1) / 100;
  const sum = (rolled.get(part) ?? 0) + way * notch, steps = input.step === 'any' ? sum : Math.trunc(sum / stepOf(input)) * stepOf(input);
  rolled.set(part, sum - steps);
  if (steps) once(part, +input.value + steps, 'wheel');
}

define(PART, {
  strokes(part) { noThrow(part, '[data-el="surface"]'); },
  sync(part) {
    const input = inputOf(part), surface = named(part, 'surface'), label = named(part, 'label'), out = named(part, 'value');
    if (!input || !surface) return;
    if (label && !input.hasAttribute('aria-label') && !input.labels?.length) give(input, 'aria-labelledby', [label, named(part, 'unit')].filter(Boolean).map(el => idOf(el, part.getRootNode())).join(' '));
    if (out) give(out, 'aria-live', 'off'); // the input says it: not a second time
    if (!isNumber(input)) give(input, 'aria-orientation', 'vertical');
    if (!heard.has(surface)) { heard.add(surface); surface.addEventListener('wheel', wheel, { passive: false }); }
    if (!heard.has(input)) { heard.add(input); input.addEventListener('change', typedNow, true); }
    if (isTyping(part)) return;
    before.set(part, +input.value);
    show(part);
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, PART), surface = part && named(part, 'surface');
      if (!surface?.contains(e.target) || e.button || offPart(part)) return;
      const others = [...fingers].filter(([, f]) => f.part === part);
      if (others.length && !part.hasAttribute('data-last')) return;
      for (const [id, f] of others) { fingers.delete(id); if (f.told) done(part); }
      fingers.set(e.pointerId, { part, x: e.clientX, y: e.clientY, last: e.clientY, raw: null, way: 1, moved: false, told: false, words: placeOfValue(part) });
      if (!isControlled(part)) { set(part, 'data-down', ''); cover(part, fingers.get(e.pointerId), e); }
      try { surface.setPointerCapture(e.pointerId); } catch { /* an event that a script made has no pointer */ }
    },
    pointermove(e) {
      const f = fingers.get(e.pointerId);
      if (!f) return;
      const { part } = f, input = inputOf(part);
      if (!e.buttons || !part.isConnected || offPart(part)) return lift(e, false);
      if (!f.moved) {
        const slop = isPlain(part) ? 0 : SLOP;
        if (Math.hypot(e.clientX - f.x, e.clientY - f.y) <= slop) return;
        if (isTyping(part)) { if (typed(part)) done(part); input.blur(); }
        Object.assign(f, { moved: true, raw: placeOf(input), way: wayOf(part, input), last: f.y + Math.max(-slop, Math.min(slop, e.clientY - f.y)) });
      }
      const fine = !isPlain(part) && (e.shiftKey || Math.abs(e.clientX - f.x) > ASIDE);
      if (!isControlled(part)) part.toggleAttribute('data-fine', fine);
      f.raw += (f.last - e.clientY) / f.way * (fine ? FINE : 1);
      f.last = e.clientY;
      const [min, max] = ends(input), value = min + clamp(f.raw) * (max - min);
      if (change(part, value, 'hand', fine)) f.told = true;
      if (!isControlled(part)) cover(part, f, e);
    },
    pointerup: lift,
    pointercancel: e => lift(e, false),
    lostpointercapture: e => lift(e, false),
    mousedown(e) {
      const part = partOf(e, PART);
      if (!part || e.button || offPart(part) || !named(part, 'surface')?.contains(e.target)) return;
      e.preventDefault();
      part.removeAttribute('data-focus');
      tapped = true;
      if (!isNumber(inputOf(part))) inputOf(part).focus({ preventScroll: true });
      tapped = false;
    },
    keydown(e) {
      const part = partOf(e, PART), input = part && inputOf(part);
      if (!input || e.target !== input || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || offPart(part)) return;
      const number = isNumber(input), [min, max] = ends(input), step = stepOf(input), many = Math.max(step, (max - min) / 10);
      if (!number && !isControlled(part)) set(part, 'data-focus', '');
      if (number && e.key === 'Enter') { setTimeout(() => { if (!isTyping(part)) return; if (typed(part)) done(part); input.select(); }); return; }
      if (number && e.key === 'Escape') { if (input.value === String(before.get(part)) && input.validity.valid) return; e.preventDefault(); input.value = before.get(part); input.select(); return; }
      const by = { ArrowUp: step, ArrowDown: -step, PageUp: many, PageDown: -many, ...!number && { ArrowRight: step, ArrowLeft: -step, Home: -Infinity, End: Infinity, Delete: 0, Backspace: 0 } }[e.key];
      if (by === undefined) return;
      e.preventDefault();
      if (number) typed(part);
      const from = +input.value;
      once(part, by === 0 ? homeOf(input) : by === Infinity ? max : by === -Infinity ? min : from + (e.shiftKey && Math.abs(by) === step ? Math.sign(by) * many : by), 'key');
      if (number) input.select();
    },
    input(e) {
      const part = partOf(e, PART), input = part && inputOf(part);
      if (!input || e.target !== input || isNumber(input) || isControlled(part)) return;
      const to = +input.value, was = before.get(part);
      if (to === was) return;
      if (offPart(part) || !change(part, to, 'click')) { input.value = was; show(part); }
    },
    focusin(e) {
      const part = partOf(e, PART), input = part && inputOf(part);
      if (!input || e.target !== input) return;
      if (isNumber(input)) { before.set(part, +input.value); set(part, 'data-typing', ''); } else if (!tapped) set(part, 'data-focus', '');
    },
    focusout(e) {
      const part = partOf(e, PART), input = part && inputOf(part);
      if (!input || e.target !== input) return;
      part.removeAttribute('data-focus');
      if (!isNumber(input) || !isTyping(part)) return;
      if (!isControlled(part) && typed(part)) done(part);
      part.removeAttribute('data-typing');
    },
  },
});
return {  };
})();
const $meter = (() => {
const { define, give, isControlled, set } = $core;
const { still } = $frames;

const PART = 'meter', HOLD = 1000, FALL = 0.9; // ms that a peak stays; how much of the whole it falls in a second
const SAID = 1000, STILL = 200;                // ms between two notes for a screen reader; ms between two pictures with less motion
const seen = new Map();
const NONE = { value: 0 };                     // a level has its words with it
const louder = (a, b) => b.value >= a.value ? b : a;
const clamp = v => Math.min(1, Math.max(0, +v || 0));
let raf = 0;

function draw(part, m) {
  for (const [name, value] of [['level', m.now.value], ['peak', m.peak]]) {
    const text = value.toFixed(3);
    if (m[`${name}Was`] !== text) { m[`${name}Was`] = text; part.style.setProperty(`--${name}`, +text); }
  }
}
function say(part, m, now) {
  const { value, words } = m.top;
  m.said = now; m.told = value; m.top = NONE;
  set(part, 'aria-valuenow', Math.round(value * 100));
  if (words) set(part, 'aria-valuetext', words); else part.removeAttribute('aria-valuetext');
}
function frame(now) {
  raf = 0;
  for (const [part, m] of seen) {
    if (!part.isConnected) { m.top = m.last.value ? NONE : m.last; say(part, m, now); seen.delete(part); continue; } // it does not come back with an old level
    const calm = still(part), passed = Math.max(0, now - m.at) / 1000;
    if (calm && now - m.at < STILL && m.now.value) continue;
    m.at = now;
    m.now = m.high; m.high = m.last; m.top = louder(m.top, m.now);
    const { value } = m.now;
    if (value >= m.peak) { m.peak = value; m.held = now; }
    else if (now - m.held > HOLD) m.peak = calm ? value : Math.max(value, m.peak - FALL * passed);
    draw(part, m);
    if (now - m.said > SAID) say(part, m, now);
    if (!value && !m.high.value && !m.peak && !m.told) seen.delete(part);
  }
  if (seen.size) raf = requestAnimationFrame(frame);
}
function level(part, value, words) {
  if (isControlled(part)) return;
  const v = clamp(value);
  let m = seen.get(part);
  if (!m) { if (!v) return; seen.set(part, m = { now: NONE, last: NONE, high: NONE, top: NONE, peak: 0, held: 0, at: performance.now(), said: -SAID, told: 0 }); }
  m.last = { value: v, words };
  m.high = louder(m.high, m.last);
  raf ||= requestAnimationFrame(frame);
}

define(PART, {
  sync(part) {
    give(part, 'role', 'meter');
    give(part, 'aria-valuemin', 0);
    give(part, 'aria-valuemax', 100);
    give(part, 'aria-valuenow', 0);
  },
});
return { level };
})();
const $step_grid = (() => {
const { all, define, give, isControlled, isOff, named, partOf, rove, send, set } = $core;
const { noThrow } = $strokes;

const PART = 'step-grid', STEP = '[data-el="step"]', ROW = '[data-el="row"]';
const REACH = 12;      // px between two looks at the way of a finger: under a half of the smallest step, so a fast stroke leaves none out
const CLICK = 700;     // ms: the click that comes after a touch
const strokes = new Map(), taps = new WeakMap(), given = new WeakMap(), played = new WeakMap(); // pointerId -> stroke; step -> its last touch; step -> the name that the library gave it; part -> the steps that play now

const rowsOf = part => all(part, ROW), stepsOf = row => all(row, STEP);
const isOn = step => step.getAttribute('aria-pressed') === 'true';
const property = (el, name, value) => { if (el.style.getPropertyValue(name) !== String(value)) el.style.setProperty(name, value); };
const offStep = (part, step) => isOff(part) || isOff(step);

function put(part, step, on, by) {
  if (isOn(step) === on || offStep(part, step)) return;
  const rows = rowsOf(part), at = rows.findIndex(r => r.contains(step)), row = rows[at];
  if (send(part, { on, row: at, step: stepsOf(row).indexOf(step), value: row.dataset.value ?? named(row, 'name')?.textContent.trim(), by, item: step })) set(step, 'aria-pressed', on);
}
function now(part, step) {
  const next = step === null || step === undefined ? [] : rowsOf(part).map(row => stepsOf(row)[step]).filter(Boolean), was = played.get(part) ?? all(part, '[data-now]');
  for (const el of was) if (!next.includes(el)) el.removeAttribute('data-now');
  for (const el of next) set(el, 'data-now', '');
  played.set(part, next);
}

const isHeld = step => [...strokes.values()].some(s => s.over === step);
function over(stroke, step) {
  const was = stroke.over;
  if (was === step) return;
  stroke.over = step;
  if (isControlled(stroke.part)) return;
  if (was && !isHeld(was)) was.removeAttribute('data-down');
  if (step && !offStep(stroke.part, step)) set(step, 'data-down', '');
}
function reach(stroke, root, x, y) {
  const step = root.elementFromPoint(x, y)?.closest(STEP) ?? null, own = step && stroke.part.contains(step) ? step : null;
  if (own === stroke.over) return;
  over(stroke, own);
  if (!own || stroke.done.has(own)) return;
  stroke.done.add(own);
  put(stroke.part, own, stroke.on, 'draw');
}
function lift(e) {
  const stroke = strokes.get(e.pointerId);
  if (!stroke) return;
  taps.set(stroke.first, e.timeStamp);
  strokes.delete(e.pointerId);
  over(stroke, null);
}

define(PART, {
  strokes(part) { noThrow(part, STEP); },
  sync(part) {
    const rows = rowsOf(part), lists = rows.map(stepsOf), steps = lists.flat(), beat = +part.dataset.beat || 4, words = part.dataset.text ?? '{row} {step}';
    give(part, 'role', 'group');
    property(part, '--steps', Math.max(1, ...lists.map(l => l.length)));
    property(part, '--rows', rows.length || 1);
    rove(steps, steps.find(s => s.getAttribute('tabindex') === '0'));
    rows.forEach((row, r) => {
      const name = named(row, 'name');
      if (name) give(name, 'aria-hidden', true);
      lists[r].forEach((step, i) => {
        give(step, 'aria-pressed', false);
        step.toggleAttribute('data-first', i % beat === 0);
        if (step.hasAttribute('aria-label') && step.getAttribute('aria-label') !== given.get(step)) return;
        const label = words.replace('{row}', name?.textContent.trim() ?? '').replace('{step}', step.dataset.name ?? i + 1).trim();
        given.set(step, label);
        set(step, 'aria-label', label);
      });
    });
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, PART), step = part && e.target.closest(STEP);
      if (!step || e.button || offStep(part, step)) return;
      const stroke = { part, first: step, on: !isOn(step), done: new Set([step]), over: null, x: e.clientX, y: e.clientY };
      strokes.set(e.pointerId, stroke);
      over(stroke, step);
      put(part, step, stroke.on, 'hand');
    },
    pointermove(e, root) {
      const stroke = strokes.get(e.pointerId);
      if (!stroke) return;
      if (!e.buttons || !stroke.part.isConnected) return lift(e); // the mouse was let go outside the window
      const way = e.getCoalescedEvents?.() ?? [];
      for (const p of way.length ? way : [e]) {
        const { x, y } = stroke, n = Math.max(1, Math.ceil(Math.hypot(p.clientX - x, p.clientY - y) / REACH));
        for (let i = 1; i <= n; i++) reach(stroke, root, x + (p.clientX - x) * i / n, y + (p.clientY - y) * i / n);
        stroke.x = p.clientX; stroke.y = p.clientY;
      }
    },
    pointerup: lift,
    pointercancel: lift,
    click(e) {
      const part = partOf(e, PART), step = part && e.target.closest(STEP);
      if (!step) return;
      const last = taps.get(step);
      taps.delete(step);
      if (last === undefined || e.timeStamp - last > CLICK) put(part, step, !isOn(step), 'click');
    },
    keydown(e) {
      const part = partOf(e, PART), step = part && e.target.closest(STEP);
      if (!step || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault(); // no click after it
        if (!e.repeat) put(part, step, !isOn(step), 'key');
        return;
      }
      const lists = rowsOf(part).map(stepsOf), r = lists.findIndex(l => l.includes(step)), i = lists[r].indexOf(step), next = getComputedStyle(part).direction === 'rtl' ? -1 : 1;
      const [dr, di] = { ArrowRight: [0, next], ArrowLeft: [0, -next], ArrowUp: [-1, 0], ArrowDown: [1, 0], Home: [0, -Infinity], End: [0, Infinity] }[e.key] ?? [];
      if (dr === undefined) return;
      e.preventDefault();
      let to = null;
      if (di && !Number.isFinite(di)) to = (di < 0 ? lists[r] : [...lists[r]].reverse()).find(s => !isOff(s));
      else for (let a = r + dr, b = i + di; !to && lists[a] && b >= 0 && b < lists[a].length; a += dr, b += di) if (!isOff(lists[a][b])) to = lists[a][b];
      if (!to || to === step) return;
      to.focus();
      if (e.shiftKey && !(di && !Number.isFinite(di))) put(part, to, isOn(step), 'key');
    },
    keyup(e) { if (e.key === ' ' && partOf(e, PART) && e.target.closest(STEP)) e.preventDefault(); },
    focusin(e) { const part = partOf(e, PART), step = part && e.target.closest(STEP); if (step && step.getAttribute('tabindex') !== '0') rove(all(part, STEP), step); },
  },
});
return { now };
})();
const $queued_switch = (() => {
const { all, define, give, idOf, isControlled, isOff, named, partOf, send, set, write } = $core;

const PART = 'queued-switch', ITEM = '[data-el="channel"]';
const switchOf = item => named(item, 'switch'), isOn = item => switchOf(item)?.getAttribute('aria-checked') === 'true';
const valueOf = item => item.dataset.value ?? named(item, 'label')?.textContent.trim();
const waits = item => item.hasAttribute('data-waiting');

function say(part, item) {
  const words = (part.dataset.words ?? 'Off|On|Next bar').split('|');
  const state = named(item, 'state'), button = switchOf(item);
  write(state, words[waits(item) ? 2 : +isOn(item)]);
  if (state && button) waits(item) ? set(button, 'aria-describedby', idOf(state, part.getRootNode())) : button.removeAttribute('aria-describedby');
}
function wait(part, item, on) {
  if (on === null) item.removeAttribute('data-waiting'); else set(item, 'data-waiting', on ? 'on' : 'off');
  say(part, item);
}
function bar(within) {
  for (const part of within.matches?.(`[data-part="${PART}"]`) ? [within] : all(within, `[data-part="${PART}"]`)) for (const item of all(part, ITEM)) {
    if (!waits(item)) continue;
    const on = item.dataset.waiting === 'on', go = send(part, { phase: 'turn', on, value: valueOf(item), item });
    if (isControlled(part)) continue;
    if (go) set(switchOf(item), 'aria-checked', on);
    wait(part, item, null);
  }
}

define(PART, {
  sync(part, root = part.getRootNode()) {
    const items = all(part, ITEM);
    give(part, 'role', 'group');
    if (part.style.getPropertyValue('--items') !== String(items.length)) part.style.setProperty('--items', items.length);
    for (const item of items) {
      const button = switchOf(item), label = named(item, 'label'), words = named(item, 'words');
      if (!button) continue;
      give(button, 'role', 'switch');
      give(button, 'aria-checked', false);
      if (label && !button.hasAttribute('aria-label')) give(button, 'aria-labelledby', idOf(label, root));
      if (words) { give(words, 'role', 'status'); give(words, 'aria-atomic', true); }
      if (waits(item) && item.dataset.waiting === (isOn(item) ? 'on' : 'off')) item.removeAttribute('data-waiting');
      say(part, item);
    }
  },
  on: {
    click(e) {
      const part = partOf(e, PART), item = part && e.target.closest(ITEM);
      if (!item || !switchOf(item)?.contains(e.target) || isOff(part) || isOff(switchOf(item))) return;
      const back = waits(item), on = back ? isOn(item) : !isOn(item);
      if (send(part, { phase: back ? 'back' : 'wait', on, value: valueOf(item), item })) wait(part, item, back ? null : on);
    },
  },
});
return { bar };
})();
const $radar_ink = (() => {
const { TAU, disc, fill, line, spot } = $ink;

const plain = {
  frame(part, view, still, now, pen) {
    const [g, c] = pen(view);
    if (!g) return;
    const { radius: R, rings, marks } = view, x0 = view.left + view.centre, y0 = view.top + view.centre, way = t => t * TAU - TAU / 4, at = (t, r) => [x0 + Math.cos(way(t)) * r, y0 + Math.sin(way(t)) * r];
    line(g, c.line, c.thin, () => { for (const { radius } of rings) disc(g, x0, y0, radius); });
    line(g, c.quiet, c.thin, () => { for (const m of marks) if (m.on) { g.moveTo(x0, y0); g.lineTo(...at(m.at, R)); } });
    for (const { radius: r, dots } of rings) {
      const tail = Math.min(0.2, 34 / (TAU * r));
      line(g, c.quiet, 3, () => { for (const d of dots) { g.moveTo(...at(d.at - tail, r)); g.arc(x0, y0, r, way(d.at - tail), way(d.at)); } });
      for (const { at: t, level } of dots) {
        const [x, y] = at(t, r);
        fill(g, c.under, () => disc(g, x, y, 8.5));
        if (level) spot(g, c, x, y, 6); else fill(g, c.ink, () => disc(g, x, y, 6));
        if (level) { g.globalAlpha = Math.min(1, level * 2); line(g, c.edge, 2, () => disc(g, x, y, 11)); g.globalAlpha = 1; }
      }
    }
    fill(g, c.ink, () => disc(g, x0, y0, 2.5));
  },
};
return { plain };
})();
const $radar = (() => {
const { all, define, give, isControlled, isOff, named, partOf, rove, send, set } = $core;
const { noThrow } = $strokes;
const { redraws } = $ink;
const { plain } = $radar_ink;
const { still } = $frames;

const PART = 'radar', MARK = '[data-el="mark"]';
const RADIUS = 0.4, MIDDLE = 0.3; // of the smaller side: the outer ring; the middle, in which a tap does nothing
const looks = new WeakMap(), asks = new WeakMap();
const property = (el, name, value) => { if (el.style.getPropertyValue(name) !== String(value)) el.style.setProperty(name, value); };
const isOn = mark => mark.getAttribute('aria-pressed') === 'true';
const wrap = v => ((v % 1) + 1) % 1;

const isStill = still;
const marksOf = part => all(part, MARK);

function wear(part, look) { looks.set(part, look); return () => { if (looks.get(part) === look) looks.delete(part); }; }
function feed(part, ask) { asks.set(part, ask); }
const based = redraws((part, now) => draw(part, now));
function draw(part, now = performance.now()) {
  const look = looks.get(part), data = asks.get(part)?.();
  if (!data) return;
  if (look?.frame) look.frame(part, viewOf(part, data), still(part), now); else if (!look) based(part, PART, plain, now)?.(viewOf(part, data), still(part));
}
function viewOf(part, data) {
  const { w, h, rings, hits = [], time = 0, life = 1 } = data, side = Math.min(w, h), radius = side * RADIUS, rung = {}, struck = {};
  for (const { ring, dot, at } of hits) {
    const age = time - at;
    if (age < 0 || age >= life) continue;
    const level = 1 - age / life, one = `${ring}:${dot}`;
    rung[ring] = Math.max(rung[ring] || 0, level);
    struck[one] = Math.max(struck[one] || 0, level);
  }
  const marks = data.marks ?? marksOf(part).map(isOn);
  return { w, h, side, radius, left: (w - side) / 2, top: (h - side) / 2, centre: side / 2,
    marks: Array.from(marks, (on, i) => ({ at: i / marks.length, on: !!on })),
    rings: rings.map((dots, i) => ({ radius: radius * (i + 1) / rings.length, level: rung[i] || 0, dots: dots.map((at, j) => ({ at, level: struck[`${i}:${j}`] || 0 })) })) };
}

function turn(part, mark, by) {
  if (!mark || isOff(mark) || isOff(part)) return;
  const on = !isOn(mark), index = marksOf(part).indexOf(mark);
  if (send(part, { on, index, value: mark.getAttribute('value') || String(index), by, item: mark })) set(mark, 'aria-pressed', on);
}
function markAt(part, e) {
  const r = named(part, 'surface').getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, marks = marksOf(part);
  if (Math.hypot(x, y) < Math.min(r.width, r.height) * MIDDLE) return undefined;
  return marks[Math.round(wrap((Math.atan2(y, x) + Math.PI / 2) / (2 * Math.PI)) * marks.length) % marks.length];
}

const SLOP = 15; // px that a mouse may move in a tap: it gets its click after a drag too
const came = new WeakMap(); // part -> where the finger came down
const isPage = part => part.dataset.swipe === 'page';
const listens = part => named(part, 'surface')?.addEventListener('click', nothing), nothing = () => {};
const onSurface = (part, e) => !!part && !e.button && !!named(part, 'surface')?.contains(e.target);
const isTap = (part, e) => { const from = came.get(part); came.delete(part); return isPage(part) && onSurface(part, e) && !!from && Math.hypot(e.clientX - from.x, e.clientY - from.y) <= SLOP; };

define(PART, {
  strokes(part) { if (isPage(part)) listens(part); else noThrow(part, '[data-part="radar"]:not([data-swipe="page"]) [data-el="surface"]'); },
  sync(part) {
    const marks = marksOf(part);
    give(part, 'role', 'group');
    rove(marks, marks.find(m => m.getAttribute('tabindex') === '0'));
    marks.forEach((mark, i) => { give(mark, 'aria-pressed', 'false'); property(mark, '--turn', +(i / marks.length).toFixed(5)); });
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, PART);
      if (!onSurface(part, e)) return;
      if (isPage(part)) { came.set(part, { x: e.clientX, y: e.clientY }); listens(part); } else turn(part, markAt(part, e), 'hand');
    },
    click(e) { const part = partOf(e, PART); if (part) { if (isTap(part, e)) turn(part, markAt(part, e), 'hand'); else turn(part, e.target.closest(MARK), 'click'); } },
    keydown(e) {
      const part = partOf(e, PART), at = part && e.target.closest(MARK);
      if (!at || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Enter' && e.repeat) return e.preventDefault(); // a key that is held turns a mark one time
      const free = marksOf(part).filter(m => !isOff(m)), i = free.indexOf(at), to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: free.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      free.at(to % free.length)?.focus({ preventScroll: true });
    },
    focusin(e) { const part = partOf(e, PART), mark = part && e.target.closest(MARK); if (mark && !isControlled(part) && mark.getAttribute('tabindex') !== '0') rove(marksOf(part), mark); },
  },
});
return { isStill, marksOf, wear, feed, draw };
})();
const $bloom_ink = (() => {
const { disc, fill, line, spot } = $ink;

const plain = {
  frame(part, view, still, now, pen) {
    const [g, c] = pen(view);
    if (!g) return;
    const { h, head, y, lines, heights, stages, past, next, chosen } = view, own = k => chosen?.line === k;
    for (const { stage, from, to } of stages) if (stage === chosen?.stage) { g.fillStyle = c.soft; g.fillRect(from, 0, to - from, h); g.fillStyle = c.loud; g.fillRect(from + 2, h - 5, to - from - 4, 3); }
    g.fillStyle = c.line; for (const { from } of stages) g.fillRect(from - c.thin / 2, 0, c.thin, h);
    const way = (points, k) => () => points.forEach(([x, values], i) => g[i ? 'lineTo' : 'moveTo'](x, y(values[k])));
    for (let k = 0; k < lines; k++) { line(g, own(k) ? c.edge : c.quiet, own(k) ? 2.5 : 1.25, way(next, k)); if (own(k)) line(g, c.edge, 6, way(past, k)); line(g, own(k) ? c.loud : c.ink, own(k) ? 4 : 2.5, way(past, k)); }
    g.fillStyle = c.ink; g.fillRect(head - 0.75, 0, 1.5, h);
    for (let k = 0; k < lines; k++) { const v = y(heights[k]), r = own(k) ? 8 : 5.5; fill(g, c.under, () => disc(g, head, v, r + 2.5)); if (own(k)) spot(g, c, head, v, r); else fill(g, c.ink, () => disc(g, head, v, r)); }
  },
};
return { plain };
})();
const $bloom = (() => {
const { define, give, isControlled, isOff, named, partOf, send, set } = $core;
const { noThrow } = $strokes;
const { redraws } = $ink;
const { plain } = $bloom_ink;
const { still } = $frames;

const PART = 'bloom', AXES = ['stage', 'line'];
const ACROSS = 6, EDGE = 0.08, NEAR = 14, STEP = 3; // stages in view; the free part over and under the lines, of the height; px from a line to a finger; px between two samples of a line
const looks = new WeakMap(), asks = new WeakMap(), picked = new WeakMap();
const NONE = { stage: -1, line: -1 };

const isStill = still;
const chosenOf = part => !isControlled(part) && picked.get(part) || Object.fromEntries(AXES.map(a => [a, (named(part, a)?.value || 0) - 1]));

function geometry(data) {
  const turn = data.turn, span = ACROSS * data.length, head = data.w / 2, edge = data.h * EDGE, { w, h, low, high } = data;
  return { span, head, x: t => head + (t - turn) / span * w, time: x => turn + (x - head) / w * span, y: v => edge + (h - 2 * edge) * (high - v) / (high - low) };
}
const round = (n, of) => ((n % of) + of) % of;
function hit(part, x, y) {
  const data = asks.get(part)?.();
  if (!data) return NONE;
  const g = geometry(data), t = g.time(x), heights = data.at(t);
  let line = -1, near = NEAR;
  for (let k = 0; k < data.lines; k++) { const far = Math.abs(g.y(heights[k]) - y); if (far < near) { near = far; line = k; } }
  return { stage: round(Math.floor(t / data.length), data.stages), line };
}

function wear(part, look) { looks.set(part, look); return () => { if (looks.get(part) === look) looks.delete(part); }; }
function feed(part, ask) { asks.set(part, ask); }
const based = redraws((part, now) => draw(part, now));
function draw(part, now = performance.now()) {
  const look = looks.get(part), data = asks.get(part)?.();
  if (!data) return;
  if (look?.frame) look.frame(part, viewOf(part, data), still(part), now); else if (!look) based(part, PART, plain, now)?.(viewOf(part, data), still(part));
}
function viewOf(part, data) {
  const { w, h, turn, length, stages, lines } = data, { span, head, x, y } = geometry(data), heights = data.at(turn), chosen = data.chosen === undefined ? chosenOf(part) : data.chosen, seen = [], past = [], next = [[head, heights]];
  for (let n = Math.floor((turn - span / 2) / length); n * length <= turn + span / 2; n++) seen.push({ n, stage: round(n, stages), from: x(n * length), to: x((n + 1) * length) });
  const count = Math.max(2, Math.ceil(w / STEP));
  for (let i = 0; i <= count; i++) { const t = turn - span / 2 + span * i / count; (t < turn ? past : next).push([x(t), data.at(t)]); }
  past.push([head, heights]);
  return { w, h, head, y, lines, heights, stages: seen, past, next, chosen: chosen && chosen.stage >= 0 ? chosen : null };
}

function show(part) {
  const { stage, line } = chosenOf(part), data = asks.get(part)?.();
  AXES.forEach((axis, i) => {
    const range = named(part, axis), value = [stage, line][i] + 1;
    if (!range) return;
    set(range, 'min', 0);
    if (data) set(range, 'max', [data.stages, data.lines][i]);
    if (range.value !== String(value)) range.value = value;
    const words = value ? range.dataset.text?.replace('{value}', range.value).replace('{max}', range.max) : range.dataset.none;
    if (words) set(range, 'aria-valuetext', words); else range.removeAttribute('aria-valuetext');
  });
  const line_ = named(part, 'line');
  if (line_ && line_.disabled !== stage < 0) line_.disabled = stage < 0;
  stop(part);
}
function stop(part, to = AXES.map(a => named(part, a)).find(r => r?.getAttribute('tabindex') === '0' && !r.disabled) ?? named(part, 'stage')) {
  for (const a of AXES) { const range = named(part, a); if (range) set(range, 'tabindex', range === to ? 0 : -1); }
}
function choose(part, stage = -1, line = -1) {
  if (isControlled(part)) return;
  const data = asks.get(part)?.() ?? { stages: Infinity, lines: Infinity };
  picked.set(part, stage < 0 ? NONE : { stage: Math.min(stage, data.stages - 1), line: Math.min(line, data.lines - 1) });
  show(part);
}
function tell(part, { stage, line }, by, item) {
  if (isOff(part)) return show(part);
  const to = stage < 0 ? NONE : { stage, line };
  if (send(part, { ...to, by, item })) choose(part, to.stage, to.line);
  else if (!isControlled(part)) show(part); // a range that a screen reader moved goes back
}

const SLOP = 15; // px that a mouse may move in a tap: it gets its click after a drag too
const came = new WeakMap(); // part -> where the finger came down
const isPage = part => part.dataset.swipe === 'page';
const listens = part => named(part, 'surface')?.addEventListener('click', nothing), nothing = () => {};
const onSurface = (part, e) => !!part && !e.button && !!named(part, 'surface')?.contains(e.target);
const isTap = (part, e) => { const from = came.get(part); came.delete(part); return isPage(part) && onSurface(part, e) && !!from && Math.hypot(e.clientX - from.x, e.clientY - from.y) <= SLOP; };

const axisOf = (e, part) => part && AXES.find(a => e.target === named(part, a));
function touch(part, e) {
  if (!asks.has(part)) return;
  const surface = named(part, 'surface'), r = surface.getBoundingClientRect();
  tell(part, hit(part, e.clientX - r.left, e.clientY - r.top), 'hand', surface);
}
define(PART, {
  strokes(part) { if (isPage(part)) listens(part); else noThrow(part, '[data-part="bloom"]:not([data-swipe="page"]) [data-el="surface"]'); },
  sync(part) {
    give(part, 'role', 'group');
    if (!picked.has(part)) picked.set(part, chosenOf(part));
    show(part);
  },
  on: {
    pointerdown(e) {
      const part = partOf(e, PART);
      if (!onSurface(part, e)) return;
      if (isPage(part)) { came.set(part, { x: e.clientX, y: e.clientY }); listens(part); } else touch(part, e);
    },
    click(e) { const part = partOf(e, PART); if (part && isTap(part, e)) touch(part, e); },
    keydown(e) {
      const part = partOf(e, PART), axis = axisOf(e, part);
      if (!axis || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || isOff(part)) return;
      const way = { ArrowRight: ['stage', 1], ArrowLeft: ['stage', -1], ArrowUp: ['line', 1], ArrowDown: ['line', -1], Home: [axis, -Infinity], End: [axis, Infinity] }[e.key];
      if (!way) return;
      e.preventDefault();
      const [a, by] = way, now = chosenOf(part), last = named(part, a).max - 1, to = Math.min(last, Math.max(-1, now[a] + by));
      if (a === 'line' && now.stage < 0 || to === now[a]) return;
      tell(part, { ...now, [a]: to }, 'key', named(part, a));
      if (e.target !== named(part, a)) named(part, a).focus({ preventScroll: true }); // the range that moves says its name and its value
    },
    input(e) { const part = partOf(e, PART), axis = axisOf(e, part); if (axis) tell(part, { ...chosenOf(part), [axis]: e.target.value - 1 }, 'click', e.target); },
    focusin(e) { const part = partOf(e, PART), axis = axisOf(e, part); if (axis && !isControlled(part)) stop(part, e.target); },
  },
});
return { isStill, chosenOf, hit, wear, feed, draw, choose };
})();
const $strip_ink = (() => {
const { disc, fill, line, spot } = $ink;

const plain = {
  frame(part, view, still, now, pen) {
    const [g, c] = pen(view);
    if (!g) return;
    const { w, h, ticks, notes } = view, mid = h / 2, other = [...part.querySelectorAll('[data-el="note"]')].map(n => !!n.closest('[data-other]'));
    g.fillStyle = c.line; g.fillRect(0, mid - c.thin / 2, w, c.thin);
    for (const on of [false, true]) { g.fillStyle = on ? c.ink : c.quiet; for (const t of ticks) if (t.on === on) g.fillRect(t.x - 0.5, mid - (on ? 9 : 3), 1, on ? 18 : 6); }
    for (const { i, x } of notes) {
      fill(g, c.under, () => disc(g, x, mid, 9.5));
      if (other[i]) line(g, c.ink, 2.5, () => disc(g, x, mid, 6)); else spot(g, c, x, mid, 6.5);
    }
  },
};
return { plain };
})();
const $strip = (() => {
const { all, define, give, isControlled, write } = $core;
const { redraws } = $ink;
const { plain } = $strip_ink;
const { still } = $frames;

const PART = 'strip', NOTE = '[data-el="note"]';
const EDGE = 10, ROOM = 3; // px that stay free at both ends; how much the ruler goes past the lowest and the highest
const SAID = 1000;         // ms between two notes for a screen reader
const looks = new WeakMap(), asks = new WeakMap(), told = new WeakMap();

const isStill = still;
function wear(part, look) { looks.set(part, look); return () => { if (looks.get(part) === look) looks.delete(part); }; }
function feed(part, ask) { asks.set(part, ask); }
const based = redraws((part, now) => draw(part, now));
function draw(part, now = performance.now()) {
  const look = looks.get(part), data = asks.get(part)?.();
  if (!data) return;
  if (look?.frame) look.frame(part, viewOf(data), still(part), now); else if (!look) based(part, PART, plain, now)?.(viewOf(data), still(part));
  if (!isControlled(part)) say(part, data);
}
function viewOf({ w, h, low, high, notes, on }) {
  const from = Math.min(...notes, low) - ROOM, to = Math.max(...notes, high) + ROOM, x = v => EDGE + (w - 2 * EDGE) * (v - from) / (to - from), ticks = [];
  for (let step = Math.ceil(from); step <= to; step++) ticks.push({ step, x: x(step), on: !!on?.(step) });
  return { w, h, ticks, notes: notes.map((value, i) => ({ value, i, x: x(value) })) };
}

function say(part, { notes, name }) {
  const was = told.get(part) ?? { steps: null, timer: 0 }, steps = notes.map(Math.round).join();
  told.set(part, was);
  if (!name || was.steps === steps || was.timer) return;
  was.steps = steps;
  all(part, NOTE).forEach((el, i) => { spell(el, notes[i] === undefined ? '' : name(Math.round(notes[i]))); });
  was.timer = setTimeout(() => { was.timer = 0; const data = part.isConnected && asks.get(part)?.(); if (data && !isControlled(part)) say(part, data); }, SAID);
}
const spell = (el, text) => { if (el.firstChild) write(el, text); else el.textContent = text; };

define(PART, { sync(part) { give(part, 'role', 'group'); } });
return { isStill, wear, feed, draw };
})();
const $sphere_ink = (() => {
const { disc, fill, line, spot } = $ink;

const plain = {
  frame(part, b, still, now, inks) {
    const { g, R } = b, c = inks(), shape = (g, x, y, r, i) => b.form(g, i, x, y, r * 1.2 + 0.6, b.kindOf(i));
    fill(g, c.soft, () => disc(g, 0, 0, R * 1.03)); line(g, c.line, Math.max(1, c.thin), () => disc(g, 0, 0, R * 1.03));
    const arcs = front => { if (b.links.length) line(g, front ? c.ink : c.quiet, front ? 1.75 : 1, () => { for (const l of b.links) b.bow(g, l, front); }); };
    g.globalAlpha = 0.5; arcs(false);
    b.dots(g, { front: false, pick: i => b.named[i], shape, paint(g, group, alpha) { g.globalAlpha = Math.min(1, alpha * 2.4); g.fillStyle = c.quiet; g.fill(); } });
    g.globalAlpha = 0.45 * b.hush; line(g, c.quiet, 1, () => b.quiet(g, true));
    b.dust(g, { colour: () => c.quiet, alpha: a => Math.max(0.3, a) });
    g.globalAlpha = 1; arcs(true);
    b.dots(g, { back: false, pick: i => b.named[i] && i !== b.chosen, shape, paint(g, group, alpha) { g.globalAlpha = Math.min(1, alpha * 1.4); g.fillStyle = b.hue(group); g.fill(); } });
    g.globalAlpha = 1;
    if (b.chosen >= 0 && b.z[b.chosen] > -0.05) {
      const x = b.x[b.chosen], y = b.y[b.chosen], r = b.r[b.chosen] * 1.2 + 4;
      for (const ring of b.rings) { g.globalAlpha = ring.alpha; line(g, c.edge, 1, () => disc(g, x, y, ring.r)); }
      g.globalAlpha = 1; fill(g, c.under, () => disc(g, x, y, r + 3)); spot(g, c, x, y, r);
    }
  },
};
return { plain };
})();
const $sphere = (() => {
const { all, define, give, idOf, isControlled, isOff, named, partOf, send, set, write } = $core;
const { noThrow } = $strokes;
const { drawnBy, hears, inksOf } = $ink;
const { plain } = $sphere_ink;
const { drawings, still } = $frames;

const PART = 'sphere', TAU = Math.PI * 2, GOLD = 2.39996;
const SLOP = 7, REACH = 22, HELD = 80; // px that a tap may move; px round a point that take a tap; ms after which a finger that rests throws nothing
const NAMES = 8, NEAR = 9, LINKS = 90, STEPS = 14; // names at rest, and beside a chosen point; its links that are drawn; the pieces of one link
const FLIGHT = 2200, HOP = 700, GROW = 1300, AFTER = 22, RING = 3600, SHOW = 3400; // ms: to a chosen point, to one of the arrows, a link, from link to link, a ring, the first show
const ARC = 1100, PIECES = 16, LIFT = 0.14, ARCS = [400, 200, 120, 60], BESIDE = 6, FIRST = 3, SLOWLY = 80; // ms that an arc grows, its pieces, how high its middle is; how many quiet ones are drawn; names beside a point with arcs; the arcs that have their names and words before all others; ms from picture to picture of a ball in a corner
const LOW = 0.6, HIGH = 3.4, FRONT = [0, 0.06, 1], BINS = 64;
const WORDS = { lang: 'en', point: '{name}, {group}, {links}', link: '{name}, {group}, {word}', note: '{group}, {links}', states: {}, links: { one: '1 link', other: '{n} links' }, linked: 'Linked to {name}', groups: 'Groups' };

const worlds = new WeakMap(), hands = new Map(); // part -> its world; pointerId -> { part, x, y, … }
let tapped = false, ids = 0;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, out = t => 1 - (1 - t) ** 3;
const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '');

const times = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(c => c / l); };
const axis = (x, y, z, by) => { const s = Math.sin(by / 2); return [x * s, y * s, z * s, Math.cos(by / 2)]; };
function slerp(a, b, t) {
  let d = a.reduce((n, v, i) => n + v * b[i], 0);
  if (d < 0) { b = b.map(v => -v); d = -d; }
  if (d > 0.9995) return norm(a.map((v, i) => v + (b[i] - v) * t));
  const w = Math.acos(d), p = Math.sin((1 - t) * w) / Math.sin(w), q = Math.sin(t * w) / Math.sin(w);
  return a.map((v, i) => v * p + b[i] * q);
}
function matrix(w) { // of the ball as it lies now: m · point = where it is on the screen, z to the eye
  const [x, y, z, s] = w.q, m = w.ball.m;
  m[0] = 1 - 2 * (y * y + z * z); m[1] = 2 * (x * y - z * s); m[2] = 2 * (x * z + y * s);
  m[3] = 2 * (x * y + z * s); m[4] = 1 - 2 * (x * x + z * z); m[5] = 2 * (y * z - x * s);
  m[6] = 2 * (x * z - y * s); m[7] = 2 * (y * z + x * s); m[8] = 1 - 2 * (x * x + y * y);
}
function facing(w, i) {
  matrix(w); // a choice can come before the first frame
  const { m } = w.ball, [a, b, c] = [0, 1, 2].map(k => w.at[3 * i + k]), from = [0, 3, 6].map(k => m[k] * a + m[k + 1] * b + m[k + 2] * c), to = norm(FRONT);
  const turn = [from[1] * to[2] - from[2] * to[1], from[2] * to[0] - from[0] * to[2], from[0] * to[1] - from[1] * to[0], 1 + from[0] * to[0] + from[1] * to[1] + from[2] * to[2]];
  return norm(times(turn[3] < 1e-4 ? [0, 1, 0, 0] : norm(turn), w.q));
}

function chance(text) { // numbers from a text
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
function lay(w) {
  const G = w.groups.length, count = new Float32Array(G);
  for (const g of w.group) count[g]++;
  const most = Math.max(1, ...count);
  for (let i = 0; i < w.n; i++) {
    const g = w.group[i], y = 1 - 2 * (g + 0.5) / G, r = Math.sqrt(1 - y * y), rnd = chance(String(w.points[i].id)), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd());
    const far = (0.15 + 0.34 * Math.sqrt(count[g] / most)) / (1 + w.degree[i] / 110);
    w.at.set(norm([Math.cos(g * GOLD) * r + gauss() * far, y + gauss() * far, Math.sin(g * GOLD) * r + gauss() * far]), 3 * i);
    w.late[i] = rnd();
  }
}

function arcOf(w, i, j) {
  const [ax, ay, az] = w.at.subarray(3 * i, 3 * i + 3), [bx, by, bz] = w.at.subarray(3 * j, 3 * j + 3), a = Math.acos(clamp(ax * bx + ay * by + az * bz, -1, 1)), s = Math.sin(a), line = new Float32Array(3 * PIECES + 3);
  for (let k = 0; k <= PIECES; k++) { const t = k / PIECES, p = s < 1e-4 ? 1 - t : Math.sin((1 - t) * a) / s, q = s < 1e-4 ? t : Math.sin(t * a) / s, l = 1 + LIFT * Math.sin(Math.PI * t) * Math.min(1, a); line.set([(ax * p + bx * q) * l, (ay * p + by * q) * l, (az * p + bz * q) * l], 3 * k); }
  return line;
}

const STATES = ['full', 'ring', 'dashed', 'hole'];
function fill(part, { points, links = [], groups: list = [], words = {}, scale = '' }) {
  const was = worlds.get(part), n = points.length, index = new Map(points.map((p, i) => [p.id, i])), groups = list.map(g => ({ ...g }));
  for (const { group } of points) if (!groups.some(g => g.id === group)) groups.push({ id: group, name: String(group) });
  const F = k => new Float32Array(n * k), w = {
    part, points, n, index, groups, words: { ...WORDS, ...words }, at: F(3), size: F(1), state: new Uint8Array(n), late: F(1), degree: F(1), wide: F(1), high: 16, near: new Uint8Array(n), group: Uint8Array.from(points, p => groups.findIndex(g => g.id === p.group)),
    ties: points.map(() => []), off: new Set(groups.flatMap((g, i) => was?.groups[[...was.off].find(o => was.groups[o].id === g.id)] ? [i] : [])),
    q: was?.q ?? norm([0.12, -0.3, 0, 1]), v: [0, 0], zoom: was?.zoom ?? 1, goal: was?.goal ?? 1, back: 1, flight: null, chosen: -1, active: -1, since: 0, dim: 0, opened: was?.opened ?? null, last: 0, W: 0, H: 0, rest: was?.rest ?? false, inView: seen.get(part) ?? false, most: was?.most ?? true, slow: 0, cost: 0, frames: 0, tied: [], tags: new Map(), gone: new Map(), ends: new Map(), leapt: false, open: null, sides: new Map(), shown: [], arcs: [], over: -1, tip: null, plates: new Map(), wides: new Map(), spot: spots.get(part) ?? null,
  };
  const pairs = new Map();
  for (const [a, b, weight = 1, word = ''] of links) {
    const i = index.get(a), j = index.get(b), key = Math.min(i, j) * n + Math.max(i, j), had = pairs.get(key);
    if (i === undefined || j === undefined || i === j) continue;
    if (!had) pairs.set(key, { i, j, weight, words: word ? [word] : [] });
    else { if (word && !had.words.includes(word)) had.words[weight > had.weight ? 'unshift' : 'push'](word); had.weight = Math.max(had.weight, weight); }
  }
  const linked = [...pairs.values()].map(p => ({ ...p, word: p.words.join(', ') }));
  for (const { i, j, weight, word } of linked) { w.ties[i].push({ to: j, weight, word }); w.ties[j].push({ to: i, weight, word }); }
  for (const [i, t] of w.ties.entries()) { t.sort((a, b) => b.weight - a.weight || a.to - b.to); w.degree[i] = t.length; }
  const amounts = points.flatMap(p => p.named && p.size > 0 ? [Math.log(p.size)] : []), least = amounts.reduce((a, b) => Math.min(a, b), Infinity), most = amounts.reduce((a, b) => Math.max(a, b), -Infinity);
  const large = (p, i) => scale === 'log' ? 1.5 + 4.5 * (p.size > 0 ? most > least ? (Math.log(p.size) - least) / (most - least) : 0.5 : 0) : Math.min(6, 1.15 + Math.sqrt(p.size ?? w.degree[i]) * 0.4);
  points.forEach((p, i) => { const state = p.named ? Math.max(0, STATES.indexOf(p.state)) : 0; w.state[i] = state; w.size[i] = p.named ? Math.max(large(p, i), state && 4) : 0.95; });
  w.named = points.flatMap((p, i) => p.named ? [i] : []).sort((a, b) => w.size[b] - w.size[a] || w.degree[b] - w.degree[a] || a - b);
  w.ball = ball(w);
  worlds.set(part, w);
  lay(w);
  w.arched = part.hasAttribute('data-arcs');
  if (w.arched) w.arcs = linked.filter(l => l.word).sort((a, b) => b.weight - a.weight).slice(0, ARCS[0]).map(({ i, j, weight }) => ({ i, j, weight, line: arcOf(w, i, j), lit: false }));
  part.removeAttribute('data-over');
  dressed(w, was);
  eyes.observe(part);
  if (!lookOf(part)) dress(part, OPEN);
  const again = i => i >= 0 ? index.get(was.points[i].id) : undefined, kept = again(was?.chosen), at = again(was?.active);
  if (was?.chosen >= 0) { w.title = was.title; w.note = was.note; w.back = was.back; w.chosen = 0; if (kept === undefined) unchoose(w); }
  if (kept !== undefined) { choose(w, kept, !!was.flight && at === kept); w.since = was.since; } else listed(w);
  if (at !== undefined && at !== kept && w.list?.includes(at)) { w.active = at; here(w); if (was.flight) flyTo(w, at, HOP); }
  paint(part);
}
function dressed(w, was) {
  const { part } = w, box = named(part, 'groups');
  if (was) named(part, 'names').replaceChildren();
  if (box) {
    give(box, 'role', 'group'); set(box, 'aria-label', w.words.groups);
    box.replaceChildren(...w.groups.map((g, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.group = g.id; b.dataset.role = w.ball.role(i); b.setAttribute('aria-pressed', !w.off.has(i)); b.append(document.createElement('i'), Object.assign(document.createElement('span'), { textContent: g.name })); return b; }));
  }
}

const linksOf = (w, i) => said(w.words.links[(w.plural ??= new Intl.PluralRules(w.words.lang)).select(w.degree[i])] ?? w.words.links.other, { n: w.degree[i] });
const wordsOf = (w, i) => ({ name: w.points[i].name, group: w.groups[w.group[i]].name, links: linksOf(w, i) }), withState = (w, i, text) => { const state = w.words.states?.[STATES[w.state[i]]]; return state ? `${text}, ${state}` : text; };
const isIn = (w, i) => !w.off.has(w.group[i]);
function tied(w) { w.near.fill(0); w.tied = w.chosen < 0 ? [] : w.ties[w.chosen].filter(t => isIn(w, t.to)).slice(0, LINKS); if (w.chosen >= 0) w.near[w.chosen] = 1; for (const t of w.tied) w.near[t.to] = 1; const to = w.tied.map(t => t.to); w.firsts = [...to.filter(i => w.ball.named[i]), ...to.filter(i => !w.ball.named[i])]; }
function listed(w) {
  const list = named(w.part, 'list'), { words } = w;
  if (!list) return;
  const option = (i, text) => { const li = document.createElement('li'); li.id = `${w.key ??= `sphere-${++ids}`}-${i}`; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', i === w.chosen); li.dataset.id = i; li.textContent = text; return li; };
  give(list, 'role', 'listbox'); give(list, 'tabindex', 0);
  set(list, 'aria-label', w.chosen < 0 ? w.part.getAttribute('aria-label') ?? '' : said(words.linked, wordsOf(w, w.chosen)));
  w.list = w.chosen < 0 ? w.named.filter(i => isIn(w, i)) : [w.chosen, ...w.tied.map(t => t.to)];
  const word = new Map(w.chosen < 0 ? [] : w.tied.map(t => [t.to, t.word]));
  list.replaceChildren(...w.list.map(i => { const by = { ...wordsOf(w, i), word: word.get(i) }; return option(i, withState(w, i, said(by.word ? words.link : words.point, by))); }));
  if (!w.list.includes(w.active)) w.active = w.chosen;
  here(w);
}
function here(w) {
  const list = named(w.part, 'list'), at = w.list.indexOf(w.active);
  if (at < 0) list.removeAttribute('aria-activedescendant'); else { set(list, 'aria-activedescendant', list.children[at].id); list.scrollTop = at * 20; }
}

const flyTo = (w, i, long) => { w.v = [0, 0]; w.flight = { from: w.q, to: facing(w, i), long, at: null }; };
function choose(w, i, fly = true) {
  if (w.chosen < 0) { w.back = w.goal; w.title = named(w.part, 'title')?.textContent; w.note = named(w.part, 'note')?.textContent; }
  w.chosen = w.active = i; w.since = null; tied(w);
  set(w.part, 'data-chosen', w.points[i].id);
  write(named(w.part, 'title'), w.points[i].name); write(named(w.part, 'note'), withState(w, i, said(w.words.note, wordsOf(w, i))));
  if (fly) { flyTo(w, i, FLIGHT); w.goal = w.W < 600 ? clamp(w.goal, 1, 1.15) : Math.max(w.goal, 1.25); }
  listed(w); paint(w.part);
}
function unchoose(w) {
  write(named(w.part, 'title'), w.title); write(named(w.part, 'note'), w.note);
  w.chosen = -1; tied(w); w.goal = w.back; w.part.removeAttribute('data-chosen');
  listed(w); paint(w.part);
}
const ask = (w, i, by) => {
  if (i === w.chosen) return back(w, by);
  const point = w.points[i];
  if (!send(w.part, { phase: 'choose', id: point.id, point, by })) return;
  const now = worlds.get(w.part), at = now.index.get(point.id);
  if (at !== undefined) choose(now, at);
};
const back = (w, by) => { if (w.chosen < 0 || !send(w.part, { phase: 'back', id: null, point: w.points[w.chosen], by })) return; const now = worlds.get(w.part); if (now.chosen >= 0) unchoose(now); };
function go(w, i, long = HOP) { hover(w.part, -1); w.active = i; here(w); if (i >= 0) flyTo(w, i, long); paint(w.part); }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('sphere: fill() comes first'); return w; };
const of = (w, id) => { const i = w.index.get(id); if (i === undefined) throw new Error(`sphere: no point ${id}`); return i; };
function select(part, id) { const w = worldOf(part); if (id === null) { if (w.chosen >= 0) unchoose(w); return; } const i = of(w, id); if (w.off.delete(w.group[i])) pressed(w); choose(w, i); }
function focus(part, id) { const w = worldOf(part); go(w, of(w, id), FLIGHT); }
const pressed = w => all(named(w.part, 'groups') ?? w.part, 'button[data-group]').forEach((b, i) => set(b, 'aria-pressed', !w.off.has(i)));
function groups(part, ids) {
  const w = worldOf(part), on = ids && new Set(ids);
  w.off = new Set(w.groups.flatMap((g, i) => on && !on.has(g.id) ? [i] : []));
  pressed(w);
  if (w.chosen >= 0 && !isIn(w, w.chosen)) unchoose(w); else tied(w);
  listed(w); paint(part);
}
const chosen = part => { const w = worldOf(part); return w.chosen < 0 ? null : w.points[w.chosen].id; };

function ball(w) {
  const { n } = w, F = () => new Float32Array(n), v = new Float32Array(3), o = {
    g: null, W: 0, H: 0, k: 1, R: 0, zoom: 1, dim: 0, born: 1, slow: 0, still: false, held: false, m: new Float32Array(9), n, x: F(), y: F(), z: F(), r: F(), alpha: F(), group: w.group, groups: w.groups, near: w.near, state: w.state, cx: 0, cy: 0, small: 0, hush: 1, order: new Uint32Array(n), count: 0, first: 0, chosen: -1, active: -1, links: [], rings: [], sheets: {}, named: Uint8Array.from(w.points, p => +!!p.named), v,
    ink: name => o.inks[name] ??= o.style.getPropertyValue(name).trim(), role: g => w.groups[g].role ?? g % 6 + 1, hue: g => o.ink(`--r${o.role(g)}`), rgb: name => parts(o.ink(name)), word: colour => { const [a, b, c] = parts(colour); return c << 16 | b << 8 | a; }, map: (...a) => map(w, ...a), make: (id, work) => make(w, id, work),
    placeOf: i => w.at.subarray(3 * i, 3 * i + 3),
    bright: i => w.chosen < 0 || w.near[i] === 1,
    turn(x, y, z) { const { m } = o; v[0] = m[0] * x + m[1] * y + m[2] * z; v[1] = m[3] * x + m[4] * y + m[5] * z; v[2] = m[6] * x + m[7] * y + m[8] * z; return v; },
    dots(g, { shape = (g, x, y, r) => { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); }, paint, pick = null, back: behind = true, front = true }) {
      const { order, count, first, x, y, r, alpha, group } = o, G = w.groups.length;
      for (const side of [0, 1]) {
        if (side ? !front : !behind) continue;
        const from = side ? first : 0, to = side ? count : first;
        for (let b = 0; b < G * 5; b++) bins[b] = 0;
        for (let j = from; j < to; j++) { const i = order[j]; if (pick && !pick(i)) continue; const at = group[i] * 5 + Math.min(4, alpha[i] * 5 | 0); if (r[i] > 0.05) bin(at).push(i), bins[at] = 1; }
        for (let level = 0; level < 5; level++) for (let q = 0; q < G; q++) { const at = q * 5 + level; if (!bins[at]) continue; const list = lists[at]; g.beginPath(); for (let j = 0; j < list.length; j++) { const i = list[j]; shape(g, x[i], y[i], r[i], i); } list.length = 0; paint(g, q, (level + 0.6) / 5, side === 1); }
      }
    },
    write(g, name, fill) {
      const { k, R, W, H } = o, half = Math.ceil(Math.min(R + 8, W / 2) * k), tall = Math.ceil(Math.min(R + 8, H / 2) * k), s = sheet(o.sheets[name] ??= {}, 2 * half, 2 * tall), { d, wide, high } = s;
      d.fill(0);
      fill((x, y, r, ink, a) => {
        const X = x * k + half, Y = y * k + tall, px = X | 0, py = Y | 0, size = Math.min(48, Math.max(2, r * k * 4 | 0)), edge = (size >> 2) + 3;
        if (px < edge || py < edge || px >= wide - edge || py >= high - edge) return;
        const dot = stamp(size, (X - px) * 4 | 0, (Y - py) * 4 | 0), at = py * wide + px;
        for (let q = 0; q < dot.length; q += 3) { const v = dot[q + 2] * a | 0, to = at + dot[q + 1] * wide + dot[q]; if (v > d[to] >>> 24) d[to] = (v << 24 | ink) >>> 0; }
      }, (x, y, cell, ink) => {
        const one = Math.max(1, Math.round(cell * k)), left = Math.round(Math.round(x / cell - 0.5) * cell * k) + half, top = Math.round(Math.round(y / cell - 0.5) * cell * k) + tall, v = (255 << 24 | ink) >>> 0;
        if (left >= 0 && top >= 0 && left + one <= wide && top + one <= high) for (let q = 0; q < one; q++) d.fill(v, (top + q) * wide + left, (top + q) * wide + left + one);
      });
      s.g.putImageData(s.i, 0, 0);
      g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.drawImage(s.c, -half / k, -tall / k, wide / k, high / k); g.imageSmoothingEnabled = true;
    },
    dust(g, { colour, size = 1, alpha: strong = a => a, sides = 'front', cell = 0 }) {
      const { order, count, first, x, y, r, alpha, group, named: big } = o, inks = [false, true].map(front => w.groups.map((_, q) => o.word(colour(q, front))));
      o.write(g, `dust ${sides}`, (put, block) => {
        for (let j = sides === 'front' ? first : 0, to = sides === 'back' ? first : count; j < to; j++) {
          const i = order[j]; if (big[i]) continue;
          const a = strong(alpha[i], i); if (a < 0.02) continue;
          const ink = inks[+(j >= first)][group[i]];
          if (cell) block(x[i], y[i], cell, ink); else put(x[i], y[i], r[i] * size, ink, Math.min(1, a));
        }
      });
    },
    form(g, i, x, y, r, kind = 0, state = w.state[i]) {
      const line = EDGES[kind], put = (k, q, first) => { const [a, b] = line[(k + 24) % 24]; g[first ? 'moveTo' : 'lineTo'](x + a * r * q, y + b * r * q); }, inner = state === 3 ? Math.max(0.38, Math.min(0.5, 1.6 / r)) : Math.max(0.3, 1 - Math.max(1.6, r * 0.32) / r);
      if (!state && !kind) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); return; }
      if (state === 2) { for (let d = 0; d < 24; d += 6) { for (let k = -2; k <= 2; k++) put(d + k, 1, k === -2); for (let k = 2; k >= -2; k--) put(d + k, inner); g.closePath(); } return; }
      for (let k = 0; k < 24; k++) put(k, 1, !k); g.closePath();
      if (state) { for (let k = 24; k > 0; k--) put(k, inner, k === 24); g.closePath(); }
    },
    kindOf: i => (o.role(w.group[i]) - 1) % 6,
    quiet(g, front) { let left = ARCS[o.slow]; if (o.small > 0.5) return; for (const a of w.arcs) { if (a.lit || !isIn(w, a.i) || !isIn(w, a.j)) continue; o.line(g, a.line, front); if (!--left) break; } },
    sign(g, group, x, y, r) {
      const kind = (o.role(group) - 1) % 6;
      if (!kind) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU); return; }
      SIGNS[kind].forEach(([a, b], j) => g[j ? 'lineTo' : 'moveTo'](x + a * r, y + b * r)); g.closePath();
    },
    disc(g, i, r = o.r[i]) { const x = o.x[i], y = o.y[i], a = Math.atan2(y, x), l = Math.max(0.2, Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (o.R * o.R)))); g.moveTo(x + Math.cos(a) * r * l, y + Math.sin(a) * r * l); g.ellipse(x, y, r * l, r, a, 0, TAU); },
    line(g, line, front, lift = 1) {
      const { m, R } = o; let on = false, X = 0, Y = 0, Z = 0;
      for (let j = 0; j < line.length; j += 3) {
        const a = line[j], b = line[j + 1], c = line[j + 2], x = (m[0] * a + m[1] * b + m[2] * c) * lift, y = (m[3] * a + m[4] * b + m[5] * c) * lift, z = m[6] * a + m[7] * b + m[8] * c, here = z >= 0 === front;
        if (j && here !== on) { const t = Z / (Z - z), p = (X + (x - X) * t) * R, q = -(Y + (y - Y) * t) * R; if (here) g.moveTo(p, q); else g.lineTo(p, q); }
        if (here) { if (!j) g.moveTo(x * R, -y * R); else g.lineTo(x * R, -y * R); }
        on = here; X = x; Y = y; Z = z;
      }
    },
    bow(g, link, front) {
      if (link.line) return o.line(g, link.grown < 1 ? piece(link.line, link.grown) : link.line, front);
      const { R } = o, [ax, ay, az] = link.from, [bx, by, bz] = link.to, d = clamp(ax * bx + ay * by + az * bz, -1, 1), a = Math.acos(d), s = Math.sin(a) || 1, high = 0.05 + 0.17 * a / Math.PI, steps = Math.max(3, Math.ceil(STEPS * Math.min(1, a / 1.6 + 0.2)));
      let on = false;
      for (let j = 0; j <= steps; j++) {
        const t = j / steps * link.grown, p = Math.sin((1 - t) * a) / s, q = Math.sin(t * a) / s, z = az * p + bz * q, l = 1 + high * Math.sin(Math.PI * t) * Math.min(1, Math.max(0, z * 2.5)), X = (ax * p + bx * q) * l, Y = (ay * p + by * q) * l, o1 = Math.max(1, Math.hypot(X, Y)), x = X / o1, y = Y / o1, here = z >= 0 === front;
        if (here) g[on ? 'lineTo' : 'moveTo'](x * R, -y * R); on = here;
      }
    },
    skin(shade, { cell = 2, smooth = true, round = smooth, slowest = 2 } = {}) {
      const { g, R, m } = o, step = smooth ? cell * [1, 1.35, 1.8][Math.min(slowest, o.slow)] : cell, half = Math.min(Math.ceil(R / step), Math.ceil(o.W / 2 / step) + 1), tall = Math.min(Math.ceil(R / step), Math.ceil(o.H / 2 / step) + 1), wide = 2 * half, high = 2 * tall, s = sheet(o.sheet ??= {}, wide, high);
      const { d } = s, [a, b, c, e, f, h, p, q, r] = m;
      for (let j = 0, at = 0; j < high; j++) {
        const y = -(j + 0.5 - tall) * step / R;
        for (let i = 0; i < wide; i++, at++) {
          let x = (i + 0.5 - half) * step / R, Y = y, l = x * x + y * y, z = 0;
          if (l > 1) { if (!round || l > 1 + 5 * step / R) { d[at] = 0; continue; } l = Math.sqrt(l); x /= l; Y /= l; } else z = Math.sqrt(1 - l);
          d[at] = shade(a * x + e * Y + p * z, b * x + f * Y + q * z, c * x + h * Y + r * z, x, Y, z);
        }
      }
      s.g.putImageData(s.i, 0, 0);
      g.save();
      if (round) { g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip(); }
      g.imageSmoothingEnabled = smooth;
      g.drawImage(s.c, -half * step, -tall * step, wide * step, high * step);
      g.restore();
    },
  };
  return o;
}
function sheet(s, wide, high) {
  if (s.wide !== wide || s.high !== high) { s.c ??= document.createElement('canvas'); s.c.width = s.wide = wide; s.c.height = s.high = high; s.g ??= s.c.getContext('2d', { willReadFrequently: true }); s.i = s.g.createImageData(wide, high); s.d = new Uint32Array(s.i.data.buffer); }
  return s;
}
const stamps = new Map();
function stamp(size, fx, fy) {
  const key = size * 16 + fx * 4 + fy;
  let own = stamps.get(key);
  if (!own) { const l = size / 4, X = fx / 4 + 0.125, Y = fy / 4 + 0.125, n = Math.ceil(l + 1), list = []; for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) { const near = Math.min(1, l + 0.5 - Math.hypot(x + 0.5 - X, y + 0.5 - Y)); if (near > 0.02) list.push(x, y, Math.round(near * 255)); } stamps.set(key, own = Int16Array.from(list)); }
  return own;
}
function piece(line, grown) { const far = grown * (line.length / 3 - 1), whole = Math.floor(far), t = far - whole, some = Float32Array.from(line.subarray(0, 3 * whole + 6)); for (let k = 0; k < 3; k++) some[3 * whole + 3 + k] = line[3 * whole + k] + (line[3 * whole + 3 + k] - line[3 * whole + k]) * t; return some; }
const SIGNS = [[], [[-0.88, -0.88], [0.88, -0.88], [0.88, 0.88], [-0.88, 0.88]], [[0, -1.1], [1.1, 0.8], [-1.1, 0.8]], [[0, -1.25], [1.25, 0], [0, 1.25], [-1.25, 0]], [[-0.4, -1.2], [0.4, -1.2], [0.4, -0.4], [1.2, -0.4], [1.2, 0.4], [0.4, 0.4], [0.4, 1.2], [-0.4, 1.2], [-0.4, 0.4], [-1.2, 0.4], [-1.2, -0.4], [-0.4, -0.4]], [[0.55, -0.95], [1.1, 0], [0.55, 0.95], [-0.55, 0.95], [-1.1, 0], [-0.55, -0.95]]];
const EDGES = SIGNS.map(form => form.length ? form.flatMap(([a, b], j) => { const [c, d] = form[(j + 1) % form.length], n = 24 / form.length; return Array.from({ length: n }, (_, k) => [a + (c - a) * k / n, b + (d - b) * k / n]); }) : Array.from({ length: 24 }, (_, k) => [Math.cos(k / 24 * TAU), Math.sin(k / 24 * TAU)]));
const read = new Map();
function parts(text) {
  if (!read.has(text)) { const g = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); g.fillStyle = text; g.fillRect(0, 0, 1, 1); read.set(text, [...g.getImageData(0, 0, 1, 1).data].slice(0, 3)); }
  return read.get(text);
}
const bins = new Uint8Array(1280), lists = [], bin = at => lists[at] ??= [];
const made = new Map(), PIECE = 4;
function make(w, id, work) {
  let one = made.get(id);
  if (!one) made.set(id, one = { steps: work() });
  if (one.steps) { const from = performance.now(); let next; do next = one.steps.next(); while (!next.done && performance.now() - from < PIECE); if (next.done) { one.result = next.value; one.steps = null; } else w.building = true; }
  return one.result;
}
function map(w, id, size, value, List = Float32Array) {
  return make(w, id, () => wrap(size, value, List)) ?? make(w, `${id}, coarse`, () => wrap(40, value, List)) ?? wrapped(40, value, List);
}
const wrapped = (...a) => { const steps = wrap(...a); for (;;) { const { done, value } = steps.next(); if (done) return value; } };
function* wrap(size, value, List) {
  const half = size / 2, at = (x, y, z) => { const l = Math.abs(x) + Math.abs(y) + Math.abs(z); let u = x / l, v = y / l; if (z < 0) { const t = u; u = (1 - Math.abs(v)) * (u < 0 ? -1 : 1); v = (1 - Math.abs(t)) * (v < 0 ? -1 : 1); } return (((v + 1) * half | 0) > size - 1 ? size - 1 : (v + 1) * half | 0) * size + ((u + 1) * half > size - 1 ? size - 1 : (u + 1) * half | 0); };
  const list = new List(size * size);
  for (let j = 0; j < size; j++) { for (let i = 0; i < size; i++) { let u = (i + 0.5) / half - 1, v = (j + 0.5) / half - 1; const z = 1 - Math.abs(u) - Math.abs(v); if (z < 0) { const t = u; u = (1 - Math.abs(v)) * (u < 0 ? -1 : 1); v = (1 - Math.abs(t)) * (v < 0 ? -1 : 1); } const l = Math.hypot(u, v, z); list[j * size + i] = value(u / l, v / l, z / l); } yield; }
  return { list, at, size };
}

function step(w, now, gap, calm) {
  const { q } = w, dt = Math.min(gap, 50) / 1000; // after a pause it goes on from where it was
  const held = [...hands.values()].filter(h => h.part === w.part).length;
  if (w.flight) {
    w.flight.at ??= now;
    const t = calm ? 1 : clamp((now - w.flight.at) / w.flight.long, 0, 1);
    w.q = slerp(w.flight.from, w.flight.to, ease(t)); w.flight.part = t;
    if (t === 1) { w.flight = null; w.leapt = calm; }
  } else if (!held && Math.hypot(...w.v) > 2e-5 && !calm) {
    w.q = norm(times(times(axis(0, 1, 0, w.v[0] * dt * 60), axis(1, 0, 0, w.v[1] * dt * 60)), w.q));
    w.v = w.v.map(v => v * 0.955 ** (dt * 60));
  } else if (!held) w.v = [0, 0];
  w.turns = !calm && !w.rest && !held && w.over < 0 && !w.part.hasAttribute('data-focus') && w.part.dataset.turn !== 'off';
  if (w.turns && !w.flight) w.q = norm(times(axis(0, 1, 0, (w.chosen < 0 ? 0.05 : 0.012) * dt), w.q));
  w.pace = gap ? 2 * Math.acos(Math.min(1, Math.abs(q.reduce((n, v, i) => n + v * w.q[i], 0)))) / gap * 1000 : 0;
  w.zoom = calm || Math.abs(w.goal - w.zoom) < 0.002 ? w.goal : w.zoom + (w.goal - w.zoom) * (1 - Math.exp(-dt * 3.2));
  const dim = +(w.chosen >= 0);
  w.dim = calm || Math.abs(dim - w.dim) < 0.01 ? dim : w.dim + (dim - w.dim) * (1 - Math.exp(-dt * 5));
  return { held, moves: !!w.flight || Math.hypot(...w.v) > 2e-5 || w.turns || w.zoom !== w.goal || w.dim !== dim };
}
function project(w, now, calm) {
  const { ball: b, n, at, size, late, group, off } = w, { m, x, y, z, r, alpha, near, named } = b, { R } = b, scale = Math.sqrt(w.spot ? w.zoom + (R / b.R1 - w.zoom) * Math.min(1, w.spot.q * 2) : w.zoom), shown = calm ? 1 : (now - w.opened) / SHOW, opening = shown < 1, dim = 1 - 0.86 * w.dim;
  for (let i = 0, j = 0; i < n; i++, j += 3) {
    const a = at[j], c = at[j + 1], d = at[j + 2], Z = m[6] * a + m[7] * c + m[8] * d, born = opening ? out(clamp((shown - late[i] * 0.55) / 0.45, 0, 1)) : 1;
    x[i] = (m[0] * a + m[1] * c + m[2] * d) * R * born; y[i] = -(m[3] * a + m[4] * c + m[5] * d) * R * born; z[i] = Z;
    r[i] = size[i] * (Z < 0 ? 0.6 : 0.78 + 0.42 * Z) * scale * born * (near[i] && !named[i] ? 1 + 1.1 * w.dim : 1);
    let v = Z < 0 ? 0.2 + 0.12 * (Z + 1) : 0.5 + 0.5 * Z;
    if (!near[i]) v *= dim;
    alpha[i] = off.has(group[i]) ? v * 0.06 : v;
  }
  const fill = w.drawers ??= new Uint32Array(BINS + 1), few = b.slow, skip = i => few && !b.named[i] && !near[i] && (z[i] < 0 ? few > 1 || i & 1 : few > 2 && i & 1);
  const drawer = z => z < 0 ? Math.min(BINS / 2 - 1, (z + 1) * BINS / 2 | 0) : BINS / 2 + Math.min(BINS / 2 - 1, z * BINS / 2 | 0);
  fill.fill(0);
  let count = 0;
  for (let i = 0; i < n; i++) if (!skip(i)) { fill[drawer(z[i])]++; count++; }
  let sum = 0, first = 0;
  for (let d = 0; d < BINS; d++) { const c = fill[d]; if (d === BINS / 2) first = sum; fill[d] = sum; sum += c; }
  for (let i = 0; i < n; i++) if (!skip(i)) b.order[fill[drawer(z[i])]++] = i;
  b.count = count; b.first = first; b.born = clamp(shown, 0, 1);
  b.hush = clamp((shown - 0.6) / 0.4, 0, 1) * (1 - 0.6 * w.dim) * Math.max(0, 1 - 2 * b.small); // the quiet arcs come when the points are there, and step back for a choice
  return opening;
}
const pointed = w => !w.arched ? -1 : w.over >= 0 && w.over !== w.chosen && isIn(w, w.over) ? w.over : w.part.hasAttribute('data-focus') && w.active !== w.chosen ? w.active : -1;
function tie(w, now, calm) {
  const { ball: b } = w, c = w.chosen, p = pointed(w);
  b.links.length = 0; b.rings.length = 0;
  if (w.tip?.i !== p) w.tip = p < 0 ? null : { i: p, at: now };
  for (const a of w.arcs) a.lit = c >= 0 && (a.i === c || a.j === c) || p >= 0 && (a.i === p || a.j === p);
  const place = i => [...b.turn(w.at[3 * i], w.at[3 * i + 1], w.at[3 * i + 2])];
  const grow = (i, ties, age) => { const from = place(i); ties.forEach((t, j) => { const arc = w.arched && !!t.word, grown = out(clamp(arc ? age / ARC : (age - j * AFTER) / GROW, 0, 1)); if (grown > 0) b.links.push({ i: t.to, of: i, weight: t.weight, word: t.word, group: w.group[t.to], grown, from, to: place(t.to), line: arc ? t.line ??= arcOf(w, i, t.to) : null }); }); };
  if (p >= 0) grow(p, w.ties[p].filter(t => t.word && t.to !== c && isIn(w, t.to)).slice(0, LINKS), calm ? Infinity : now - w.tip.at);
  if (c < 0) return;
  w.since ??= now;
  const age = calm ? Infinity : now - w.since;
  grow(c, w.tied.slice(0, [LINKS, 60, 40, 28][w.slow]), age);
  for (const p of calm ? [0.35] : age < RING / 2 ? [age / RING] : [age / RING % 1, (age / RING + 0.5) % 1]) b.rings.push({ r: b.r[c] + 3 + p * 26, alpha: (1 - p) * 0.7 });
}
function measure(w, list) {
  const fresh = list.filter(i => !w.wide[i]), box = named(w.part, 'names'), c = w.chosen;
  if (c >= 0 && list.includes(c) && w.large?.i !== c) { const t = Object.assign(document.createElement('span'), { textContent: w.points[c].name }); t.dataset.chosen = ''; box.append(t); w.large = { i: c, wide: t.offsetWidth || 1, high: t.offsetHeight || 16 }; t.remove(); }
  if (!fresh.length) return;
  const tags = fresh.map(i => Object.assign(document.createElement('span'), { textContent: w.points[i].name }));
  box.append(...tags);
  tags.forEach((t, j) => { w.wide[fresh[j]] = t.offsetWidth || 1; w.high = t.offsetHeight || w.high; });
  if (w.open === null) { const { backgroundColor, backgroundImage } = getComputedStyle(tags[0]); w.open = backgroundImage === 'none' && /^(transparent$|rgba\(.*, 0(\.[0-4]\d*)?\)$)/.test(backgroundColor); }
  for (const t of tags) t.remove();
}
function wayOf(b, { line, from, to, grown }, t) {
  if (line) { const k = 3 * Math.min(line.length / 3 - 1, Math.round(t * grown * (line.length / 3 - 1))), [x, y, z] = b.turn(line[k], line[k + 1], line[k + 2]); return [x * b.R, -y * b.R, z]; }
  const d = clamp(from[0] * to[0] + from[1] * to[1] + from[2] * to[2], -1, 1), a = Math.acos(d), s = Math.sin(a) || 1, at = t * grown, p = Math.sin((1 - at) * a) / s, q = Math.sin(at * a) / s, z = from[2] * p + to[2] * q, l = 1 + (0.05 + 0.17 * a / Math.PI) * Math.sin(Math.PI * at) * Math.min(1, Math.max(0, z * 2.5)), X = (from[0] * p + to[0] * q) * l, Y = (from[1] * p + to[1] * q) * l, o = Math.max(1, Math.hypot(X, Y));
  return [X / o * b.R, -Y / o * b.R, z];
}
function cuts(x, y, X, Y, l, t, r, d) {
  if (Math.max(x, X) < l || Math.min(x, X) > r || Math.max(y, Y) < t || Math.min(y, Y) > d) return false;
  const side = (p, q) => Math.sign((X - x) * (q - y) - (Y - y) * (p - x)), a = side(l, t);
  return a !== side(r, t) || a !== side(l, d) || a !== side(r, d);
}
const SIDES = [[1, 0], [-1, 0], [0, -1], [0, 1], [0.8, -0.8], [0.8, 0.8], [-0.8, -0.8], [-0.8, 0.8]], RINGS = 2, FURTHER = 13; // what must have a name can have it a little further away too: that many times round, px more each time
const FAST = 0.6, ARRIVED = 0.8; // radians in a second: from there on no new name comes, for one that comes and goes in a moment is only unrest; the part of a flight after which the name of its point comes
const REST = 500, SOON = 200; // ms that a name stays away before it comes back at another side, and the name of what is chosen: so it goes and comes, and never jumps
function name(w, held) {
  const { ball: b, part, spot, last: now } = w, box = named(part, 'names'), { W, H } = w, midX = W / 2 + b.cx, midY = H / 2 + b.cy, tip = w.tip?.i ?? -1, must = new Set([w.chosen, part.hasAttribute('data-focus') ? w.active : -1, tip]);
  if (!box) return false;
  if (spot && spot.q >= SEEN) { if (box.firstChild) { box.replaceChildren(); w.tags.clear(); w.plates.clear(); } return false; }
  const rest = b.still && !held ? 0 : REST;
  if (w.leapt) { w.sides.clear(); w.gone.clear(); w.leapt = false; }
  for (const i of must) if (i < 0 || b.z[i] < -0.05) must.delete(i);
  const list = [...must], most = w.chosen < 0 ? NAMES : (w.arched ? BESIDE : NEAR) + 1;
  if (b.born === 1) for (const i of tip >= 0 ? new Set([...w.ties[tip].filter(t => t.word).map(t => t.to), ...w.chosen < 0 ? w.named : w.firsts]) : w.chosen < 0 ? w.named : w.firsts) { if (list.length >= most + 14) break; if (isIn(w, i) && b.z[i] > (w.chosen < 0 ? 0.3 : 0.05) - (w.tags.has(i) ? 0.03 : 0) && !must.has(i)) list.push(i); }
  measure(w, list);
  const marks = [];
  for (let i = 0; i < b.n; i++) if (b.z[i] > -0.03 && isIn(w, i) && (b.named[i] || b.near[i]) && b.r[i] > 0.05) marks.push(i, midX + b.x[i], midY + b.y[i], b.r[i] * 1.6 + 2);
  const far2 = (X, Y, x, y, wide, tall) => { const u = X < x ? x - X : X > x + wide ? X - x - wide : 0, v = Y < y ? y - Y : Y > y + tall ? Y - y - tall : 0; return u * u + v * v; };
  const clear = w.chosen < 0 ? 5 : 2, covers = (i, x, y, wide, tall, more, level = 0) => {
    const far = (X, Y) => far2(X, Y, x, y, wide, tall), own = b.z[i] > 0 ? Math.sqrt(far(midX + b.x[i], midY + b.y[i])) : 0;
    for (let k = 0; k < marks.length; k += 4) if (marks[k] !== i && (level === 0 || b.bright(marks[k])) && far(marks[k + 1], marks[k + 2]) < (level < 2 && b.bright(marks[k]) ? Math.max(marks[k + 3], own + clear) + more : marks[k + 3] + more / 2) ** 2) return true;
    return false;
  };
  const lines = [];
  if (w.open) for (const l of b.links) for (let k = 0, [u, v, z] = wayOf(b, l, 0); k < 6; k++) { const [p, q, n] = wayOf(b, l, (k + 1) / 6); if (z >= 0 || n >= 0) lines.push(midX + u, midY + v, midX + p, midY + q); [u, v, z] = [p, q, n]; }
  const crossed = (x, y, wide, tall, more) => {
    if (!w.open) return false;
    const [l, t, r, d] = [x - more, y - more, x + wide + more, y + tall + more], edge = b.R + 3, near2 = far2(midX, midY, l, t, r - l, d - t), farX = Math.max(midX - l, r - midX), farY = Math.max(midY - t, d - midY);
    if (near2 < edge * edge && farX * farX + farY * farY > (b.R - 3) ** 2) return true;
    for (let k = 0; k < lines.length; k += 4) if (cuts(lines[k], lines[k + 1], lines[k + 2], lines[k + 3], l, t, r, d)) return true;
    return false;
  };
  const plain = (i, x, y, wide, tall) => { let other = Infinity; for (let k = 0; k < marks.length; k += 4) if (marks[k] !== i) other = Math.min(other, far2(marks[k + 1], marks[k + 2], x, y, wide, tall)); return Math.sqrt(other) - Math.sqrt(far2(midX + b.x[i], midY + b.y[i], x, y, wide, tall)); };
  const from = w.chosen >= 0 ? w.chosen : tip, sum = b.links.reduce((n, l) => l.of === from && l.line ? n + Math.sign(b.x[l.i] - b.x[from]) : n, 0), lean = Math.abs(sum) > 0 ? sum : 0;
  const placed = [], high = w.high, meets = (x, y, wide, tall, all = placed) => all.some(p => x < p.x + p.wide + 6 && x + wide + 6 > p.x && y < p.y + Math.max(15, p.tall) && p.y < y + Math.max(15, tall));
  if (spot?.keep) placed.push({ i: -1, ...spot.keep });
  const words = new Set(), strong = b.links.filter(l => l.line), has = i => placed.some(p => p.i === i);
  let count = 0, waits = false;
  const size = i => i === w.chosen && w.large ? [w.large.wide, w.large.high] : [w.wide[i], high];
  const ringed = part.hasAttribute('data-focus') ? w.active : -1, fast = rest ? w.pace : 0;
  const at = (i, side) => { const [wide, tall] = size(i), [a, c] = SIDES[side % 8], r = Math.max(b.r[i] + (i === w.chosen ? 11 : 6), i === ringed ? 25 : 0) + (side >> 3) * FURTHER; return [midX + b.x[i] + a * r - (a ? a < 0 && wide : wide / 2), midY + b.y[i] + c * r - (c ? c < 0 && tall : tall / 2)]; };
  const inside = (x, y, wide, tall) => x >= 4 && x + wide <= W - 4 && y >= 2 && y + tall <= H - 2;
  const resting = (key, long = rest) => { const gone = w.gone.get(key); if (gone === undefined) return false; if (now - gone < long) return waits = true; w.gone.delete(key); return false; };
  const old = [...w.tags.keys()].filter(i => w.sides.has(i)).map(i => { const [wide, tall] = size(i), [x, y] = at(i, w.sides.get(i)); return { i, x, y, wide, tall }; });
  const beside = i => {
    const [wide, tall] = size(i), last = w.sides.get(i), was = last > 7 && !must.has(i) ? undefined : last, there = w.tags.has(i), put = (side, x, y) => { w.sides.set(i, side); placed.push({ i, x, y, wide, tall }); count++; };
    const free = (side, more, level) => { const [x, y] = at(i, side); return inside(x, y, wide, tall) && !meets(x, y, wide, tall) && !covers(i, x, y, wide, tall, more, level) && (i === w.chosen || !crossed(x, y, wide, tall, more / 2)); };
    if (there && last !== undefined) { if (was !== undefined && free(was, 0, rest && must.has(i) ? 2 : 0)) return put(was, ...at(i, was)); if (rest && !must.has(i)) return; }
    if (!there && (rest && w.flight && must.has(i) ? w.flight.part < ARRIVED : fast > FAST * (must.has(i) ? 2 : 1))) { waits = true; return; }
    if (resting(i, must.has(i) ? Math.min(rest, SOON) : rest)) return;
    const first = w.arched && i === from && lean ? +(lean > 0) : was ?? 0, sides = [first, ...Array(must.has(i) ? 8 * RINGS : 8).keys()], others = old.filter(p => p.i !== i);
    let open = [];
    for (let level = 0; level < (must.has(i) ? 3 : 1) && !open.length; level++) {
      open = sides.filter(side => free(side, 4, level));
    }
    if (!open.length && (!must.has(i) || w.flight)) return;
    if (must.has(i) && !(w.arched && open[0] === first)) { const good = new Map(open.map(side => [side, plain(i, ...at(i, side), wide, tall)])); open.sort((a, c) => good.get(c) - good.get(a)); }
    let side = open.find(side => !meets(...at(i, side), wide, tall, others)) ?? open[0];
    if (side !== undefined) { if (!rest || !there) put(side, ...at(i, side)); return; }
    side = there && was !== undefined ? was : first;
    const [x, y] = at(i, side), X = clamp(x, 4, W - 4 - wide), Y = clamp(y, 2, H - tall - 2);
    if (!meets(X, Y, wide, tall)) put(side, X, Y);
  };
  const beyond = l => {
    if (l.grown < 1 || has(l.i)) return;
    let k = 0; while (k < PIECES && b.turn(l.line[3 * k + 3], l.line[3 * k + 4], l.line[3 * k + 5])[2] > 0) k++;
    const [x, y] = b.turn(l.line[3 * k], l.line[3 * k + 1], l.line[3 * k + 2]), wide = w.wide[l.i], X = midX + x * b.R, Y = midY - y * b.R, to = [X - wide / 2, X + 8, X - 8 - wide].map(v => clamp(v, 4, W - 4 - wide)), at = [Y - high / 2 - y * (high / 2 + 7), Y - high / 2].map(v => clamp(v, 2, H - high - 2)), all = to.flatMap(u => at.map(v => [u, v])), open = ([u, v], more) => !meets(u, v, wide, high) && !covers(l.i, u, v, wide, high, more), was = w.ends.get(l.i), there = was !== undefined && w.tags.has(l.i);
    if (rest && there ? !open(all[was], 0) : resting(l.i)) return;
    const clean = all.findIndex(p => open(p, 4) && !crossed(p[0], p[1], wide, high, 2)), k2 = rest && there ? was : clean >= 0 ? clean : all.findIndex(p => open(p, 4));
    if (k2 < 0) return;
    w.ends.set(l.i, k2); w.sides.delete(l.i);
    placed.push({ i: l.i, x: all[k2][0], y: all[k2][1], wide, tall: high }); count++;
  };
  measure(w, strong.map(l => l.i));
  for (const i of must) beside(i);
  for (const l of strong.slice(0, FIRST)) if (b.z[l.i] > 0.05) { if (!has(l.i)) beside(l.i); } else beyond(l);
  if (w.arched) say(w, box, placed, meets, { covers, resting, rest }, midX, midY, words, FIRST);
  for (const i of list) { if (count >= most) break; if (!has(i)) beside(i); }
  for (const l of strong) if (b.z[l.i] <= 0.05 && count < most + 3) beyond(l);
  for (const [i, tag] of w.tags) if (!placed.some(p => p.i === i)) { tag.remove(); w.tags.delete(i); w.ends.delete(i); w.gone.set(i, now); }
  for (const { i, x, y } of placed) {
    if (i < 0) continue;
    let tag = w.tags.get(i);
    if (!tag) { tag = document.createElement('span'); tag.textContent = w.points[i].name; tag.dataset.id = i; tag.dataset.role = b.role(w.group[i]); w.tags.set(i, tag); box.append(tag); }
    tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    tag.toggleAttribute('data-chosen', i === w.chosen);
  }
  if (w.arched) { say(w, box, placed, meets, { covers, resting, rest }, midX, midY, words, w.W < 600 ? 6 : 10); for (const [key, { el }] of w.plates) if (!words.has(key)) { el.remove(); w.plates.delete(key); w.gone.set(key, now); } }
  const mark = named(part, 'mark'), on = part.hasAttribute('data-focus') && w.active >= 0;
  if (mark) { mark.toggleAttribute('data-on', on); if (on) mark.style.transform = `translate(${(midX + b.x[w.active]).toFixed(1)}px,${(midY + b.y[w.active]).toFixed(1)}px)`; }
  return waits;
}
const NEARLY = [8, 7, 9, 6, 10, 5, 11];
function say(w, box, placed, meets, { covers, resting, rest }, midX, midY, now, most) {
  const { ball: b } = w, some = b.links.filter(l => l.line && l.grown > 0.5), fresh = [...new Set(some.map(l => l.word))].filter(t => !w.wides.has(t));
  if (fresh.length) {
    const all = fresh.map(t => { const el = Object.assign(document.createElement('span'), { textContent: t }); el.dataset.word = ''; return el; });
    box.append(...all);
    all.forEach((el, j) => w.wides.set(fresh[j], [el.offsetWidth || 1, el.offsetHeight || 16]));
    for (const el of all) el.remove();
  }
  const free = (i, x, y, wide, tall) => { const X = midX + b.x[i], Y = midY + b.y[i], r = b.r[i] + (i === w.chosen ? 15 : 4); return b.z[i] < 0 || X + r < x || X - r > x + wide || Y + r < y || Y - r > y + tall; };
  for (const l of some) {
    if (now.size >= most) break;
    const key = `${l.of} ${l.i}`;
    if (now.has(key)) continue;
    const was = w.plates.get(key), [wide, tall] = w.wides.get(l.word);
    if (!was && resting(key)) continue;
    for (const k of was ? rest ? [was.at] : [was.at, ...NEARLY] : NEARLY) {
      const [X, Y, Z] = b.turn(l.line[3 * k], l.line[3 * k + 1], l.line[3 * k + 2]), x = midX + X * b.R - wide / 2, y = midY - Y * b.R - tall / 2;
      if (Z < 0.05 || x < 4 || y < 2 || x + wide > w.W - 4 || y + tall > w.H - 2 || meets(x, y, wide, tall) || covers(-1, x, y, wide, tall, was ? 0 : 3) || !free(l.of, x, y, wide, tall) || !free(l.i, x, y, wide, tall) || w.chosen >= 0 && !free(w.chosen, x, y, wide, tall)) continue;
      let el = was?.el;
      if (!el) { el = Object.assign(document.createElement('span'), { textContent: l.word }); el.dataset.word = ''; el.dataset.role = b.role(l.group); box.append(el); }
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      w.plates.set(key, { el, at: k }); now.add(key);
      placed.push({ i: -1, x, y, wide, tall });
      break;
    }
  }
}
function pace(w, gap, cost) {
  if (!gap || gap > 200) return;
  w.cost += (Math.max(cost, gap > 24 ? gap * 0.7 : 0) - w.cost) * 0.12;
  if (++w.frames < 14) return;
  if (w.cost > 13 && w.slow < 3) { w.slow++; w.frames = 0; w.cost = 9; } else if (w.cost < 4.5 && w.slow && w.frames > 240) { w.slow--; w.frames = 0; w.cost = 9; }
}
const rooms = new WeakMap(), measured = stage => { const room = { W: stage.clientWidth, H: stage.clientHeight }; if (room.W && room.H) { rooms.set(stage, room); resized.observe(stage); } return room; };
const resized = new ResizeObserver(list => { for (const { target } of list) { const was = rooms.get(target), room = { W: target.clientWidth, H: target.clientHeight }; if (was?.W === room.W && was.H === room.H) continue; rooms.set(target, room); const part = target.closest(`[data-part="${PART}"]`); if (part) paint(part); } });
const OPEN = { frame() {} }; // nobody gave a drawing: the base is asked for one
const { paint, wear: dress, lookOf } = drawings((part, on, now) => {
  const w = worlds.get(part), stage = named(part, 'stage'), canvas = named(part, 'ball');
  if (!w || !stage || !canvas) return false;
  const calm = still(part), seen = w.inView || (calm && part.checkVisibility?.({ contentVisibilityAuto: true })), room = seen ? rooms.get(stage) ?? measured(stage) : null, W = room?.W, H = W && room.H;
  if (!W || !H) { w.last = 0; w.drawn = false; return false; }
  if (w.fresh && w.drawn && !w.waited && (w.spot?.q === 1 || !w.most)) { w.waited = true; return true; }
  w.waited = false;
  if (on.look === OPEN && (w.fresh || w.based === undefined)) w.based = drawnBy(part, PART, plain, () => fresh(part)) ?? null;
  const look = on.look === OPEN ? w.based ?? OPEN : on.look;
  w.drawn = true; // with less motion the browser can say late that it is in view: the picture is there already
  const { spot } = w;
  if (spot?.q === 1 && !spot.moving && !w.fresh && w.last && now - w.last < SLOWLY) return true;
  const slow = spot?.moving ? Math.max(w.slow, 2) : w.slow;
  const begun = performance.now(), gap = w.last ? now - w.last : 0, b = w.ball;
  w.opened ??= calm ? now - SHOW : now;
  const { moves, held } = step(w, now, gap, calm);
  w.last = now; w.W = W; w.H = H;
  const R1 = Math.min(W * 0.4, H * 0.43, 330), R0 = spot ? R1 + (spot.r - R1) * spot.q : R1, [cx, cy] = spot ? wayTo(spot, W, H, R1) : [0, 0], beat = w.turns ? 1 + 0.012 * Math.sin(now * 0.0007) : 1;
  const real = spot ? R0 + R1 * (w.zoom * beat - 1) * Math.max(0, 1 - 2 * spot.q) : R0 * w.zoom * beat;
  const small = spot ? clamp((spot.q - SEEN) / (1 - SEEN), 0, 1) : 0, far = look.whole ? 1 : 1 + (FAR - 1) * small, R = real * far;
  if (w.grip !== R1) { w.grip = R1; part.style.setProperty('--sphere-grip', `${Math.round(R1 * 2.2)}px`); }
  Object.assign(b, { W: (W + 2 * Math.abs(cx)) * far, H: (H + 2 * Math.abs(cy)) * far, cx, cy, R1, small, k: Math.min([2, 1.5, 1.25, 1][w.fresh ? 3 : slow], devicePixelRatio || 1), R, R0: R0 * far, zoom: w.zoom, dim: w.dim, chosen: w.chosen, active: w.active, still: calm, held: held > 0, slow });
  matrix(w);
  const opening = project(w, now, calm);
  tie(w, now, calm);
  const px = Math.round(W * b.k), py = Math.round(H * b.k);
  if (canvas.width !== px) canvas.width = px;
  if (canvas.height !== py) canvas.height = py;
  const g = b.g ??= canvas.getContext('2d');
  b.style ??= getComputedStyle(canvas); b.inks = {};
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, py); g.setTransform(b.k / far, 0, 0, b.k / far, px / 2 + cx * b.k, py / 2 + cy * b.k); g.globalAlpha = 1;
  const quick = w.fresh; b.slow = quick ? 3 : slow; w.fresh = w.building = false;
  const more = look.frame?.(part, b, calm, now, () => { hears(canvas, () => fresh(part)); return inksOf(canvas); });
  const waits = !quick && name(w, held > 0);
  pace(w, gap, performance.now() - begun);
  const goes = moves || spot?.moving || opening || (w.tip && !calm && now - w.tip.at < ARC + 50) || more || w.building || quick || waits || (!calm && w.chosen >= 0);
  if (!goes) { w.last = 0; if (w.slow && !held) { w.slow = 0; w.frames = 0; return true; } }
  return goes;
});
function wear(part, look) {
  fresh(part);
  setTimeout(() => { const { fonts } = part.ownerDocument; if (part.isConnected && fonts?.status === 'loading') fonts.ready.then(() => fresh(part)); }, 200);
  return dress(part, look?.frame ? look : OPEN);
}
function fresh(part) { const w = worlds.get(part); if (w) { w.wide.fill(0); w.large = null; w.open = null; w.fresh = true; w.tags.clear(); w.plates.clear(); w.wides.clear(); named(part, 'names')?.replaceChildren(); paint(part); } }

const spots = new WeakMap(), SEEN = 0.4, FAR = 2.3; // the way to the corner on which the names are gone; how much larger a small ball is drawn, before it is made small
function place(part, spot) {
  const w = worlds.get(part);
  if (spot) spots.set(part, spot); else spots.delete(part);
  part.style.setProperty('--sphere-in', spot ? clamp((SEEN - spot.q) / SEEN, 0, 1).toFixed(3) : 1);
  if (w) { w.spot = spot; paint(part); }
}
function wayTo({ q, x, y, r, near = true }, W, H, big) {
  const half = (big + r) / 2 + 4, tall = H > W * 0.9, [long, short, a, c] = tall ? [H, W, y, x] : [W, H, x, y], own = big + (r - big) * q + 2, s = Math.sin(Math.PI * q);
  const first = clamp(a / 2 + half, 0, Math.max(0, long / 2 - half + 4)), goal = near ? first : Math.max(first - 2 * half, half - 4 - long / 2), wide = clamp(c / 2, 0, Math.max(0, short / 2 - half));
  const inside = (v, side) => { const free = Math.max(0, side / 2 - own); return clamp(v, -free, free); }, along = inside(a * q + (goal - a / 2) * s, long), across = inside(c * q + (wide - c / 2) * s, short);
  return tall ? [across, along] : [along, across];
}

const seen = new WeakMap(), eyes = new IntersectionObserver(list => { for (const { target, isIntersecting, intersectionRatio } of list) {
  const w = worlds.get(target), was = w?.inView;
  seen.set(target, isIntersecting);
  if (!w) continue;
  w.inView = isIntersecting; w.most = intersectionRatio >= 0.5;
  if (isIntersecting && !was && !(still(target) && w.drawn)) paint(target);
} }, { threshold: [0, 0.5] });
const heard = new WeakSet(), offPart = part => isOff(part) || !worlds.has(part);
const others = h => [...hands.values()].filter(o => o.part === h.part && o !== h);
function under(w, e) {
  const box = named(w.part, 'stage').getBoundingClientRect(), { ball: b } = w, X = e.clientX - box.left - box.width / 2 - b.cx, Y = e.clientY - box.top - box.height / 2 - b.cy;
  let best = -1, far = Infinity;
  for (let i = 0; i < w.n; i++) {
    if (b.z[i] < -0.15 || !isIn(w, i)) continue;
    const d = Math.hypot(b.x[i] - X, b.y[i] - Y), reach = Math.max(REACH, b.r[i] + 14 + 3 * b.named[i]), by = d - 3 * b.named[i] + (w.chosen >= 0 && !b.near[i] ? 8 : 0);
    if (d <= reach && by < far) { far = by; best = i; }
  }
  return best;
}
function lift(e, tap = true) {
  const h = hands.get(e.pointerId);
  if (!h) return;
  hands.delete(e.pointerId);
  const w = worlds.get(h.part), left = others(h);
  if (!left.length) h.part.removeAttribute('data-down');
  if (!w || !h.part.isConnected) return;
  if (h.moved || left.length || h.many) { if (e.timeStamp - h.at > HELD || left.length || h.many) w.v = [0, 0]; } else if (tap) touch(w, e);
  paint(h.part);
}
function keys(part) { part.removeAttribute('data-focus'); tapped = true; named(part, 'list').focus({ preventScroll: true }); tapped = false; }
function hover(part, i) { const w = worlds.get(part); if (!w || w.over === i) return; w.over = i; part.toggleAttribute('data-over', i >= 0); paint(part); }
function touch(w, e) {
  if (e.pointerType && e.pointerType !== 'mouse') { keys(w.part); w.keyed = e.timeStamp; }
  const i = under(w, e);
  hover(w.part, -1); // what is chosen flies away from under the mouse
  w.v = [0, 0];
  if (i >= 0) { if (i !== w.chosen) ask(w, i, 'hand'); } else if (w.chosen >= 0) back(w, 'hand'); else { w.rest = !w.rest; w.part.toggleAttribute('data-rest', w.rest); paint(w.part); }
}
function wheel(e) {
  const part = partOf(e, PART), w = worlds.get(part);
  if (!w || isOff(part) || !(e.ctrlKey || part.getRootNode().activeElement === named(part, 'list'))) return;
  e.preventDefault();
  w.goal = clamp(w.goal * Math.exp(-e.deltaY * (e.deltaMode ? 33 : 1) * (e.ctrlKey ? 0.008 : 0.0012)), LOW, HIGH);
  paint(part);
}

define(PART, {
  strokes(part) { noThrow(part, '[data-el="grip"]'); },
  sync(part) {
    const stage = named(part, 'stage'), list = named(part, 'list');
    if (!stage || !list) return;
    give(part, 'role', 'group');
    for (const n of ['title', 'note']) if (named(part, n)) give(named(part, n), 'aria-live', 'polite');
    if (heard.has(part)) return;
    heard.add(part);
    stage.addEventListener('wheel', wheel, { passive: false });
    stage.addEventListener('click', () => {}); // WebKit gives a click for a tap beside the round only where an element itself listens for one
    const data = named(part, 'data');
    if (data && !worlds.has(part)) fill(part, JSON.parse(data.textContent));
  },
  on: {
    sphereplace(e) { const part = partOf(e, PART); if (part) place(part, e.detail); },
    pointerdown(e) {
      const part = partOf(e, PART), grip = part && named(part, 'grip');
      if (!grip || e.target !== grip || e.button || offPart(part)) return;
      const w = worlds.get(part), h = { part, x: e.clientX, y: e.clientY, fromX: e.clientX, fromY: e.clientY, at: e.timeStamp, moved: false, many: false };
      hands.set(e.pointerId, h);
      w.v = [0, 0]; w.flight = null;
      const two = others(h);
      if (two.length) { h.many = true; for (const o of two) o.many = true; w.pinch = { wide: Math.hypot(two[0].x - h.x, two[0].y - h.y) || 1, goal: w.goal }; }
      set(part, 'data-down', '');
      paint(part);
      try { grip.setPointerCapture(e.pointerId); } catch { /* an event that a script made has no pointer */ }
    },
    pointermove(e) {
      const h = hands.get(e.pointerId);
      if (!h) { const part = e.pointerType === 'mouse' && !e.buttons && partOf(e, PART); if (part && worlds.get(part)?.arched) hover(part, !offPart(part) && named(part, 'stage')?.contains(e.target) ? under(worlds.get(part), e) : -1); return; }
      if (!e.buttons || !h.part.isConnected || offPart(h.part)) return lift(e, false);
      const w = worlds.get(h.part), dx = e.clientX - h.x, dy = e.clientY - h.y, two = others(h);
      if (!h.moved && Math.hypot(e.clientX - h.fromX, e.clientY - h.fromY) < SLOP) return;
      const gone = Math.max(1, e.timeStamp - h.at), k = 0.0052 / Math.sqrt(w.zoom) / (two.length + 1);
      Object.assign(h, { moved: true, x: e.clientX, y: e.clientY, at: e.timeStamp });
      w.q = norm(times(times(axis(0, 1, 0, dx * k), axis(1, 0, 0, dy * k)), w.q));
      const f = 1000 / 60 / gone; w.v = [dx * k * f, dy * k * f].map((v, i) => clamp(v * 0.6 + w.v[i] * 0.4, -0.3, 0.3));
      if (two.length && w.pinch) w.zoom = w.goal = clamp(w.pinch.goal * Math.hypot(two[0].x - h.x, two[0].y - h.y) / w.pinch.wide, LOW, HIGH);
      paint(h.part);
    },
    pointerout(e) { const part = partOf(e, PART); if (part && worlds.get(part)?.over >= 0 && !named(part, 'stage')?.contains(e.relatedTarget)) hover(part, -1); },
    pointerup: e => lift(e),
    pointercancel: e => lift(e, false),
    lostpointercapture: e => lift(e, false),
    mousedown(e) {
      const part = partOf(e, PART);
      if (!part || e.button || offPart(part) || !named(part, 'stage')?.contains(e.target)) return;
      e.preventDefault();
      if (!(e.timeStamp - worlds.get(part).keyed < 900)) keys(part);
    },
    click(e) {
      const part = partOf(e, PART), w = worlds.get(part), group = e.target.closest?.('button[data-group]'), option = e.target.closest?.('[role="option"]');
      if (!w || isOff(part)) return;
      if (group && part.contains(group)) {
        const g = w.groups.findIndex(g => String(g.id) === group.dataset.group), on = w.off.has(g);
        if (g >= 0 && send(part, { phase: 'group', group: w.groups[g].id, on, by: 'hand' })) { const now = worldOf(part); groups(part, now.groups.flatMap((o, i) => (o.id === w.groups[g].id ? on : !now.off.has(i)) ? [o.id] : [])); }
      } else if (option) ask(w, +option.dataset.id, 'click'); // a screen reader
      else if (e.target === named(part, 'stage')) touch(w, e); // beside the round: free, or a point that came near
    },
    keydown(e) {
      const part = partOf(e, PART), w = worlds.get(part);
      if (!w || e.target !== named(part, 'list') || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || offPart(part)) return;
      const { list } = w, at = list.indexOf(w.active), to = { ArrowDown: at + 1, ArrowRight: at + 1, ArrowUp: at < 0 ? 0 : at - 1, ArrowLeft: at < 0 ? 0 : at - 1, PageDown: at + 10, PageUp: at - 10, Home: 0, End: list.length - 1 }[e.key];
      const had = part.hasAttribute('data-focus');
      set(part, 'data-focus', '');
      if (to !== undefined && list.length) { e.preventDefault(); go(w, list[clamp(to, 0, list.length - 1)]); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (w.active >= 0 && !e.repeat) ask(w, w.active, 'key'); }
      else if (e.key === 'Escape' && w.chosen >= 0) { e.preventDefault(); back(w, 'key'); }
      else if (e.key === '+' || e.key === '-') { w.goal = clamp(w.goal * (e.key === '+' ? 1.25 : 0.8), LOW, HIGH); }
      else if (e.key.length === 1) { // a letter goes to the next name that begins with it
        const next = [...list.slice(at + 1), ...list.slice(0, at + 1)].find(i => w.points[i].name.toLowerCase().startsWith(e.key.toLowerCase()));
        if (next !== undefined) go(w, next);
      }
      if (!had) paint(part);
    },
    focusin(e) { const part = partOf(e, PART), w = worlds.get(part); if (!w || e.target !== named(part, 'list') || tapped) return; if (!e.target.matches(':focus-visible')) return paint(part); set(part, 'data-focus', ''); if (w.active < 0 && w.list?.length) go(w, w.list[0]); else paint(part); },
    focusout(e) { const part = partOf(e, PART); if (part && e.target === named(part, 'list')) { part.removeAttribute('data-focus'); paint(part); } },
  },
});
return { WORDS, fill, select, focus, groups, chosen, wear, place };
})();
const $picked_card = (() => {
const { all, define, give, idOf, isOff, named, partOf, send, set, write } = $core;

const PART = 'picked-card', NEAR = 6, ACTIONS = 3;
const states = new WeakMap(); // part -> { id, from: what had the focus before, watch: the way back of the phone, own: a person opened it, tag and action: what the buttons stand for }
const stateOf = part => { let s = states.get(part); if (!s) states.set(part, s = { id: null, from: null, watch: null, own: false, tag: [], action: [] }); return s; };
const focused = () => { let at = document.activeElement; while (at?.shadowRoot?.activeElement) at = at.shadowRoot.activeElement; return at === document.body ? null : at; };
const words = (el, text = '') => { if (!el) return; write(el, text); el.hidden = !text; };
function dealt(part, name, list) {
  stateOf(part)[name] = list;
  all(part, `[data-el="${name}"]`).forEach((el, i) => {
    const one = list[i];
    el.hidden = !one;
    if (!one) return;
    write(el, one.name);
    set(el, 'data-id', one.id);
    if (one.role) set(el, 'data-role', one.role); else el.removeAttribute('data-role');
  });
}
function watch(part, s) {
  if (s.watch || !s.own || !part.isConnected || !globalThis.CloseWatcher) return;
  try { s.watch = new CloseWatcher(); } catch { return; }
  s.watch.onclose = () => { s.watch = null; ask(part, 'back'); if (s.id !== null) watch(part, s); };
}
const seen = new ResizeObserver(list => { for (const { target } of list) { const part = target.closest(`[data-part="${PART}"]`), s = part && states.get(part); if (!s || s.id === null) continue; if (target.getClientRects().length) watch(part, s); else { s.watch?.destroy(); s.watch = null; } } });
function hide(part) {
  const s = stateOf(part), card = named(part, 'card'), at = focused(), empty = named(part, 'empty');
  s.id = null; s.own = false;
  s.watch?.destroy(); s.watch = null;
  seen.unobserve(card);
  const held = !at || card.contains(at);
  card.hidden = true;
  if (empty) empty.hidden = false;
  part.removeAttribute('data-chosen');
  write(named(part, 'said'), ' ');
  if (held && s.from?.isConnected) s.from.focus({ preventScroll: true });
  s.from = null;
}
const ask = (part, by) => { const { id } = stateOf(part); if (id !== null && send(part, { phase: 'back', id, by })) hide(part); };
function show(part, thing, { focus = true, from } = {}) {
  begin(part);
  const s = stateOf(part), card = named(part, 'card'), empty = named(part, 'empty'), at = focused(), inside = !!at && card.contains(at), { near = [], actions = [] } = thing;
  if (from) s.from = from; else if (at && !inside) s.from = at;
  s.id = thing.id;
  set(part, 'data-chosen', thing.id);
  if (thing.role) set(card, 'data-role', thing.role); else card.removeAttribute('data-role');
  for (const n of ['kind', 'name', 'line']) words(named(card, n), thing[n]);
  card.hidden = false;
  if (empty) empty.hidden = true;
  const take = () => { card.focus({ preventScroll: true }); return focused() === card; };
  let moved = focus && at !== card && take();
  dealt(part, 'tag', near.slice(0, NEAR));
  dealt(part, 'action', actions.slice(0, ACTIONS));
  for (const n of ['near', 'actions']) { const box = named(card, n); if (box) box.hidden = !(n === 'near' ? near : actions).length; }
  if (!moved && inside && at.closest('[hidden]')) moved = take();
  card.scrollTop = 0;
  write(named(part, 'said'), moved ? ' ' : [thing.kind, thing.name, thing.line].filter(Boolean).join(', '));
  s.own ||= focus;
  watch(part, s); seen.observe(card);
}
function close(part) { if (stateOf(part).id !== null) hide(part); }
const shown = part => stateOf(part).id;
const fill = (part, thing) => show(part, thing, { focus: false });

function begin(part) {
  const card = named(part, 'card'), root = part.getRootNode();
  if (!card) return;
  give(card, 'role', 'group'); give(card, 'tabindex', -1);
  if (!root.getElementById) return;
  const name = named(card, 'name'), more = ['kind', 'line'].map(n => named(card, n)).filter(Boolean);
  if (name) give(card, 'aria-labelledby', idOf(name, root));
  if (more.length) give(card, 'aria-describedby', more.map(el => idOf(el, root)).join(' '));
}
define(PART, {
  sync: begin,
  on: {
    click(e) {
      const part = partOf(e, PART), el = part && e.target.closest('[data-el="tag"], [data-el="action"], [data-el="back"]'), by = e.detail ? 'hand' : 'key';
      if (!el || isOff(el)) return;
      const s = stateOf(part), { id } = s, one = () => s[el.dataset.el][all(part, `[data-el="${el.dataset.el}"]`).indexOf(el)]?.id ?? el.dataset.id; // an id that is a number stays one
      if (el.dataset.el === 'back') ask(part, by);
      else if (el.dataset.el === 'tag') send(part, { phase: 'go', id: one(), from: id, by });
      else send(part, { phase: 'act', act: one(), id, by });
    },
    keydown(e) {
      const part = partOf(e, PART);
      if (!part || e.key !== 'Escape' || e.defaultPrevented || stateOf(part).id === null) return;
      e.preventDefault();
      ask(part, 'key');
    },
  },
});
return { show, close, shown, fill };
})();
const $thread = (() => {
const { all, define, give, isOff, named, partOf, send, set } = $core;
const { still } = $frames;

const PART = 'thread', MOONS = 16, DAYS = 40; // small points round a disc; the days that come in one after the other
const WORDS = { lang: 'en', things: { one: '1 thing', other: '{n} things' }, more: { one: 'and 1 more', other: 'and {n} more' }, year: '{year}, {things}: {top} {more}', about: 'about {year}', some: 'some time in {year}', day: 'some day', item: '{date}, {name}, {group}', gap: { one: '{from}: nothing', other: '{from} to {to}: nothing' } };

const worlds = new WeakMap(); // part -> { years, open, order, … }
const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '').trim(), make = (tag, data = {}, text) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(data)) el.dataset[k] = v; if (text !== undefined) el.textContent = text; return el; };
function dateOf(text) {
  const [, about, year, month, day] = /^(~?)(-?\d{1,4})(?:-(\d\d))?(?:-(\d\d))?$/.exec(String(text)) ?? [];
  if (!year) throw new Error(`thread: ${text} is no date`);
  return { about: !!about, year: +year, month: about ? 0 : +(month ?? 0), day: about ? 0 : +(day ?? 0) };
}
function chance(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const plural = (w, forms, n, by = {}) => said(forms[w.rule.select(n)] ?? forms.other, { n, ...by });
const format = (w, date, how) => { const d = new Date(Date.UTC(2000, date.month - 1, date.day || 1)); d.setUTCFullYear(date.year); return new Intl.DateTimeFormat(w.words.lang, { timeZone: 'UTC', ...how }).format(d); };
const dated = (w, { date: d }) => d.about ? said(w.words.about, d) : !d.month ? said(w.words.some, d) : d.day ? format(w, d, { day: 'numeric', month: 'long', year: 'numeric' }) : format(w, d, { month: 'long', year: 'numeric' });

function fill(part, { items, groups: list = [], order: way, words = {} }) {
  const was = worlds.get(part), groups = new Map(list.map((g, i) => [g.id, { role: i + 1, ...g }])), w = { part, words: { ...WORDS, ...words }, groups, years: new Map(), items: new Map(), order: way ?? was?.order ?? 'back', open: was?.open ?? new Set(), chosen: was?.chosen ?? null, at: was?.at ?? null, seen: was?.seen ?? new Set() };
  w.rule = new Intl.PluralRules(w.words.lang);
  for (const item of items) {
    if (!groups.has(item.group)) groups.set(item.group, { id: item.group, name: item.group ?? '', role: groups.size + 1 });
    const one = { data: item, date: dateOf(item.date), group: groups.get(item.group) };
    w.items.set(String(item.id), one);
    if (!w.years.has(one.date.year)) w.years.set(one.date.year, []);
    w.years.get(one.date.year).push(one);
  }
  for (const own of w.years.values()) own.sort((a, b) => a.date.month - b.date.month || a.date.day - b.date.day);
  w.most = Math.max(1, ...[...w.years.values()].map(y => y.length));
  w.open = new Set([...w.open].filter(y => w.years.has(y)));
  if (!w.items.has(w.chosen)) w.chosen = null;
  worlds.set(part, w);
  draw(w);
}
function draw(w) {
  const { part } = w, box = named(part, 'years'), years = [...w.years.keys()].sort((a, b) => a - b), rows = [];
  if (!box) return;
  part.toggleAttribute('data-calm', still(part));
  if (!w.years.has(w.at)) w.at = null;
  years.forEach((year, i) => { const from = years[i - 1] + 1; if (i && from < year && part.hasAttribute('data-gaps')) rows.push(gap(w, from, year - 1)); rows.push(row(w, year)); });
  if (w.order === 'back') rows.reverse();
  w.at ??= +rows.find(r => r.dataset.year)?.dataset.year;
  box.replaceChildren(...rows);
  const turn = named(part, 'turn');
  if (turn) set(turn, 'aria-pressed', w.order === 'start');
  rove(w);
  for (const r of rows) { views.observe(r); if (r.dataset.year) eyes.observe(r); }
}
function gap(w, from, to) {
  const li = make('li', { gap: from }), span = make('span', {}, plural(w, w.words.gap, to - from + 1, { from, to }));
  li.style.setProperty('--years', to - from + 1);
  li.append(make('i', { line: '' }), span);
  return li;
}
function row(w, year) {
  const own = w.years.get(year), n = own.length, top = own.reduce((a, b) => (b.data.weight ?? 1) > (a.data.weight ?? 1) ? b : a), li = make('li', { year, role: top.group.role }), open = w.open.has(year);
  const button = make('button', { open: '' }), words = make('span', { words: '' }), things = plural(w, w.words.things, n), more = n > 1 ? plural(w, w.words.more, n - 1) : '';
  li.style.cssText = `--thread-r: ${Math.min(46, Math.round(3 + Math.sqrt(n) * 3.4))}px; --thread-long: ${(0.5 + 0.5 * Math.log(n + 1) / Math.log(w.most + 1)).toFixed(3)}`;
  button.type = 'button';
  button.setAttribute('aria-expanded', open);
  button.setAttribute('aria-label', said(w.words.year, { year, things, top: top.data.name, more }));
  words.append(make('b', { when: '' }, year), make('span', { top: '' }, top.data.name), ...more ? [make('span', { more: '' }, more)] : []);
  button.append(make('i', { stem: '' }), make('i', { disc: '' }), words);
  li.append(make('i', { line: '' }), button);
  if (w.seen.has(year) || still(w.part)) li.dataset.seen = '';
  if (open) { li.dataset.unfolded = ''; li.append(fold(w, year, true)); }
  return li;
}
function fold(w, year, still0 = false) {
  const box = make('div', { fold: '' }), inner = make('div'), months = new Map();
  let i = 0;
  for (const one of w.years.get(year)) { const { about, month } = one.date, key = about ? 'about' : month; if (!months.has(key)) months.set(key, []); months.get(key).push(one); }
  for (const [key, own] of months) {
    const text = key === 'about' ? said(w.words.about, { year }) : key ? format(w, { year, month: key }, { month: 'long' }) : said(w.words.some, { year }), group = make('div'), list = make('ul');
    group.setAttribute('role', 'group'); group.setAttribute('aria-label', key && key !== 'about' ? format(w, { year, month: key }, { month: 'long', year: 'numeric' }) : text);
    for (const one of own) {
      const li = make('li'), b = make('button', { item: one.data.id, role: one.group.role }), { day } = one.date;
      b.type = 'button'; b.style.setProperty('--i', still0 ? 0 : Math.min(DAYS, i++));
      b.setAttribute('aria-label', said(w.words.item, { date: dated(w, one), name: one.data.name, group: one.group.name }));
      if (String(one.data.id) === w.chosen) b.setAttribute('aria-current', 'true');
      b.append(make('i'), make('span', { day: '' }, day || (key && key !== 'about' ? w.words.day : '')), make('span', { name: '' }, one.data.name));
      li.append(b); list.append(li);
    }
    group.append(make('p', { month: '' }, text), list);
    inner.append(group);
  }
  box.append(inner);
  return box;
}
function moons(w, li, on) {
  const disc = li.querySelector('[data-disc]');
  if (!on) return disc.replaceChildren();
  if (disc.firstChild) return;
  const own = w.years.get(+li.dataset.year), rnd = chance(li.dataset.year), n = Math.min(MOONS, own.length - 1);
  disc.replaceChildren(...Array.from({ length: Math.max(0, n) }, (_, i) => { const moon = make('i', { moon: '', role: own[Math.floor(i * own.length / n)].group.role }); moon.style.cssText = `--at: ${Math.round((i + rnd() * 0.7) / n * 360)}deg; --far: ${(7 + rnd() * 15).toFixed(1)}px; --turn: ${Math.round(50 + rnd() * 70)}s`; moon.append(make('i')); return moon; }));
}
const eyes = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) {
  const w = worlds.get(target.closest(`[data-part="${PART}"]`));
  if (!w || !target.isConnected) continue;
  if (isIntersecting) { w.seen.add(+target.dataset.year); target.dataset.seen = ''; }
  moons(w, target, isIntersecting);
} }, { rootMargin: '0px 0px -24px 0px' });

const views = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) target.dataset.view = isIntersecting ? 'in' : 'out'; });

const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('thread: fill() comes first'); return w; };
const rowOf = (w, year) => named(w.part, 'years').querySelector(`:scope > li[data-year="${year}"]`);
function unfold(w, year, on) {
  const li = rowOf(w, year), was = li.querySelector('[data-fold]');
  if (on) w.open.add(year); else w.open.delete(year);
  set(li.querySelector('[data-open]'), 'aria-expanded', on);
  if (on) { if (!was) li.append(fold(w, year)); li.getBoundingClientRect(); li.dataset.unfolded = ''; }
  else { delete li.dataset.unfolded; const gone = () => { if (!w.open.has(year)) li.querySelector('[data-fold]')?.remove(); }; if (still(w.part) || !was) gone(); else Promise.allSettled(was.getAnimations().map(a => a.finished)).then(gone); }
  rove(w);
}
function open(part, year, on = true) { const w = worldOf(part); if (!w.years.has(year)) throw new Error(`thread: nothing in ${year}`); if (w.open.has(year) !== on) unfold(w, year, on); }
function select(part, id) {
  const w = worldOf(part), one = id === null ? null : w.items.get(String(id));
  if (id !== null && !one) throw new Error(`thread: no thing ${id}`);
  w.chosen = one ? String(id) : null;
  for (const b of all(part, '[data-item][aria-current]')) b.removeAttribute('aria-current');
  if (!one) return;
  if (!w.open.has(one.date.year)) unfold(w, one.date.year, true);
  all(rowOf(w, one.date.year), '[data-item]').find(b => b.dataset.item === String(id)).setAttribute('aria-current', 'true');
}
function order(part, way) { const w = worldOf(part); if (w.order === way) return; w.order = way; w.at = null; draw(w); const box = named(part, 'years'); box.scrollTop = 0; }
const opened = part => [...worldOf(part).open].sort((a, b) => a - b);

function rove(w) {
  for (const li of named(w.part, 'years').children) {
    const button = li.querySelector('[data-open]'); if (!button) continue;
    set(button, 'tabindex', +li.dataset.year === w.at ? 0 : -1);
    const days = all(li, '[data-item]'), on = days.find(d => d.getAttribute('tabindex') === '0') ?? days[0];
    for (const d of days) set(d, 'tabindex', d === on ? 0 : -1);
  }
}
function go(el) { el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'nearest' }); }
define(PART, {
  sync(part) {
    give(part, 'role', 'group');
    const box = named(part, 'years'), data = named(part, 'data');
    if (box) give(box, 'role', 'list'); // Safari takes a list with no signs for no list
    if (data && !worlds.has(part)) fill(part, JSON.parse(data.textContent));
  },
  on: {
    click(e) {
      const part = partOf(e, PART), w = worlds.get(part), button = e.target.closest?.('button');
      if (!w || !button || isOff(part) || isOff(button)) return;
      const by = e.detail ? 'hand' : 'key';
      if (button === named(part, 'turn')) { const way = w.order === 'back' ? 'start' : 'back'; if (send(part, { phase: 'order', order: way, by })) order(part, way); return; }
      if (button.hasAttribute('data-open')) { const year = +button.closest('[data-year]').dataset.year, on = !w.open.has(year); w.at = year; rove(w); if (send(part, { phase: 'open', year, on, by })) unfold(w, year, on); return; }
      if (button.hasAttribute('data-item')) { const { data } = w.items.get(button.dataset.item); if (send(part, { phase: 'choose', id: data.id, item: data, by })) select(part, data.id); }
    },
    keydown(e) {
      const part = partOf(e, PART), w = worlds.get(part), button = e.target.closest?.('[data-open], [data-item]');
      if (!w || !button || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const li = button.closest('[data-year]'), year = +li.dataset.year, isYear = button.hasAttribute('data-open'), years = all(named(part, 'years'), ':scope > [data-year] > [data-open]'), days = all(li, '[data-item]'), at = isYear ? years.indexOf(button) : days.indexOf(button);
      let to;
      if (isYear) to = { ArrowDown: years[at + 1], ArrowUp: years[at - 1], Home: years[0], End: years.at(-1), PageDown: years[Math.min(years.length - 1, at + 10)], PageUp: years[Math.max(0, at - 10)] }[e.key];
      else to = { ArrowDown: days[at + 1] ?? years[years.indexOf(li.querySelector('[data-open]')) + 1], ArrowUp: days[at - 1] ?? li.querySelector('[data-open]'), ArrowLeft: li.querySelector('[data-open]'), Escape: li.querySelector('[data-open]'), Home: days[0], End: days.at(-1) }[e.key];
      if (isYear && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        const on = e.key === 'ArrowRight';
        e.preventDefault();
        if (on && w.open.has(year)) to = days[0]; else if (on !== w.open.has(year)) { if (send(part, { phase: 'open', year, on, by: 'key' })) unfold(w, year, on); return; }
      }
      if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'PageDown', 'PageUp', 'Escape'].includes(e.key) && (to || e.key !== 'Escape')) e.preventDefault();
      go(to);
    },
    focusin(e) {
      const part = partOf(e, PART), w = worlds.get(part), li = e.target.closest?.('[data-year]');
      if (!w || !li) return;
      if (e.target.hasAttribute('data-open')) w.at = +li.dataset.year; else for (const d of all(li, '[data-item]')) set(d, 'tabindex', d === e.target ? 0 : -1);
      rove(w);
    },
  },
});
return { WORDS, fill, open, select, order, opened };
})();
const $filter_rail = (() => {
const { all, arrows, define, give, isOff, named, partOf, send, set: put, write } = $core;

const PART = 'filter-rail', GAP = 6, EDGE = 12; // px from the rail to its list, and from the list to the edge of the window
const WORDS = { rail: 'Filter, {on} of {all}', count: '{on} of {all}', every: 'All {all}', all: 'All', none: 'None', which: '{word}, {name}' };
const rails = new WeakMap(), heard = new WeakSet(); // part -> { sections, set, words }
const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '');
const make = (tag, data = {}, text) => { const el = document.createElement(tag); if (tag === 'button') el.type = 'button'; Object.assign(el.dataset, data); if (text !== undefined) el.textContent = text; return el; };
const colour = i => i % 6 + 1;
const isOrder = section => section.kind === 'order';
const railOf = part => { const w = rails.get(part); if (!w) throw new Error('filter-rail: fill() comes first'); return w; };

function whole(w, some = {}) {
  return Object.fromEntries(w.sections.map(s => {
    const own = some[s.id] ?? w.set?.[s.id];
    if (isOrder(s)) { const one = s.items.find(i => i.id === own?.id) ?? s.items[0]; return [s.id, { id: one?.id ?? null, way: own?.id === one?.id && own?.way ? 1 : 0 }]; }
    const on = own && new Set(own);
    return [s.id, s.items.filter(i => !on || on.has(i.id)).map(i => i.id)];
  }));
}
function fill(part, { sections, set: some, words = {} }) {
  begin(part);
  const held = holds(part), list = named(part, 'list'), marks = named(part, 'marks'), was = rails.get(part), w = { sections, words: { ...WORDS, ...words }, set: {} };
  for (const s of sections) { const old = was?.sections.find(o => o.id === s.id), had = old && new Set(old.items.map(i => i.id)); if (old) w.set[s.id] = isOrder(s) ? was.set[s.id] : s.items.filter(i => !had.has(i.id) || was.set[s.id].includes(i.id)).map(i => i.id); }
  w.set = whole(w, some);
  rails.set(part, w);
  marks.replaceChildren(...(sections[0]?.items ?? []).map((item, i) => make('i', { role: item.role ?? colour(i) })));
  list.replaceChildren(...sections.map(s => {
    const box = make('div', { section: s.id }), head = make('div', { head: '' }), name = make('p', { name: '' }, s.name);
    head.append(name);
    if (!isOrder(s)) head.append(make('button', { all: s.id }, w.words.all));
    const items = make('div', { items: isOrder(s) ? 'order' : 'many' });
    items.setAttribute('role', 'group'); items.setAttribute('aria-label', s.name);
    items.append(...s.items.map((item, i) => {
      const role = item.role ?? (s === sections[0] ? colour(i) : null), b = make('button', { item: '', ...role && { role }, ...item.state && { state: item.state } });
      b.value = item.id;
      b.append(make('i', {}), make('span', {}, item.name));
      if (isOrder(s)) b.append(make('em', {}, item.ways?.[0] ?? '')); else if (item.count !== undefined) b.append(make('b', {}, String(item.count)));
      return b;
    }));
    box.append(head, items);
    return box;
  }));
  drawn(part, w);
  if (held) (all(list, 'button').find(b => rowOf(b) === held) ?? list.querySelector('button') ?? named(part, 'rail')).focus({ preventScroll: true });
}
const rowOf = b => [b.closest('[data-section]').dataset.section, 'all' in b.dataset ? '' : `=${b.value}`].join();
const holds = part => { const at = part.getRootNode().activeElement, b = at && named(part, 'list').contains(at) && at.closest('[data-section] button'); return b ? rowOf(b) : null; };
function drawn(part, w) {
  const list = named(part, 'list'), first = w.sections[0], own = isOrder(first ?? {}) ? null : new Set(w.set[first?.id] ?? []), by = { on: own?.size ?? 0, all: first?.items.length ?? 0 };
  [...named(part, 'marks').children].forEach((mark, i) => mark.toggleAttribute('data-on', !!own?.has(first.items[i].id)));
  write(named(part, 'count'), said(by.on === by.all ? w.words.every : w.words.count, by));
  put(named(part, 'rail'), 'aria-label', said(w.words.rail, by));
  for (const s of w.sections) {
    const box = list.querySelector(`[data-section="${CSS.escape(s.id)}"]`), now = w.set[s.id], buttons = all(box, '[data-item]');
    s.items.forEach((item, i) => {
      const on = isOrder(s) ? now.id === item.id : now.includes(item.id);
      put(buttons[i], 'aria-pressed', on);
      if (!isOrder(s)) return;
      const way = on ? now.way : 0;
      put(buttons[i], 'data-way', way);
      write(buttons[i].querySelector('em'), item.ways?.[way] ?? '');
    });
    const every = box.querySelector('[data-all]');
    if (!every) continue;
    const word = now.length === s.items.length ? w.words.none : w.words.all;
    write(every, word);
    put(every, 'aria-label', said(w.words.which, { word, name: s.name }));
  }
}
function ask(part, w, section, value) {
  if (!send(part, { phase: 'set', section: section.id, set: structuredClone({ ...w.set, [section.id]: value }) })) return;
  const now = rails.get(part), had = new Set(section.items.map(i => i.id));
  now.set = whole(now, { [section.id]: now === w || isOrder(section) ? value : [...value, ...(now.set[section.id] ?? []).filter(id => !had.has(id))] });
  drawn(part, now);
}
function set(part, some) { const w = railOf(part); w.set = whole(w, some); drawn(part, w); }
const chosen = part => structuredClone(railOf(part).set);
function close(part) { const list = named(part, 'list'); if (list.matches(':popover-open')) list.hidePopover(); }

function stand(part, first) {
  const list = named(part, 'list'), r = named(part, 'rail').getBoundingClientRect(), high = innerHeight, wide = document.documentElement.clientWidth, low = high - r.bottom, under = first ? low >= Math.min(320, r.top) : list.style.bottom === 'auto', own = Math.min(320, wide - 2 * EDGE);
  Object.assign(list.style, { left: `${Math.max(EDGE, Math.min(r.left + r.width / 2 - own / 2, wide - EDGE - own))}px`, width: `${own}px`, maxHeight: `${Math.max(120, (under ? low : r.top) - GAP - EDGE)}px`, top: under ? `${r.bottom + GAP}px` : 'auto', bottom: under ? 'auto' : `${high - r.top + GAP}px` });
}
const open = new Set(), follow = () => { for (const part of open) stand(part); };
const hear = () => { for (const type of ['scroll', 'resize']) open.size ? addEventListener(type, follow, { passive: true, capture: true }) : removeEventListener(type, follow, { capture: true }); };
const gone = new ResizeObserver(seen => { for (const { target } of seen) if (!target.matches(':popover-open')) shut(target.closest(`[data-part="${PART}"]`), target); });
const left = new IntersectionObserver(seen => { for (const { target, isIntersecting } of seen) if (!isIntersecting) { const part = target.closest(`[data-part="${PART}"]`); if (open.has(part)) close(part); } });
function shut(part, list) { if (part) left.unobserve(named(part, 'rail'));  gone.unobserve(list); part?.removeAttribute('data-open'); open.delete(part); hear(); }

function begin(part) {
  const rail = named(part, 'rail'), list = named(part, 'list');
  if (!rail || !list) return;
  give(list, 'popover', 'auto'); give(list, 'role', 'group');
  if (rail.popoverTargetElement !== list) rail.popoverTargetElement = list;
  if (heard.has(part)) return;
  heard.add(part);
  list.addEventListener('beforetoggle', e => {
    const on = e.newState === 'open';
    if (on) { part.setAttribute('data-open', ''); stand(part, true); open.add(part); hear(); gone.observe(list); left.observe(rail); } else shut(part, list);
    if (!on && list.contains(part.getRootNode().activeElement)) rail.focus({ preventScroll: true });
  });
}
define(PART, {
  sync(part) {
    begin(part);
    const data = named(part, 'data');
    if (data && !rails.has(part)) fill(part, JSON.parse(data.textContent));
  },
  on: {
    click(e) {
      const part = partOf(e, PART), w = rails.get(part), every = w && e.target.closest('[data-all]'), one = w && e.target.closest('[data-item]'), own = (every ?? one)?.closest('[data-section]').dataset.section, s = own !== undefined && w.sections.find(s => String(s.id) === own);
      if (every) ask(part, w, s, w.set[s.id].length === s.items.length ? [] : s.items.map(i => i.id));
      if (!one || isOff(one)) return;
      const item = s.items.find(i => String(i.id) === one.value), now = w.set[s.id];
      if (isOrder(s)) ask(part, w, s, { id: item.id, way: now.id === item.id && item.ways?.length > 1 ? 1 - now.way : 0 });
      else ask(part, w, s, s.items.map(i => i.id).filter(i => i === item.id ? !now.includes(i) : now.includes(i)));
    },
    keydown(e, root) { const group = partOf(e, PART) && e.target.closest?.('[data-items]'); if (group) arrows(e, group, root, { items: '[data-item]', state: 'aria-pressed', many: true, upDown: true }); },
  },
});
return { WORDS, fill, set, chosen, close };
})();
const $sphere_swap = (() => {
const { all, define, isOff, named, partOf, send, set, within, write } = $core;
const { still } = $frames;

const PART = 'sphere-swap', LONG = 1800, STALL = 100; // ms: the whole way; the longest step of one picture, so that a page that stood still does not jump
const PHONE = 600, SMALL = 26, WIDE = 46, EDGE = 12, LABEL = 24; // px: a box narrower than this has the first radius; the way to the edge; the line of the name under the ball
const ways = new WeakMap(); // part -> { at: the one that is large or on its way to be, p: 0 the first is large, 1 the second, room, raf, last }
const ease = t => t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const balls = part => all(part, '[data-part="sphere"]').slice(0, 2), nameOf = ball => ball.getAttribute('aria-label') ?? '', valueOf = (ball, i) => ball.dataset.value ?? String(i);

function measure(part) {
  const box = part.getBoundingClientRect(), stages = balls(part).map(b => named(b, 'stage')?.getBoundingClientRect());
  if (stages.length < 2 || !stages.every(s => s?.width && s.height)) return null;
  const r = box.width < PHONE ? SMALL : WIDE, size = Math.max(44, 2 * r + 8), X = box.width - EDGE - size / 2, Y = Math.min(...stages.map(s => s.bottom)) - box.top - LABEL - 4 - size / 2;
  for (const [name, value] of [['x', X], ['y', Y], ['size', size]]) part.style.setProperty(`--swap-${name}`, `${value}px`);
  return stages.map(s => { const left = s.left - box.left, top = s.top - box.top; return { x: X - left - s.width / 2, y: Y - top - s.height / 2, r, keep: { x: X - size / 2 - 4 - left, y: Y - size / 2 - 4 - top, wide: size + 8, tall: size + LABEL + 8 } }; });
}
function draw(part, way) {
  const { room, p } = way, on = p !== way.at, first = ease(p); // how far the first one is on its way to the corner
  balls(part).forEach((ball, i) => {
    ball.dispatchEvent(new CustomEvent('sphereplace', { bubbles: true, detail: { ...room[i], q: i ? 1 - first : first, near: !i, moving: on } }));
    ball.toggleAttribute('data-front', i ? p < 0.5 : p >= 0.5);
    ball.toggleAttribute('inert', on || i !== way.at);
  });
  part.toggleAttribute('data-moving', on);
  set(part, 'data-laid', '');
  if (on) way.raf ||= requestAnimationFrame(t => tick(part, t));
}
function tick(part, now) {
  const way = ways.get(part);
  way.raf = 0;
  if (!part.isConnected || !way.room) return void (way.last = 0);
  const gone = way.last ? Math.min(STALL, now - way.last) : 0;
  way.last = now;
  way.p = clamp(way.p + (way.at ? 1 : -1) * gone / LONG, 0, 1);
  draw(part, way);
  if (way.p === way.at) { way.last = 0; write(named(part, 'said'), nameOf(balls(part)[way.at])); }
}
function label(part) {
  const way = ways.get(part), button = named(part, 'swap'), other = balls(part)[1 - way.at];
  if (!button || !other) return;
  set(button, 'aria-label', (part.dataset.text ?? 'Go to {name}').replace('{name}', nameOf(other)));
  write(named(part, 'to'), nameOf(other));
}
const sizes = new ResizeObserver(list => requestAnimationFrame(() => { for (const part of new Set(list.map(({ target }) => target.closest(`[data-part="${PART}"]`)))) { const way = ways.get(part); if (!way) continue; way.room = measure(part) ?? way.room; if (way.room) draw(part, way); } }));
function begin(part) {
  const two = balls(part);
  if (two.length < 2 || ways.has(part)) return ways.get(part);
  const at = Math.max(0, two.findIndex((b, i) => valueOf(b, i) === part.dataset.at)), way = { at, p: at, room: null, raf: 0, last: 0, told: false };
  ways.set(part, way);
  two[1 - at].inert = true;
  for (const el of [part, ...two.map(b => named(b, 'stage'))]) if (el) sizes.observe(el);
  label(part);
  write(named(part, 'said'), nameOf(two[at])); // so that the first change is one for a screen reader too
  return way;
}
function tell(part) { const way = begin(part); if (!way || way.told) return way; way.told = true; if (way.room) draw(part, way); return way; }
function to(part, value) {
  const way = begin(part), two = balls(part), at = two.findIndex((b, i) => valueOf(b, i) === String(value));
  if (!way || at < 0) throw new Error(way ? `sphere-swap: no sphere ${value}` : 'sphere-swap: it needs two spheres');
  if (at === way.at) return;
  const root = part.getRootNode(), held = two[way.at].contains(root.activeElement);
  way.at = at;
  set(part, 'data-at', valueOf(two[at], at));
  label(part);
  if (held) named(part, 'swap')?.focus({ preventScroll: true });
  if (still(part) || !way.room) { way.p = at; cancelAnimationFrame(way.raf); way.raf = 0; if (way.room) { draw(part, way); write(named(part, 'said'), nameOf(two[at])); } } else way.raf ||= requestAnimationFrame(t => tick(part, t));
}
const large = part => { const { at } = begin(part); return valueOf(balls(part)[at], at); };

define(PART, {
  sync(part) { if (tell(part)) label(part); },
  opens(el) { for (const part of within(el, `[data-part="${PART}"]`)) tell(part); },
  on: {
    click(e) {
      const part = partOf(e, PART), button = part && e.target.closest('[data-el="swap"]'), way = button && begin(part);
      if (!way || isOff(button)) return;
      const other = 1 - way.at, value = valueOf(balls(part)[other], other);
      if (send(part, { phase: 'swap', to: value, by: e.detail ? 'hand' : 'key' })) to(part, value);
    },
  },
});
return { to, large };
})();
const $place = (() => {
const up = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
const isPage = box => box === document.scrollingElement;
function scroller(el) {
  const root = document.documentElement;
  for (let at = up(el); at && at !== root; at = up(at)) {
    if (at === document.body && getComputedStyle(root).overflowY === 'visible') break;
    if (at.scrollHeight > at.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(at).overflowY)) return at;
  }
  return document.scrollingElement;
}
const topOf = el => el.getBoundingClientRect().top;
const whole = px => Math.round(px * devicePixelRatio) / devicePixelRatio;

const rooms = new WeakMap(); // part -> { px, box, less, off() }
function give(part, box, px) {
  const from = isPage(box) ? document : box, on = rooms.get(part) ?? { px: 0, box, less, off() { from.removeEventListener('scroll', less); rooms.delete(part); part.style.removeProperty('--place-room'); } };
  function less() {
    const needed = box.scrollTop <= 0 ? 0 : Math.max(0, Math.ceil(box.scrollTop - (box.scrollHeight - on.px - box.clientHeight)));
    if (needed < on.px) put(needed);
  }
  function put(value) { on.px = value; if (value) part.style.setProperty('--place-room', `${value}px`); else on.off(); }
  if (!rooms.has(part)) { rooms.set(part, on); from.addEventListener('scroll', less, { passive: true }); }
  put(on.px + Math.ceil(px));
}

const still = new Map(); // element -> { was, by }
function anchorOff(box) {
  const el = isPage(box) ? document.documentElement : box, on = still.get(el) ?? { was: el.style.overflowAnchor, by: 0 };
  still.set(el, on); on.by++;
  el.style.overflowAnchor = 'none';
  return () => requestAnimationFrame(() => requestAnimationFrame(() => { if (--on.by) return; still.delete(el); el.style.overflowAnchor = on.was; }));
}

function hold(part, el, change, top = topOf(el)) {
  const first = scroller(el), again = anchorOff(first);
  part.dataset.holding = '';
  try {
    change();
    const box = isPage(first) ? scroller(el) : first, goal = typeof top === 'function' ? top(box) : top;
    const move = () => {
      const off = topOf(el) - goal, to = box.scrollTop + off, go = top => box.scrollTo({ top, behavior: 'instant' });
      if (Math.abs(off) > 0.5) go(whole(to));
      if (Math.abs(topOf(el) - goal) > 0.5) go(Math.round(to));
      return topOf(el) - goal;
    };
    const low = move();
    if (low > 0.5) { give(part, box, low + box.clientHeight); move(); }
    rooms.get(part)?.less();
  } finally { delete part.dataset.holding; again(); }
}
const px = value => parseFloat(value) || 0;
const headOf = (el, box) => (isPage(box) ? 0 : topOf(box) + box.clientTop) + px(getComputedStyle(el).scrollMarginTop) + px(getComputedStyle(isPage(box) ? document.documentElement : box).scrollPaddingTop);
function bring(part, el, change = () => {}) {
  hold(part, el, change, box => headOf(el, box));
  for (let box = scroller(el); !isPage(box);) { box = scroller(box); if (!within(el, box)) box.scrollTo({ top: box.scrollTop + topOf(el) - headOf(el, box), behavior: 'instant' }); }
}
function within(el, box) { const r = el.getBoundingClientRect(), page = isPage(box), from = page ? 0 : topOf(box); return r.top >= from - 0.5 && r.bottom <= from + (page ? innerHeight : box.clientHeight) + 0.5; }
const inView = el => within(el, scroller(el));

function asked() {
  const refs = new Set(), does = new WeakMap();
  return { set(part, run) { if (!does.has(part)) refs.add(new WeakRef(part)); does.set(part, run); }, each(go) { for (const ref of refs) { const part = ref.deref(); if (!part) refs.delete(ref); else if (part.isConnected) go(part, does.get(part)); } } };
}
const named = asked(), folds = asked(), opened = new WeakMap(); // part -> the address that it opened last
function ask(part, opens) {
  const name = `#${part.dataset.address}-`;
  let hash = location.hash;
  try { hash = decodeURIComponent(hash); } catch { /* a % that is only a % */ }
  if (opened.get(part) === hash) return;
  opened.delete(part);
  if (part.dataset.address && hash.startsWith(name) && opens(hash.slice(name.length))) opened.set(part, hash);
}
let hears = false;
function address(part, opens) {
  if (!hears) { hears = true; addEventListener('hashchange', () => named.each(ask)); }
  named.set(part, opens);
  if (part.isConnected) ask(part, opens);
}
let back = [];
addEventListener('beforeprint', () => { if (!back.length) folds.each((_, all) => back.push(all())); });
addEventListener('afterprint', () => { for (const again of back.splice(0)) again(); });
const printed = (part, all) => folds.set(part, all);
const unfold = list => { const shut = list.filter(d => !d.open); for (const d of shut) d.open = true; return () => { for (const d of shut) d.open = false; }; };
return { up, isPage, scroller, topOf, hold, bring, inView, address, printed, unfold };
})();
const $make = (() => {
const { all } = $core;

const make = (tag, data = {}, ...inside) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(data)) if (v !== undefined && v !== false) el.dataset[k] = v === true ? '' : v; el.append(...inside.filter(x => x !== undefined && x !== null && x !== '')); return el; };
const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '').trim();
function link(text, href, data = {}) {
  let to = null;
  try { to = new URL(href, document.baseURI); } catch { /* no address */ }
  const el = make('a', data, text);
  if (to && (/^(https?|mailto|tel):$/.test(to.protocol) || to.protocol === location.protocol)) el.href = href;
  return el;
}
const dataOf = part => { const el = all(part, '[data-el="data"]').find(d => d.closest('[data-part]') === part); return el && JSON.parse(el.textContent); };
function keepFocus(part, keyOf, draw, find) {
  const root = part.getRootNode(), at = root.activeElement, key = at && part.contains(at) ? keyOf(at) : null;
  draw();
  if (key !== null && key !== undefined && root.activeElement !== at) find(key)?.focus({ preventScroll: true });
}
const heard = new WeakSet();
function folds(part, which, fold) {
  if (heard.has(part)) return;
  heard.add(part);
  let hand = false;
  part.addEventListener('click', e => { hand = e.detail > 0; }, true);
  part.addEventListener('partchange', e => {
    if (e.target === part || !e.target.matches(which)) return;
    e.stopPropagation(); e.preventDefault(); // the native turn would come before the place is measured
    fold(e.target, e.detail.open, hand ? 'hand' : 'key');
  }, true);
}
const tell = (el, text) => { if (el) el.textContent = text && el.textContent === text ? `${text}\u00A0` : text; };
return { make, said, link, dataOf, keepFocus, folds, tell };
})();
const $role_rows = (() => {
const { all, define, give, named, send } = $core;
const { dataOf, folds, keepFocus, make, said } = $make;
const { hold, printed, unfold } = $place;

const PART = 'role-rows', LEAST = 2, MOST = 7; // steps of a scale: more cannot be told apart at a glance
const WORDS = { step: '{at} of {of}, {name}', key: 'What the marks mean' };

function check(scale, at) {
  const of = scale.length;
  if (of < LEAST || of > MOST) throw new Error(`role-rows: a scale has ${LEAST} to ${MOST} steps, and this one has ${of}`);
  if (!Number.isInteger(at) || at < 1 || at > of) throw new Error(`role-rows: ${at} is no step of a scale of ${of}`);
}
function mark(scale, at, words = WORDS) {
  check(scale, at);
  const names = scale.map(s => s.name ?? s), of = names.length;
  const el = make('span', { scale: at }, make('span', { pips: '' }, ...names.map((_, i) => make('i', { pip: '', on: i < at }))), make('span', { word: '' }, names[at - 1]));
  el.setAttribute('role', 'img');
  el.setAttribute('aria-label', said(words.step, { at, of, name: names[at - 1] }));
  return el;
}
const filled = new WeakSet();
function fill(part, { roles, scale, words: own = {} }) {
  const words = { ...WORDS, ...own }, list = named(part, 'rows'), key = named(part, 'key'), marks = roles.map(r => mark(scale, r.at, words));
  filled.add(part);
  wire(part);
  list.replaceChildren(...roles.map((r, i) => make('li', { row: r.id ?? i }, make('span', { name: '' }, r.name), marks[i], r.does ? make('span', { does: '' }, r.does) : '')));
  if (!key) return;
  const steps = make('ol', { steps: '' }, ...scale.map((s, i) => make('li', {}, mark(scale, i + 1, words), s.about ? make('span', { about: '' }, s.about) : '')));
  steps.setAttribute('role', 'list');
  const was = key.querySelector('details')?.open, fold = make('details', { part: 'disclosure', key: '' }, make('summary', {}, make('span', {}, words.key), make('i', { turn: '' })), steps);
  if (was) fold.open = true;
  keepFocus(part, at => key.contains(at) || null, () => key.replaceChildren(fold), () => fold.firstElementChild);
}
function build(data, name) {
  const part = make('div', { part: PART, el: PART, inside: '' }, make('ul', { el: 'rows' }), make('div', { el: 'key' }));
  part.setAttribute('aria-label', name);
  fill(part, data);
  return part;
}
function wire(part) {
  folds(part, '[data-key]', (el, on, by) => { if (send(part, { phase: 'key', on, by })) hold(part, el, () => { el.open = on; }); });
  if (!part.hasAttribute('data-inside')) printed(part, () => unfold(all(part, '[data-key]')));
}

define(PART, {
  sync(part) {
    give(part, 'role', 'group');
    const list = named(part, 'rows'), data = !filled.has(part) && dataOf(part);
    if (list) give(list, 'role', 'list'); // Safari takes a list with no signs for no list
    if (data) fill(part, data);
  },
});
return { WORDS, check, mark, fill, build };
})();
const $task_cards = (() => {
const { define, give, named, send } = $core;
const { address, bring, hold, printed, unfold } = $place;
const rows = $role_rows;
const { dataOf, folds, keepFocus, link, make } = $make;
const { build, check, mark } = $role_rows;

const PART = 'task-cards', CARD = '[data-card] > details';
const WORDS = { ...rows.WORDS, steps: 'Steps', roles: 'Who does what', warning: 'Careful', links: 'Read more' };
const worlds = new WeakMap(); // part -> { tasks: Map, groups: Map, levels, scale, words }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('task-cards: fill() comes first'); return w; };
const rowOf = (part, id) => [...named(part, 'cards').children].find(c => c.dataset.card === String(id));
const foldOf = (part, id) => { const li = rowOf(part, id); if (!li) throw new Error(`task-cards: no card ${id}`); return li.firstElementChild; };
const listed = list => { list.setAttribute('role', 'list'); return list; };

function fill(part, { tasks, groups = [], levels = [], scale = [], words = {}, open: first = [] }) {
  const was = worlds.get(part), list = named(part, 'cards'), on = new Set([...was ? opened(part) : [], ...was ? [] : first].map(String));
  const w = { part, tasks: new Map(tasks.map(t => [String(t.id), t])), groups: new Map(groups.map((g, i) => [g.id, { role: i % 6 + 1, ...g }])), levels, scale, words: { ...WORDS, ...words } };
  if (w.tasks.size !== tasks.length) throw new Error('task-cards: two tasks have one id');
  for (const t of tasks) for (const role of t.roles ?? []) check(scale, role.at);
  const rows = tasks.map(t => card(w, t));
  worlds.set(part, w);
  keepFocus(part, at => at.closest('[data-card]')?.dataset.card, () => list.replaceChildren(...rows), id => rowOf(part, id)?.firstElementChild.firstElementChild);
  for (const li of list.children) if (on.has(li.dataset.card)) { body(w, li); li.firstElementChild.open = true; }
  wire(part);
}
const seed = text => { let h = 7; for (const c of String(text)) h = Math.imul(h, 31) + c.codePointAt(0) | 0; return (h ^ h >>> 9) & 7; };
function card(w, t) {
  const { part, words } = w, group = w.groups.get(t.group), tags = [...group ? [group.name] : [], ...t.tags ?? []], heading = part.dataset.heading;
  const level = t.level ? mark(w.levels, t.level, words) : null, name = make(heading ? `h${heading}` : 'span', { name: '' }, t.name), head = make('summary', {}, make('i', { sign: '' }), name,
    t.length || level ? make('span', { facts: '' }, t.length ? make('span', { length: '' }, t.length) : '', level) : '', tags.length ? make('span', { tags: '' }, ...tags.map((tag, i) => make('span', { tag: '', kind: !!group && !i }, tag))) : '', make('i', { turn: '' }));
  head.setAttribute('aria-label', [t.name, t.length, level?.getAttribute('aria-label'), ...tags].filter(Boolean).join(', '));
  if (part.dataset.address) head.id = `${part.dataset.address}-${t.id}`;
  return make('li', { card: t.id, role: group?.role, seed: seed(t.id) }, make('details', { part: 'disclosure' }, head));
}
function body(w, li) {
  const fold = li.firstElementChild, t = w.tasks.get(li.dataset.card), { words } = w;
  if (!t || fold.querySelector(':scope > [data-body]')) return;
  const part = (kind, title, inside) => make('div', { [kind]: '' }, make('p', { head: '' }, title), inside);
  fold.append(make('div', { body: '' },
    t.text ? make('p', { text: '' }, t.text) : '',
    ...(t.warnings ?? []).map(text => { const p = make('p', { warning: '' }, make('b', {}, words.warning), ' ', make('span', {}, text)); p.setAttribute('role', 'note'); return p; }),
    t.steps?.length ? part('steps', words.steps, listed(make('ol', {}, ...t.steps.map((s, i) => { const { text, who, length } = s.text ? s : { text: s }; return make('li', { step: '' }, make('b', { number: '' }, i + 1), make('span', { text: '' }, text), who || length ? make('span', { by: '' }, who ? make('span', { who: '' }, who) : '', length ? make('span', { length: '' }, length) : '') : ''); })))) : '',
    t.roles?.length ? part('roles', words.roles, build({ roles: t.roles, scale: w.scale, words }, words.roles)) : '',
    t.links?.length ? part('links', words.links, listed(make('ul', {}, ...t.links.map(l => make('li', {}, link(l.name, l.href)))))) : ''));
}
function turn(w, fold, on) {
  body(w, fold.parentElement);
  fold.open = on;
  delete fold.dataset.opening;
  if (!on) return;
  fold.dataset.opening = '';
  Promise.allSettled(fold.querySelector('[data-body]').getAnimations().map(a => a.finished)).then(() => { delete fold.dataset.opening; });
}
function open(part, id, { near = false } = {}) {
  const w = worldOf(part), fold = foldOf(part, id), head = fold.firstElementChild;
  fold.parentElement.hidden = false;
  if (!near) return hold(part, head, () => turn(w, fold, true));
  bring(part, head, () => turn(w, fold, true));
  head.focus({ preventScroll: true });
}
function close(part, id) { const w = worldOf(part), fold = foldOf(part, id); hold(part, fold.firstElementChild, () => turn(w, fold, false)); }
const opened = part => [...named(part, 'cards').children].filter(li => li.firstElementChild.open).map(li => li.dataset.card);
function show(part, ids) { const on = ids && new Set([...ids].map(String)); for (const li of named(part, 'cards').children) { const away = !!on && !on.has(li.dataset.card); if (li.hidden !== away) li.hidden = away; } }

const wired = new WeakSet();
function wire(part) {
  if (!wired.has(part)) {
    wired.add(part);
    folds(part, CARD, (fold, on, by) => {
      const { id } = worldOf(part).tasks.get(fold.parentElement.dataset.card);
      if (!send(part, { phase: 'open', id, on, by })) return;
      const now = rowOf(part, id)?.firstElementChild;
      if (now) hold(part, now.firstElementChild, () => turn(worldOf(part), now, on));
    });
    named(part, 'cards').addEventListener('partchange', e => e.stopPropagation());
    printed(part, () => { const w = worldOf(part), shown = [...named(part, 'cards').children].filter(li => !li.hidden); for (const li of shown) body(w, li); return unfold(shown.map(li => li.firstElementChild)); });
  }
  if (part.dataset.address) address(part, id => { if (!worldOf(part).tasks.has(id)) return false; open(part, id, { near: true }); return true; });
}

define(PART, {
  sync(part) {
    give(part, 'role', 'group');
    const list = named(part, 'cards'), data = !worlds.has(part) && dataOf(part);
    if (list) give(list, 'role', 'list'); // Safari takes a list with no signs for no list
    if (data) fill(part, data);
    if (worlds.has(part)) wire(part);
  },
});
return { WORDS, fill, open, close, opened, show };
})();
const $facets = (() => {
const { define, give, idOf, named, send, set, sync } = $core;
const { dataOf, folds, keepFocus, make, said } = $make;

const PART = 'facets', WIDE = 680, OPEN = 4, TYPING = 120; // px of the part from which the groups stand beside the list; groups that are open at the start when there are more; ms after the last letter
const WORDS = {
  lang: 'en', left: { one: '{n} of {all}', other: '{n} of {all}' }, none: 'Nothing fits. Take one of these away.', blank: 'There is nothing here', any: 'Any', item: '{name}, {n}', empty: '{name}, nothing left with it', off: 'Take away {group}: {name}', found: '“{name}”',
  opener: { none: 'Filter', one: 'Filter, {on} on', other: 'Filter, {on} on' }, see: { zero: 'Nothing to show', one: 'Show {n}', other: 'Show {n}' }, clear: 'Clear all', count: 'Counting',
};
const worlds = new WeakMap(); // part -> { groups, items, all, state, left, counts, ids, words, … }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('facets: fill() comes first'); return w; };
const listOf = v => v === undefined || v === null ? [] : Array.isArray(v) ? v : [v];
const plain = text => String(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

function clean(groups, state = {}) {
  const out = {};
  for (const g of groups) {
    const given = state[g.id];
    if (g.search) { const text = typeof given === 'string' ? given.trim() : ''; if (text) out[g.id] = text; continue; }
    const on = new Set(listOf(given).map(String)), own = g.choices.map(c => String(c.id)).filter(id => on.has(id));
    if (own.length) out[g.id] = g.one ? own.slice(0, 1) : own;
  }
  return out;
}
const write = state => { const out = new URLSearchParams(); for (const [id, on] of Object.entries(state)) for (const v of listOf(on)) out.append(id, v); return out.toString(); };
function read(groups, text) {
  const from = new URLSearchParams(text.replace(/^[?#]/, ''));
  return clean(groups, Object.fromEntries(groups.map(g => [g.id, g.search ? from.get(g.id) ?? '' : from.getAll(g.id)])));
}
const state = part => structuredClone(worldOf(part).state);

function counted(w, now) {
  const { groups, items } = w, ids = [], counts = Object.fromEntries(groups.filter(g => !g.search).map(g => [g.id, { '': 0 }])), asked = groups.map(g => g.search ? plain(now[g.id] ?? '').split(/\s+/).filter(Boolean) : listOf(now[g.id]));
  for (const c of groups) for (const { id } of c.choices ?? []) counts[c.id][id] = 0;
  for (const item of items) {
    let missed = 0, where = -1;
    for (let i = 0; i < groups.length && missed < 2; i++) {
      const want = asked[i];
      if (!want.length) continue;
      const g = groups[i], fits = g.search ? want.every(word => item.text.includes(word)) : g.every ? want.every(id => item.has[i].includes(id)) : want.some(id => item.has[i].includes(id));
      if (!fits) { missed++; where = i; }
    }
    if (missed > 1) continue;
    if (!missed) ids.push(item.id);
    for (let i = missed ? where : 0; i < (missed ? where + 1 : groups.length); i++) {
      const g = groups[i];
      if (g.search || missed && g.every) continue;
      const own = counts[g.id];
      own['']++;
      for (const id of item.has[i]) if (id in own) own[id]++;
    }
  }
  return { ids, left: ids.length, all: items.length, counts };
}

function fill(part, { groups: given, items, state: first, words = {}, counts, left, all }) {
  const groups = given.map(g => ({ ...g, id: String(g.id), choices: g.choices?.map(c => ({ ...c, id: String(c.id) })) }));
  const was = worlds.get(part), w = { part, groups, words: { ...WORDS, ...words }, items: items?.map(item => ({ id: item.id, has: groups.map(g => [...new Set(listOf(item.in?.[g.id]).map(String))]), text: plain([item.text ?? '', item.name ?? ''].join(' ')) })), wide: was?.wide ?? false, late: 0, given: !!first };
  clearTimeout(was?.late);
  w.rule = new Intl.PluralRules(w.words.lang); w.number = new Intl.NumberFormat(w.words.lang);
  w.state = clean(groups, first ?? was?.state);
  Object.assign(w, w.items ? counted(w, w.state) : { counts: counts ?? {}, left, all });
  worlds.set(part, w);
  wire(part);
  const box = named(part, 'groups'), many = groups.length > OPEN;
  keepFocus(part, at => { const group = at.closest('[data-group]')?.dataset.group; return group && [group, at.value]; }, () => box.replaceChildren(...groups.map((g, i) => {
    if (g.search) {
      const input = make('input', { search: '' }), label = make('label', { group: g.id }, make('span', { name: '' }, g.name), input);
      Object.assign(input, { type: 'search', value: w.state[g.id] ?? '', enterKeyHint: 'search', autocomplete: 'off' });
      return label;
    }
    const items = [...g.one ? [{ id: '', name: g.any ?? w.words.any }] : [], ...g.choices].map(c => { const b = make('button', { el: 'item' }, make('span', { name: '' }, c.name), make('span', { count: '' })); b.type = 'button'; b.value = c.id; return b; });
    const choice = make('div', { part: 'choice', ...!g.one && { many: '' } }, ...items), fold = make('details', { part: 'disclosure', group: g.id }, make('summary', {}, make('span', { name: '' }, g.name), make('span', { picked: '' }), make('i', { turn: '' })), choice);
    choice.setAttribute('aria-label', g.name);
    fold.open = !many || i < OPEN - 1 || !!w.state[g.id];
    return fold;
  })), ([group, value]) => { const own = boxOf(w, group); return own?.querySelector('input') ?? [...own?.querySelectorAll('[data-el="item"]') ?? []].find(b => b.value === value) ?? own?.querySelector('summary'); });
  paint(w, true);
}
const plural = (w, forms, n, by = {}) => said(forms[n ? w.rule.select(n) : 'zero'] ?? forms.other, { n: w.number.format(n), ...by });
const nameOf = (w, g, id) => g.choices.find(c => String(c.id) === id).name;
const boxOf = (w, id) => named(w.part, 'groups').querySelector(`[data-group="${CSS.escape(id)}"]`);
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
function paint(w, field = false) {
  const { part, state: now, words } = w, on = [];
  for (const g of w.groups) {
    const box = boxOf(w, g.id);
    if (g.search) { const input = box.querySelector('input'), text = now[g.id] ?? ''; if (field && input.value.trim() !== text) input.value = text; if (text) on.push([g, null, said(words.found, { name: text })]); continue; }
    const own = now[g.id] ?? [], names = own.map(id => nameOf(w, g, id));
    own.forEach((id, i) => on.push([g, id, names[i]]));
    say(box.querySelector('[data-picked]'), names.join(', '));
    for (const b of box.querySelectorAll('[data-el="item"]')) {
      const n = w.counts[g.id]?.[b.value], chosen = b.value ? own.includes(b.value) : !own.length, none = n === 0 && !chosen && !!b.value, name = b.firstElementChild.textContent;
      set(b, g.one ? 'aria-checked' : 'aria-pressed', chosen);
      if (none) set(b, 'aria-disabled', true); else if (b.hasAttribute('aria-disabled')) b.removeAttribute('aria-disabled');
      say(b.lastElementChild, n === undefined ? '' : w.number.format(n));
      set(b, 'aria-label', n === undefined ? name : said(none ? words.empty : words.item, { name, n }));
    }
  }
  chips(w, on);
  const { left } = w, waits = left === undefined, line = named(part, 'left'), close = named(part, 'close'), opener = named(part, 'opener'), clear = named(part, 'clear');
  part.toggleAttribute('data-none', left === 0);
  if (waits) set(line, 'aria-busy', true); else line.removeAttribute('aria-busy');
  say(line, waits ? words.count : w.all === 0 ? words.blank : left ? plural(w, words.left, left, { all: w.number.format(w.all ?? left) }) : words.none);
  if (close) say(close, waits ? words.count : plural(w, words.see, left));
  say(named(part, 'told'), line.textContent);
  if (opener) { say(opener, words.opener.none); set(opener, 'data-on', on.length); set(opener, 'aria-label', said(on.length ? words.opener[w.rule.select(on.length)] ?? words.opener.other : words.opener.none, { on: on.length })); }
  if (clear) { say(clear, words.clear); if (clear.disabled !== !on.length) clear.disabled = !on.length; }
}
function chips(w, on) {
  const box = named(w.part, 'chips'), keyOf = (...one) => JSON.stringify(one), there = new Map([...box.children].filter(li => 'chip' in li.dataset).map(li => [keyOf(li.dataset.chip, li.dataset.choice), li]));
  give(box, 'role', 'list');
  const want = on.map(one => {
    const [g, id] = one, li = there.get(keyOf(g.id, id ?? '')) ?? make('li', { chip: g.id, choice: id ?? '' }, make('button', { off: '' }, make('span'), make('i', { cross: '' }))), b = li.firstElementChild;
    b.type = 'button'; say(b.firstElementChild, one[2]); set(b, 'aria-label', said(w.words.off, { group: one[0].name, name: one[2] }));
    return li;
  });
  let all = box.querySelector('[data-all]');
  if (!all) { all = make('li', { all: '' }, make('button', { clear: '' }, w.words.clear)); all.firstElementChild.type = 'button'; }
  want.push(all);
  if (want.length !== box.children.length || want.some((li, i) => box.children[i] !== li)) box.replaceChildren(...want);
  box.hidden = !on.length;
}

const written = w => ({ ...w.state, ...Object.fromEntries(w.groups.filter(g => g.search).map(g => [g.id, boxOf(w, g.id).querySelector('input').value])) });
const known = (w, state) => w.items ? counted(w, state) : { left: undefined, ids: undefined, counts: {} };
function change(w, next, what, field = false) {
  const { part } = w, now = clean(w.groups, next), sum = known(w, now);
  if (write(now) === write(w.state)) return false;
  Object.assign(w, { fresh: null, next: now, chosen: false });
  const go = send(part, { phase: 'change', state: structuredClone(now), left: sum.left, ids: sum.ids && [...sum.ids], ...what }), on = worlds.get(part), { fresh, chosen } = w;
  Object.assign(w, { fresh: null, next: null });
  if (!go) { if (on === w) paint(w, field); return false; }
  if (on !== w ? on.given : chosen) return true;
  clearTimeout(w.late);
  on.state = clean(on.groups, now);
  Object.assign(on, on === w ? sum : known(on, on.state), on === w ? fresh : null);
  paint(on, field);
  return true;
}
function choose(part, state) { const w = worldOf(part); clearTimeout(w.late); w.chosen = true; w.state = clean(w.groups, state); Object.assign(w, known(w, w.state)); paint(w, true); }
function count(part, { left, all, counts = {}, state }) {
  const w = worldOf(part), fresh = { left, all, counts };
  if (state && write(clean(w.groups, state)) !== write(w.next ?? w.state)) return;
  if (w.next) w.fresh = fresh; else { Object.assign(w, fresh); paint(w); }
}
const ids = part => worldOf(part).ids?.slice();

function toggle(w, g, id, by) {
  const own = w.state[g.id] ?? [], on = id !== '' && !own.includes(id), next = !id ? [] : g.one ? [id] : on ? [...own, id] : own.filter(x => x !== id);
  return change(w, { ...written(w), [g.id]: next }, { group: g.id, choice: id || null, on: on || !!g.one && id !== '', by });
}
function typed(w, input, by) {
  clearTimeout(w.late);
  const id = input.closest('[data-group]').dataset.group;
  change(w, written(w), { group: id, choice: null, on: !!input.value.trim(), by }, true);
}
function lay(part, wide) {
  const w = worlds.get(part), box = named(part, 'groups'), sheet = named(part, 'sheet'), side = named(part, 'side');
  if (!w || !box || !side || w.wide === wide && box.parentElement === (wide ? side : sheet)) return;
  const at = part.getRootNode().activeElement, kept = box.contains(at) ? at : null;
  w.wide = wide;
  part.toggleAttribute('data-wide', wide);
  if (wide) { if (sheet.open) sheet.close(); side.append(box); } else sheet.insertBefore(box, named(sheet, 'foot'));
  if (kept) kept.focus({ preventScroll: true }); else if (wide && at && sheet.contains(at)) rest0(w)?.focus({ preventScroll: true });
}
const fits = (part, width) => lay(part, width >= (Number(part.dataset.wideFrom) || WIDE));
const eyes = new ResizeObserver(all => requestAnimationFrame(() => { for (const { target, contentRect } of all) if (target.isConnected) fits(target, contentRect.width); }));
const wired = new WeakSet();
function wire(part) {
  if (wired.has(part)) return;
  wired.add(part);
  const style = getComputedStyle(part), inner = part.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  if (inner > 0) fits(part, inner);
  eyes.observe(part);
  let hand = false;
  part.addEventListener('click', e => { hand = e.detail > 0; }, true);
  part.addEventListener('keydown', () => { hand = false; }, true); // an arrow chooses with no click
  folds(part, 'details[data-group]', (el, on) => { el.open = on; });
  const sheet = named(part, 'sheet');
  part.addEventListener('partchange', e => {
    const box = e.target.closest('[data-group]'), w = worlds.get(part);
    if (e.target === sheet) return e.stopPropagation();
    if (e.target === part || !box || e.target.dataset.part !== 'choice') return;
    e.stopPropagation(); e.preventDefault();
    toggle(w, w.groups.find(g => g.id === box.dataset.group), e.detail.value, hand ? 'hand' : 'key');
  }, true);
}

define(PART, {
  sync(part, root) {
    give(part, 'role', 'group');
    const data = !worlds.has(part) && dataOf(part), opener = named(part, 'opener'), sheet = named(part, 'sheet');
    if (!named(part, 'groups')) return;
    if (data) fill(part, data);
    if (opener && sheet && !opener.dataset.opens) { opener.dataset.opens = idOf(sheet, root); sync(opener); }
    if (worlds.has(part)) lay(part, worlds.get(part).wide);
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part), button = e.target.closest?.('button');
      if (!w || !button) return;
      const by = e.detail ? 'hand' : 'key';
      if (button.hasAttribute('data-off')) {
        const li = button.parentElement, { chip: group, choice: id } = li.dataset, g = w.groups.find(x => x.id === group), next = 'chip' in (li.nextElementSibling?.dataset ?? {}) ? li.nextElementSibling : li.previousElementSibling, had = part.getRootNode().activeElement === button;
        if (g.search ? change(w, { ...written(w), [group]: '' }, { group, choice: null, on: false, by }, true) : toggle(w, g, id, by)) if (had) (next?.firstElementChild ?? rest0(w)).focus();
      } else if (button.hasAttribute('data-clear') || button === named(part, 'clear')) { if (change(w, {}, { group: null, choice: null, on: false, by }, true) && !button.checkVisibility() || button.disabled) rest0(w).focus(); }
    },
    input(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || !e.target.hasAttribute('data-search')) return;
      clearTimeout(w.late);
      w.late = setTimeout(typed, TYPING, w, e.target, 'key');
    },
    keydown(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || !e.target.hasAttribute?.('data-search') || e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      typed(w, e.target, 'key');
      const sheet = named(part, 'sheet');
      if (sheet?.open && w.left !== 0) sheet.close();
    },
  },
});
function rest0(w) { const sheet = named(w.part, 'sheet'), box = named(w.part, 'groups'); return sheet?.open || w.wide ? box.querySelector('summary, input') : named(w.part, 'opener'); }
return { WORDS, write, read, state, fill, choose, count, ids };
})();
const $ladder = (() => {
const { all, define, give, named, send } = $core;
const { address, bring, hold, inView, printed, unfold } = $place;
const { dataOf, folds, keepFocus, link, make, said } = $make;

const PART = 'ladder';
const WORDS = { done: 'Done', now: 'You are here', next: 'Next', later: 'Later', here: '{n} of {of}', start: 'Not begun', end: 'This is the last one', asks: 'To reach {name}', met: '{n} of {of} done', ready: 'done', open: 'still to do', before: 'Before: {name}', after: 'After: {name}' };
const worlds = new WeakMap(); // part -> { stages, at, words }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('ladder: fill() comes first'); return w; };
const rowOf = (part, id) => [...named(part, 'stages').children].find(li => li.dataset.stage === String(id));
const stateOf = (i, at) => i < at ? 'done' : i === at ? 'now' : i === at + 1 ? 'next' : 'later';
const listed = list => { list.setAttribute('role', 'list'); return list; };
const askOf = ask => typeof ask === 'string' ? { text: ask } : ask;

function asked(w, stage, state) {
  return listed(make('ul', { asks: '' }, ...(stage.asks ?? []).map(askOf).map(({ text, done, href }) => {
    const met = state === 'done' || state === 'now' ? done !== false : !!done, words = href ? link(text, href, { text: '' }) : make('span', { text: '' }, text), sign = make('i', { box: '' });
    sign.setAttribute('role', 'img'); sign.setAttribute('aria-label', met ? w.words.ready : w.words.open);
    return make('li', { ask: met ? 'done' : 'open' }, sign, words);
  })));
}
const metIn = stage => stage.asks.map(askOf).filter(a => a.done).length;
function fill(part, { stages, at = null, words = {}, open: first }) {
  const was = worlds.get(part), on = was ? opened(part) : first === undefined ? null : String(first), w = { part, stages, words: { ...WORDS, ...words }, at: place(stages, at) };
  if (new Set(stages.map(s => String(s.id))).size !== stages.length) throw new Error('ladder: two stages have one id');
  worlds.set(part, w);
  redraw(w, on);
  wire(part);
}
function place(stages, id) { if (id === null) return -1; const at = stages.findIndex(s => String(s.id) === String(id)); if (at < 0) throw new Error(`ladder: no stage ${id}`); return at; }
const redraw = (w, on) => keepFocus(w.part, at => { const row = at.closest('[data-stage]'); return row && [row.dataset.stage, at.dataset.go]; }, () => draw(w, on), ([id, go]) => { const row = rowOf(w.part, id); return row && (go && row.querySelector(`[data-go="${go}"]`) || headOf(row)); });
function draw(w, on) {
  const { part, stages, at, words } = w, here = named(part, 'here'), now = stages[at], next = stages[at + 1];
  if (here) here.replaceChildren(...!stages.length ? [] : [
    make('p', { at: '' }, make('b', {}, now ? now.name : words.start), ' ', make('span', {}, said(words.here, { n: at + 1, of: stages.length }))),
    make('div', { way: '' }, ...stages.map((s, i) => make('i', { is: stateOf(i, at), role: s.role }))),
    next ? make('p', { asking: '' }, make('b', {}, said(words.asks, { name: next.name })), ' ', next.asks?.length ? make('span', {}, said(words.met, { n: metIn(next), of: next.asks.length })) : '') : make('p', { asking: '' }, words.end),
    next?.asks?.length ? asked(w, next, 'next') : '']);
  here?.querySelector('[data-way]')?.setAttribute('aria-hidden', 'true');
  named(part, 'stages').replaceChildren(...stages.map((s, i) => {
    const state = stateOf(i, at), go = (to, way, text) => { if (!to) return ''; const b = make('button', { to: to.id, go: way }, make('i'), make('span', {}, to.name)); b.type = 'button'; b.setAttribute('aria-label', said(text, { name: to.name })); return b; };
    const head = make('summary', {}, make('i', { rung: '' }), make('span', { name: '' }, s.name), make('span', { state: '' }, words[state]), s.about ? make('span', { about: '' }, s.about) : '', make('i', { turn: '' }));
    head.setAttribute('aria-label', [s.name, words[state], s.about].filter(Boolean).join(', '));
    const fold = make('details', { part: 'disclosure' }, head, make('div', { body: '' }, s.text ? make('p', { text: '' }, s.text) : '', s.asks?.length ? asked(w, s, state) : '', make('div', { ways: '' }, go(stages[i - 1], 'before', words.before), go(stages[i + 1], 'after', words.after)))), li = make('li', { stage: s.id, is: state, role: s.role }, fold);
    if (state === 'now') li.setAttribute('aria-current', 'step');
    if (part.dataset.address) head.id = `${part.dataset.address}-${s.id}`;
    fold.open = String(s.id) === on;
    return li;
  }));
}
function stand(part, id) { const w = worldOf(part); w.at = place(w.stages, id); hold(part, part, () => redraw(w, opened(part))); }
const opened = part => [...named(part, 'stages').children].find(li => li.firstElementChild.open)?.dataset.stage ?? null;

const headOf = li => li.firstElementChild.firstElementChild;
const only = (part, li, on = true) => { for (const other of named(part, 'stages').children) other.firstElementChild.open = on && other === li; };
function open(part, id) { worldOf(part); const li = rowOf(part, id); if (!li) throw new Error(`ladder: no stage ${id}`); bring(part, headOf(li), () => only(part, li)); headOf(li).focus({ preventScroll: true }); }
function close(part) { const id = opened(part); if (id !== null) hold(part, headOf(rowOf(part, id)), () => only(part, null)); }

function wire(part) {
  folds(part, '[data-stage] > details', (fold, on, by) => {
    const { id } = worldOf(part).stages.find(s => String(s.id) === fold.parentElement.dataset.stage);
    if (!send(part, { phase: 'open', id, on, by })) return;
    const li = rowOf(part, id);
    if (li) hold(part, headOf(li), () => only(part, li, on));
  });
  printed(part, () => unfold(all(part, '[data-stage] > details')));
  if (part.dataset.address) address(part, id => { if (!rowOf(part, id)) return false; open(part, id); return true; });
}

define(PART, {
  sync(part) {
    give(part, 'role', 'group');
    const list = named(part, 'stages'), data = !worlds.has(part) && dataOf(part);
    if (list) give(list, 'role', 'list'); // Safari takes a list with no signs for no list
    if (data) fill(part, data);
    if (worlds.has(part)) wire(part);
  },
  on: {
    click(e) {
      const button = e.target.closest?.('[data-to]'), part = button?.closest(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w) return;
      const { to } = button.dataset, was = button.closest('[data-stage]').dataset.stage, idOf = id => w.stages.find(s => String(s.id) === id).id;
      if (!send(part, { phase: 'go', id: idOf(to), from: idOf(was), by: e.detail ? 'hand' : 'key' })) return;
      const from = rowOf(part, was), li = rowOf(part, to);
      if (!from || !li) return;
      const old = headOf(from);
      if (inView(old)) hold(part, headOf(li), () => only(part, li), old.getBoundingClientRect().top); else bring(part, headOf(li), () => only(part, li));
      headOf(li).focus({ preventScroll: true });
    },
    keydown(e) {
      const head = e.target.closest?.('summary'), li = head?.closest('[data-stage]'), part = li?.closest(`[data-part="${PART}"]`);
      if (!worlds.has(part) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const rows = [...named(part, 'stages').children], to = { ArrowDown: li.nextElementSibling, ArrowUp: li.previousElementSibling, Home: rows[0], End: rows.at(-1) }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      if (to) headOf(to).focus();
    },
  },
});
return { WORDS, fill, stand, opened, open, close };
})();
const $finder = (() => {
const { give, isOff, named, rove, set } = $core;
const { isPage, scroller, topOf, up } = $place;

const make = (tag, data = {}, ...inside) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(data)) if (v !== undefined && v !== null && v !== false) el.dataset[k] = v === true ? '' : v; el.append(...inside.filter(x => x || x === 0)); return el; };
const button = (data, ...inside) => { const b = make('button', data, ...inside); b.type = 'button'; return b; };
const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '');
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };

const GAP = /[\s\-\u2010-\u2015'\u2019\u00b7.,;:/()]/u;
const ALIKE = { ß: 'ss', ø: 'o', ł: 'l', đ: 'd', ı: 'i', ς: 'σ', æ: 'ae', œ: 'oe' }, SIGNS = /[\u0300-\u036f\u064b-\u065f\u0670]/g, PLAIN = /^[\0-\x7f]*$/;
function fold(text, tight = false) {
  let out = ''; const from = [];
  let at = 0;
  if (PLAIN.test(text)) { for (const letter of String(text)) { if (!tight || !GAP.test(letter)) { out += letter; from.push(at); } at++; } return { out: out.toLowerCase(), from }; }
  for (const letter of String(text)) {
    if (!tight || !GAP.test(letter)) for (const x of letter.normalize('NFKD').replace(SIGNS, '').toLowerCase().replace(/[ßøłđıςæœ]/g, x => ALIKE[x])) { out += x; for (let i = 0; i < x.length; i++) from.push(at); }
    at += letter.length;
  }
  return { out, from };
}
const wordsOf = text => fold(text).out.split(GAP).filter(Boolean);
const hay = (names, others) => ({ wide: fold([...names, ...others].join('\n')).out, tight: names.map(n => fold(n, true).out).join('\n') });
const fits = (own, words) => words.every(w => own.wide.includes(w)) || words.length > 0 && own.tight.includes(words.join(''));
function found(text, words, name = false) {
  const all = [], look = ({ out, from }, w) => { for (let at = out.indexOf(w); at >= 0; at = out.indexOf(w, at + w.length)) { const last = from[at + w.length - 1]; all.push([from[at], last + String.fromCodePoint(text.codePointAt(last)).length]); } };
  const wide = fold(text);
  for (const w of words) look(wide, w);
  if (!all.length && name && words.length) look(fold(text, true), words.join(''));
  for (const one of all) while (text[one[1]]?.match(SIGNS)) one[1]++;
  all.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  return all.reduce((sum, one) => { const last = sum.at(-1); if (last && one[0] <= last[1]) last[1] = Math.max(last[1], one[1]); else sum.push([...one]); return sum; }, []);
}
function mark(el, text, words, name) {
  const spots = found(text, words, name), key = spots.join();
  if (el.textContent === text && (el.dataset.marks ?? '') === key) return;
  let at = 0;
  const nodes = spots.flatMap(([from, to]) => { const m = document.createElement('mark'); m.textContent = text.slice(from, to); const two = [text.slice(at, from), m]; at = to; return two; });
  el.replaceChildren(...[...nodes, text.slice(at)].filter(x => x !== ''));
  if (key) el.dataset.marks = key; else delete el.dataset.marks;
}

function boxOf(part) {
  const list = named(part, 'list'), last = [...list.children].findLast(x => !x.hidden);
  if (/auto|scroll/.test(getComputedStyle(list).overflowY) && list.clientHeight && (list.scrollHeight > list.clientHeight + 1 || last && list.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom > parseFloat(getComputedStyle(list).paddingBottom) + 1)) return list;
  return scroller(list);
}
function line(part) {
  const list = named(part, 'list'), head = named(part, 'head'), box = boxOf(part);
  if (box === list) return topOf(list) + list.clientTop;
  const from = isPage(box) ? 0 : topOf(box) + box.clientTop, h = head.getBoundingClientRect(), l = list.getBoundingClientRect(), stuck = parseFloat(getComputedStyle(head).top) || 0;
  return from + (getComputedStyle(head).position === 'static' ? 0 : stuck) + (getComputedStyle(head).position !== 'static' && h.right > l.left + 1 && h.left < l.right - 1 ? h.height : 0);
}
function bring(part, el, gap = 0) { const box = boxOf(part), by = topOf(el) - line(part) - gap; if (Math.abs(by) > 0.5) box.scrollTo({ top: box.scrollTop + by, behavior: 'instant' }); }

function reads(part, all) {
  const from = line(part), first = named(part, 'list').querySelector('[data-section]:not([hidden])');
  if (!first || topOf(first) >= from - 1) return null;
  const box = boxOf(part), end = isPage(box) ? innerHeight : box.getBoundingClientRect().bottom, seen = all.filter(x => !x.el.hidden && x.el.isConnected).map(x => ({ id: x.id, ...(({ top, bottom }) => ({ top, bottom }))(x.el.getBoundingClientRect()) })).filter(r => r.bottom > from + 1 && r.top < end).sort((a, b) => a.top - b.top);
  const one = seen.find(r => r.top >= from - 4) ?? seen[0];
  return one ? { id: one.id, gap: one.top - from } : null;
}

const strips = new WeakMap(); // part -> { pinned, raf, off }
const itemsOf = part => [...named(part, 'strip').querySelectorAll('[data-to]')];
const sectionOf = (part, id) => [...named(part, 'list').children].find(s => s.dataset.section === id);
function strip(part, sections, words) {
  const box = named(part, 'strip'), there = new Map(itemsOf(part).map(b => [b.dataset.to, b])), had = box.contains(part.getRootNode().activeElement);
  give(box, 'role', 'toolbar');
  set(box, 'aria-label', words.strip);
  const want = sections.map(({ id, name, n, lang }) => {
    const b = there.get(id) ?? button({ to: id }, make('span', { name: '' }), make('span', { n: '' }));
    say(b.firstElementChild, name); say(b.lastElementChild, String(n));
    if (lang) b.firstElementChild.lang = lang; else b.firstElementChild.removeAttribute('lang');
    set(b, 'aria-label', said(words.to, { name, n }));
    if (n) b.removeAttribute('aria-disabled'); else set(b, 'aria-disabled', true);
    return b;
  });
  if (want.length !== box.children.length || want.some((b, i) => box.children[i] !== b)) box.replaceChildren(...want);
  box.hidden = want.length < 2;
  watch(part); spy(part);
  if (had && (box.hidden || !box.contains(part.getRootNode().activeElement))) (box.hidden ? named(part, 'search') : box.querySelector('[tabindex="0"]') ?? named(part, 'search')).focus({ preventScroll: true });
}
function spy(part) {
  const list = named(part, 'list'), items = itemsOf(part), s = strips.get(part);
  if (!items.length) return;
  if (!s || !part.isConnected || !list.clientHeight) { if (!items.some(b => b.tabIndex === 0) || items.filter(b => b.tabIndex === 0).length > 1) rove(items, null); return; }
  const box = boxOf(part), at = line(part) + 2, shown = [...list.children].filter(x => x.dataset.section && !x.hidden);
  less(part, box);
  if (s.pinned && (Math.abs(box.scrollTop - s.pinned.top) > 2 || !shown.some(x => x.dataset.section === s.pinned.id))) s.pinned = null;
  let on = shown[0];
  for (const x of shown) if (topOf(x) <= at) on = x; else break;
  const id = s.pinned?.id ?? on?.dataset.section, now = items.find(b => b.dataset.to === id);
  for (const b of items) if (b === now) set(b, 'aria-current', 'true'); else b.removeAttribute('aria-current');
  if (!items.includes(part.getRootNode().activeElement)) rove(items, now);
  if (now) reveal(now);
}
function reveal(b) {
  const box = b.parentElement, r = b.getBoundingClientRect(), o = box.getBoundingClientRect(), x = r.left < o.left ? r.left - o.left - 24 : r.right > o.right ? r.right - o.right + 24 : 0, y = r.top < o.top ? r.top - o.top - 8 : r.bottom > o.bottom ? r.bottom - o.bottom + 8 : 0;
  if (x || y) box.scrollBy({ left: x, top: y, behavior: 'instant' });
}
const room = (part, px) => { const list = named(part, 'list'); if (px) list.style.setProperty('--finder-room', `${px}px`); else list.style.removeProperty('--finder-room'); };
function less(part, box) {
  const has = parseFloat(named(part, 'list').style.getPropertyValue('--finder-room')) || 0;
  if (!has) return;
  const needs = Math.max(0, Math.ceil(box.scrollTop + box.clientHeight - (box.scrollHeight - has)));
  if (needs < has) room(part, needs);
}
function jump(part, id, focus = true) {
  const to = sectionOf(part, id);
  if (!to || to.hidden) return false;
  room(part, 0);
  bring(part, to);
  const off = topOf(to) - line(part);
  if (off > 1) { room(part, Math.ceil(off)); bring(part, to); }
  strips.get(part).pinned = { id, top: boxOf(part).scrollTop };
  if (focus) to.querySelector('[data-heading]')?.focus({ preventScroll: true });
  spy(part);
  return true;
}
const soon = part => { const s = strips.get(part); if (s) s.raf ||= requestAnimationFrame(() => { s.raf = 0; if (part.checkVisibility({ contentVisibilityAuto: true })) spy(part); }); };
const eyes = new ResizeObserver(all => { for (const { target } of all) { const part = target.closest('[data-finder]'); if (part) soon(part); } });
function watch(part) {
  if (strips.has(part) || !part.isConnected) return;
  strips.set(part, { pinned: null, raf: 0 });
  const list = named(part, 'list'), roots = [];
  for (let at = part.getRootNode(); at; at = at.host?.getRootNode()) roots.push(at);
  const stop = () => { for (const root of roots) root.removeEventListener('scroll', heard, true); eyes.unobserve(list); strips.delete(part); };
  function heard(e) {
    if (!part.isConnected) return stop();
    for (let at = list; at; at = up(at)) if (at === e.target) return soon(part);
    if (e.target === document) soon(part);
  }
  for (const root of roots) root.addEventListener('scroll', heard, { capture: true, passive: true });
  eyes.observe(list);
}
function awake(part) { watch(part); soon(part); }
function arrows(e, part) {
  const at = e.target.closest?.('[data-to]');
  if (!at || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  const list = itemsOf(part).filter(b => !isOff(b)), i = list.indexOf(at), next = getComputedStyle(part).direction === 'rtl' ? -1 : 1, to = { ArrowRight: i + next, ArrowLeft: i - next, ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
  if (to === undefined || !list.length) return;
  e.preventDefault();
  const goal = list[(to + list.length) % list.length];
  rove(itemsOf(part), goal);
  goal.focus({ preventScroll: true });
  reveal(goal);
}

const waits = new WeakMap();
function typing(part, input, later, ms) { clearTimeout(waits.get(part)); waits.set(part, setTimeout(() => { if (part.isConnected) later(input.value); }, ms)); }
const typed = part => clearTimeout(waits.get(part));
const heardOn = new WeakSet();
function escapes(input, empty) {
  if (heardOn.has(input)) return;
  heardOn.add(input);
  input.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.isComposing || !input.value) return; e.preventDefault(); e.stopPropagation(); input.value = ''; empty(); });
}
return { make, button, said, say, fold, wordsOf, hay, fits, found, mark, line, bring, reads, strip, spy, jump, awake, arrows, typing, typed, escapes };
})();
const $glossary = (() => {
const { define, give, isOff, named, send, set } = $core;
const { arrows, awake, bring, button, escapes, fits, hay, jump, line, make, mark, reads, said, say, strip, typed, typing, wordsOf } = $finder;

const PART = 'glossary', TYPING = 90, FIRST = 60; // ms after the last letter; terms that get their marks at once
const WORDS = {
  search: 'Term or meaning', left: { one: '{n} term', other: '{n} terms' }, found: { one: '{n} of {all} terms', other: '{n} of {all} terms' }, none: 'Nothing for “{text}”', hint: 'Try one word, or only its first letters.', all: { one: 'Show the one term', other: 'Show all {all} terms' },
  empty: 'Empty the search', order: 'Order', group: 'Groups', letter: 'A to Z', strip: 'Go to', to: '{name}, {n}',
};
const books = new WeakMap(); // part -> { rows, groups, words, by, text, … }
const bookOf = part => { const w = books.get(part); if (!w) throw new Error('glossary: fill() comes first'); return w; };
function letterOf(text, lang, base) {
  const c = [...text.normalize('NFC')].find(x => /[\p{L}\p{N}]/u.test(x)) ?? '#', plain = [...c.normalize('NFKD')].find(x => /[\p{L}\p{N}]/u.test(x)) ?? c;
  return /\p{N}/u.test(c) || c === '#' ? '#' : (lang && base.compare(c, plain) ? c : plain).toLocaleUpperCase(lang || undefined);
}

function fill(part, { groups = [], terms, lang, termLang, readingLang, by, text, level = 3, words = {} }) {
  const was = books.get(part), kept = was && topRow(part, was), held = was && focusOf(part);
  const w = { part, words: { ...WORDS, ...words }, lang: lang ?? '', level, rule: new Intl.PluralRules(lang || undefined), number: new Intl.NumberFormat(lang || undefined), by: 'letter', text: was ? was.text : text ?? '' };
  w.groups = groups.map(g => ({ id: String(g.id), name: g.name, lang: g.lang }));
  const known = new Set(w.groups.map(g => g.id));
  if (known.size) w.by = (was?.groups.length ? was.by : by) === 'letter' ? 'letter' : 'group';
  const twice = new Set();
  w.rows = terms.map((t, i) => {
    const id = String(t.id ?? t.term), group = String(t.group ?? '');
    if (twice.has(id)) throw new Error(`glossary: two terms have the id "${id}"`);
    twice.add(id);
    if (known.size && !known.has(group)) throw new Error(`glossary: "${t.term}" is in the group "${group}", which is not there`);
    const el = make('div', { term: id }, make('dt', {}, make('span', { word: '' })), t.reading ? make('dd', { reading: '' }) : '', make('dd', { meaning: '' })), dt = el.querySelector('[data-word]'), reading = el.querySelector('[data-reading]');
    if (t.lang ?? termLang) dt.lang = t.lang ?? termLang;
    if (reading && readingLang) reading.lang = readingLang;
    const dm = el.querySelector('[data-meaning]');
    dt.textContent = t.term; dm.textContent = t.meaning ?? ''; if (reading) reading.textContent = t.reading;
    return { id, group, el, term: String(t.term), reading: t.reading && String(t.reading), meaning: String(t.meaning ?? ''), dt, dr: reading, dm, key: String(t.reading ?? t.term), at: i, own: hay([t.term, t.reading, ...t.also ?? []].filter(Boolean).map(String), [t.meaning ?? '']) };
  });
  const base = new Intl.Collator(w.lang || undefined, { sensitivity: 'base' });
  for (const r of w.rows) r.letter = letterOf(r.key, w.lang, base);
  books.set(part, w);
  if (w.lang) part.lang = w.lang;
  head(w, !was);
  list(w);
  look(w, w.text);
  const at = kept && w.rows.find(r => r.id === kept.id && !r.el.hidden);
  if (at) bring(part, at.el, kept.gap);
  else if (kept) toStart(part);
  if (held) (held.term ? focusable(w.rows.find(r => r.id === held.term && !r.el.hidden)?.el) : w.sections.find(s => s.id === held.section && s.n)?.el.firstElementChild ?? named(part, 'search'))?.focus({ preventScroll: true });
}
const plural = (w, forms, n, by = {}) => said(forms[w.rule.select(n)] ?? forms.other, { n: w.number.format(n), all: w.number.format(w.rows.length), ...by });
const topRow = (part, w) => reads(part, w.rows);
const focusable = el => { if (el) el.tabIndex = -1; return el; };
function focusOf(part) { const at = part.getRootNode().activeElement; return at && named(part, 'list').contains(at) ? { term: at.dataset.term, section: at.closest('[data-section]')?.dataset.section } : null; }

function head({ part, words, groups, by, text }, first = false) {
  const input = named(part, 'search'), order = named(part, 'order');
  input.type = 'search';
  input.autocomplete = 'off'; input.enterKeyHint = 'search'; input.spellcheck = false;
  input.placeholder = words.search;
  escapes(input, () => find(part, ''));
  set(input, 'aria-label', words.search);
  if (first && input.value !== text) input.value = text;
  set(named(part, 'empty'), 'aria-label', words.empty);
  order.hidden = !groups.length;
  give(order, 'role', 'radiogroup');
  set(order, 'aria-label', words.order);
  if (!order.childElementCount) order.append(...['group', 'letter'].map(value => { const b = button({ by: value }); b.setAttribute('role', 'radio'); return b; }));
  for (const b of order.children) { say(b, words[b.dataset.by]); set(b, 'aria-checked', b.dataset.by === by); set(b, 'tabindex', b.dataset.by === by ? 0 : -1); }
}
function list(w) {
  const byName = new Intl.Collator(w.lang || undefined, { numeric: true, sensitivity: 'base' }).compare, last = c => c === '#' ? 1 : 0;
  let sections;
  if (w.by === 'group') sections = w.groups.map(g => ({ ...g, rows: w.rows.filter(r => r.group === g.id) }));
  else {
    const rows = [...w.rows].sort((a, b) => last(a.letter) - last(b.letter) || byName(a.letter, b.letter) || byName(a.key, b.key) || a.at - b.at), all = new Map();
    for (const r of rows) (all.get(r.letter) ?? all.set(r.letter, []).get(r.letter)).push(r);
    sections = [...all].map(([letter, rows]) => ({ id: letter, name: letter, rows }));
  }
  w.sections = sections.filter(s => s.rows.length).map(({ id, name, lang, rows }) => {
    const heading = make(`h${w.level}`, { heading: '' }, name), dl = make('dl', {}, ...rows.map(r => r.el));
    heading.tabIndex = -1;
    if (lang) heading.lang = lang;
    return { id, name, lang, rows, el: make('div', { section: id }, heading, dl) };
  });
  const none = make('div', { none: '' }, make('p', { hint: '' }, w.words.hint), button({ all: '' }));
  none.hidden = true;
  named(w.part, 'list').replaceChildren(...w.sections.map(s => s.el), none);
}
function marks(w, rows, own) {
  w.rest = rows;
  for (const r of rows.splice(0, FIRST)) { mark(r.dt, r.term, own, true); if (r.dr) mark(r.dr, r.reading, own, true); mark(r.dm, r.meaning, own); }
  if (rows.length) requestAnimationFrame(() => setTimeout(() => { if (books.get(w.part) === w && w.rest === rows) marks(w, rows, own); }));
}
function look(w, text) {
  const { part, words } = w, own = wordsOf(text);
  w.text = text; w.found = own;
  let left = 0;
  const fresh = [];
  for (const s of w.sections) {
    s.n = 0;
    for (const r of s.rows) {
      const on = fits(r.own, own);
      if (on) { s.n++; fresh.push(r); }
      if (r.el.hidden === on) r.el.hidden = !on;
    }
    left += s.n;
    if (s.el.hidden !== !s.n) s.el.hidden = !s.n;
  }
  marks(w, fresh, own);
  const none = !left && own.length > 0, box = named(part, 'list').lastElementChild;
  box.hidden = !none;
  say(box.querySelector('[data-all]'), plural(w, words.all, w.rows.length));
  part.toggleAttribute('data-none', none);
  part.toggleAttribute('data-typed', !!text);
  named(part, 'empty').hidden = !text;
  say(named(part, 'left'), none ? said(words.none, { text: text.trim() }) : own.length ? plural(w, words.found, left) : plural(w, words.left, left));
  strip(part, w.sections.map(s => ({ id: s.id, name: s.name, lang: s.lang, n: s.n })), words);
}

const idsOf = (w, own) => w.rows.filter(r => fits(r.own, own)).map(r => r.id);
function find(part, text) {
  const w = bookOf(part), input = named(part, 'search');
  typed(part);
  if (wordsOf(text).join() === w.found.join()) { w.text = text; named(part, 'empty').hidden = !text; part.toggleAttribute('data-typed', !!text); return true; }
  const ids = idsOf(w, wordsOf(text)), kept = wordsOf(text).length ? null : topRow(part, w);
  if (!send(part, { phase: 'find', text: text.trim(), left: ids.length, ids })) { if (books.get(part) === w) input.value = w.text; return false; }
  if (books.get(part) !== w) { look(bookOf(part), text); return true; }
  look(w, text);
  const at = kept && w.rows.find(r => r.id === kept.id);
  if (at) bring(part, at.el, kept.gap); else toStart(part);
  return true;
}
function toStart(part) { const list = named(part, 'list'); if (list.scrollTop) list.scrollTop = 0; else if (list.getBoundingClientRect().top < line(part)) bring(part, list); }
function order(part, by) {
  const w = bookOf(part), kept = topRow(part, w);
  if (by === w.by || !send(part, { phase: 'by', by })) return;
  if (books.get(part) !== w) return;
  w.by = by;
  head(w); list(w); look(w, w.text);
  if (kept) bring(part, w.rows.find(r => r.id === kept.id).el, kept.gap);
}
function show(part, id) {
  const w = bookOf(part), row = w.rows.find(r => r.id === String(id));
  if (!row) return false;
  typed(part);
  if (row.el.hidden || named(part, 'search').value !== w.text) { named(part, 'search').value = ''; look(w, ''); }
  row.el.tabIndex = -1;
  row.el.focus({ preventScroll: true });
  bring(part, row.el, 40);
  return true;
}
function choose(part, { text, by }) {
  const w = bookOf(part);
  typed(part);
  if (by && w.groups.length && by !== w.by) { w.by = by; head(w); list(w); }
  const input = named(part, 'search');
  if (text !== undefined) input.value = text;
  look(w, input.value);
}

const partOf = e => { const part = e.target.closest?.(`[data-part="${PART}"]`); return part && books.has(part) ? part : null; };
define(PART, {
  sync(part) {
    give(part, 'role', 'group');
    const data = named(part, 'data');
    if (data && !books.has(part) && named(part, 'list')) fill(part, JSON.parse(data.textContent));
    if (books.has(part)) awake(part);
  },
  on: {
    click(e) {
      const part = partOf(e), b = part && e.target.closest('button');
      if (!b || isOff(b)) return;
      if (b.dataset.to !== undefined) { if (send(part, { phase: 'go', to: b.dataset.to })) jump(part, b.dataset.to); }
      else if (b.dataset.by) order(part, b.dataset.by);
      else if (b.dataset.all !== undefined || b === named(part, 'empty')) { const input = named(part, 'search'); input.value = ''; if (find(part, '')) input.focus({ preventScroll: true }); }
    },
    input(e) { const part = partOf(e); if (part && e.target === named(part, 'search')) typing(part, e.target, text => find(part, text), TYPING); },
    keydown(e) {
      const part = partOf(e);
      if (!part || e.isComposing) return;
      if (e.target === named(part, 'search')) {
        if (e.key === 'Enter') { e.preventDefault(); find(part, e.target.value); }
      } else if (e.target.dataset?.by && /^Arrow/.test(e.key)) { e.preventDefault(); const other = [...e.target.parentElement.children].find(b => b !== e.target); order(part, other.dataset.by); if (other.getAttribute('aria-checked') === 'true') other.focus(); }
      else arrows(e, part);
    },
  },
});
return { WORDS, fill, show, choose };
})();
const $picture_dictionary = (() => {
const { define, give, isOff, named, send, set } = $core;
const { noThrow } = $strokes;
const { arrows, awake, bring, button, escapes, fits, hay, jump, line, make, mark, reads, said, say, strip, typed, typing, wordsOf } = $finder;
const { scroller } = $place;

const PART = 'picture-dictionary', TYPING = 90, SWIPE = 48; // ms after the last letter; px that a finger goes to the side for the next one
const WORDS = {
  search: 'Name or what you see', left: { one: '{n} sign', other: '{n} signs' }, found: { one: '{n} of {all} signs', other: '{n} of {all} signs' }, none: 'Nothing for “{text}”', hint: 'Say what you see, in one word: circle, arm, line.', all: { one: 'Show the one sign', other: 'Show all {all} signs' },
  empty: 'Empty the search', strip: 'Go to', to: '{name}, {n}', steps: { one: '{n} picture', other: '{n} pictures' }, step: 'Picture {at} of {of}', place: '{at} of {of}', close: 'Close', before: 'Back', after: 'Next',
};
const books = new WeakMap(); // part -> { signs, groups, words, text, open }
const bookOf = part => { const w = books.get(part); if (!w) throw new Error('picture-dictionary: fill() comes first'); return w; };

function fill(part, { groups = [], signs, lang, text, level = 3, words = {} }) {
  const was = books.get(part), kept = was && topSign(part, was), held = was?.open ?? null, at0 = part.getRootNode().activeElement, had = was && named(part, 'list').contains(at0) ? { sign: at0.dataset.sign, section: at0.closest('[data-section]')?.dataset.section } : null;
  const w = { part, words: { ...WORDS, ...words }, lang: lang ?? '', rule: new Intl.PluralRules(lang || undefined), number: new Intl.NumberFormat(lang || undefined), text: was ? was.text : text ?? '', open: held };
  const all = groups.length ? groups.map(g => ({ id: String(g.id), name: g.name, lang: g.lang })) : [{ id: '', name: '' }], known = new Set(all.map(g => g.id)), twice = new Set();
  w.signs = signs.map(s => {
    const id = String(s.id ?? s.name), group = groups.length ? String(s.group) : '', pictures = [s.pictures ?? s.picture ?? []].flat();
    if (twice.has(id)) throw new Error(`picture-dictionary: two signs have the id "${id}"`);
    twice.add(id);
    if (!known.has(group)) throw new Error(`picture-dictionary: "${s.name}" is in the group "${group}", which is not there`);
    if (!pictures.length) throw new Error(`picture-dictionary: "${s.name}" has no picture`);
    const steps = pictures.length > 1 && make('span', { steps: '' }, ...pictures.map(() => make('i'))), el = button({ sign: id }, make('span', { plate: '' }, picture(pictures[0])), steps, make('span', { name: '' }));
    if (steps) { steps.setAttribute('role', 'img'); steps.setAttribute('aria-label', plural(w, w.words.steps, pictures.length)); }
    return { id, group, pictures, el: make('li', {}, el), button: el, name: String(s.name), meaning: String(s.meaning ?? ''), looks: String(s.looks ?? ''), own: hay([String(s.name)], [s.meaning, s.looks, all.find(g => g.id === group).name, ...s.also ?? []].filter(Boolean)) };
  });
  w.sections = all.map(g => ({ ...g, rows: w.signs.filter(s => s.group === g.id) })).filter(g => g.rows.length);
  w.signs = w.sections.flatMap(g => g.rows); // the order of the page is the order of "next"
  books.set(part, w);
  if (w.lang) part.lang = w.lang;
  head(w, !was); list(w, level); look(w, w.text);
  const at = kept && w.signs.find(s => s.id === kept.id && !s.el.hidden);
  if (at) bring(part, at.el, kept.gap);
  if (had) (w.signs.find(s => s.id === had.sign && !s.el.hidden)?.button ?? (had.sign === undefined ? w.sections.find(s => s.id === had.section && s.n)?.el.querySelector('[data-heading]') : null) ?? named(part, 'search')).focus({ preventScroll: true });
  const again = held !== null && w.signs.find(s => s.id === held);
  if (again) view(w, again); else if (held !== null) named(part, 'large').close(); // its sign is gone
}
const plural = (w, forms, n, by = {}) => said(forms[w.rule.select(n)] ?? forms.other, { n: w.number.format(n), all: w.number.format(w.signs?.length ?? 0), ...by });
function picture(src, alt = '', now = false) {
  const img = document.createElement('img');
  img.alt = alt; img.draggable = false; img.decoding = 'async';
  if (!now) img.loading = 'lazy';
  img.addEventListener('error', () => { img.dataset.gone = ''; });
  img.src = src;
  return img;
}
const topSign = (part, w) => reads(part, w.signs);

function head({ part, words, text }, first) {
  const input = named(part, 'search');
  input.type = 'search';
  input.autocomplete = 'off'; input.enterKeyHint = 'search'; input.spellcheck = false;
  input.placeholder = words.search;
  escapes(input, () => find(part, ''));
  set(input, 'aria-label', words.search);
  if (first && input.value !== text) input.value = text;
  set(named(part, 'empty'), 'aria-label', words.empty);
  for (const name of ['before', 'after']) say(named(part, name).querySelector('[data-word]') ?? named(part, name).appendChild(make('span', { word: '' })), words[name]);
  set(named(part, 'close'), 'aria-label', words.close);
}
function list(w, level) {
  for (const s of w.sections) {
    const heading = s.name ? make(`h${level}`, { heading: '' }, s.name) : '', tiles = make('ul', { tiles: '' }, ...s.rows.map(r => r.el));
    if (heading) { heading.tabIndex = -1; if (s.lang) heading.lang = s.lang; }
    tiles.setAttribute('role', 'list'); // Safari takes a list with no signs for no list
    s.el = make('div', { section: s.id }, heading, tiles);
  }
  const none = make('div', { none: '' }, make('p', { hint: '' }, w.words.hint), button({ all: '' }));
  none.hidden = true;
  named(w.part, 'list').replaceChildren(...w.sections.map(s => s.el), none);
}
function look(w, text) {
  const { part, words } = w, own = wordsOf(text);
  w.text = text; w.found = own;
  let left = 0;
  for (const s of w.sections) {
    s.n = 0;
    for (const r of s.rows) {
      const on = fits(r.own, own);
      if (on) { s.n++; mark(r.button.lastElementChild, r.name, own, true); }
      if (r.el.hidden === on) r.el.hidden = !on;
    }
    left += s.n;
    if (s.el.hidden !== !s.n) s.el.hidden = !s.n;
  }
  const box = named(part, 'list').lastElementChild;
  const none = !left && own.length > 0;
  box.hidden = !none;
  say(box.querySelector('[data-all]'), plural(w, words.all, w.signs.length));
  part.toggleAttribute('data-none', none);
  part.toggleAttribute('data-typed', !!text);
  named(part, 'empty').hidden = !text;
  say(named(part, 'left'), none ? said(words.none, { text: text.trim() }) : plural(w, own.length ? words.found : words.left, left));
  strip(part, w.sections.map(s => ({ id: s.id, name: s.name, lang: s.lang, n: s.n })), words);
}
function find(part, text) {
  const w = bookOf(part), input = named(part, 'search'), own = wordsOf(text);
  typed(part);
  if (own.join() === w.found.join()) { w.text = text; named(part, 'empty').hidden = !text; part.toggleAttribute('data-typed', !!text); return true; }
  const ids = w.signs.filter(s => fits(s.own, own)).map(s => s.id), kept = own.length ? null : topSign(part, w);
  if (!send(part, { phase: 'find', text: text.trim(), left: ids.length, ids })) { if (books.get(part) === w) input.value = w.text; return false; }
  if (books.get(part) !== w) { look(bookOf(part), text); return true; }
  look(w, text);
  const at = kept && w.signs.find(s => s.id === kept.id), box = named(part, 'list');
  if (at) bring(part, at.el, kept.gap); else if (box.scrollTop) box.scrollTop = 0; else if (box.getBoundingClientRect().top < line(part)) bring(part, box);
  return true;
}

const shown = w => w.signs.filter(s => !s.el.hidden);
function view(w, sign) {
  const { part, words } = w, all = shown(w), list = all.includes(sign) ? all : w.signs, at = list.indexOf(sign), of = sign.pictures.length, stage = named(part, 'stage');
  w.open = sign.id;
  stage.style.setProperty('--pictures', of);
  stage.style.removeProperty('--drag');
  stage.replaceChildren(...sign.pictures.map((src, i) => make('span', { plate: '' }, picture(src, of > 1 ? said(words.step, { at: i + 1, of }) + (i || !sign.looks ? '' : `. ${sign.looks}`) : sign.looks, true), of > 1 ? make('b', { number: '' }, w.number.format(i + 1)) : '')));
  const stack = ({ naturalWidth: wide, naturalHeight: high }) => stage.toggleAttribute('data-stack', of > 1 && wide > 0 && high <= wide * 1.2), small = sign.button.querySelector('img'), first = stage.querySelector('img');
  stack(small);
  if (!small.naturalWidth) first?.addEventListener('load', () => { if (first.isConnected) stack(first); }, { once: true });
  for (const b of stage.querySelectorAll('[data-number]')) b.setAttribute('aria-hidden', 'true');
  const about = make('div', {}, make('p', { name: '' }, sign.name), make('p', { meaning: '' }, sign.meaning), make('p', { place: '' }, said(words.place, { at: w.number.format(at + 1), of: w.number.format(list.length) }), w.sections.length > 1 ? make('span', { group: '' }, w.sections.find(s => s.id === sign.group).name) : ''));
  if (about.innerHTML !== named(part, 'about').innerHTML) named(part, 'about').replaceChildren(...about.childNodes);
  set(named(part, 'large'), 'aria-label', sign.name);
  set(named(part, 'before'), 'aria-disabled', at <= 0); set(named(part, 'after'), 'aria-disabled', at >= list.length - 1);
  for (const near of [list[at + 1], list[at - 1]]) for (const src of near?.pictures ?? []) new Image().src = src;
}
function open(w, sign, by) {
  const all = shown(w), list = all.includes(sign) ? all : w.signs, large = named(w.part, 'large');
  if (by && !send(w.part, { phase: 'open', id: sign.id, at: list.indexOf(sign) + 1, of: list.length, by })) return false;
  if (books.get(w.part) !== w || !w.part.checkVisibility()) return false;
  typed(w.part); // a search that waits comes when the window is closed
  view(w, sign);
  if (large.open && !large.matches(':modal')) large.removeAttribute('open');
  if (!large.open) { large.showModal(); named(w.part, 'close').focus({ preventScroll: true }); }
  return true;
}
function step(w, by, how) {
  const now = w.signs.find(s => s.id === w.open), all = shown(w), list = all.includes(now) ? all : w.signs, to = list[list.indexOf(now) + by];
  return !!to && open(w, to, how);
}
function show(part, id) { const w = bookOf(part), sign = w.signs.find(s => s.id === String(id)); return !!sign && open(w, sign); }
function choose(part, text) { const w = bookOf(part); typed(part); named(part, 'search').value = text; look(w, text); }

const partOf = e => { const part = e.target.closest?.(`[data-part="${PART}"]`); return part && books.has(part) ? part : null; };
const goOn = (part, key) => { const dir = getComputedStyle(part).direction === 'rtl' ? -1 : 1; return { ArrowRight: dir, ArrowLeft: -dir }[key]; };
function walk(e, part) {
  const at = e.target.closest('[data-sign]'), all = shown(bookOf(part)).map(s => s.button), i = all.indexOf(at), side = goOn(part, e.key);
  if (i < 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
  let to;
  if (side) to = all[i + side];
  else if (e.key === 'Home') to = all[0];
  else if (e.key === 'End') to = all.at(-1);
  else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    const down = e.key === 'ArrowDown', r = at.getBoundingClientRect(), rest = (down ? all.slice(i + 1) : all.slice(0, i).reverse()).map(b => [b, b.getBoundingClientRect()]).filter(([, b]) => down ? b.top >= r.bottom - 1 : b.bottom <= r.top + 1), row = rest[0]?.[1].top;
    to = rest.filter(([, b]) => Math.abs(b.top - row) < 2).sort((a, b) => Math.abs(a[1].left - r.left) - Math.abs(b[1].left - r.left))[0]?.[0];
  } else return;
  e.preventDefault();
  if (!to) return;
  to.focus({ preventScroll: true });
  into(part, to);
}
function into(part, el) {
  const list = named(part, 'list'), box = list.scrollHeight > list.clientHeight + 1 ? list : scroller(list), r = el.getBoundingClientRect(), top = line(part), end = box === document.scrollingElement ? innerHeight : box.getBoundingClientRect().bottom;
  if (r.top < top + 8) bring(part, el, 8); else if (r.bottom > end - 8) bring(part, el, end - 8 - r.height - top);
}
let hold = null, down = null; // the finger on the large picture: { part, id, x, y, dx }; where a press began
define(PART, {
  strokes(part) { noThrow(part, '[data-el="stage"]', true); },
  sync(part) {
    give(part, 'role', 'group');
    const data = named(part, 'data');
    if (data && !books.has(part) && named(part, 'list')) fill(part, JSON.parse(data.textContent));
    if (!books.has(part)) return;
    awake(part);
    const large = named(part, 'large');
    if (large.open && !large.matches(':modal')) large.close();
  },
  on: {
    click(e) {
      const part = partOf(e), w = books.get(part), large = part && named(part, 'large');
      if (!part) return;
      if (e.target === large) { if (down !== large) return; const r = large.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) large.close(); return; }
      const b = e.target.closest('button'), by = e.detail ? 'hand' : 'key';
      if (!b || isOff(b)) return;
      if (b.dataset.sign !== undefined) open(w, w.signs.find(s => s.button === b), by);
      else if (b === named(part, 'before')) step(w, -1, by);
      else if (b === named(part, 'after')) step(w, 1, by);
      else if (b === named(part, 'close')) large.close();
      else if (b.dataset.to !== undefined) { if (send(part, { phase: 'go', to: b.dataset.to })) jump(part, b.dataset.to); }
      else if (b.dataset.all !== undefined || b === named(part, 'empty')) { const input = named(part, 'search'); input.value = ''; if (find(part, '')) input.focus({ preventScroll: true }); }
    },
    close(e) {
      const part = partOf(e), w = books.get(part);
      if (!w || e.target !== named(part, 'large') || w.open === null) return;
      const sign = w.signs.find(s => s.id === w.open);
      w.last = w.open; w.open = null; hold = null;
      const id = sign?.id ?? w.last;
      if (named(part, 'search').value !== w.text) find(part, named(part, 'search').value);
      if (sign && !sign.el.hidden) { sign.button.focus({ preventScroll: true }); into(part, sign.button); } else named(part, 'search').focus({ preventScroll: true });
      send(part, { phase: 'close', id });
    },
    focusin(e) { const part = partOf(e), at = part && e.target.closest('[data-sign]'); if (at?.matches(':focus-visible')) into(part, at); },
    input(e) { const part = partOf(e); if (part && e.target === named(part, 'search')) typing(part, e.target, text => find(part, text), TYPING); },
    keydown(e) {
      const part = partOf(e);
      if (!part || e.isComposing) return;
      if (e.target === named(part, 'search')) {
        if (e.key === 'Enter') { e.preventDefault(); find(part, e.target.value); }
      } else if (named(part, 'large').contains(e.target)) {
        const by = goOn(part, e.key);
        if (by && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) { e.preventDefault(); step(bookOf(part), by, 'key'); }
      } else if (e.target.closest?.('[data-sign]')) walk(e, part);
      else arrows(e, part);
    },
    pointerdown(e) {
      const part = partOf(e), stage = part && named(part, 'stage');
      down = e.target;
      if (hold && e.pointerId !== hold.id) { hold.stage.style.removeProperty('--drag'); hold = null; return; } // two fingers make it larger
      if (!stage?.contains(e.target) || !e.isPrimary || e.button || visualViewport?.scale > 1.01) return;
      hold = { part, stage, id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0 };
    },
    pointermove(e) {
      if (hold?.id !== e.pointerId) return;
      hold.dx = e.clientX - hold.x;
      const dir = getComputedStyle(hold.part).direction === 'rtl' ? 1 : -1, end = isOff(named(hold.part, hold.dx * dir > 0 ? 'after' : 'before'));
      if (Math.abs(hold.dx) > 6) hold.stage.style.setProperty('--drag', `${Math.round(end ? hold.dx / 5 : hold.dx)}px`);
    },
    pointerup(e) {
      if (hold?.id !== e.pointerId) return;
      const { part, stage, y, dx } = hold, dir = getComputedStyle(part).direction === 'rtl' ? 1 : -1;
      hold = null;
      stage.style.removeProperty('--drag');
      if (Math.abs(dx) >= SWIPE && Math.abs(dx) > 1.5 * Math.abs(e.clientY - y)) step(bookOf(part), Math.sign(dx) * dir, 'hand');
    },
    pointercancel(e) { if (hold?.id === e.pointerId) { hold.stage.style.removeProperty('--drag'); hold = null; } },
  },
});
return { WORDS, fill, show, choose };
})();
const $film = (() => {
const { define, give, named, send, set } = $core;

const PART = 'film', LATE = 15_000; // ms: how long a player may take before the words say that it does not come
const OWN = /\.(mp4|m4v|webm|mov|ogv)$/i;
const WORDS = {
  play: 'Play', label: 'Play the film: {name}', stop: 'Stop', page: 'Open it at {host}',
  rest: 'Plays from {host}. Nothing loads from there before you tap.', own: 'The film loads when you tap.', waits: 'The film is on its way.', plays: 'It plays from {host}. If nothing shows, open it there.', playsOwn: 'The film plays.',
  offline: 'There is no network. The film plays when it is back. The text is here.', back: 'The network is back. Tap Play.', late: 'The film does not come. Try it again, or open it at {host}.', lateOwn: 'The film does not come. Try it again.',
};
const films = new WeakMap(), playing = new Set(); // part -> { data, words, state, late }
const make = (tag, data = {}, ...inside) => { const el = document.createElement(tag); for (const [k, v] of Object.entries(data)) el.dataset[k] = v; el.append(...inside); return el; };
const said = (text, by) => text.replace(/\{(\w+)\}/g, (_, k) => by[k] ?? '');
const here = () => document.baseURI, addressOf = text => new URL(text, here());
const isOwn = url => ['data:', 'blob:'].includes(url.protocol) || (url.protocol === 'file:' ? location.protocol === 'file:' : url.origin === location.origin);

function fill(part, data) {
  const was = films.get(part), url = addressOf(data.src), still = data.still && addressOf(data.still);
  if (!['https:', 'http:', 'data:', 'blob:', 'file:'].includes(url.protocol)) throw new Error(`film: "${data.src}" is no address of a film`);
  if (still && !isOwn(still)) throw new Error(`film: the still of "${data.name}" is at ${still.host}. Put a copy of it beside the page: nothing may load from another host before a tap`);
  const page = data.page && addressOf(data.page);
  if (page && !/^https?:|^file:/.test(page.protocol)) throw new Error(`film: "${data.page}" is no address of a page`);
  const same = was && was.data.src === data.src, host = data.host ?? url.hostname.replace(/^www\./, '');
  const had = was && !same && (was.holds || was.state === 'rest') && part.contains(part.getRootNode().activeElement) && !named(part, 'text').contains(part.getRootNode().activeElement);
  if (was && !same) out(part);
  const w = { data, url, page: page?.href, own: isOwn(url) && !data.host, host, words: { ...WORDS, ...data.words }, state: same ? was.state : 'rest', late: 0, holds: same ? was.holds : null };
  if (same) { clearTimeout(was.late); if (was.state === 'waits') wait(part, w); }
  films.set(part, w);
  if (data.lang) part.lang = data.lang;
  const frame = named(part, 'frame');
  frame.style.setProperty('--film-ratio', data.ratio ?? '16 / 9');
  frame.style.setProperty('--film-wide', ratioOf(data.ratio ?? '16 / 9'));
  if (!same || !frame.childElementCount) {
    const button = make('button', { play: '' }, make('i', { sign: '' }), make('span', { word: '' }), make('span', { length: '' }));
    button.type = 'button';
    frame.replaceChildren(...still ? [picture(still.href)] : [], button);
  }
  else if (still?.href !== was.still) { frame.querySelector('[data-still]')?.remove(); if (still) frame.prepend(picture(still.href)); }
  w.still = still?.href;
  const button = frame.querySelector('[data-play]');
  write(button.querySelector('[data-word]'), w.words.play); write(button.querySelector('[data-length]'), data.length ?? '');
  set(button, 'aria-label', [said(w.words.label, { name: data.name }), data.length].filter(Boolean).join(', '));
  write(named(part, 'name'), data.name);
  const ways = named(part, 'ways');
  if (!ways.childElementCount) { const stop = make('button', { stop: '' }); stop.type = 'button'; ways.append(stop, make('a', { page: '' })); }
  const [stop, link] = ways.children;
  write(stop, w.words.stop);
  link.hidden = !page;
  if (page) { link.href = page.href; write(link, said(w.words.page, { host })); }
  w.wrote = data.text !== undefined || !!data.steps;
  if (w.wrote || was?.wrote && !same) named(part, 'text').replaceChildren(...[data.text ?? []].flat().map(t => make('p', {}, t)), ...data.steps ? [make('ol', { steps: '' }, ...data.steps.map(t => make('li', {}, t)))] : []);
  show(part, w);
  if (had) button.focus({ preventScroll: true });
}
const ratioOf = text => { const [w, h = 1] = String(text).split('/').map(Number); if (!(w > 0 && h > 0)) throw new Error(`film: "${text}" is no ratio: write 16 / 9`); return w / h; };
const write = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
function picture(src) {
  const img = make('img', { still: '' });
  img.alt = ''; img.decoding = 'async'; img.loading = 'lazy';
  img.addEventListener('error', () => { img.hidden = true; });
  img.src = src;
  return img;
}
function show(part, w) {
  const { state, words, own, host } = w, frame = named(part, 'frame'), on = !!w.holds;
  set(part, 'data-state', state);
  frame.querySelector('[data-play]').hidden = on;
  named(part, 'ways').firstElementChild.hidden = !on;
  write(named(part, 'said'), said(own ? { rest: words.own, plays: words.playsOwn, late: words.lateOwn }[state] ?? words[state] : words[state], { host }));
}
const to = (part, w, state) => { w.state = state; show(part, w); };

function play(part) { return start(part, 'app'); }
function start(part, by) {
  const w = films.get(part);
  if (!w || w.holds) return false;
  if (!send(part, { phase: 'play', by }) || films.get(part) !== w) return false;
  if (!navigator.onLine && !['data:', 'blob:', 'file:'].includes(w.url.protocol)) { asked.add(part); to(part, w, 'offline'); send(part, { phase: 'fail', why: 'offline' }); return false; }
  const at = part.getRootNode().activeElement, had = part.contains(at) && !!at.closest('[data-play]');
  for (const other of [...playing]) if (other !== part) { back(other); if (other.isConnected) send(other, { phase: 'stop', by: 'other' }); }
  if (films.get(part) !== w || w.holds) return false;
  const file = OWN.test(w.url.pathname) || w.data.file, film = document.createElement(file ? 'video' : 'iframe');
  film.dataset.film = '';
  if (file) {
    Object.assign(film, { controls: true, autoplay: true, playsInline: true, src: w.url.href });
    film.setAttribute('aria-label', w.data.name);
    film.addEventListener('loadeddata', () => came(part, film), { once: true });
    film.addEventListener('error', () => fail(part, film, 'late'), { once: true });
  } else {
    const url = new URL(w.url);
    if (url.protocol.startsWith('http') && !url.searchParams.has('autoplay')) url.search += `${url.search ? '&' : '?'}autoplay=1`;
    Object.assign(film, { title: w.data.name, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', referrerPolicy: 'strict-origin-when-cross-origin', src: url.href });
    film.addEventListener('load', () => came(part, film), { once: true });
  }
  w.holds = film;
  playing.add(part);
  wait(part, w);
  named(part, 'frame').append(film);
  w.win = film.contentWindow;
  leaves(part);
  to(part, w, 'waits');
  if (had) film.focus({ preventScroll: true });
  return true;
}
function wait(part, w) { clearTimeout(w.late); w.late = setTimeout(() => { if (films.get(part) === w && w.state === 'waits') fail(part, w.holds, 'late'); }, LATE); }
function came(part, film) { const w = films.get(part); if (w?.holds !== film) return; clearTimeout(w.late); to(part, w, 'plays'); }
function fail(part, film, why) {
  const w = films.get(part);
  if (w?.holds !== film) return;
  const had = part.contains(part.getRootNode().activeElement);
  out(part);
  to(part, w, why);
  if (had) named(part, 'frame').querySelector('[data-play]').focus({ preventScroll: true });
  send(part, { phase: 'fail', why });
}
function out(part) { const w = films.get(part); clearTimeout(w.late); w.holds?.remove(); w.holds = null; w.state = 'rest'; playing.delete(part); }
function back(part) {
  const had = part.contains(part.getRootNode().activeElement);
  out(part); show(part, films.get(part));
  if (had && part.isConnected) named(part, 'frame').querySelector('[data-play]').focus({ preventScroll: true });
}
const watched = new WeakSet(), away = new MutationObserver(() => { for (const part of [...playing]) { const w = films.get(part); if (!part.isConnected || w.win && w.holds.contentWindow !== w.win) back(part); } });
function leaves(part) { for (let at = part.getRootNode(); at; at = at.host?.getRootNode()) if (!watched.has(at)) { watched.add(at); away.observe(at, { childList: true, subtree: true }); } }
function stop(part, by = 'app') {
  const w = films.get(part);
  if (!w?.holds || !send(part, { phase: 'stop', by }) || films.get(part) !== w) return false;
  back(part);
  return true;
}
const state = part => films.get(part)?.state;

const asked = new Set();
addEventListener('online', () => { for (const part of asked) { const w = films.get(part); if (w?.state === 'offline') to(part, w, 'back'); } asked.clear(); });

define(PART, {
  sync(part) {
    const data = named(part, 'data');
    give(part, 'role', 'group');
    if (data && !films.has(part) && named(part, 'frame')) fill(part, JSON.parse(data.textContent));
    const name = named(part, 'name');
    if (name?.textContent && !part.hasAttribute('aria-labelledby')) set(part, 'aria-label', name.textContent);
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), b = part && e.target.closest('button');
      if (!b || !films.has(part)) return;
      const by = e.detail ? 'hand' : 'key';
      if (b.dataset.play !== undefined) start(part, by); else if (b.dataset.stop !== undefined) stop(part, by);
    },
  },
});
return { WORDS, fill, play, stop, state };
})();
const $language = (() => {
const { define, give, isOff, named, send, set } = $core;

const PART = 'language';
const switches = new WeakMap(); // part -> { languages, words, at, turn }
const RTL = /^(?!.*-latn\b)(?:.*-(arab|hebr|thaa|syrc|nkoo)\b|(ar|arc|ckb|dv|fa|he|ku-arab|nqo|pa-arab|ps|sd|syr|ug|ur|yi)(-|$))/i;
function scopeOf(part) {
  const page = named(part, 'page'), { host } = part.getRootNode();
  if (page) return { el: page, all: page };
  return host ? { el: host, all: part.getRootNode() } : { el: document.documentElement, all: document.documentElement };
}

function best(ids, asked = [], kept = null) {
  const all = kept ? [kept, ...asked] : [...asked], low = s => String(s).toLowerCase(), root = s => low(s).split('-')[0];
  for (const want of all) { const one = ids.find(id => low(id) === low(want)) ?? ids.find(id => root(id) === root(want)); if (one) return one; }
  return ids[0];
}

function fill(part, { languages, at, words = null }) {
  const was = switches.get(part), known = languages.map(l => l.id), on = (known.includes(was?.at) ? was.at : null) ?? at ?? best(known, [scopeOf(part).el.lang]);
  if (languages.length < 2) throw new Error('language: a switch has two languages or more');
  if (!known.includes(on)) throw new Error(`language: "${on}" is not one of ${known.join(', ')}`);
  const w = was ?? { turn: 0, waits: null }, box = named(part, 'choices'), had = box.contains(part.getRootNode().activeElement);
  if (w.waits && !known.includes(w.waits)) { w.turn++; w.waits = null; }
  Object.assign(w, { languages, words: words && { ...w.words, ...words }, at: on });
  switches.set(part, w);
  give(box, 'role', 'radiogroup');
  box.replaceChildren(...languages.map(l => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.to = l.id; b.textContent = l.name;
    b.lang = l.id; // its own name in its own language, for the voice of a screen reader
    b.setAttribute('role', 'radio');
    return b;
  }));
  paint(part, w);
  if (had) box.querySelector('[aria-checked="true"]').focus({ preventScroll: true });
  put(part, w, on);
}
const at = part => switches.get(part)?.at;
function paint(part, w) {
  const own = w.languages.find(l => l.id === w.at);
  set(named(part, 'choices'), 'aria-label', own.group ?? 'Language');
  for (const b of named(part, 'choices').children) {
    const on = b.dataset.to === w.at;
    set(b, 'aria-checked', on); set(b, 'tabindex', on ? 0 : -1);
    if (b.dataset.to === w.waits) set(b, 'aria-busy', true); else b.removeAttribute('aria-busy');
  }
}

function put(part, w, lang) {
  const { el: page, all: scope } = scopeOf(part);
  if (w.words) {
    const own = w.words[lang] ?? {}, first = w.languages.map(l => l.id).filter(id => id !== lang && w.words[id]), wordOf = key => { if (Object.hasOwn(own, key)) return [own[key], null]; for (const id of first) if (Object.hasOwn(w.words[id], key)) return [w.words[id][key], id]; return [null, null]; };
    for (const el of scope.querySelectorAll('[data-t]')) {
      const [text, other] = wordOf(el.dataset.t);
      if (text === null) continue;
      const node = el.childElementCount ? [...el.childNodes].find(n => n.nodeType === 3 && n.data.trim()) ?? el.insertBefore(new Text(), el.firstChild) : null;
      if (node) { if (node.data !== text) node.data = text; } else if (el.textContent !== text) el.textContent = text;
      if (other) { el.dataset.tOther ??= el.lang; el.lang = other; } else if (el.dataset.tOther !== undefined) { if (el.dataset.tOther) el.lang = el.dataset.tOther; else el.removeAttribute('lang'); delete el.dataset.tOther; }
    }
    for (const el of scope.querySelectorAll('[data-t-attr]')) for (const pair of el.dataset.tAttr.split(/\s+/).filter(Boolean)) {
      const cut = pair.indexOf(':'), name = pair.slice(0, cut), [text] = wordOf(pair.slice(cut + 1));
      if (!/^(aria-label|aria-description|aria-roledescription|aria-valuetext|alt|title|placeholder|label|content|data-[\w-]+)$/.test(name)) throw new Error(`language: "${name}" is no attribute with words`);
      if (text !== null) set(el, name, text);
    }
  }
  set(page, 'lang', lang);
  if (RTL.test(lang)) set(page, 'dir', 'rtl'); else if (page.hasAttribute('dir')) set(page, 'dir', 'ltr');
}

const up = el => el.assignedSlot ?? el.parentElement ?? el.getRootNode().host ?? null;
const isPage = el => el === document.body || el === document.documentElement;
const scrolls = el => el.scrollHeight > el.clientHeight + 1 && /auto|scroll|hidden/.test(getComputedStyle(el).overflowY);
const BLOCKS = 'h1, h2, h3, h4, h5, h6, p, li, dt, dd, figure, img, pre, blockquote, table, tr, section, article, details, summary, form, label, button, [id], [data-t]';
const pathOf = (el, box) => { const path = []; for (let e = el; e && e !== box; e = e.parentNode) path.unshift([...e.parentNode.children].indexOf(e)); return path; };
const follow = (path, box) => path.reduce((e, i) => e?.children[i] ?? null, box);
function deepest(x, y) { let at = document.elementFromPoint(x, y); while (at?.shadowRoot) { const in_ = at.shadowRoot.elementFromPoint(x, y); if (!in_ || in_ === at) break; at = in_; } return at; }
function standing(el, box) { let bar = null; for (let e = el; e && e !== box && !isPage(e); e = up(e)) if (/sticky|fixed/.test(getComputedStyle(e).position)) bar = e; return bar; }
function stands(bar, from, to) {
  if (!bar) return false;
  const s = getComputedStyle(bar), r = bar.getBoundingClientRect();
  return s.position === 'fixed' || s.top !== 'auto' && r.top <= from + parseFloat(s.top) + 1 || s.bottom !== 'auto' && r.bottom >= to - parseFloat(s.bottom) - 1;
}
function place(part, box, scope, root) {
  const page = isPage(box), from = page ? 0 : box.getBoundingClientRect().top + box.clientTop, to = page ? innerHeight : from + box.clientHeight;
  if (box.scrollTop < 1) return () => { box.scrollTop = 0; };
  const mid = page ? innerWidth / 2 : box.getBoundingClientRect().left + box.clientWidth / 2;
  let top = from;
  for (let n = 0; n < 5; n++) {
    const bar = standing(deepest(mid, top + 1), box), r = bar?.getBoundingClientRect();
    if (!r || r.bottom <= top + 1 || r.bottom - from > (to - from) * 0.6) break;
    top = r.bottom;
  }
  const own = named(part, 'choices').getBoundingClientRect(), inside = box.contains(part) || page, fixed = stands(standing(part, box), from, to);
  let el = null, r;
  if (inside && !fixed && own.bottom > top && own.top < to && own.height) { el = named(part, 'choices'); r = own; }
  else for (const one of scope.querySelectorAll(BLOCKS)) {
    if (part !== scope && part.contains(one) && !one.closest('[data-el="page"]')) continue;
    const o = one.getBoundingClientRect();
    if (!o.height || o.bottom <= top + 1 || o.top >= to || standing(one, box)) continue;
    if (o.top >= top - 1) { if (o.top < top + (to - top) / 3 || !el) { el = one; r = o; } break; }
    el = one; r = o;
  }
  if (!el) return () => {};
  const past = r.top < top ? (top - r.top) / r.height : null, gap = r.top - top, id = el.id, had = scope.contains(el), path = had ? pathOf(el, scope) : [];
  return () => {
    const now = el.isConnected ? el : id && root.getElementById?.(id) || had && follow(path, scope);
    if (!now) return;
    const n = now.getBoundingClientRect(), goal = past === null ? top + gap : top - past * n.height;
    if (Math.abs(n.top - goal) > 0.5) box.scrollTo({ top: box.scrollTop + n.top - goal, behavior: 'instant' });
  };
}
function places(part) {
  const { el, all: scope } = scopeOf(part);
  const root = part.getRootNode(), boxes = new Set([document.scrollingElement]);
  for (let e = el; e; e = up(e)) if (!isPage(e) && scrolls(e)) boxes.add(e);
  for (const e of scope.querySelectorAll('*')) if (e.scrollTop > 0 && scrolls(e)) boxes.add(e);
  const deep = el => { let n = 0; for (let e = el; e; e = up(e)) n++; return n; };
  const all = [...boxes].sort((a, b) => deep(b) - deep(a)).map(box => [box, place(part, box, box === scope || !scope.contains(box) ? scope : box, root)]);
  for (const [box] of all) { const one = anchors.get(box) ?? { was: box.style.overflowAnchor, n: 0 }; one.n++; anchors.set(box, one); box.style.overflowAnchor = 'none'; }
  return () => {
    for (const [box, back] of all) if (box.isConnected) back();
    requestAnimationFrame(() => requestAnimationFrame(() => { for (const [box] of all) { const one = anchors.get(box); if (!one || --one.n) continue; box.style.overflowAnchor = one.was; anchors.delete(box); } }));
  };
}
const anchors = new Map(); // a box -> what it had before the first of the changes that hold it, and how many do

async function change(part, lang, by = 'app') {
  const w = switches.get(part);
  if (!w.languages.some(l => l.id === lang)) throw new Error(`language: "${lang}" is not one of ${w.languages.map(l => l.id).join(', ')}`);
  const turn = ++w.turn;
  w.waits = null;
  if (lang === w.at) { paint(part, w); return true; }
  const detail = { phase: 'change', lang, from: w.at, by }, from = w.at, live = () => switches.get(part) === w && turn === w.turn, back = places(part);
  let late = null;
  Object.defineProperty(detail, 'until', { set(v) { late = v; }, get() { return late; }, enumerable: false });
  if (!send(part, detail) || !live()) { back(); return false; }
  if (late) {
    back();
    w.waits = lang;
    paint(part, w);
    let again = null;
    try {
      const words = await late;
      if (!live()) return false;
      again = places(part);
      if (typeof words === 'function') words(); else if (words && typeof words === 'object') w.words = { ...w.words, [lang]: words };
    } catch {
      again?.();
      if (live()) { w.waits = null; paint(part, w); tell(part, w, w.at); send(part, { phase: 'fail', lang, from, by }); }
      return false;
    }
    w.waits = null;
    turnTo(part, w, lang, again);
  } else turnTo(part, w, lang, back);
  send(part, { phase: 'changed', lang, from, by });
  return true;
}
function turnTo(part, w, lang, back) {
  const root = part.getRootNode(), had = named(part, 'choices').contains(root.activeElement);
  w.at = lang;
  put(part, w, lang);
  paint(part, w);
  for (const other of root.querySelectorAll(`[data-part="${PART}"]`)) { const x = switches.get(other); if (x && x !== w && scopeOf(other).el === scopeOf(part).el && x.languages.some(l => l.id === lang)) { x.at = lang; x.waits = null; x.turn++; paint(other, x); } }
  if (had) named(part, 'choices').querySelector('[aria-checked="true"]').focus({ preventScroll: true });
  back();
  tell(part, w, lang);
}
function tell(part, w, lang) {
  const said = named(part, 'said'), own = w.languages.find(l => l.id === lang);
  if (!said) return;
  said.lang = lang;
  said.textContent = own.said ?? own.name;
}

define(PART, {
  sync(part) {
    const data = named(part, 'data');
    if (data && !switches.has(part) && named(part, 'choices')) fill(part, JSON.parse(data.textContent));
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), b = part && e.target.closest('[data-to]');
      if (b && switches.has(part) && named(part, 'choices').contains(b) && !isOff(b)) change(part, b.dataset.to, e.detail ? 'hand' : 'key');
    },
    keydown(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), b = part && e.target.closest('[data-to]');
      if (!b || !named(part, 'choices').contains(b) || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const all = [...named(part, 'choices').children], next = getComputedStyle(part).direction === 'rtl' ? -1 : 1, i = all.indexOf(b), to = { ArrowRight: i + next, ArrowLeft: i - next, ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: all.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      const goal = all[(to + all.length) % all.length];
      goal.focus({ preventScroll: true });
      change(part, goal.dataset.to, 'key');
    },
  },
});
return { best, fill, at, change };
})();
const $trail_reader = (() => {
const { all, define, give, isOff, named, send, set } = $core;
const { make, tell } = $make;

const PART = 'trail-reader', STEPS = 50, HEAD = 'h1, h2, h3, h4, h5, h6'; // how many pages the way keeps
const WORDS = { failed: 'This page did not load.' };
const worlds = new WeakMap(); // part -> { draw, words, way: [{ id, top, link }], at, opener, turn, here: is the page of `at` in view }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('trail-reader: fill() comes first'); return w; };
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const linksIn = part => all(named(part, 'body'), 'a[data-el="link"]');
const goalOf = a => { if (a.dataset.to) return a.dataset.to; const hash = (a.getAttribute('href') ?? '').split('#')[1] ?? ''; try { return decodeURIComponent(hash); } catch { return hash; } };

function fill(part, { draw, words = {} }) {
  const w = worlds.get(part) ?? { part, way: [], at: null, opener: null, turn: 0, here: false };
  worlds.set(part, Object.assign(w, { draw, words: { ...WORDS, ...words } }));
  look(part);
}
const at = part => worldOf(part).at;
const way = part => worldOf(part).way.map(step => step.id);

function look(part) {
  const w = worlds.get(part), off = !w?.way.length, button = named(part, 'back');
  if (button) set(button, 'aria-disabled', off);
  if (!w) return;
  if (w.at === null) part.removeAttribute('data-at'); else set(part, 'data-at', w.at);
  if (part.hidden !== (w.at === null)) part.hidden = w.at === null;
}
function show(w, { top = 0, link = null, button = false, quiet = false } = {}) {
  const { part } = w, turn = ++w.turn, page = document.createElement('div'), body = named(part, 'body'), root = part.getRootNode(), from = root.activeElement;
  const put = given => {
    if (turn !== w.turn) return;
    const { name, kind = '' } = typeof given === 'string' ? { name: given } : given ?? {}, held = root.activeElement;
    const ours = held === from || !held || held === document.body || body.contains(held);
    w.here = true;
    part.removeAttribute('aria-busy');
    body.replaceChildren(...page.childNodes);
    const head = body.querySelector(HEAD), title = name || head?.textContent.trim() || w.at;
    set(part, 'aria-label', title); say(named(part, 'kind'), kind);
    body.scrollTop = top;
    if (quiet) return;
    const left = link && linksIn(part).filter(a => goalOf(a) === link.id)[link.i];
    if (button || !ours) return tell(named(part, 'told'), title); // the focus stays on Back, so the name is said
    say(named(part, 'told'), '');
    const goal = left ?? head ?? body;
    if (goal === head) give(head, 'tabindex', -1);
    goal.focus({ preventScroll: true });
  };
  const lost = () => { page.replaceChildren(make('p', { failed: '' }, w.words.failed)); put(w.words.failed); };
  w.here = false;
  let given;
  try { given = w.draw(w.at, page); } catch (e) { queueMicrotask(() => { throw e; }); return lost(); }
  if (typeof given?.then !== 'function') return put(given);
  set(part, 'aria-busy', true);
  given.then(put, () => { if (turn === w.turn) lost(); });
}
function go(w, id, by, from, { opener, quiet } = {}) {
  const { part, turn } = w, was = w.at, to = String(id);
  if (!send(part, { id: to, from: was, by })) return false;
  if (w.turn !== turn) return true; // the listener opened another page, or closed the reader: that is newer
  if (by === 'app') { const held = part.getRootNode().activeElement; w.opener = opener ?? (part.contains(held) ? w.opener : held); }
  if (was === null) { w.way = []; named(part, 'body').replaceChildren(); say(named(part, 'kind'), ''); }
  else if (was !== to && w.here) { w.way.push({ id: was, top: named(part, 'body').scrollTop, link: from }); if (w.way.length > STEPS) w.way.shift(); }
  w.at = to;
  look(part);
  show(w, { quiet });
  return true;
}
const open = (part, id, how) => go(worldOf(part), id, 'app', null, how);
function back(part) {
  const w = worldOf(part), { turn } = w, step = w.way.at(-1), button = part.getRootNode().activeElement === named(part, 'back');
  if (!step) return false;
  if (!send(part, { id: step.id, from: w.at, by: 'back' }) || w.turn !== turn) return true;
  w.way.pop(); w.at = step.id;
  look(part);
  show(w, { ...step, button });
  return true;
}
const close = part => shut(worldOf(part), 'app');
function shut(w, by) {
  const { part } = w, root = part.getRootNode(), held = root.activeElement, ours = !held || held === document.body || part.contains(held);
  if (w.at === null || !send(part, { id: null, from: w.at, by })) return;
  Object.assign(w, { way: [], at: null, turn: w.turn + 1 });
  part.removeAttribute('aria-busy');
  const { opener } = w, there = opener?.isConnected && opener !== document.body ? opener : opener?.id && root.getElementById(opener.id), to = there || part.parentElement?.querySelector(':scope > [data-el="beside"]')?.querySelector('a[href], button, input, summary, [tabindex="0"]'); // none that opened it: what stays beside it
  w.opener = null;
  if (ours && to) to.focus({ preventScroll: true });
  look(part);
}

const writes = el => el.matches?.('input, textarea, select, [contenteditable]');
define(PART, {
  sync(part) {
    if (!part.matches('aside, section, nav')) give(part, 'role', 'region');
    const body = named(part, 'body');
    if (body) give(body, 'tabindex', 0); // a page with no link in it is scrolled with keys too
    look(part);
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || e.defaultPrevented) return;
      const link = e.target.closest('a[data-el="link"]'), button = e.target.closest('button');
      if (link && named(part, 'body').contains(link)) {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; // a new tab is the browser's
        e.preventDefault();
        const id = goalOf(link);
        go(w, id, 'link', { id, i: linksIn(part).filter(a => goalOf(a) === id).indexOf(link) });
      } else if (button && button === named(part, 'back')) { if (!isOff(button)) back(part); } else if (button && button === named(part, 'close')) shut(w, 'close');
    },
    keydown(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || e.defaultPrevented || e.isComposing || w.at === null) return;
      const own = e.target.closest('dialog, [popover]');
      if (own && part.contains(own)) return; // a source that is open over the page closes itself
      if (e.key === 'Escape' && writes(e.target) && e.target.value) return; // the first one is of the field
      if (e.key === 'Escape' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); shut(w, 'close'); }
      if (e.key === 'ArrowLeft' && e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !writes(e.target)) { e.preventDefault(); back(part); }
    },
  },
});
return { WORDS, fill, at, way, open, back, close };
})();
const $find_all = (() => {
const { all, define, give, isOff, named, send, set } = $core;
const { folds, keepFocus, make, said, tell } = $make;
const { hold, scroller } = $place;

const PART = 'find-all', TYPING = 140, REST = 500, STEP = 30, MOST = 100, EACH = 5, ALONE = 6; // ms after the last letter; ms of rest before a screen reader hears the counts; rows at a time, and at most; rows that each group has before the first ones get more; words that are tried alone
const WORDS = {
  lang: 'en', hint: 'Type a word, or words in quotes that must stand together.', none: 'Nothing here. Fewer words, or no filter, find more.', alone: 'Nothing has all of it. One word alone finds:', one: '{words}, {n}', lost: '{name} did not load. The rest is here.', rest: '{name} did not load. The rest has nothing.', failed: 'It did not load. Try again.',
  ready: 'Getting ready, {n} %', more: '{n} more', most: 'These are the first {n}. More words find less.', filters: 'Filters', on: { one: '{on} on', other: '{on} on' }, any: 'Any',
};
const worlds = new WeakMap(); // part -> { find, words, filters, examples, ready, limit, turn, late, rest, shut, opened, … }
const worldOf = part => { const w = worlds.get(part); if (!w) throw new Error('find-all: fill() comes first'); return w; };
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const button = (data, value, ...inside) => { const b = make('button', data, ...inside); b.type = 'button'; b.value = value; return b; };

const terms = text => [...text.matchAll(/["“”„«»]([^"“”„«»]*)["“”„«»]?|[^\s"“”„«»]+/g)].map(m => (m[1] ?? m[0]).trim().replace(/\s+/g, ' ')).filter(Boolean);
const plain = text => String(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ');
function fits(words) { const want = terms(words).map(plain); return text => { const own = plain(text); return want.every(t => own.includes(t)); }; }

function fill(part, { find, examples = [], filters = [], words = {}, ready: at = 1 }) {
  const was = worlds.get(part), w = { part, find, examples, filters, words: { ...WORDS, ...words }, ready: at, limit: STEP, turn: was?.turn ?? 0, late: 0, rest: 0, shut: was?.shut ?? new Map(), opened: was?.opened ?? null };
  clearTimeout(was?.late); clearTimeout(was?.rest); clearTimeout(was?.waits);
  w.rule = new Intl.PluralRules(w.words.lang); w.number = new Intl.NumberFormat(w.words.lang);
  worlds.set(part, w);
  if (!was) { named(part, 'groups').replaceChildren(); named(part, 'filters')?.replaceChildren(); }
  wire(part);
  choices(w);
  w.key = JSON.stringify(state(part));
  look(w);
}
function ready(part, at) { const w = worldOf(part); w.ready = at; look(w); }
function seek(part, text) { const w = worldOf(part); named(part, 'input').value = text; w.limit = STEP; w.key = JSON.stringify(state(part)); look(w); }
const state = part => ({ words: named(part, 'input').value.trim(), filters: chosen(worldOf(part)) });
function back(part) {
  const w = worldOf(part), { opened } = w;
  if (opened && w.shut.get(opened.group)) { w.shut.set(opened.group, false); again(w); }
  const row = opened && rowsOf(part).find(r => r.value === opened.id && groupOf(r) === opened.group);
  if (!row) return named(part, 'input').focus({ preventScroll: true });
  scroller(row).scrollTop = opened.top;
  row.focus({ preventScroll: true });
}

function choices(w) {
  const box = named(w.part, 'filters');
  if (!box) return;
  const was = box.firstElementChild ? chosen(w) : {}, open = !!box.querySelector('details')?.open;
  box.hidden = !w.filters.length;
  if (!w.filters.length) return box.replaceChildren();
  const fold = make('details', { part: 'disclosure', filters: '' }, make('summary', {}, make('span', { name: '' }, w.words.filters), make('span', { on: '' }), make('i', { turn: '' })), ...w.filters.map(f => {
    const items = [...f.one ? [{ id: '', name: f.any ?? w.words.any }] : [], ...f.choices].map(c => { const b = button({ el: 'item' }, c.id, c.name), on = (was[f.id] ?? []).includes(String(c.id)); b.setAttribute(f.one ? 'aria-checked' : 'aria-pressed', c.id === '' ? !was[f.id]?.length : on); return b; });
    const group = make('div', { part: 'choice', filter: f.id, ...!f.one && { many: '' } }, ...items);
    group.setAttribute('aria-label', f.name);
    return make('div', { group: '' }, make('span', { name: '' }, f.name), group);
  }));
  fold.open = open;
  keepFocus(w.part, at => { const own = at.closest('[data-filter]')?.dataset.filter; return own ? [own, at.value] : box.contains(at) || null; }, () => box.replaceChildren(fold), key => key === true ? fold.firstElementChild : [...fold.querySelectorAll(`[data-filter="${CSS.escape(key[0])}"] button`)].find(b => b.value === key[1]));
  count(w);
}
const chosen = w => Object.fromEntries(all(w.part, '[data-filter]').map(g => [g.dataset.filter, all(g, ':is([aria-pressed="true"], [aria-checked="true"])').map(b => b.value).filter(Boolean)]).filter(([, on]) => on.length));
function count(w) { const n = Object.values(chosen(w)).flat().length, el = w.part.querySelector('[data-filters] [data-on]'); say(el, n ? plural(w, w.words.on, n, { on: n }) : ''); }
const plural = (w, forms, n, by) => said(forms[w.rule.select(n)] ?? forms.other, by);

function look(w, more = 0) {
  const { part } = w, { words: text, filters } = state(part), turn = ++w.turn, list = named(part, 'list');
  clearTimeout(w.late); clearTimeout(w.rest);
  if (w.ready < 1) return paint(w, { ready: w.ready });
  if (!terms(text).length && !Object.keys(filters).length) return paint(w, { hint: true });
  const now = () => turn === w.turn && worlds.get(part) === w, bad = () => { if (!now()) return; if (more) return trouble(w); w.key = null; paint(w, { failed: true }); }; // the same words can be asked again
  const ok = given => {
    if (!now()) return;
    if (!given) return bad();
    const found = { ...given, groups: given.groups ?? [] };
    if (more) w.limit = more;
    const alone = terms(text);
    paint(w, found, [], more ? 'more' : '');
    if (w.down) { w.down = false; if (part.getRootNode().activeElement === named(part, 'input')) shownRows(part)[0]?.focus(); }
    if (found.groups.some(g => g.total || g.rows.length) || alone.length < 2 || alone.length > ALONE) return;
    Promise.all(alone.map(t => w.find(t.includes(' ') ? `"${t}"` : t, filters, 0))).then(each => { if (now()) paint(w, found, alone.map((t, i) => [t, sum(each[i].groups)]).filter(([, n]) => n)); }, () => {});
  };
  let got;
  try { got = w.find(text, filters, more || w.limit); } catch (e) { queueMicrotask(() => { throw e; }); return bad(); }
  if (typeof got?.then !== 'function') return ok(got);
  set(list, 'aria-busy', true);
  got.then(ok, bad);
}
function trouble(w) { const { part, words } = w; named(part, 'list').removeAttribute('aria-busy'); say(named(part, 'trouble'), words.failed); tell(named(part, 'count'), words.failed); }
const sum = groups => groups.reduce((n, g) => n + g.total, 0);
function changed(w, by) {
  clearTimeout(w.late);
  const now = state(w.part), key = JSON.stringify(now);
  if (key === w.key) return;
  w.key = key;
  if (!send(w.part, { phase: 'look', ...now, by })) return;
  w.limit = STEP;
  named(w.part, 'list').scrollTop = 0; // other words are another list: it begins at its top
  look(w);
}

function shares(w, groups) {
  const open = groups.map(g => w.shut.get(String(g.id)) ?? !!g.folded ? 0 : g.rows.length), out = open.map(n => Math.min(n, EACH));
  let room = w.limit - out.reduce((a, b) => a + b, 0);
  return out.map((n, i) => { const more = Math.max(0, Math.min(open[i] - n, room)); room -= more; return n + more; });
}
const again = w => paint(w, ...w.shown, 'again');
const shownRows = part => rowsOf(part).filter(r => r.checkVisibility());
const rowsOf = part => all(named(part, 'groups'), '[data-el="row"]'), groupOf = el => el.closest('[data-group]').dataset.group;
function order(box, want) { for (const el of [...box.children]) if (!want.includes(el)) el.remove(); want.forEach((el, i) => { if (box.children[i] !== el) box.insertBefore(el, box.children[i] ?? null); }); }
function paint(w, given, alone = [], how = '') {
  const { groups = [], lost = [], hint, failed, ready: at } = given, before = w.count ?? 0;
  w.shown = [given, alone];
  const { part, words } = w, box = named(part, 'groups'), line = named(part, 'say'), more = named(part, 'more'), known = new Map([...box.children].map(d => [d.dataset.group, d]));
  let shown = 0;
  const there = groups.map(g => ({ ...g, rows: g.rows ?? [] })).filter(g => g.total || g.rows.length), share = shares(w, there), open = there.filter(g => !(w.shut.get(String(g.id)) ?? g.folded)), total = sum(open), texts = [], under = [];
  const old = new Set(rowsOf(part)), came = how === 'more';
  if (how !== 'again') named(part, 'list').removeAttribute('aria-busy');
  keepFocus(part, el => el.dataset.el === 'row' ? [groupOf(el), el.value] : null, () => order(box, there.map((g, i) => {
    const rows = g.rows.slice(0, share[i]), fold = known.get(String(g.id)) ?? group(w, g);
    shown += rows.length;
    if (fold.open === !!w.shut.get(String(g.id))) fold.open = !fold.open;
    say(fold.querySelector('[data-text]'), g.name); say(fold.querySelector('[data-count]'), w.number.format(g.total));
    const old = new Map(all(fold, '[data-el="row"]').map(r => [r.value, r]));
    order(fold.lastElementChild, rows.map(r => row(old.get(String(r.id)), r, w.opened?.id === String(r.id) && w.opened.group === String(g.id))));
    return fold;
  })), ([id, value]) => rowsOf(part).find(r => r.value === value && groupOf(r) === id) ?? named(part, 'input'));
  if (at !== undefined) { const bar = make('progress'), n = Math.round(at * 100); bar.max = 100; bar.value = n; bar.setAttribute('aria-label', words.ready.split(',')[0]); texts.push(said(words.ready, { n })); under.push(bar); }
  if (hint) { texts.push(words.hint); under.push(...w.examples.map(e => button({ put: '' }, e, e))); }
  if (failed) texts.push(words.failed);
  for (const name of lost) texts.push(said(there.length ? words.lost : words.rest, { name }));
  if (alone.length) { texts.push(words.alone); under.push(...alone.map(([t, n]) => { const put = t.includes(' ') ? `"${t}"` : t; return button({ put: '' }, put, said(words.one, { words: put, n: w.number.format(n) })); })); }
  else if (!there.length && !lost.length && at === undefined && !hint && !failed) texts.push(words.none);
  if (shown >= MOST && total > shown) texts.push(said(words.most, { n: MOST }));
  const same = [...line.children].map(e => e.outerHTML).join('');
  const next = [...texts.map(t => make('p', {}, t)), ...under];
  if (next.map(e => e.outerHTML).join('') !== same) line.replaceChildren(...next);
  line.hidden = !next.length;
  const firstNew = came && rowsOf(part).find(r => !old.has(r)), left = Math.min(total - shown, MOST - shown), had = part.getRootNode().activeElement === more;
  if (more) { say(more, said(words.more, { n: w.number.format(Math.min(STEP, left)) })); more.hidden = left <= 0; if (had && left <= 0) firstNew?.focus({ preventScroll: true }); }
  w.count = shown;
  say(named(part, 'trouble'), '');
  if (how === 'again') return;
  const told = came ? said(words.more, { n: w.number.format(shown - before) }) : [there.map(g => g.said ? plural(w, g.said, g.total, { n: w.number.format(g.total) }) : `${w.number.format(g.total)} ${g.name}`).join(', '), ...there.length ? lost.map(name => said(words.lost, { name })) : texts, ...alone.map(([t, n]) => said(words.one, { words: t, n }))].filter(Boolean).join(there.length ? '. ' : ' ');
  if (at !== undefined) { w.waits ||= setTimeout(() => tell(named(part, 'count'), told), REST); return; }
  clearTimeout(w.waits); clearTimeout(w.rest);
  w.waits = 0;
  w.rest = setTimeout(() => tell(named(part, 'count'), told), REST);
}
function group(w, g) {
  const fold = make('details', { part: 'disclosure', el: 'group', group: g.id }, make('summary', {}, make('h3', { el: 'name' }, make('span', { text: '' }, g.name), ' ', make('small', { count: '' })), make('i', { turn: '' })), make('div', { rows: '' }));
  if (g.folded && !w.shut.has(String(g.id))) w.shut.set(String(g.id), true);
  fold.open = !w.shut.get(String(g.id));
  return fold;
}
function row(old, { id, title, kind, place, date }, now) {
  const el = old ?? button({ el: 'row' }, String(id), make('b'), make('span')), where = [kind, place, date].filter(Boolean).join(' · ');
  say(el.firstElementChild, title); say(el.lastElementChild, where);
  if (now) set(el, 'aria-current', true); else el.removeAttribute('aria-current');
  return el;
}

const wired = new WeakSet();
function wire(part) {
  if (wired.has(part)) return;
  wired.add(part);
  let hand = false;
  part.addEventListener('click', e => { hand = e.detail > 0; }, true); part.addEventListener('keydown', () => { hand = false; }, true);
  folds(part, 'details', (fold, on) => { const w = worldOf(part), { group: id } = fold.dataset; hold(part, fold, () => { fold.open = on; if (id) { w.shut.set(id, !on); again(w); } }); });
  part.addEventListener('partchange', e => { if (e.target.matches('[data-filter]')) { e.stopPropagation(); queueMicrotask(() => { const w = worldOf(part); count(w); changed(w, hand ? 'hand' : 'key'); }); } }, true);
}

define(PART, {
  sync(part) {
    give(part, 'role', 'search');
    const input = named(part, 'input');
    if (!input) return;
    if (!input.labels?.length) give(input, 'aria-label', part.getAttribute('aria-label') ?? '');
    for (const [name, value] of [['autocomplete', 'off'], ['enterkeyhint', 'search']]) give(input, name, value);
  },
  on: {
    input(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || e.target !== named(part, 'input')) return;
      clearTimeout(w.late); clearTimeout(w.rest);
      w.down = false;
      w.late = setTimeout(changed, TYPING, w, 'key');
    },
    click(e) {
      const at = e.target.closest?.('button'), part = at?.closest(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || isOff(at)) return;
      const by = e.detail ? 'hand' : 'key';
      if (at.dataset.el === 'row') {
        const was = w.opened;
        w.opened = { id: at.value, group: groupOf(at), top: scroller(at).scrollTop };
        if (!send(part, { phase: 'open', id: at.value, group: groupOf(at), by })) { w.opened = was; return; }
        for (const r of rowsOf(part)) if (r === at) set(r, 'aria-current', true); else r.removeAttribute('aria-current');
      } else if (at === named(part, 'more')) { if (named(part, 'list').getAttribute('aria-busy') !== 'true') look(w, Math.min(w.limit + STEP, MOST)); } else if (at.hasAttribute('data-put')) { const input = named(part, 'input'); input.value = at.value; input.focus({ preventScroll: true }); changed(w, by); }
    },
    keydown(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part);
      if (!w || e.defaultPrevented || e.isComposing || e.keyCode === 229 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
      const input = named(part, 'input'), field = e.target === input;
      if (e.key === 'Escape') {
        if (input.value) { e.preventDefault(); input.value = ''; input.focus({ preventScroll: true }); changed(w, 'key'); } else send(part, { phase: 'close', by: 'key' });
        return;
      }
      if (field && e.key === 'Enter') { e.preventDefault(); return changed(w, 'key'); }
      if (!field && e.target.dataset.el !== 'row' && e.target !== named(part, 'more')) return;
      if (field && e.key !== 'ArrowDown') return;
      if (field) changed(w, 'key'); // what was typed a moment ago is looked for first
      if (field && named(part, 'list').getAttribute('aria-busy') === 'true') { e.preventDefault(); w.down = true; return; }
      const list = [...shownRows(part), ...named(part, 'more')?.hidden === false ? [named(part, 'more')] : []], i = list.indexOf(e.target), to = field ? 0 : { ArrowDown: Math.min(i + 1, list.length - 1), ArrowUp: i - 1, Home: 0, End: list.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      (to < 0 ? input : list[to] ?? input).focus();
    },
  },
});
return { WORDS, terms, fits, fill, ready, seek, state, back };
})();
const $cited_answer = (() => {
const { all, define, give, named, send, set } = $core;
const { keepFocus, make, said, tell } = $make;

const PART = 'cited-answer', LONG = 16, ROW = 3; // letters of a word that stays on the line with its marks; marks that stay on one line
const MARKS = /\[(\d+(?:\s*,\s*\d+)*)\]/g, NOT_IN = 'pre, code, a, button, script, style, textarea, [data-marks]';
const WORDS = { mark: 'source {n}, {name}', gone: 'source {n}, not there any more', failed: 'This source did not load.', here: 'The source is here.' };
const worlds = new WeakMap(); // part -> { by: Map n -> source, show, words, turn, from }

function fill(part, { text, sources = [], show, words = {} }) {
  const w = Object.assign(worlds.get(part) ?? { part, turn: 0, from: null }, { by: new Map(sources.map((s, i) => { const n = String(s.n ?? i + 1); return [n, { ...s, n, id: String(s.id ?? n) }]; })), show, words: { ...WORDS, ...words } }), box = named(part, 'text');
  worlds.set(part, w);
  keepFocus(part, at => at.matches('[data-el="mark"]') ? [at.value, marksIn(part).filter(m => m.value === at.value).indexOf(at)] : null, () => {
    if (text === undefined) for (const group of all(box, '[data-marks]')) group.replaceWith(`${group.hasAttribute('data-space') ? ' ' : ''}[${[...group.children].map(m => m.dataset.n).join(', ')}]`);
    else box.replaceChildren(...typeof text === 'string' ? text.trim().split(/\n\s*\n/).map(p => make('p', {}, p.trim())) : text instanceof Node ? [text] : text);
    for (const fact of all(box, '[data-fact]')) fact.replaceWith(...fact.childNodes);
    box.normalize();
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), found = [];
    while (walk.nextNode()) if (walk.currentNode.data.includes('[') && !walk.currentNode.parentElement.closest(NOT_IN)) found.push(walk.currentNode);
    for (const node of found) mark(w, node);
  }, ([value, i]) => marksIn(part).filter(m => m.value === value)[i]);
}
const say = (el, text) => { if (el) el.textContent = text; };
const marksIn = part => all(part, '[data-el="mark"]');
function one(w, source) {
  const { n, id, name, gone } = source;
  if (gone) { const at = make('span', { gone: '', n }, make('span', { ink: '' }, n)); at.setAttribute('role', 'img'); at.setAttribute('aria-label', said(w.words.gone, { n })); return at; }
  const b = make('button', { el: 'mark', n }, make('span', { ink: '' }, n));
  Object.assign(b, { type: 'button', value: id });
  b.setAttribute('aria-label', said(w.words.mark, { n, name })); b.setAttribute('aria-haspopup', 'dialog');
  return b;
}
function mark(w, node) {
  const out = [], text = node.data;
  let from = 0;
  for (const m of text.matchAll(MARKS)) {
    const all = m[1].split(',').map(n => n.trim()), known = [...new Set(all.filter(n => w.by.has(n)))], other = all.filter(n => !w.by.has(n));
    if (!known.length) continue; // a number that the app does not know stays what it was
    const before = text.slice(from, m.index), last = out.at(-1);
    from = m.index + m[0].length;
    if (last?.known && !before.trim() && !last.other.length) { last.known.push(...known.filter(n => !last.known.includes(n))); last.other = other; } else out.push(before, { known, other });
  }
  if (!out.length) return;
  out.push(text.slice(from));
  const parts = [], prev = node.previousSibling;
  for (let i = 1; i < out.length; i += 2) {
    const { known, other } = out[i], group = make('span', { marks: '', space: /\s$/.test(out[i - 1]) }, ...known.map(n => one(w, w.by.get(n)))), fact = make('span', { fact: '' });
    let before = out[i - 1], held = '';
    const word = /(\S+)\s*$/.exec(before)?.[1];
    if (word && word.length <= LONG) { before = before.slice(0, before.lastIndexOf(word)); held = word; }
    else if (!before.trim() && i === 1 && prev?.nodeType === 1 && !prev.children.length && prev.matches('b, strong, i, em, cite, time, span') && prev.textContent.length <= LONG && !/\s/.test(prev.textContent.trim())) { held = prev; before = ''; }
    else before = before.trimEnd();
    const end = other.length ? '' : /^[.,;:!?)\]»”’"'…]+/.exec(out[i + 1])?.[0] ?? '';
    out[i + 1] = out[i + 1].slice(end.length);
    if (known.length > ROW) fact.dataset.fact = 'long'; // so many break over two lines
    fact.append(...[held, group, end].filter(Boolean));
    parts.push(before, fact, other.length ? ` [${other.join(', ')}]` : '');
  }
  node.replaceWith(...parts.filter(p => p !== ''), out.at(-1));
}

function meant(e, hit, root) {
  if (!e.detail) return hit;
  const far = m => { const r = m.firstElementChild.getBoundingClientRect(); return Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); };
  return root.elementsFromPoint(e.clientX, e.clientY).filter(el => el.matches('[data-el="mark"]')).sort((a, b) => far(a) - far(b))[0] ?? hit;
}
function open(part, id) { const at = marksIn(part).find(m => m.value === String(id)); if (at && worlds.has(part)) turn(worlds.get(part), at); }
function turn(w, at) {
  const { part } = w, sheet = named(part, 'source'), page = named(part, 'page'), source = w.by.get(at.dataset.n), round = ++w.turn, own = document.createElement('div');
  if (!sheet || !w.show || !source) return; // the app opens it in a way of its own
  const put = () => {
    if (round !== w.turn) return;
    page.removeAttribute('aria-busy');
    page.replaceChildren(...own.childNodes);
    const place = page.querySelector('mark, [aria-current="true"]');
    page.scrollTop = 0;
    if (place) page.scrollTop = place.getBoundingClientRect().top - page.getBoundingClientRect().top - page.clientHeight / 3;
    if (late) tell(named(part, 'told'), late);
  }, lost = () => { own.replaceChildren(make('p', { failed: '' }, w.words.failed)); late = w.words.failed; put(); };
  let late = ''; // what a person hears who waits in the sheet
  say(named(part, 'told'), '');
  named(part, 'heading').textContent = source.name;
  page.replaceChildren(); set(page, 'aria-busy', true);
  w.from = [at.value, marksIn(part).filter(m => m.value === at.value).indexOf(at)];
  at.focus({ preventScroll: true });
  if (!sheet.open) sheet.showModal();
  let given;
  try { given = w.show(source.id, own); } catch (e) { queueMicrotask(() => { throw e; }); return lost(); }
  if (typeof given?.then === 'function') { late = w.words.here; given.then(put, lost); } else put();
}

define(PART, {
  sync(part) {
    if (!part.matches('article, section, aside')) give(part, 'role', 'article');
    const text = named(part, 'text'), page = named(part, 'page');
    if (text) give(text, 'tabindex', 0); // a text with no mark in it is scrolled with keys too
    if (page) give(page, 'tabindex', 0);
    for (const m of marksIn(part)) { give(m, 'aria-haspopup', 'dialog'); if (!m.firstElementChild) m.replaceChildren(make('span', { ink: '' }, m.textContent.trim())); give(m, 'data-n', m.textContent.trim()); }
  },
  on: {
    click(e, root) {
      const hit = e.target.closest?.('[data-el="mark"]'), part = hit?.closest(`[data-part="${PART}"]`);
      if (!part || e.defaultPrevented) return;
      const at = meant(e, hit, root), own = at.closest(`[data-part="${PART}"]`);
      if (send(own, { id: at.value, mark: at.dataset.n, by: e.detail ? 'hand' : 'key' }) && worlds.has(own)) turn(worlds.get(own), at);
    },
    close(e, root) {
      const part = e.target.dataset?.el === 'source' && e.target.closest(`[data-part="${PART}"]`), w = worlds.get(part), at = root.activeElement;
      if (!w) return;
      w.turn++;
      if (w.from && (!at || at === document.body || e.target.contains(at))) { const same = marksIn(part).filter(m => m.value === w.from[0]); (same[w.from[1]] ?? same[0])?.focus({ preventScroll: true }); }
    },
  },
});
return { WORDS, fill, open };
})();
const $line_in_place = (() => {
const { define, give, isOff, named, send, set } = $core;
const { make, said, tell } = $make;
const { hold } = $place;

const PART = 'line-in-place', FIRST = 3, MORE = 10; // lines on each side at the start, and how many come with a tap
const WORDS = { each: '{n} more on each side.', sides: '{before} more before it, {after} more after it.', over: '{n} more before it.', under: '{n} more after it.', all: 'This is all of it.', gone: 'This line is not there any more.', failed: 'It did not load. Try again.' };
const worlds = new WeakMap(); // part -> { id, lines, words, before, after, first, last, line, turn }

function fill(part, { id, lines, words = {} }) {
  const w = { part, id, lines, words: { ...WORDS, ...words }, before: 0, after: 0, first: false, last: false, line: null, turn: (worlds.get(part)?.turn ?? 0) + 1 };
  worlds.set(part, w);
  named(part, 'lines').replaceChildren();
  trouble(part, '');
  tell(named(part, 'told'), '');
  part.removeAttribute('aria-busy');
  ask(w, FIRST, FIRST);
}
const row = (line, found) => {
  const head = [line.when, line.who].filter(Boolean).join(' · '), p = make('p', { el: 'line' }, head ? make('em', {}, head) : '', make('span', { text: '' }, line.text));
  if (found) p.setAttribute('aria-current', 'true');
  return p;
};
function ask(w, before, after) {
  const { part } = w, turn = ++w.turn, button = named(part, 'more');
  const ok = got => { if (turn !== w.turn || worlds.get(part) !== w) return; free(); if (got) return put(w, got); if (w.line) stays(w, w.words.gone, true); else gone(w, w.words.gone, true); };
  const bad = () => { if (turn !== w.turn || worlds.get(part) !== w) return; free(); if (w.line) stays(w, w.words.failed, false); else gone(w, w.words.failed, false); };
  const free = () => { part.removeAttribute('aria-busy'); button?.removeAttribute('aria-disabled'); };
  let got;
  try { got = w.lines(w.id, before, after); } catch (e) { queueMicrotask(() => { throw e; }); return bad(); }
  if (typeof got?.then !== 'function') return ok(got);
  set(part, 'aria-busy', true); if (button) set(button, 'aria-disabled', true);
  got.then(ok, bad);
}
function stays(w, text, over) {
  const { part } = w, button = named(part, 'more');
  trouble(part, text); tell(named(part, 'told'), text);
  if (over) leave(w, button);
}
const trouble = (part, text) => { const line = named(part, 'trouble'); if (line && line.textContent !== text) line.textContent = text; };
function leave(w, button) {
  if (!button) return;
  const had = w.part.getRootNode().activeElement === button;
  button.hidden = true;
  if (had) { give(w.line, 'tabindex', -1); w.line.focus({ preventScroll: true }); }
}
function gone(w, text, over) {
  const { part } = w, button = named(part, 'more');
  named(part, 'lines').replaceChildren(make('p', { none: '' }, text));
  Object.assign(w, { before: 0, after: 0, line: null });
  tell(named(part, 'told'), text);
  if (button) button.hidden = over; // when it did not load the button asks again
}
function put(w, { before = [], line, after = [], first = false, last = false }) {
  const { part, words } = w, box = named(part, 'lines'), button = named(part, 'more'), start = !w.line, up = Math.max(0, before.length - w.before), down = Math.max(0, after.length - w.after);
  const add = () => { box.prepend(...before.slice(0, up).map(l => row(l))); box.append(...after.slice(w.after).map(l => row(l))); };
  if (start) { w.line = row(line, true); box.replaceChildren(w.line); add(); middle(w); }
  else hold(part, w.line, add);
  Object.assign(w, { before: w.before + up, after: w.after + down, first, last });
  const all = first && last;
  trouble(part, '');
  tell(named(part, 'told'), start ? '' : [up + down ? said(up === down ? words.each : !up ? words.under : !down ? words.over : words.sides, { n: up || down, before: up, after: down }) : '', all ? words.all : ''].filter(Boolean).join(' '));
  if (all) leave(w, button); else if (button) button.hidden = false;
}
const waits = new ResizeObserver(list => { for (const { target } of list) if (target.clientHeight) { waits.unobserve(target); const w = worlds.get(target.closest('[data-part]')); if (w?.line) middle(w); } });
function middle(w) {
  const box = named(w.part, 'scroll');
  if (!box) return;
  if (!box.clientHeight) return waits.observe(box);
  const a = w.line.getBoundingClientRect(), b = box.getBoundingClientRect();
  box.scrollTop += a.top + a.height / 2 - (b.top + b.height / 2);
}
function more(part) { const w = worlds.get(part), next = w && nextOf(w); if (next) ask(w, next.before, next.after); }
const nextOf = w => w.first && w.last ? null : !w.line ? { before: FIRST, after: FIRST } : { before: w.before + (w.first ? 0 : MORE), after: w.after + (w.last ? 0 : MORE) };

define(PART, {
  sync(part) {
    if (!part.matches('section, aside, article')) give(part, 'role', 'group');
    const box = named(part, 'scroll');
    if (box) give(box, 'tabindex', 0); // nothing in it takes the focus: with this the keys scroll it
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), w = worlds.get(part), button = e.target.closest?.('button');
      if (!w || !button || button !== named(part, 'more') || isOff(button)) return;
      const next = nextOf(w);
      if (next && send(part, { phase: 'more', id: w.id, ...next, by: e.detail ? 'hand' : 'key' })) ask(w, next.before, next.after);
    },
  },
});
return { WORDS, fill, more };
})();
const $work_steps = (() => {
const { define, give, named, send, set } = $core;
const { dataOf, make, said } = $make;

const PART = 'work-steps', EACH = 5000, READ = 3000; // ms between two steps that a screen reader hears; ms that the answer stays a live region after the work
const WORDS = { lang: 'en', steps: { one: '{n} step', other: '{n} steps' }, failed: { one: '{n} step, {failed} failed', other: '{n} steps, {failed} failed' }, begins: 'Begins…', stopped: { zero: 'Stopped', one: 'Stopped after {n} step', other: 'Stopped after {n} steps' }, bad: 'failed' };
const worlds = new WeakMap(); // part -> { is, words, n, bad, last, told, late, now }
const worldOf = part => { if (!worlds.has(part)) worlds.set(part, { part, words: WORDS, is: null, n: 0, bad: 0, last: null, told: -Infinity, late: 0, now: '' }); return worlds.get(part); };
const say = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const plural = (w, forms, by) => said((by.n ? null : forms.zero) ?? forms[new Intl.PluralRules(w.words.lang).select(by.n)] ?? forms.other, by);

function fill(part, { steps = [], stopped: broken = false, words = {} } = {}) {
  const w = worldOf(part);
  w.words = { ...WORDS, ...words };
  empty(w);
  for (const s of steps) { add(w, s.text ?? s); if (s.failed) fail(w, s.failed === true ? '' : s.failed); }
  end(w, broken ? 'stopped' : 'done');
}
function empty(w) { clearTimeout(w.late); Object.assign(w, { n: 0, bad: 0, last: null, told: -Infinity, now: '' }); named(w.part, 'steps').replaceChildren(); say(named(w.part, 'told'), ''); }
function start(part) {
  const w = worldOf(part), fold = part.querySelector('details'), at = part.getRootNode().activeElement;
  empty(w);
  write(part, w.words.begins);
  w.is = 'work';
  set(part, 'data-is', 'work');
  const answer = named(part, 'answer'), stop = named(part, 'stop');
  clearTimeout(w.quiet);
  if (answer) { if (!answer.hasAttribute('aria-live')) { w.live = true; set(answer, 'aria-live', 'polite'); } set(answer, 'aria-busy', true); }
  if (stop) stop.hidden = false;
  named(part, 'now').hidden = false;
  const had = fold.contains(at);
  fold.open = false; fold.hidden = true;
  if (had) { const now = named(part, 'now'); if (!stop) give(now, 'tabindex', -1); (stop ?? now).focus({ preventScroll: true }); }
}
function add(w, text) { w.n++; w.last = make('li', { step: '' }, make('span', { text: '' }, text)); named(w.part, 'steps').append(w.last); }
function fail(w, why) { if (!w.last || w.last.hasAttribute('data-failed')) return; w.bad++; w.last.dataset.failed = ''; w.last.append(' ', make('b', { word: '' }, w.words.bad), ...why ? [' ', make('span', { why: '' }, why)] : []); }
function step(part, text) {
  const w = worldOf(part);
  if (w.is === 'stopped') return;
  if (w.is !== 'work') start(part);
  add(w, text);
  now(w, text);
}
function write(part, text) {
  const line = named(part, 'now');
  if (!line.querySelector('[data-text]')) line.replaceChildren(make('i', { run: '' }), make('span', { text: '' }));
  say(line.querySelector('[data-text]'), text);
}
function now(w, text) {
  write(w.part, text);
  w.now = text;
  clearTimeout(w.late);
  const speak = () => { w.told = performance.now(); say(named(w.part, 'told'), w.now); }, wait = w.told + EACH - performance.now();
  if (wait <= 0) speak(); else w.late = setTimeout(speak, wait);
}
function failed(part, why = '') {
  const w = worldOf(part);
  if (w.is !== 'work' || !w.last) return;
  fail(w, why);
  now(w, [w.last.firstElementChild.textContent, w.words.bad].join(' '));
}
const done = part => { const w = worldOf(part); if (w.is === 'work') end(w, 'done'); };
const stopped = part => { const w = worldOf(part); if (w.is === 'work') end(w, 'stopped'); };
function end(w, is) {
  const { part } = w, fold = part.querySelector('details'), stop = named(part, 'stop'), answer = named(part, 'answer'), had = stop && part.getRootNode().activeElement === stop;
  clearTimeout(w.late);
  w.is = is;
  set(part, 'data-is', is === 'done' && w.bad ? 'failed' : is);
  say(named(part, 'told'), '');
  const by = { n: w.n, failed: w.bad }, words = is === 'stopped' ? w.words.stopped : w.bad ? w.words.failed : w.words.steps, head = fold.querySelector('summary');
  if (!head.querySelector('[data-text]')) head.replaceChildren(make('span', { text: '' }), make('i', { turn: '' }));
  say(head.querySelector('[data-text]'), plural(w, words, by));
  named(part, 'now').hidden = true;
  fold.hidden = !w.n && is !== 'stopped';
  if (stop) stop.hidden = true;
  if (had) { if (!fold.hidden) head.focus({ preventScroll: true }); else if (answer) { give(answer, 'tabindex', -1); answer.focus({ preventScroll: true }); } }
  if (!answer) return;
  set(answer, 'aria-busy', false);
  if (w.live) w.quiet = setTimeout(() => { w.live = false; answer.removeAttribute('aria-live'); }, READ);
}

define(PART, {
  sync(part) {
    const list = named(part, 'steps'), data = !worlds.has(part) && dataOf(part);
    if (list) give(list, 'role', 'list'); // Safari takes a list with no signs for no list
    if (data) fill(part, data);
  },
  on: {
    click(e) {
      const part = e.target.closest?.(`[data-part="${PART}"]`), button = e.target.closest?.('button');
      if (part && button && button === named(part, 'stop') && send(part, { phase: 'stop', by: e.detail ? 'hand' : 'key' })) stopped(part);
    },
  },
});
return { WORDS, fill, start, step, failed, done, stopped };
})();
const $board = (() => {

const { mount } = $core;

const FACES = 600, LATE = 10_000, PAUSE = 300, SLOW = 1000, READ = 8000;
const { lib, frame, fronts, played } = JSON.parse(document.getElementById('fronts').textContent), hook = globalThis.switchboard ?? {};
const page = document.documentElement, host = document.getElementById('grid'), grid = host.shadowRoot, bar = document.getElementById('themes'), items = bar.getElementsByClassName('switch');
const names = Object.keys(fronts), whole = !!grid.querySelector('[data-board]');
const asked = new URLSearchParams(location.search);
const sheetOf = css => { const s = new CSSStyleSheet(); s.replaceSync(css); return s; };
const template = html => { const t = document.createElement('template'); t.innerHTML = html; return t; };
const pieces = new Map(), piecedSheet = css => {
  const sheet = sheetOf(css);
  pieces.set(sheet, ['', ...css.split(/\/\*part:([\w -]*)\*\//)].flatMap((names, i, cut) => i % 2 || !cut[i + 1].trim() ? [] : [{ parts: names ? names.split(' ') : null, css: cut[i + 1], sheet: null }]));
  return sheet;
};
const ALWAYS = [piecedSheet(lib), sheetOf(frame)], PLAYED = piecedSheet(played?.css ?? '');
const CELLED = ':has(> [data-place])', SEEN = '[data-board-seen]';
function needed(sheets, at) {
  const parts = new Set(at.flatMap(one => [...one.dataset ? [one] : [], ...one.querySelectorAll('[data-part], [data-cell]')].flatMap(el => [el.dataset.part, el.dataset.cell])));
  return sheets.flatMap(sheet => pieces.get(sheet)?.filter(one => !one.parts || one.parts.some(p => parts.has(p))).map(one => one.sheet ??= sheetOf(one.css.replaceAll(CELLED, SEEN))) ?? [sheet]);
}
const CUT = sheetOf('@layer cut; :host, *, *::before, *::after, *::backdrop { transition: none !important; animation: none !important; }');

const read = text => /^[0-9a-f]{1,4}-?[0-9a-f]{0,4}$/i.test(text ?? '') ? parseInt(text.replace('-', ''), 16) >>> 0 : null, chance = () => crypto.getRandomValues(new Uint32Array(1))[0];
const said = seed => seed.toString(16).toUpperCase().padStart(8, '0').replace(/^(....)/, '$1-'), seeds = [];
let seed = said(read(asked.get('seed')) ?? chance());
const throws = name => !!fronts[name].own?.draw, later = globalThis.requestIdleCallback ?? (f => setTimeout(f, 60));
function throwOf(front) { for (const one of Object.values(front.markup)) front.own.draw(one.content, read(seed)); }
host.dataset.seed = seed;
function another(next, back = false) {
  if (!back) seeds.push(seed);
  seed = now.seed = next;
  for (const at of [host, ...marked()]) at.dataset.seed = seed;
  later(() => { for (const front of Object.values(fronts)) if (front.markup && front.own?.draw) throwOf(front); });
  seedShown();
  stay();
  queueMicrotask(() => { for (const follow of after) follow(false); });
}
const hosts = [];
const marked = () => hosts.flatMap(f => f());
const starts = (root, name) => fronts[name].own?.start(root) ?? (() => {});
function seedShown() {
  const bar = document.getElementById('seed');
  if (!bar) return;
  const on = throws(now.theme);
  page.toggleAttribute('data-throws', on);
  bar.hidden = !on;
  bar.querySelector('output').textContent = `#${seed}`;
  bar.querySelector('[value="back"]').disabled = !seeds.length;
}

const still = grid.querySelector('[data-look]'), dressed = still.dataset.look;
const instruments = played ?? { css: '', bare: {} };
function spread(html, bare) {
  const own = template(html), live = template(bare).content;
  for (const at of ['field', 'lane', 'finger', 'step', 'row', 'channel', 'mark', 'entry', 'sphere'].map(name => `[data-el="${name}"]:not([data-centre])`)) {
    const one = own.content.querySelector(at);
    if (at.includes('"mark"') && one?.closest('[data-el="sphere"]')) continue;
    if (own.content.querySelectorAll(at).length > 1) continue;
    const many = (at.includes('"step"') && live.querySelector('[data-el="row"]') || live).querySelectorAll(at).length;
    for (let i = 1; one && i < many; i++) one.after(one.cloneNode(true));
    if (!many) one?.remove();
  }
  for (const el of own.content.querySelectorAll('[data-el]')) if (!live.querySelector(`[data-el="${el.dataset.el}"]`)) el.removeAttribute('data-el');
  return own;
}
function take(name, { css, markup, under, instruments: own }) {
  const front = fronts[name];
  front.markup = Object.fromEntries(Object.entries(markup).map(([part, html]) => [part, template(html)]));
  front.under = under;
  front.worn = {};
  const made = new Map(), once = css => made.get(css) ?? made.set(css, sheetOf(css)).get(css);
  for (const [part, { html, css }] of Object.entries(own ?? {})) if (instruments.bare[part]) { front.markup[part] = spread(html, instruments.bare[part]); front.worn[part] = once(css); }
  const [mine, form] = css.split('/*form*/');
  front.sheet = sheetOf(mine);
  if (form !== undefined) {
    front.form = piecedSheet(form);
  }
  front.own = globalThis.switchboardFronts?.[name];
  if (front.own?.draw) later(() => throwOf(front));
}
for (const name of names) if (fronts[name].markup) take(name, { css: still.textContent, ...fronts[name] });

const within = (ms, promise) => { let late; return Promise.race([promise, new Promise((_, no) => { const wait = more => { const from = performance.now(); late = setTimeout(() => { if (more && performance.now() - from > ms + 500) wait(false); else no(new Error('too late')); }, ms); }; wait(true); })]).finally(() => clearTimeout(late)); };
const faces = name => Promise.all([...document.fonts].filter(f => f.family.replace(/["']/g, '').startsWith(`${name}/`)).map(f => f.load().catch(() => {})));
const loads = {};
const load = name => fronts[name].sheet ? Promise.resolve() : loads[name] ??= (async () => {
  const look = await within(LATE, hook.load(name));
  await within(FACES, faces(name)).catch(() => {});
  take(name, look);
})().catch(e => { delete loads[name]; throw e; });
const near = name => { if (fronts[name]) load(name).then(() => warm([name]), () => {}); };

const ATOMIC = 'moveBefore' in Element.prototype, places = new WeakMap(), rolled = ({ target }) => { if (target.dataset?.el) places.set(target, [target.scrollLeft, target.scrollTop]); };
const roll = one => { for (const el of Object.values(one.live).flat()) { const at = places.get(el); if (at?.some(Boolean) && el.scrollWidth) el.scrollTo({ left: at[0], top: at[1], behavior: 'instant' }); } };
const outer = (root, places) => [root, ...places].flatMap(at => [...at.children]).filter(el => !el.dataset.el && !el.parentElement?.matches('select, table, [data-place] [data-el]') && !['own', 'line', 'field'].some(name => name in el.dataset)); // the options, the rows, a line for a column and a field for a column are the app's, and what says so (data-own): no look stamps them. In a part that the base draws ([data-place]) all of it is the app's, as the cells of a row
const cellsOf = root => (ATOMIC || root.addEventListener('scroll', rolled, { capture: true, passive: true }), [...root.querySelectorAll('[data-cell]')].map(cell => {
  const live = {};
  for (const el of cell.querySelectorAll('[data-el]')) (live[el.dataset.el] ??= []).push(el);
  return { cell, part: cell.dataset.cell, live, stamped: outer(cell, cell.querySelectorAll('[data-el]')) };
}));
const cells = cellsOf(grid);
const move = ATOMIC ? (to, el, before) => to.moveBefore(el, before) : (to, el, before) => to.insertBefore(el, before);

function dress(one, name) {
  const { cell, live, stamped } = one, stamp = fronts[name].markup[one.part].content.cloneNode(true), places = [...stamp.querySelectorAll('[data-el]')], used = {};
  one.stamped = outer(stamp, places);
  cell.append(stamp);
  for (const place of places) {
    const name = place.dataset.el, el = live[name][used[name] = (used[name] ?? -1) + 1];
    el.className = place.className;
    if (!el.matches('dialog, [popover], [data-part="toast"]') || el.matches('[popover] [popover]:not(:popover-open)')) move(place.parentNode, el, place);
    el.append(...place.childNodes);
    place.remove();
  }
  for (const old of stamped) old.remove();
  if (!ATOMIC && !('boardSleeps' in cell.dataset)) roll(one);
}
const plain = part => whole && !!grid.querySelector(`[data-board-plain] > [data-cell="${part}"]`);
const placed = (name, part) => !!fronts[name].markup?.[part]?.content.querySelector('[data-place]');
const sheets = (name, form) => [...ALWAYS, fronts[name].sheet, ...form && fronts[name].form ? [fronts[name].form] : []];
const drawingsOf = ({ form }, parts) => pieces.get(form).filter(one => !one.parts || one.parts.some(p => parts.has(p))).map(one => one.own ??= sheetOf(one.css));
const partly = new WeakMap();
function inFrame(root, name, form, shown) {
  partly.set(root, () => { partly.delete(root); root.adoptedStyleSheets = [...sheets(name, form), ...root.adoptedStyleSheets.includes(CUT) ? [CUT] : []]; });
  return needed(sheets(name, form), shown);
}
const BY_SCRIPT = ['choice', 'disclosure'];
function worn(name, part) {
  const front = fronts[name], own = front.worn?.[part];
  if (!own) return own;
  if (!placed(name, part) || !front.form) return [PLAYED, ...sheets(name), own];
  const parts = new Set([part, ...BY_SCRIPT, ...[...front.markup[part].content.querySelectorAll('[data-part]')].map(el => el.dataset.part)]);
  return [PLAYED, ...sheets(name), ...drawingsOf(front, parts), own];
}
const draws = (name, part) => !fronts[name].markup || !!fronts[name].markup[part];
const invented = name => !!fronts[name].invented;
const scripts = new WeakMap();
const far = new Set(), late = new Set(), OPEN = 'dialog[open], :popover-open';
const SLEEPS = whole && navigator.vendor.startsWith('Apple'), asleep = new Set();
let began = false;
const mayWait = (cell, focus = grid.activeElement) => (far.has(cell.parentElement) || groups.unseen(cell)) && !(focus && cell.contains(focus)) && !cell.querySelector(OPEN);
function sleep(one) { asleep.add(one); one.cell.style.contentVisibility = 'hidden'; one.cell.dataset.boardSleeps = ''; }
const groups = { leave() {}, back() {}, unseen() {} };
function overtake(list) {
  groups.back(list.map(({ cell }) => cell.parentElement.parentElement));
  if (!list.length) return;
  partly.get(grid)?.();
  if (!SLEEPS) atOnce(grid);
  const undressed = list.filter(one => late.delete(one));
  for (const one of undressed) dress(one, now.theme);
  for (const one of list) { asleep.delete(one); one.cell.style.contentVisibility = ''; delete one.cell.dataset.boardSleeps; }
  if (SLEEPS) for (const one of list) roll(one);
  if (!undressed.length) return;
  scripts.get(grid)?.();
  scripts.set(grid, starts(grid, now.theme));
}
const waiting = () => [...SLEEPS ? asleep : late];
let waking = 0;
function wake() {
  const mine = ++waking, more = () => {
    if (mine !== waking) return;
    const until = host.getAnimations().some(a => a instanceof CSSTransition) ? 0 : performance.now() + 60;
    while (asleep.size && performance.now() < until) { overtake([...asleep].slice(0, 4)); host.offsetHeight; } // the read has the browser work them out now, so the time counts them
    if (asleep.size) requestAnimationFrame(() => setTimeout(more));
  };
  more();
}
function inSight(all, meet, ahead = .1) {
  const bar = document.getElementById('bar'), covered = () => bar && getComputedStyle(bar).position === 'fixed' ? `${(ahead ? 16 : 0) - bar.offsetHeight}px` : `${ahead * 100}%`;
  let seen, foot;
  const watch = () => { const now = covered(); if (now === foot) return; foot = now; seen?.disconnect(); seen = new IntersectionObserver(meet, { rootMargin: `${ahead * 100}% 0px ${now}` }); for (const one of all) seen.observe(one); };
  watch();
  addEventListener('resize', watch);
}
if (SLEEPS) {
  for (const one of cells) if (!one.cell.querySelector(OPEN)) sleep(one);
  const near = cells.filter(({ cell }) => { const { top, bottom } = cell.parentElement.getBoundingClientRect(); return bottom > -innerHeight * .1 && top < innerHeight * 1.1; });
  overtake(near);
  addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'F3' || e.metaKey || e.ctrlKey) overtake(waiting()); }, { capture: true });
  addEventListener('beforeprint', () => overtake(waiting()));
}
if (whole) {
  inSight(cells.map(one => one.cell.parentElement), list => {
    const came = new Set();
    for (const { target, isIntersecting, boundingClientRect } of list) if (isIntersecting || !boundingClientRect.height) { far.delete(target); came.add(target); } else far.add(target);
    overtake(waiting().filter(one => came.has(one.cell.parentElement)));
  });
}
function wear(root, cells, name, form) {
  form ||= cells.some(one => placed(name, one.part));
  const focus = root.activeElement, caret = focus?.matches('input[type="text"], input[type="password"], input[type="search"], textarea') && [focus.selectionStart, focus.selectionEnd, focus.selectionDirection];
  const all = whole && root === grid, hold = new Set(all ? cells.filter(one => draws(name, one.part) && mayWait(one.cell, focus)) : []);
  if (all) waking++;
  root.adoptedStyleSheets = [...inFrame(root, name, form, cells.filter(one => !hold.has(one) && draws(name, one.part)).map(one => one.cell)), CUT];
  for (const el of [...root.children]) if (el.matches('style, link')) el.remove();
  scripts.get(root)?.();
  if (all) { late.clear(); if (began) asleep.clear(); }
  for (const one of cells) {
    const { cell, part } = one, has = draws(name, part), wait = hold.has(one);
    cell.toggleAttribute('data-board-seen', !wait && has && placed(name, part));
    if (all) {
      const note = cell.parentElement.querySelector('[data-board-undrawn]');
      cell.parentElement.style.display = has || note ? '' : 'none'; if (wait && SLEEPS) sleep(one); else if (!asleep.has(one)) { cell.style.contentVisibility = wait ? 'hidden' : ''; delete cell.dataset.boardSleeps; }
      if (note) { cell.toggleAttribute('data-board-waits', !has); note.style.display = has ? 'none' : ''; }
    }
    if (wait) late.add(one); else if (has) dress(one, name);
  }
  if (all) groups.leave(name, hold);
  scripts.set(root, starts(root, name));
  if (focus && root.activeElement !== focus) { focus.focus({ preventScroll: true }); if (caret) focus.setSelectionRange(...caret); }
}
const settled = (root, name, form) => { partly.get(root)?.(); if (root.adoptedStyleSheets.includes(CUT)) root.adoptedStyleSheets = sheets(name, form || [...root.querySelectorAll('[data-cell]')].some(cell => placed(name, cell.dataset.cell))); };
function atOnce(root) {
  const put = (...cut) => { root.adoptedStyleSheets = [...root.adoptedStyleSheets.filter(s => s !== CUT), ...cut]; };
  put(CUT);
  requestAnimationFrame(() => setTimeout(put));
}
const lock = root => { for (const sheet of root.querySelectorAll('dialog')) new MutationObserver(() => page.toggleAttribute('data-sheet-open', sheet.matches('dialog:modal'))).observe(sheet, { attributeFilter: ['open'] }); };

const system = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light', picked = {};
const now = { theme: dressed, mode: host.dataset.mode, part: null, seed };
const after = [];
const modeOf = name => { const has = ['light', 'dark'].filter(m => !fronts[name].new.modes.includes(m)); return picked[name] ?? (has.length === 1 ? has[0] : system); };
const address = () => `?${new URLSearchParams({ theme: now.theme, mode: now.mode, ...now.part && { part: now.part }, ...(throws(now.theme) || now.part && Object.keys(fronts).some(throws)) && { seed } })}${location.hash}`;
const stay = () => { try { history.replaceState(history.state, '', address()); } catch { /* a frame with no address of its own */ } };

function rested(then) {
  let mine = 0, rest;
  return () => {
    const one = ++mine;
    clearTimeout(rest);
    requestAnimationFrame(() => setTimeout(() => { if (one === mine) rest = setTimeout(then, PAUSE); }));
  };
}
const calm = rested(() => {
  groups.back();
  if (SLEEPS) wake(); else overtake([...late]);
  const under = document.getElementById('under'), front = fronts[now.theme];
  if (under && front.under && below !== now.theme) { under.innerHTML = front.under; below = now.theme; }
});
let turn = 0, below = dressed, fresh = true;
function show(theme, mode = now.part ? now.mode : modeOf(theme)) {
  const front = fronts[theme], other = theme !== now.theme, swap = other || (still.isConnected && !!front.sheet);
  if (fresh && !swap && mode !== host.dataset.mode) atOnce(grid);
  fresh = false;
  const was = host.dataset.mode;
  host.dataset.mode = page.dataset.mode = mode;
  if (swap) wear(grid, cells, theme, whole);
  else if (SLEEPS && mode !== was) { waking++; for (const one of cells) if (mayWait(one.cell)) sleep(one); }
  Object.assign(now, { theme, mode });
  for (const item of items) item.setAttribute('aria-checked', item.value === theme);
  for (const group of bar.children) { const at = [...group.querySelectorAll('.switch')].findIndex(item => item.value === theme); group.toggleAttribute('data-on', at >= 0); if (at >= 0) group.style.setProperty('--i', at); }
  document.getElementById('mode').setAttribute('aria-pressed', mode === 'dark');
  seedShown();
  stay();
  for (const follow of after) follow(other);
  hook.shown?.({ theme, mode });
  const mine = ++turn;
  requestAnimationFrame(() => setTimeout(() => {
    if (turn !== mine) return;
    document.querySelector('meta[name="theme-color"]').content = getComputedStyle(page).getPropertyValue('--ground');
    settled(grid, theme, whole);
  }));
  calm();
}

let wanted = null, words = 0;
function tell(text) {
  clearTimeout(words);
  const said = document.getElementById('said');
  if (said && said.textContent !== text) said.textContent = text;
}
function settle() {
  wanted = null;
  tell('');
  for (const item of items) item.removeAttribute('aria-busy');
}
function want(name, mode) {
  settle();
  if (fronts[name].sheet || name === now.theme) return show(name, mode);
  wanted = name;
  for (const item of items) if (item.value === name) item.setAttribute('aria-busy', 'true');
  words = setTimeout(() => tell(`Loading ${fronts[name].name}`), SLOW);
  load(name).then(() => { if (wanted === name) { settle(); show(name, mode); } }, error => {
    if (wanted !== name) return;
    settle();
    if (!hook.failed?.(name, error)) { tell(`${fronts[name].name} did not load. Try it again.`); words = setTimeout(() => tell(''), READ); }
  });
}

for (const a of bar.querySelectorAll('a')) {
  const item = Object.assign(document.createElement('button'), { className: a.className, type: 'button', value: a.dataset.value });
  item.dataset.el = 'item';
  item.append(...a.childNodes);
  a.replaceWith(item);
}
bar.dataset.part = 'choice';

const first = names.includes(asked.get('theme')) ? asked.get('theme') : names[0];
if (['light', 'dark'].includes(asked.get('mode'))) picked[first] = asked.get('mode');
if (first !== dressed && !fronts[first].sheet) show(dressed);
want(first);
mount(grid);
mount(document);
lock(grid);
began = true;
if (SLEEPS) {
  host.offsetHeight;
  if (!still.isConnected) settled(grid, now.theme, whole);
  overtake(waiting());
}

bar.addEventListener('partchange', e => { e.preventDefault(); want(e.detail.value); });
bar.addEventListener('click', e => { if (wanted && e.target.closest('.switch')?.value === now.theme) settle(); });
for (const type of ['pointerover', 'pointerdown', 'focusin']) bar.addEventListener(type, e => near(e.target.closest('.switch')?.value));
document.getElementById('seed')?.addEventListener('click', e => { const button = e.target.closest('button'); if (button?.value === 'new') another(said(chance())); else if (button && seeds.length) another(seeds.pop(), true); });
document.getElementById('mode').addEventListener('partchange', e => { e.preventDefault(); picked[now.theme] = e.detail.on ? 'dark' : 'light'; show(now.theme, picked[now.theme]); });
document.addEventListener('keydown', e => {
  const at = e.composedPath()[0], name = names[e.key - 1];
  if (!name || e.ctrlKey || e.metaKey || e.altKey || at.matches?.('input:not([type="range"]), textarea, select, [contenteditable]')) return;
  want(name);
});
const next = e => e.target.closest?.('[data-el="next"]') && names[(names.indexOf(wanted ?? now.theme) + 1) % names.length];
grid.addEventListener('click', e => { const name = next(e); if (name) want(name); });
for (const type of ['pointerover', 'focusin']) grid.addEventListener(type, e => { const name = next(e); if (name) near(name); });
document.addEventListener('touchstart', () => {}, { passive: true });

const drawn = () => new Promise(done => requestAnimationFrame(() => setTimeout(done))), warmed = new Set([dressed]);
async function warm(list) {
  list = list.filter(name => !warmed.has(name) && name !== now.theme);
  if (!list.length || !host.clientWidth) return;
  for (const name of list) warmed.add(name);
  const away = document.createElement('div'), root = away.attachShadow({ mode: 'closed' });
  away.inert = true;
  away.ariaHidden = 'true';
  away.style.cssText = `position:fixed;inset:0 auto auto 0;z-index:9;width:${host.clientWidth}px;height:100%;overflow:hidden;opacity:.001;pointer-events:none`;
  root.append(grid.querySelector('[data-board], [data-grid]').cloneNode(true));
  const copies = cellsOf(root).filter((one, i) => { const out = SLEEPS && far.has(cells[i].cell.parentElement); one.cell.toggleAttribute('data-board-sleeps', out); one.cell.style.contentVisibility = ''; return !out; });
  groups.back(root.querySelectorAll('[data-board-tiles]'));
  document.body.append(away);
  for (const name of list) {
    away.dataset.mode = modeOf(name);
    root.adoptedStyleSheets = [...sheets(name, whole || copies.some(one => placed(name, one.part))), CUT];
    for (const one of copies) { const has = draws(name, one.part); one.cell.toggleAttribute('data-board-waits', !has); if (has) dress(one, name); }
    await drawn();
    await drawn();
  }
  away.remove();
}
const here = names.filter(name => fronts[name].sheet);
Promise.all(here.map(faces)).then(() => warm(here));
load(dressed).then(() => { if (now.theme === dressed && still.isConnected && fronts[dressed].own) { scripts.get(grid)?.(); scripts.set(grid, starts(grid, dressed)); seedShown(); stay(); } if (now.theme === dressed) for (const follow of after) follow(false); }, () => {});
function begun() { requestAnimationFrame(() => requestAnimationFrame(() => { for (const id of ['grid', 'form']) { const root = document.getElementById(id)?.shadowRoot; if (root?.host.getBoundingClientRect()) root.querySelector('[data-begin]')?.remove(); } })); }
if (document.readyState === 'complete') begun(); else addEventListener('load', begun, { once: true });
return { asked, needed, hosts, starts, instruments, load, cellsOf, cells, dress, plain, placed, sheets, worn, draws, invented, far, SLEEPS, groups, overtake, waiting, inSight, wear, settled, atOnce, lock, now, after, address, stay, rested, want };
})();
const $board_form = (() => {
const { after, atOnce, cellsOf, draws, hosts, now, settled, wear } = $board;
const { mount } = $core;

const TAPES = ['Rain on a tin roof', 'Rain in the woods', 'Harbour at night', 'Bees in June', 'A kettle', 'The last tram', 'Choir, first take', 'Choir, second take', 'Snow under boots', 'A gate in the wind', 'River below the mill', 'Market in the morning', 'Swifts', 'An old clock'];
const PAUSE = 300; // ms: how long what is out of view waits, as in board_instruments.js
const host = document.getElementById('form'), root = host?.shadowRoot;
const formOf = name => root?.querySelector(`[data-cell="${name}"]`);
const formTile = name => root?.querySelector(`[data-item="${name}"]`);

if (root) {
  const cells = cellsOf(root);
  let on = root.querySelector('[data-look]').dataset.look, near = false, seen = false, rest;
  const section = document.getElementById('forms');
  const put = unseen => {
    if (unseen && host.dataset.mode !== now.mode) atOnce(root);
    host.dataset.mode = now.mode;
    if (on === now.theme) return;
    const theme = on = now.theme;
    host.dataset.seed = now.seed;
    wear(root, cells, theme, true);
    requestAnimationFrame(() => setTimeout(() => { if (on === theme) settled(root, theme, true); }));
  };
  const show = came => {
    section.hidden = !draws(now.theme, cells[0].part);
    clearTimeout(rest);
    if (section.hidden) return;
    if (seen) put(came === 'came');
    else if (near || now.part) rest = setTimeout(put, PAUSE, true);
  };
  hosts.push(() => [host]);
  after.push(show);
  new IntersectionObserver(list => { near = list.at(-1).isIntersecting; show(); }, { rootMargin: '60% 0px' }).observe(host);
  new IntersectionObserver(list => { seen = list.at(-1).isIntersecting; if (seen) show('came'); }).observe(host);
  mount(root);
}
for (const at of [root, document.getElementById('grid').shadowRoot]) {
  const search = at?.querySelector('[data-part="search"]');
  search?.addEventListener('input', e => {
    const words = e.target.value.trim().toLowerCase(), many = TAPES.filter(tape => tape.toLowerCase().includes(words)).length;
    search.querySelector('[data-el="found"]').textContent = words ? `${many} of ${TAPES.length} recordings` : `${TAPES.length} recordings`;
  });
}
return { formOf, formTile };
})();
const $board_sound = (() => {
let ctx, out, loud = false;
function ready() {
  if (!ctx) { ctx = new AudioContext({ latencyHint: 'interactive' }); out = ctx.createDynamicsCompressor(); const all = ctx.createGain(); all.gain.value = 0.7; out.connect(all).connect(ctx.destination); }
  if (ctx.state !== 'running') ctx.resume();
}
function sound(on = loud) {
  if (on !== loud) { loud = on; if (on) ready(); else { hush(); ctx?.suspend(); } }
  return loud;
}
const wake = () => { if (loud) ready(); };
function tone(midi, strength, soft = 1) {
  if (!loud || !Number.isFinite(midi)) return;
  ready();
  const f = 440 * 2 ** ((midi - 69) / 12), t = ctx.currentTime, long = midi < 55 ? 4.5 : 3;
  for (const [ratio, level, time] of [[1, 1, long], [1.0025, 0.28, long * 0.8], [2, 0.42, long * 0.6], [3, 0.36 * (1.6 - soft), long * 0.45], [4, 0.2 * strength, long * 0.5], [0.5, 0.6, 0.07]]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.value = f * ratio;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.2 * strength * level, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    o.connect(g).connect(out); o.start(t); o.stop(t + time);
  }
}
const struck = ({ value, strength, at }) => tone(+value, strength, 1 - Math.hypot(at.x, at.y) / 3);

const voices = new Map(), hz = midi => 440 * 2 ** ((midi - 69) / 12), SLIDE = 0.03;
function voice(notes) {
  const gain = ctx.createGain(), filter = ctx.createBiquadFilter(), sources = [];
  filter.type = 'lowpass';
  gain.gain.value = 0;
  for (const note of notes) for (const [type, level, off] of [['triangle', 0.5, 1], ['sawtooth', 0.16, 1.004]]) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = hz(note) * off; g.gain.value = level / Math.sqrt(notes.length);
    o.connect(g).connect(filter); o.start();
    sources.push([o, off]);
  }
  filter.connect(gain).connect(out);
  gain.gain.setTargetAtTime(0.25, ctx.currentTime, 0.012);
  return { gain, filter, sources };
}
function glide(pad, { phase, finger, at, lane }) {
  const key = `${pad} ${finger}`, lanes = Number.isFinite(parseFloat(lane));
  let v = voices.get(key);
  if (phase === 'up') { voices.delete(key); if (v) { v.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.09); for (const [o] of v.sources) o.stop(ctx.currentTime + 0.8); } return; }
  if (!loud) return;
  ready();
  if (!v) voices.set(key, v = voice(lanes ? [+lane] : [45, 52, 60, 64]));
  const t = ctx.currentTime;
  v.filter.frequency.setTargetAtTime(260 * 26 ** at.x, t, SLIDE);
  v.filter.Q.setTargetAtTime(lanes ? 2 : 0.5 + 17 * at.y, t, SLIDE);
  if (lanes) for (const [o, off] of v.sources) o.frequency.setTargetAtTime(hz(+lane) * off, t, SLIDE);
}
function hush() { for (const v of voices.values()) for (const [o] of v.sources) o.stop(); voices.clear(); }

let last = 0;
function turned(form, { at }) {
  if (!loud || performance.now() - last < 80) return;
  last = performance.now();
  if (form === 'fader') { if (at) tone(50, at * 0.8); } else tone(50 + Math.round(at * 24), 0.35);
}
return { sound, wake, tone, struck, glide, hush, turned };
})();
const $board_data = (() => {
const PLANTS = {
  Trees: 'Oak Birch Beech Elm Ash Alder Rowan Hazel Willow Larch Yew Cedar Maple Linden Holly Juniper Hornbeam Magnolia',
  Flowers: 'Rose Tulip Iris Peony Aster Dahlia Poppy Lily Violet Foxglove Cornflower Snowdrop Crocus Hollyhock Lupin Primrose Anemone Forget-me-not',
  Herbs: 'Thyme Sage Mint Basil Dill Chive Parsley Oregano Lavender Rosemary Fennel Tarragon Lovage Chervil Marjoram Hyssop',
  Fruit: 'Apple Pear Plum Quince Cherry Fig Medlar Currant Raspberry Gooseberry Mulberry Strawberry Blackberry Apricot Grape',
  Roots: 'Carrot Beet Leek Onion Garlic Radish Turnip Parsnip Potato Celeriac Salsify Shallot Horseradish',
};
const chance = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function garden() {
  const next = chance(11), points = [], links = [], named = [], pick = list => list[next() * list.length | 0];
  const groups = Object.keys(PLANTS).map((name, i) => ({ id: name.toLowerCase(), name, role: i + 1 }));
  for (const { id, name: group } of groups) for (const [i, name] of PLANTS[group].split(' ').entries()) named.push({ id: name.toLowerCase(), name, group: id, named: true, weight: 1 / (i + 1.6) });
  points.push(...named.map(({ weight, ...p }) => p));
  for (const p of named) for (let i = 0, beds = 1 + Math.round(p.weight * 14 + next() * 4); i < beds; i++) {
    const bed = { id: `${p.id}-${i + 1}`, name: `${p.name}, bed ${i + 1}`, group: p.group, named: false };
    points.push(bed);
    links.push([p.id, bed.id, 3 + next() * 2, 'planted here']);
    if (next() < 0.5) links.push([bed.id, pick(named).id, 1 + next(), 'next bed']);
  }
  for (const p of named) for (let i = 0; i < 2 + p.weight * 16; i++) { const o = pick(named); if (o !== p && next() < 0.35 + o.weight) links.push([p.id, o.id, 2 + next() * 5, 'grows well beside']); }
  return { points, links, groups };
}
function diary() {
  const next = chance(23), { points, groups } = garden(), named = points.filter(p => p.named), items = [], two = n => String(n).padStart(2, '0'), DID = { trees: ['planted', 'cut back'], flowers: ['sown', 'in flower'], herbs: ['sown', 'dried'], fruit: ['planted', 'picked'], roots: ['sown', 'dug up'] };
  for (let year = 1987; year <= 2026; year++) {
    if (year > 2003 && year < 2007) continue;
    for (let i = 0, n = 1 + Math.floor(next() ** 2 * 30 * (year - 1980) / 40); i < n; i++) {
      const plant = named[next() * named.length | 0], sure = year < 1991 ? 0 : next(), month = 1 + Math.floor(next() * 12), date = year === 1987 ? '~1987' : sure > 0.18 ? `${year}-${two(month)}-${two(1 + Math.floor(next() * 28))}` : sure > 0.08 ? `${year}-${two(month)}` : String(year);
      items.push({ id: `${year}-${i}`, date, name: `${plant.name} ${DID[plant.group][+(next() < 0.5)]}`, group: plant.group, weight: next() });
    }
  }
  return { items, groups };
}
const GROW = {
  trees: 'Oak Hazel Rowan Linden Willow Holly Birch Medlar', flowers: 'Rose Iris Peony Poppy Lupin Violet Aster Dahlia Lily', herbs: 'Thyme Sage Mint Dill Lovage Fennel Hyssop Tarragon', fruit: 'Apple Quince Cherry Fig Currant Plum Pear Mulberry', roots: 'Beet Carrot Leek Garlic Radish Celeriac Salsify',
}, COOK = {
  soups: 'Broth|Leek soup|Beet soup|Bean pot|Cold cherry soup|Barley soup|Fish soup', breads: 'Rye loaf|Oat cakes|Fig bread|Seed rolls|Flat bread|Plum loaf|Nut bread|Milk rolls', salads: 'Green bowl|Radish salad|Warm roots|Herb salad|Pear salad|Bean salad|Dill cucumbers', pies: 'Apple pie|Onion pie|Quince tart|Mushroom pie|Cheese tart|Plum tart|Leek tart|Egg pie', drinks: 'Mint tea|Elder water|Apple juice|Pear cider|Linden tea|Sage tea|Rose syrup',
};
const world = (seed, groups, names, ties, states, sizes) => {
  const next = chance(seed), key = name => name.toLowerCase().replace(/ /g, '-'), points = [], links = [], tied = new Set();
  for (const { id: group } of groups) for (const name of names[group]) points.push({ id: key(name), name, group, named: true, size: Math.round(sizes[0] * (sizes[1] / sizes[0]) ** next()), state: states[next() * states.length | 0] });
  for (const p of points) for (let i = 0, some = 1 + (next() < 0.4); i < some; i++) { const o = points[next() * points.length | 0], two = [p.id, o.id].sort().join(' '); if (o === p || tied.has(two)) continue; tied.add(two); links.push([p.id, o.id, 1 + Math.round(next() * 8), ties[next() * ties.length | 0]]); }
  return { points, links, groups, scale: 'log' };
};
const beds = () => ({ ...world(5, ['Trees', 'Flowers', 'Herbs', 'Fruit', 'Roots'].map((name, i) => ({ id: name.toLowerCase(), name, role: i + 1 })), Object.fromEntries(Object.entries(GROW).map(([k, v]) => [k, v.split(' ')])), ['shades', 'feeds', 'guards', 'helps'], ['full', 'full', 'full', 'ring', 'dashed', 'hole'], [2, 4000]), words: { states: { full: 'grown', ring: 'planned', dashed: 'gone', hole: 'in a pot' } } });
const kitchen = () => ({ ...world(14, ['Soups', 'Breads', 'Salads', 'Pies', 'Drinks'].map((name, i) => ({ id: name.toLowerCase(), name, role: i + 1 })), Object.fromEntries(Object.entries(COOK).map(([k, v]) => [k, v.split('|')])), ['goes with', 'made from', 'after'], ['full', 'full', 'full', 'ring', 'hole'], [1, 900]), words: { states: { full: 'on the table', ring: 'to try', hole: 'for a feast' } } });
function cardOf({ points, links, groups, words }, id, { order = { id: 'near', way: 0 } } = {}) {
  const by = new Map(points.map(p => [p.id, p])), p = by.get(id), group = groups.find(g => g.id === p.group), roleOf = q => groups.find(g => g.id === q.group).role;
  const near = links.filter(l => l[0] === id || l[1] === id).map(([a, b, weight, word]) => ({ point: by.get(a === id ? b : a), weight, word })).filter(n => n.point);
  near.sort((a, b) => order.id === 'name' ? a.point.name.localeCompare(b.point.name) : b.weight - a.weight);
  if (order.way) near.reverse();
  return { id, kind: group.name, role: group.role, name: p.name, line: `${words.states[p.state][0].toUpperCase()}${words.states[p.state].slice(1)}. ${p.size} this year, ${near.length} ${near.length === 1 ? 'thing' : 'things'} near it.`, near: near.map(n => ({ id: n.point.id, name: n.point.name, role: roleOf(n.point) })), actions: [{ id: 'keep', name: 'Keep' }, { id: 'note', name: 'Note' }, { id: 'next', name: 'Next' }] };
}
const sectionsOf = ({ points, groups, words }) => [
  { id: 'groups', name: 'Groups', items: groups.map(g => ({ ...g, count: points.filter(p => p.group === g.id).length })) },
  { id: 'states', name: 'State', items: Object.entries(words.states).map(([id, name]) => ({ id, name: `${name[0].toUpperCase()}${name.slice(1)}`, state: id, count: points.filter(p => p.state === id).length })) },
  { id: 'order', name: 'Order', kind: 'order', items: [{ id: 'near', name: 'Nearness', ways: ['near first', 'far first'] }, { id: 'name', name: 'Name', ways: ['A to Z', 'Z to A'] }] },
];
return { garden, diary, beds, kitchen, cardOf, sectionsOf };
})();
const $board_turns = (() => {
const radar = $radar;
const bloom = $bloom;
const strip = $strip;
const { loop, still } = $frames;
const { tone } = $board_sound;

const KIND = { radar, bloom, strip }, GOES = 16, LIFE = 1.5, STAGE = 2.6, CALM = 0.5; // s: how long it goes after a hand; the life of a hit; a chord; between two pictures with less motion
const FIRST = 29.45; // s: where it stands at the start, on the way from one chord to the next
const CHORDS = [[52, 57, 60, 65], [50, 58, 62, 65], [55, 58, 63, 70], [52, 55, 64, 72], [53, 60, 65, 69], [49, 55, 64, 67]], BASS = [38, 34, 43, 36, 41, 33], LAG = 0.07, GLIDE = 0.42;
const RINGS = [[[0.1], 1 / 7], [[0.35, 0.85], 1 / 11], [[0.6], 1 / 9], [[0.05, 0.4], 1 / 15], [[0.24, 0.9], 1 / 21]];
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'], round = (n, of) => ((n % of) + of) % of, pitch = step => round(step, 12);
const HELD = 800, musics = new WeakMap(), late = new WeakMap(); // ms

function voice(k, t) {
  const n = Math.floor(t), x = Math.min(1, Math.max(0, (t - n - k * LAG) / GLIDE)), [from, to] = [n - 1, n].map(i => (k < 4 ? CHORDS[round(i, 6)][k] : BASS[round(i, 6)]));
  return from + (to - from) * x * x * (3 - 2 * x);
}
const voices = t => [0, 1, 2, 3].map(k => voice(k, t));
const sounds = (ring, time) => CHORDS[round(Math.floor(time / STAGE), 6)][3 - ring % 4] + (ring < 4 ? 12 : 0);

const DATA = {
  radar: (part, m, time) => ({ w: part.clientWidth, h: part.clientHeight, rings: RINGS.map(([dots, speed]) => dots.map(d => round(d + speed * time, 1))), hits: m.hits, time: m.lived, life: LIFE }),
  bloom: (part, m, time) => ({ w: part.clientWidth, h: part.clientHeight, turn: time / STAGE, length: 1, stages: 6, lines: 4, low: 47, high: 74, at: voices }),
  strip: (part, m, time) => ({ w: part.clientWidth, h: part.clientHeight, low: 33, high: 72, notes: [...voices(time / STAGE), voice(4, time / STAGE)], on: step => { const n = round(Math.floor(time / STAGE), 6); return [...CHORDS[n], BASS[n]].some(v => pitch(v) === pitch(step)); }, name: step => NAMES[pitch(step)] + (Math.floor(step / 12) - 1) }),
};

function pass(m, now) {
  const passed = Math.max(0, now - (m.was ?? now)) / 1000, by = Math.min(0.1, passed);
  m.was = now;
  m.lived += passed; // a hit fades in the time of the hand too: with `by` the hits of before went on for 1.5 s in front of a person who came back
  m.hits = m.hits.filter(h => m.lived - h.at < LIFE);
  m.left -= passed;
  if (m.left <= 0) return;
  const from = m.time, to = m.time += by;
  const marks = m.radar && radar.marksOf(m.radar).map(b => b.getAttribute('aria-pressed') === 'true');
  if (marks) RINGS.forEach(([dots, speed], ring) => dots.forEach((d, dot) => {
    const at = Math.floor((d + speed * to) * marks.length + 1e-9);
    if (at === Math.floor((d + speed * from) * marks.length + 1e-9) || !marks[round(at, marks.length)]) return;
    m.hits.push({ ring, dot, at: m.lived });
    if (m.heard.has('radar')) tone(sounds(ring, to), 0.3);
  }));
  if (m.heard.has('bloom') && Math.floor(from / STAGE) !== Math.floor(to / STAGE)) for (const note of CHORDS[round(Math.floor(to / STAGE), 6)]) tone(note, 0.16);
}

function begin(parts) {
  const m = { time: FIRST, lived: 0, left: 0, hits: [], heard: new Set(), loops: [], radar: parts.find(p => p.dataset.part === 'radar') };
  for (const part of parts.filter(p => !musics.has(p))) {
    const name = part.dataset.part, kind = KIND[name];
    let shown, asked = true;
    kind.feed(part, () => DATA[name](part, m, still(part) ? Math.floor(m.time / CALM) * CALM : m.time));
    const one = loop(part, now => {
      const was = m.time, calm = still(part);
      if (m.was !== now) pass(m, now);
      const size = `${part.clientWidth} ${part.clientHeight} ${devicePixelRatio} `, next = size + (calm ? `${Math.floor(m.time / CALM)} ${m.hits.length}` : `${m.time} ${m.hits.length ? m.lived : ''}`);
      if (asked || next !== shown) kind.draw(part, m.time * 1000);
      shown = next; asked = false;
      return m.left > 0 || m.hits.length > 0 || was !== m.time;
    });
    m.loops.push(() => { asked = true; one.go(); });
    musics.set(part, m);
  }
}
const all = m => { for (const go of m.loops) go(); };
function wear(part, look) { if (!musics.has(part)) begin([part]); KIND[part.dataset.part].wear(part, look); all(musics.get(part)); clearTimeout(late.get(part)); late.set(part, setTimeout(all, HELD, musics.get(part))); }
function go(part, seconds = GOES, heard = []) { const m = musics.get(part); if (!m) return; if (m.left <= 0) { m.heard.clear(); m.was = undefined; } m.left = seconds; for (const name of heard) m.heard.add(name); all(m); }
function touched(part, { stage, line, on }) {
  const m = musics.get(part);
  if (!m) return;
  go(part, Math.max(m.left, GOES), [part.dataset.part]);
  if (stage >= 0) for (const [k, note] of CHORDS[stage].entries()) if (line < 0 || line === k) tone(note, line < 0 ? 0.16 : 0.4);
  if (on) tone(sounds(0, m.time), 0.2);
}
return { begin, wear, go, touched };
})();
const $board_tasks = (() => {
const cards = $task_cards;

const SCALE = [{ name: 'Light', about: 'You can talk and sing.' }, { name: 'Easy', about: 'You can talk.' }, { name: 'Steady', about: 'You talk in short sentences.' }, { name: 'Hard', about: 'One word at a time.' }, { name: 'All out', about: 'No word, and only for some seconds.' }];
const GROUPS = [{ id: 'cook', name: 'Recipe', role: 1 }, { id: 'mend', name: 'Machine', role: 2 }, { id: 'grow', name: 'Garden', role: 3 }, { id: 'learn', name: 'Lesson', role: 4 }, { id: 'move', name: 'Training', role: 5 }];
const LEVELS = ['Beginner', 'Practised', 'Expert'];
const LIST = [
  ['soup', 'Tomato soup for four', 'cook', 1, 35, 2, 'in', ['Pot'], 'Red, thick and ready before the bread is out.', [], ['Cut the onion and the garlic', 'Cook them slowly in oil|Cook|10', 'Add the tomatoes and wait|Cook|20', 'Blend, salt, serve'], [['Cook', 2, 'Stirs, tastes, decides.'], ['Helper', 1, 'Cuts, and lays the table.']], 'The bread for it'],
  ['belt', 'New belt for the pillar drill', 'mend', 2, 25, 2, 'in', ['Spanner'], 'When the drill slips under load.', ['The motor can start. Pull the plug first.'], ['Pull the plug|Fitter', 'Open the cover', 'Loosen the motor, take the belt off|Fitter|5', 'Put the new belt on, pull the motor back|Both|5', 'Close the cover, try it with no load'], [['Fitter', 3, 'Works at the belt.'], ['Second', 4, 'Holds the motor, which is heavy.']], 'Which belt fits'],
  ['leeks', 'Plant out the leeks', 'grow', 1, 60, 1, 'out', ['Spade'], 'As thick as a pencil: then they can go out.', [], ['Make holes, a hand deep', 'One leek in each hole', 'Fill the holes with water, not with earth'], [], ''],
  ['weather', 'First lesson: the weather', 'learn', 1, 45, 3, 'in', ['Board'], 'Ten words, and each of them is used.', [], ['Ask what they saw on the way||5', 'Write ten words on the board||10', 'In pairs: what does tomorrow bring|Pairs|20', 'Two pairs show theirs'], [['Teacher', 3, 'Walks round, corrects one thing for each pair.'], ['Pairs', 3, 'Talk. All the time.']], 'The ten words'],
  ['hills', 'Six short hills', 'move', 3, 40, 2, 'out', ['Watch'], 'For strong legs, and for the last hill of a race.', ['Not with a pain in the calf. Walk home then.'], ['Run easily to the hill||12', 'Up in 45 seconds, walk down|Runner', 'Do that six times', 'Run easily home||12'], [['Runner', 5, 'Goes up as if it were the only one.'], ['Partner', 2, 'Has the watch and calls the last ten seconds.']], ''],
  ['bread', 'Dark bread', 'cook', 3, 180, 1, 'in', ['Oven'], 'Two hours of it are waiting.', ['The pot is at 250 degrees. Use both gloves.'], ['Mix and leave it alone||60', 'Fold it four times', 'Leave it alone again||60', 'Bake in the closed pot||40'], [], ''],
  ['chain', 'Clean a bicycle chain', 'mend', 1, 20, 1, 'out', ['Brush'], '', [], ['Turn the bicycle over', 'Brush the chain with soap', 'Dry it. One drop of oil for each link'], [], 'How worn is it'],
  ['pear', 'Cut back the pear tree', 'grow', 3, 120, 2, 'out', ['Saw', 'Ladder'], 'In February, on a dry day.', ['Never on the ladder with nobody at its foot.'], ['Take out what is dead', 'Take out what crosses', 'Step back, look, stop early'], [['In the tree', 4, 'Cuts, and comes down to look.'], ['At the ladder', 2, 'Holds it and says where.']], ''],
  ['fractions', 'Fractions with a cake', 'learn', 2, 50, 3, 'in', ['Knife'], 'A third and a quarter: who has more.', [], ['Cut one cake in three, one in four', 'Lay a piece of each on top', 'Write down what they see', 'Eat the proof'], [['Teacher', 2, 'Cuts, asks, does not answer.'], ['Class', 2, 'Guesses first.']], ''],
  ['row', 'Two on the rower', 'move', 2, 30, 2, 'in', ['Rower'], 'One rows, one rests, and both count.', [], ['Row 500 metres|First', 'Change with no break|Both', 'Four times each'], [['On the rower', 4, 'Long strokes.'], ['Beside it', 1, 'Breathes, and calls the metres.']], ''],
  ['stock', 'Stock from bones', 'cook', 1, 240, 1, 'in', ['Pot'], 'It cooks alone. Be at home.', [], ['Bones in cold water', 'Heat it slowly, take off the foam', 'Four hours, never a real boil', 'Pour it through a cloth'], [], ''],
  ['bearing', 'Change a pump bearing', 'mend', 3, 90, 2, 'in', ['Press', 'Spanner'], 'When the pump sings.', ['Water and current are close. Close the valve, then the switch.', 'The press has 5 tonnes. One pair of hands at a time.'], ['Close the valve and the switch|Both', 'Take the pump out|Both|20', 'Press the old bearing out|Fitter|15', 'Press the new one in, cold and straight|Fitter|15'], [['Fitter', 4, 'Has the press, alone.'], ['Second', 3, 'Carries, and reads the pressure aloud.']], 'Drawing of the pump'],
  ['compost', 'Turn the compost', 'grow', 2, 45, 1, 'out', ['Fork'], '', [], ['Fork it from the first box to the second', 'Water what is dry', 'Cover it'], [], ''],
  ['letter', 'Write a letter to the town', 'learn', 2, 60, 1, 'in', ['Paper'], 'It asks for one thing.', [], ['Say what you want in one line', 'Then why', 'Read it aloud, cut a third'], [], ''],
  ['balance', 'Ten minutes on one leg', 'move', 1, 10, 1, 'in', [], '', [], ['Brush your teeth on the left leg', 'Then on the right one', 'Then with eyes closed'], [], ''],
  ['pickle', 'Pickled beans', 'cook', 2, 50, 2, 'in', ['Jars'], 'Twelve jars for the winter.', ['A jar that hisses when it is opened goes in the bin.'], ['Boil the jars|Helper|10', 'Cook the beans for four minutes|Cook|4', 'Fill, close, turn over|Both'], [['Cook', 3, 'Has the hot pot.'], ['Helper', 2, 'Has the jars and the lids.']], ''],
];
const tasks = LIST.map(([id, name, group, level, minutes, , , tags, text, warnings, steps, roles, link]) => ({
  id, name, group, level, tags, text, warnings, length: minutes < 120 ? `${minutes} min` : `${minutes / 60} hours`, steps: steps.map(s => { const [t, who, m] = s.split('|'); return { text: t, who, length: m && `${m} min` }; }), roles: roles.map(([role, at, does]) => ({ name: role, at, does })), links: link ? [{ name: link, href: '#' }] : [],
}));
const week = () => ({ tasks: tasks.slice(0, 5).map(t => t.id === 'belt' ? { ...t, roles: [] } : t), groups: GROUPS, levels: LEVELS, scale: SCALE, open: ['belt'] });
const house = () => ({ tasks, groups: GROUPS, levels: LEVELS, scale: SCALE });
const finder = () => ({
  groups: [
    { id: 'kind', name: 'Kind', choices: GROUPS.map(({ id, name }) => ({ id, name })) }, { id: 'level', name: 'Level', choices: LEVELS.map((name, i) => ({ id: String(i + 1), name })) },
    { id: 'time', name: 'Time', one: true, choices: [{ id: '30', name: 'Up to 30 min' }, { id: '60', name: 'Up to 1 h' }, { id: '999', name: 'Longer' }] }, { id: 'people', name: 'People', choices: [{ id: '1', name: 'Alone' }, { id: '2', name: 'Two' }, { id: '3', name: 'A group' }] },
    { id: 'place', name: 'Place', one: true, choices: [{ id: 'in', name: 'Inside' }, { id: 'out', name: 'Outside' }] }, { id: 'q', name: 'Search', search: true } ],
  items: LIST.map(([id, name, kind, level, minutes, people, place, tags, text]) => ({ id, text: [name, text, ...tags].join(' '), in: { kind, level, time: minutes <= 30 ? ['30', '60'] : minutes <= 60 ? '60' : '999', people, place } })),
  words: { left: { one: '{n} of {all} tasks', other: '{n} of {all} tasks' }, see: { zero: 'Nothing to show', one: 'Show 1 task', other: 'Show {n} tasks' } },
});
function listUnder(part) {
  const list = document.createElement('div'), box = document.createElement('ul');
  list.dataset.part = list.dataset.el = 'task-cards'; list.dataset.scroll = ''; box.dataset.el = 'cards';
  list.setAttribute('aria-label', 'Tasks');
  list.append(box);
  part.querySelector('[data-el="results"]').replaceChildren(list);
  cards.fill(list, house());
  part.addEventListener('partchange', e => { if (e.detail.phase === 'change') cards.show(list, e.detail.ids); });
}
const piano = () => ({ scale: SCALE, roles: [{ name: 'Lead', does: 'Walks in front and calls each step of the stairs.', at: 2 }, { name: 'Top end', does: 'Holds the strap short, goes up backwards.', at: 4 }, { name: 'Bottom end', does: 'Has most of the weight. Never lets go first.', at: 5 }, { name: 'Doors', does: 'Keeps the way free.', at: 1 }] });
const pottery = () => ({ at: 'coil', stages: [
  { id: 'clay', name: 'Clay', about: 'Know the material', role: 3, asks: ['Wedge one kilo with no air in it'] }, { id: 'pinch', name: 'Pinch pot', about: 'One ball, two thumbs', role: 6, asks: ['Three bowls with an even wall'] }, { id: 'coil', name: 'Coil', about: 'Build upwards', role: 3, asks: ['A vase of 25 cm', 'A lid that fits'] },
  { id: 'wheel', name: 'Wheel', about: 'Centre and pull', role: 1, text: 'For some weeks nothing stands. That is the way it goes.', asks: [{ text: 'Centre the clay in a minute', done: true }, 'A cylinder of 15 cm', 'Six equal cups'] }, { id: 'glaze', name: 'Glaze', about: 'Colour and chemistry', role: 5, asks: ['Mix two glazes from powder', 'Know which one runs'] }, { id: 'kiln', name: 'Kiln', about: 'Load it and fire it', role: 2, asks: ['Fire one full load alone'] }, { id: 'show', name: 'Own work', about: 'Ten pieces, one idea', role: 4, asks: ['An evening for friends'] } ] });
return { SCALE, week, house, finder, listUnder, piano, pottery };
})();
const $board_reading = (() => {
const trail = $trail_reader;
const finds = $find_all;
const cited = $cited_answer;
const lines = $line_in_place;
const steps = $work_steps;

const make = (tag, props = {}, ...inside) => { const el = Object.assign(document.createElement(tag), props); el.append(...inside); return el; };
const linked = text => make('p', {}, ...text.split(/(\[[^\]]+\])/).map(t => { const to = /^\[(\w+)(?:\|(.+))?\]$/.exec(t); if (!to) return t; const a = make('a', { href: `#${to[1]}` }, to[2] ?? to[1]); a.dataset.el = 'link'; return a; }));

const PAGES = {
  bread: { name: 'White bread', kind: 'Dough', text: ['Begin with the [leaven], a day before. Without it the crumb is dull.', 'Mix 500 g of [flour], 350 g of water and the leaven. Leave it alone for an hour.', 'Then 10 g of salt, and [folding|fold it] four times, half an hour apart.', 'Shape it, let it rise in the cold for one night, and bake it in the hot [oven] with a lid.'] },
  leaven: { name: 'Leaven', kind: 'Basics', text: ['Equal parts of water and whole [flour], in a jar with its lid on loosely.', 'Each day take half of it away and feed the rest. After a week it doubles in four hours.', 'What you take away is good in [pancakes].'] },
  flour: { name: 'Flour', kind: 'Basics', text: ['The number says how much of the shell is in it. A higher one drinks more water.', 'For [bread|white bread] take a strong one, for [pancakes] any.'] },
  folding: { name: 'Folding', kind: 'By hand', text: ['With a wet hand pull one side up, and lay it over the middle. Turn the bowl. Four times.', 'The dough tells you when it is enough: it holds its shape for a minute.', 'It is for wet doughs, as that of the [bread|white bread].'] },
  oven: { name: 'The oven', kind: 'Tools', text: ['Heat it for 45 minutes with the pot in it, at 250 degrees.', 'The lid keeps the steam for the first 20 minutes. Then it goes, and the crust gets its colour.'] },
  pancakes: { name: 'Pancakes', kind: 'Quick', text: ['A cup of old [leaven], one egg, a little milk and salt.', 'Bake them thin. The first one is for the cook.'] },
};
const cookbook = part => {
  const beside = part.parentElement.querySelector('[data-el="beside"]');
  beside.replaceChildren(...Object.entries(PAGES).map(([id, { name, kind }]) => { const b = make('button', { type: 'button', value: id }, make('b', {}, name), make('span', {}, kind)); b.dataset.page = ''; b.style.cssText = 'box-sizing:border-box;display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:48px;padding:4px 18px;text-align:start;cursor:pointer;touch-action:manipulation'; return b; }));
  beside.onclick = e => { const b = e.target.closest('button'); if (b) trail.open(part, b.value, { opener: b }); };
  trail.fill(part, { draw(id, page) { const { name, kind, text } = PAGES[id]; page.append(make('h2', {}, name), ...text.map(linked)); return { name, kind }; } });
  trail.open(part, 'bread', { quiet: true });
};

const CLUB = [
  { id: 'plants', name: 'Plants', said: { one: '{n} plant', other: '{n} plants' }, rows: [['p7', 'Blue iris', 'bed 4', 'planted 2024-03-02'], ['p9', 'Yellow iris', 'pond', 'planted 2025-09-14'], ['p2', 'Black elder', 'gate', 'planted 2019-10-20'], ['p3', 'Rose “Old Captain”', 'south wall', 'planted 2021-04-11'], ['p4', 'Sage, blue', 'bed 1', 'planted 2023-05-06'], ...Array.from({ length: 44 }, (_, i) => [`t${i}`, `Tulip, row ${i + 1}`, `bed ${5 + i % 4}`, 'planted 2025-11-08'])] },
  { id: 'letters', name: 'Letters', said: { one: '{n} letter', other: '{n} letters' }, rows: [['l3', 'From Ines, about the iris', '', '2026-05-08'], ['l4', 'From the town, about the fence', '', '2026-02-17'], ['l5', 'From Rui, about the blue pots', '', '2025-08-30']] },
  { id: 'dates', name: 'Dates', said: { one: '{n} date', other: '{n} dates' }, rows: [['d1', 'Dividing the iris', 'pond', '2026-08-22'], ['d2', 'Cutting the roses', 'south wall', '2027-02-20'], ['d3', 'Open garden', 'gate', '2027-06-05']] },
];
const club = part => {
  finds.fill(part, {
    examples: ['iris', '"blue iris"'], filters: [{ id: 'where', name: 'Where', choices: [{ id: 'pond', name: 'Pond' }, { id: 'gate', name: 'Gate' }, { id: 'south wall', name: 'South wall' }] }],
    find(words, filters, limit) {
      const fits = finds.fits(words);
      return { groups: CLUB.map(({ rows, ...group }) => { const own = rows.filter(([, title, place]) => fits(`${title} ${place}`) && (!filters.where || filters.where.includes(place))), first = own.slice(0, limit); return { ...group, total: own.length, rows: first.map(([id, title, place, date]) => ({ id, title, place, date })) }; }) };
    },
  });
  finds.seek(part, 'iris');
};

const SOURCES = {
  s2: { name: 'letter of the painter', text: ['Dear Clara, the stairs are done, and I have paint on my shoes again.', '*The blue room I finished in May of 1911; the ceiling must wait until the plaster is dry.', 'They pay late, as always. Send the brushes.'] },
  s5: { name: 'bill of the workshop', text: ['To the house on the hill, for the year 1913:', '*Ceiling of the blue room, twelve days, two men, gold for the stars.', 'Paid in two parts.'] },
  s6: { name: 'plan of the house', text: ['Ground floor, drawn at one to fifty.', '*The room at the north side has the oldest floor: oak, laid before the walls were moved.'] },
};
const museum = part => cited.fill(part, {
  text: 'The blue room was painted in 1911 [2], and its ceiling two years later [2, 5].\n\nThe floor is older than both: it was there before the walls were moved [6]. Who laid it is not known; the one letter about it is lost [7].\n\nThe stars on the ceiling are real gold [5].',
  sources: [...Object.entries(SOURCES).map(([id, { name }]) => ({ n: id.slice(1), id, name })), { n: 7, id: 's7', name: 'letter of the carpenter', gone: true }],
  show(id, page) { page.append(...SOURCES[id].text.map(t => t[0] === '*' ? make('p', {}, make('mark', {}, t.slice(1))) : make('p', {}, t))); },
});

const WHO = ['Marta', 'Rui'], SAID = ['Wind from the west, four.', 'Two boats went by, both late.', 'Cleaned the glass.\nThe upper ring needs oil.', 'Fog since noon.', 'Nothing to say.', 'Oil for nine nights.', 'Rain. The stairs are wet again.', 'A letter came, for nobody here.'];
const LOG = Array.from({ length: 90 }, (_, i) => ({ when: new Date(Date.UTC(1931, 0, 1 + (i >> 1))).toISOString().slice(0, 10), who: WHO[i % 2], text: SAID[(i * 5 + (i >> 2)) % SAID.length] }));
LOG[42].text = 'Fog since noon.'; LOG[43].text = 'The horn is broken. I ring the bell by hand.\nOnce each minute, until it lifts.'; LOG[44].text = 'A boat came with the part.';
const lighthouse = part => lines.fill(part, { id: 43, lines(id, before, after) { const from = Math.max(0, id - before), to = Math.min(LOG.length, id + after + 1); return { before: LOG.slice(from, id), line: LOG[id], after: LOG.slice(id + 1, to), first: from === 0, last: to === LOG.length }; } });

const WORK = ['looks for: river maps, 1780 to 1820', 'reads: map 14', 'reads: map 9', 'looks for: the maker of map 14'], BROKEN = 2;
const librarian = part => {
  const answer = part.querySelector('[data-el="answer"]'), again = make('button', { type: 'button' }, 'Ask again');
  let late = 0;
  again.dataset.again = '';
  again.style.cssText = 'box-sizing:border-box;min-height:44px;padding:0 16px;margin-top:4px;cursor:pointer;touch-action:manipulation';
  const text = () => answer.replaceChildren(make('p', {}, 'Two maps of the river are here from those years. The better one is map 14: it has the old bridge, and the name of its maker is at the foot.'), make('p', {}, 'Map 9 is being repaired, so it could not be read.'), again);
  text();
  steps.fill(part, { steps: WORK.map((words, i) => i === BROKEN ? { text: words, failed: 'it is being repaired' } : words) });
  part.querySelector('[data-el="fold"]').open = true;
  again.onclick = () => {
    clearTimeout(late); steps.start(part); answer.replaceChildren(); part.querySelector('[data-el="stop"]').focus({ preventScroll: true });
    const next = i => { if (!part.isConnected || part.dataset.is !== 'work') return; if (i === WORK.length) { text(); return steps.done(part); } steps.step(part, WORK[i]); if (i === BROKEN) steps.failed(part, 'it is being repaired'); late = setTimeout(next, 1400, i + 1); };
    next(0);
  };
  part.addEventListener('partchange', e => { if (e.detail.phase === 'stop') { clearTimeout(late); answer.replaceChildren(make('p', {}, 'You stopped it.'), again); } });
};
const reading = { 'trail-reader': cookbook, 'find-all': club, 'cited-answer': museum, 'line-in-place': lighthouse, 'work-steps': librarian };
return { reading };
})();
const $board_book = (() => {
const glossary = $glossary;
const pictures = $picture_dictionary;
const film = $film;
const language = $language;

const TERMS = {
  stand: ['Stances', [['自然体', 'Shizentai', 'Natural posture'], ['結び立ち', 'Musubi dachi', 'Heels together, toes turned out'], ['前屈立ち', 'Zenkutsu dachi', 'Front stance, the weight on the front leg'], ['後屈立ち', 'Kokutsu dachi', 'Back stance, the weight on the rear leg'], ['騎馬立ち', 'Kiba dachi', 'Horse-riding stance'], ['四股立ち', 'Shiko dachi', 'Square stance, feet pointing outward'], ['猫足立ち', 'Neko ashi dachi', 'Cat stance: the front foot only touches'], ['三戦立ち', 'Sanchin dachi', 'Hourglass stance']]],
  punch: ['Punches', [['直突き', 'Choku tsuki', 'Straight punch'], ['順突き', 'Jun tsuki', 'Punch on the side of the front leg'], ['逆突き', 'Gyaku tsuki', 'Reverse punch, from the side of the rear leg'], ['刻み突き', 'Kizami tsuki', 'Short punch with the front hand'], ['裏拳', 'Uraken', 'Back of the fist'], ['肘', 'Hiji', 'Elbow']]],
  kick: ['Kicks', [['前蹴り', 'Mae geri', 'Front kick'], ['横蹴り', 'Yoko geri', 'Side kick'], ['回し蹴り', 'Mawashi geri', 'Round kick'], ['後ろ蹴り', 'Ushiro geri', 'Back kick'], ['三日月蹴り', 'Mikazuki geri', 'Crescent kick'], ['膝蹴り', 'Hiza geri', 'Knee kick'], ['足払い', 'Ashi barai', 'Foot sweep']]],
  block: ['Blocks', [['揚げ受け', 'Age uke', 'Rising block'], ['外受け', 'Soto uke', 'Outer block'], ['内受け', 'Uchi uke', 'Inner block'], ['下段払い', 'Gedan barai', 'Low sweep of the arm'], ['手刀受け', 'Shutō uke', 'Block with the edge of the hand']]],
  call: ['Commands', [['用意', 'Yōi', 'Be ready'], ['始め', 'Hajime', 'Begin'], ['止め', 'Yame', 'Stop'], ['礼', 'Rei', 'Bow'], ['構え', 'Kamae', 'Take your guard'], ['黙想', 'Mokusō', 'Eyes closed, quiet']]],
  count: ['Numbers', [['一', 'Ichi', 'One'], ['二', 'Ni', 'Two'], ['三', 'San', 'Three'], ['四', 'Shi, yon', 'Four'], ['五', 'Go', 'Five'], ['六', 'Roku', 'Six'], ['七', 'Shichi, nana', 'Seven'], ['八', 'Hachi', 'Eight'], ['九', 'Kyū', 'Nine'], ['十', 'Jū', 'Ten']]],
};
const terms = () => ({ lang: 'en', termLang: 'ja', readingLang: 'ja-Latn', groups: Object.entries(TERMS).map(([id, [name]]) => ({ id, name })), terms: Object.entries(TERMS).flatMap(([group, [, all]]) => all.map(([term, reading, meaning]) => ({ id: reading.toLowerCase().replace(/\W+/g, '-'), term, reading, meaning, group }))) });

const draw = body => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="384" height="384"><g fill="none" stroke="#111" stroke-width="7" stroke-linecap="square">${body}</g></svg>`)}`;
const bar = (x, y, h = 34) => `<path d="M${x} ${y}v${h}"/>`, cross = '<path d="m26 26 44 44m0-44-44 44"/>', wave = y => `<path d="M14 ${y}q8.5-11 17 0t17 0 17 0 17 0"/>`, stone = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#111" stroke="none"/>`;
const lamp = (x, y) => `<path d="M48 84V72" stroke-width="5"/><path d="M12 84h72" stroke-width="5"/><circle cx="${x}" cy="${y}" r="11" fill="#111" stroke="none"/><path d="M${x} ${y - 21}v3M${x} ${y + 18}v3M${x - 21} ${y}h3M${x + 18} ${y}h3" stroke-width="5"/>`;
const drop = '<path d="M48 16c14 19 21 29 21 40a21 21 0 0 1-42 0c0-11 7-21 21-40z"/>';
const SIGNS = {
  way: ['The way', [
    ['on', 'Straight on', 'You are on the trail. Go on.', 'One bar', [bar(48, 24, 48)]], ['left', 'Turn left', 'The trail turns left at the next tree.', 'Two bars, the upper one to the left', [bar(54, 50, 28) + bar(40, 16, 28)]], ['right', 'Turn right', 'The trail turns right at the next tree.', 'Two bars, the upper one to the right', [bar(42, 50, 28) + bar(56, 16, 28)]],
    ['wrong', 'Wrong way', 'Go back to the last mark.', 'A cross', [cross]], ['start', 'Start', 'The trail begins here.', 'Three bars that make a roof', [`${bar(48, 58, 20)}<path d="m22 44 20-24m12 0 20 24"/>`]], ['end', 'End', 'The trail ends here.', 'Three bars that make a cup', [`${bar(48, 18, 20)}<path d="m22 52 20 24m12 0 20-24"/>`]], ['fork', 'Two ways', 'Both ways meet again.', 'A bar that opens into two', ['<path d="M48 80V52L26 22m22 30 22-30"/>']],
  ]],
  stones: ['Stones', [
    ['pile', 'Pile of stones', 'The trail goes past this pile, on open ground.', 'Three stones, the large one below', [stone(48, 74, 30, 11) + stone(48, 51, 20, 10) + stone(48, 31, 12, 8)]], ['beside', 'Turn here', 'Turn to the side of the small stone.', 'A pile, and a small stone beside it', [stone(38, 72, 24, 12) + stone(38, 47, 15, 11) + stone(78, 77, 9, 7)]], ['ring', 'Fire place', 'You may make a fire in the ring, and only there.', 'A ring of stones', [Array.from({ length: 8 }, (_, i) => stone(48 + 28 * Math.cos(i * Math.PI / 4), 48 + 28 * Math.sin(i * Math.PI / 4), 8, 8)).join('')]], ['line', 'Do not cross', 'The ground behind it is weak.', 'Stones in a line', [stone(16, 50, 8, 9) + stone(37, 48, 9, 8) + stone(59, 50, 8, 9) + stone(80, 48, 9, 8)]],
  ]],
  water: ['Water', [
    ['drink', 'Water to drink', 'Clean, all year.', 'A drop', [drop]], ['boil', 'Boil it first', 'Do not drink it as it is.', 'A drop with a line through it', [`${drop}<path d="M20 78 76 22"/>`]], ['ford', 'Cross here', 'Not deeper than a knee.', 'Two waves and a bar', [`${wave(60)}${wave(78)}${bar(48, 14, 26)}`]], ['deep', 'Deep water', 'Take the bridge.', 'Three waves', [wave(30) + wave(50) + wave(70)]], ['tide', 'Tide', 'Under water twice a day.', 'A wave between two lines', [`<path d="M14 20h68M14 78h68"/>${wave(50)}`]],
  ]],
  lamp: ['Lamp at night', [
    ['well', 'All is well', 'Nobody has to come.', 'A lamp goes up', [lamp(48, 58), lamp(48, 26)]], ['come', 'Come here', 'Come to the lamp.', 'A lamp goes from side to side', [lamp(26, 36), lamp(70, 36)]], ['stay', 'Stay there', 'Wait. Somebody comes to you.', 'A lamp goes down', [lamp(48, 26), lamp(48, 58)]], ['help', 'Help', 'Get help and come back.', 'A lamp goes round', [lamp(26, 44), lamp(48, 26), lamp(70, 44)]],
  ]],
};
const signs = () => ({ lang: 'en', groups: Object.entries(SIGNS).map(([id, [name]]) => ({ id, name })), signs: Object.entries(SIGNS).flatMap(([group, [, all]]) => all.map(([id, name, meaning, looks, drawn]) => ({ id, name, meaning, looks, group, pictures: drawn.map(draw) }))) });

const BOAT = '<path d="M0 0h120l-22 34H22z" fill="#f4efe4"/><path d="M60-52 92 0H28z" fill="#fff"/><path d="M60-52V0H28z" fill="#d9d2c2"/>', SEA = '<path d="M-160 150q40-22 80 0t80 0 80 0 80 0 80 0 80 0 80 0V300H-160z" fill="#1f6f8b"/><path d="M-160 172q40-22 80 0t80 0 80 0 80 0 80 0 80 0 80 0V300H-160z" fill="#17566e"/>';
const picture = (more = '', css = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" width="640" height="360" preserveAspectRatio="xMidYMid slice">${css}<path d="M0 0h320v180H0z" fill="#9fd0dc"/><circle cx="252" cy="44" r="18" fill="#f3d27a"/><g class="boat" transform="translate(96 118)">${BOAT}</g><g class="sea">${SEA}</g>${more}</svg>`;
const MOVES = '<style>.boat{animation:sail 9s linear infinite}.sea{animation:roll 3s linear infinite}@keyframes sail{from{transform:translate(-130px,118px) rotate(-3deg)}25%{transform:translate(0,114px) rotate(3deg)}50%{transform:translate(100px,120px) rotate(-3deg)}75%{transform:translate(220px,114px) rotate(3deg)}to{transform:translate(330px,118px) rotate(-3deg)}}@keyframes roll{to{transform:translateX(80px)}}@media(prefers-reduced-motion:reduce){.boat,.sea{animation:none}.boat{transform:translate(96px,118px)}}</style>';
const boat = () => ({
  name: 'The paper boat', lang: 'en', host: 'films.example', page: 'https://films.example/paper-boat', length: '0:09', ratio: '16 / 9',
  src: `data:text/html,${encodeURIComponent(`<!doctype html><title>The paper boat</title><style>html,body{height:100%;margin:0;overflow:hidden}svg{display:block;width:100%;height:100%}</style>${picture('', MOVES)}`)}`,
  still: `data:image/svg+xml,${encodeURIComponent(picture())}`,
  text: 'One sheet, five folds. It floats for ten minutes, longer when you rub the foot with a candle.',
  steps: ['Fold the sheet in half, from the top down.', 'Fold both upper corners to the middle.', 'Fold the strips at the foot up, one on each side.', 'Open it from below, press it flat to a square.', 'Fold the lower points up, open it again, and pull the two tips apart.'],
});

const WALK = {
  en: { title: 'Out at low tide', lead: 'Four kilometres on the bed of the sea, and back before the water is.', a1: 'When', a2: 'Start two hours before low water. Turn round at low water, also when the end is near.', b1: 'What you wear', b2: 'Old shoes that hold. Mud takes a sandal and keeps it.', c1: 'The three rules', c2: 'Never alone. Never in fog. Never through a channel that is deeper than your knee.', d1: 'What you find', d2: 'Worms that make small heaps of sand, crabs that walk away with a bow, and a silence that rings.', e1: 'When the fog comes', e2: 'Stop. Look at the compass, not at your feet: feet walk in circles.', link: 'The times of the water' },
  pt: { title: 'Passeio na maré baixa', lead: 'Quatro quilómetros no fundo do mar, e de volta antes da água.', a1: 'Quando', a2: 'Comece duas horas antes da baixa-mar. Volte para trás na baixa-mar, mesmo quando o fim está perto.', b1: 'O que levar nos pés', b2: 'Sapatos velhos que segurem. A lama leva uma sandália e não a devolve.', c1: 'As três regras', c2: 'Nunca sozinho. Nunca com nevoeiro. Nunca por um canal mais fundo do que o joelho.', d1: 'O que encontra', d2: 'Minhocas que fazem montinhos de areia, caranguejos que se afastam com uma vénia, e um silêncio que se ouve.', e1: 'Quando vem o nevoeiro', e2: 'Pare. Olhe para a bússola e não para os pés: os pés andam em círculos.', link: 'As horas da maré' },
  de: { title: 'Hinaus bei Ebbe', lead: 'Vier Kilometer auf dem Meeresgrund, und zurück, bevor das Wasser es ist.', a1: 'Wann', a2: 'Zwei Stunden vor Niedrigwasser losgehen. Bei Niedrigwasser umkehren, auch wenn das Ziel nah ist.', b1: 'Was man trägt', b2: 'Alte Schuhe, die halten. Der Schlick nimmt eine Sandale und behält sie.', c1: 'Die drei Regeln', c2: 'Nie allein. Nie bei Nebel. Nie durch einen Priel, der tiefer ist als das Knie.', d1: 'Was man findet', d2: 'Würmer, die kleine Haufen aus Sand machen, Krebse, die sich mit einer Verbeugung entfernen, und eine Stille, die man hört.', e1: 'Wenn der Nebel kommt', e2: 'Stehen bleiben. Auf den Kompass schauen und nicht auf die Füße: Füße gehen im Kreis.', link: 'Die Zeiten des Wassers' },
};
const walk = () => ({ at: 'en', words: WALK, languages: [{ id: 'en', name: 'English', group: 'Language', said: 'The page is in English.' }, { id: 'pt', name: 'Português', group: 'Língua', said: 'A página está em português.' }, { id: 'de', name: 'Deutsch', group: 'Sprache', said: 'Die Seite ist auf Deutsch.' }] });
function write(part) {
  const page = part.querySelector('[data-el="page"]'), el = (tag, key) => { const e = document.createElement(tag); e.dataset.t = key; return e; };
  const link = el('a', 'link');
  link.href = '#tide';
  page.replaceChildren(el('h2', 'title'), el('p', 'lead'), ...['a', 'b', 'c', 'd', 'e'].flatMap(k => [el('h3', `${k}1`), el('p', `${k}2`)]), link);
  link.addEventListener('click', e => e.preventDefault());
}
const KINDS = { glossary, 'picture-dictionary': pictures, film, language };
function show(part) {
  const name = part.dataset.part;
  if (name === 'glossary') glossary.fill(part, terms());
  else if (name === 'picture-dictionary') pictures.fill(part, signs());
  else if (name === 'film') film.fill(part, boat());
  else { write(part); language.fill(part, walk()); }
}
return { terms, signs, boat, walk, write, KINDS, show };
})();
const $board_instruments = (() => {
const handpan = $handpan;
const pad = $touch_pad;
const dial = $dial;
const { level } = $meter;
const grid = $step_grid;
const queue = $queued_switch;
const sphere = $sphere;
const thread = $thread;
const swap = $sphere_swap;
const card = $picked_card;
const rail = $filter_rail;
const turns = $board_turns;
const cards = $task_cards;
const roles = $role_rows;
const facets = $facets;
const ladder = $ladder;
const trail = $trail_reader;
const finds = $find_all;
const cited = $cited_answer;
const lines = $line_in_place;
const steps = $work_steps;
const { mount } = $core;
const { beds, cardOf, diary, garden, kitchen, sectionsOf } = $board_data;
const { finder, listUnder, piano, pottery, week } = $board_tasks;
const { reading } = $board_reading;
const { after, cellsOf, dress, hosts, inSight, instruments, lock, needed, now, rested, starts, worn } = $board;
const book = $board_book;
const { glide, sound, struck, tone, turned, wake } = $board_sound;

const LOW = { strip: 100 }; // px: a part that is low has a low tile, as wide as the page
const places = [...document.querySelectorAll('#played, .played')], section = document.getElementById('instruments'), KINDS = { handpan, 'touch-pad': pad, 'harmony-pad': pad, dial, 'number-drag': dial, fader: dial, 'step-grid': grid, 'queued-switch': queue, sphere, thread, 'sphere-swap': swap, 'picked-card': card, 'filter-rail': rail, radar: turns, bloom: turns, strip: turns, 'task-cards': cards, 'role-rows': roles, facets, ladder, 'trail-reader': trail, 'find-all': finds, 'cited-answer': cited, 'line-in-place': lines, 'work-steps': steps }, FIRST = 'rose', DATA = new Map([[sphere, garden], [thread, diary], [swap, () => [beds(), kitchen()]], [card, () => cardOf(beds(), FIRST)], [rail, () => ({ sections: sectionsOf(beds()) })], [cards, week], [roles, piano], [facets, finder], [ladder, pottery], ...[trail, finds, cited, lines, steps].map(kind => [kind, null])]), filled = new WeakSet();
Object.assign(KINDS, book.KINDS);
const reads = name => name in book.KINDS;
const placeOf = name => places.find(place => place.querySelector(`:scope > [slot="${name}"]`)), names = places.flatMap(place => [...place.querySelectorAll(':scope > .played-cap')].map(cap => cap.slot)).filter(name => KINDS[name] && instruments.bare[name]), boxes = {};
for (const place of places) place.attachShadow({ mode: 'open' });
for (const name of ['radar', 'bloom']) if (instruments.bare[name]) instruments.bare[name] = instruments.bare[name].replace('data-part=', 'data-swipe="page" data-part=');
const draw = (cell, look) => {
  const name = cell.dataset.cell, own = globalThis.switchboardLooks?.[look]?.[name], part = cell.querySelector('[data-part]'), kind = KINDS[name];
  if (reads(name)) { if (!filled.has(part)) { filled.add(part); book.show(part); } return; }
  const inner = kind === swap ? [...part.querySelectorAll('[data-part="sphere"]')] : null;
  if (DATA.has(kind) && !filled.has(part)) { filled.add(part); if (cell.closest('[data-copy]')) for (const ball of inner ?? [part]) ball.dataset.turn = 'off'; if (kind === facets) listUnder(part); if (kind === cards) part.dataset.scroll = ''; const data = reading[name] ? null : DATA.get(kind)(); if (reading[name]) reading[name](part); else if (inner) inner.forEach((ball, i) => sphere.fill(ball, data[i])); else kind.fill(part, data); }
  if (own) for (const one of inner ?? [part]) (inner ? sphere : kind).wear(one, own);
  else if (kind.wear) for (const one of inner ?? [part]) (inner ? sphere : kind).wear(one, null);
};
const AT_ONCE = new CSSStyleSheet();
AT_ONCE.replaceSync(':host { transition: none !important; }');
const YEARS = new CSSStyleSheet();
YEARS.replaceSync('[data-part="thread"] [data-el="years"]:not(:focus-within):has(> [data-view="in"]) > [data-view="out"] { content-visibility: hidden !important; }');
const partly = new WeakMap(); // root -> [the sheets that it wears in the frame of a change, all of them]
function cut(root, sheets, seen = false) {
  const few = seen ? needed(sheets, [root]) : sheets;
  partly.set(root, [few, sheets]);
  root.adoptedStyleSheets = [...few, ...root.querySelector('[data-part="thread"]') && !root.activeElement?.closest('[data-el="years"]') ? [YEARS] : [], AT_ONCE];
  requestAnimationFrame(() => setTimeout(() => setTimeout(() => { if (!root.adoptedStyleSheets.includes(AT_ONCE)) return; const [few, all] = partly.get(root); root.adoptedStyleSheets = [...all, ...root.adoptedStyleSheets.filter(s => s !== AT_ONCE && s !== YEARS && !few.includes(s))]; })));
}
let roots = 0;
const quiet = new WeakMap();
function show(part, at) { const meter = part.querySelector('[data-part="meter"]'); if (!meter) return; clearTimeout(quiet.get(meter)); level(meter, at); quiet.set(meter, setTimeout(level, 400, meter, 0)); }
const STEP = 240, STEPS = 8, BARS = 2, VOICES = [38, 53, 74], going = new Map(); // ms; steps in a bar; the note of each row; root -> how many steps are left
let at = 0, clock = 0;
function tick() {
  at = (at + 1) % STEPS;
  for (const [root, left] of going) {
    const part = root.querySelector('[data-part]');
    if (!left || !part?.isConnected) { going.delete(root); continue; }
    going.set(root, left - 1);
    if (part.dataset.part === 'queued-switch') { if (!at) queue.bar(part); continue; }
    grid.now(part, at);
    part.querySelectorAll('[data-el="row"]').forEach((row, i) => { if (row.querySelectorAll('[data-el="step"]')[at].ariaPressed === 'true') tone(VOICES[i], 0.5); });
  }
  if (!going.size) { clearInterval(clock); clock = 0; }
}
function go(root) { going.set(root, STEPS * BARS); clock ||= setInterval(tick, STEP); }
function deal(part, { phase, id }) { if (phase === 'go') card.show(part, cardOf(beds(), id)); else if (phase === 'back') setTimeout(() => { if (part.isConnected && card.shown(part) === null) card.fill(part, cardOf(beds(), FIRST)); }, 1500); }
const listen = at => { const id = ++roots; for (const cell of at.querySelectorAll('[data-cell="strip"]')) cell.addEventListener('pointerdown', () => turns.go(cell.querySelector('[data-part]'))); at.addEventListener('partchange', e => { if (e.target.dataset.part === 'picked-card') return deal(e.target, e.detail); if (reads(e.target.closest('[data-cell]').dataset.cell) || DATA.has(KINDS[e.target.closest('[data-cell]').dataset.cell])) return; if (KINDS[e.target.closest('[data-cell]').dataset.cell] === turns) turns.touched(e.target, e.detail); else if ([grid, queue].includes(KINDS[e.target.closest('[data-cell]').dataset.cell])) { if (e.detail.phase !== 'turn') go(at); } else if (e.detail.strength) struck(e.detail); else if (e.detail.phase) glide(`${id} ${e.target.closest('[data-cell]').dataset.cell}`, e.detail); else if (KINDS[e.target.closest('[data-cell]').dataset.cell] === dial) { turned(e.target.dataset.form, e.detail); show(e.target, e.detail.at); } }); };
const cellOf = name => boxes[name]?.shadowRoot.querySelector('[data-cell]');
const isPlayed = name => names.includes(name);
const tileOf = name => boxes[name]?.parentElement;

if (names.length) {
  const FULL = new CSSStyleSheet();
  FULL.replaceSync('[data-cell] { height: 100%; }');
  const OWN = new CSSStyleSheet();
  OWN.replaceSync(':host { --ground: initial; --plate: initial; --bar: initial; --text: initial; --quiet: initial; --edge: initial; }');
  const SMALL = ['dial', 'fader', 'number-drag'], share = SMALL.every(name => names.includes(name)) && getComputedStyle(placeOf('dial')).getPropertyValue('--trio').trim() === '1', trio = document.createElement('div');
  trio.style.cssText = 'display:grid;grid-template:minmax(0,1fr) 174px/repeat(2,minmax(0,1fr));gap:16px 10px;height:470px;min-width:0';
  for (const name of names) {
    const small = share && SMALL.includes(name), item = document.createElement('div'), box = document.createElement('div'), cell = document.createElement('div'), slot = document.createElement('slot');
    item.style.cssText = 'scroll-margin-top:64px;display:grid;grid-template:minmax(0,1fr) 24px/minmax(0,1fr);gap:6px;min-width:0;contain:strict;content-visibility:auto;' + (small ? name === 'number-drag' ? 'grid-column:1/-1' : '' : LOW[name] ? `height:${LOW[name] + 30}px;grid-column:1/-1` : 'height:calc(var(--tile) + 30px)');
    cell.dataset.cell = slot.name = name;
    cell.innerHTML = instruments.bare[name];
    box.attachShadow({ mode: 'open' }).append(cell);
    item.append(box, slot);
    const root = placeOf(name).shadowRoot;
    if (small && !trio.isConnected) root.append(trio);
    (small ? trio : root).append(item);
    boxes[name] = box;
  }
  turns.begin(Object.values(boxes).flatMap(box => [...box.shadowRoot.querySelectorAll('[data-part="radar"], [data-part="bloom"], [data-part="strip"]')]));
  const all = Object.values(boxes), cells = all.flatMap(box => cellsOf(box.shadowRoot).map(one => ({ ...one, box })));
  hosts.push(() => all);
  let near = false, stale = true, struckAt = -Infinity;
  const inView = new Set();
  const put = (one, seen) => {
    one.cell.style.contentVisibility = '';
    one.box.dataset.mode = now.mode;
    if (one.on !== now.theme) {
      const at = one.box.shadowRoot, focus = at.activeElement;
      cut(at, [OWN, ...worn(now.theme, one.part), FULL], seen); one.stop?.(); one.box.dataset.seed = now.seed; dress(one, now.theme); one.stop = starts(at, now.theme); one.on = now.theme;
      if (focus && at.activeElement !== focus) focus.focus({ preventScroll: true });
    }
    draw(one.cell, now.theme);
  };
  const calm = rested(() => { for (const one of cells) { one.cell.style.contentVisibility = ''; one.box.dataset.mode = now.mode; } if (!stale) for (const one of cells) if (worn(now.theme, one.part) && !inView.has(one.box)) put(one); });
  const show = () => {
    if (!near) { stale = true; return; }
    stale = false;
    const drawn = cells.filter(one => worn(now.theme, one.part));
    for (const place of places) place.dataset.mode = now.mode; // a tile gets its mode with its look: one that waits keeps both
    if (drawn.some(one => one.on !== now.theme) && performance.now() - struckAt < 5000) for (const box of all) for (const a of box.shadowRoot.getAnimations()) a.cancel();
    for (const one of cells) one.box.parentElement.style.display = drawn.includes(one) ? 'grid' : 'none';
    if (section) section.hidden = !drawn.length;
    else for (const place of places) {
      const none = !drawn.some(one => placeOf(one.part) === place), name = document.getElementById(place.slot.replace('played-', 'group-'));
      place.hidden = none;
      if ('boardPlay' in name.dataset) name.hidden = none; // the group has nothing else
    }
    for (const one of drawn) if (inView.has(one.box)) put(one, true); else if (!one.box.shadowRoot.activeElement) one.cell.style.contentVisibility = 'hidden';
    calm();
  };
  const meet = list => { for (const { target, isIntersecting } of list) if (!isIntersecting) inView.delete(target); else { inView.add(target); const one = cells.find(c => c.box === target); one.cell.style.contentVisibility = ''; if (!stale && (one.on !== now.theme || one.box.dataset.mode !== now.mode) && worn(now.theme, one.part)) put(one); } };
  inSight(all, meet);
  after.push(show);
  const close = new Set(), coming = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) if (isIntersecting || target.hidden) close.add(target); else close.delete(target); near = close.size > 0; if (near && stale) show(); }, { rootMargin: '60% 0px' });
  for (const place of section ? [section] : places) coming.observe(place);
  const coloured = new IntersectionObserver(list => { for (const { target, isIntersecting } of list) if (isIntersecting && !stale) for (const one of cells) if (one.on === now.theme && placeOf(one.part) === target) draw(one.cell, now.theme); });
  for (const place of places) coloured.observe(place);
  for (const box of all) { mount(box.shadowRoot); listen(box.shadowRoot); lock(box.shadowRoot); }
  for (const place of places) place.shadowRoot.addEventListener('partchange', () => { struckAt = performance.now(); });
  const buttons = document.querySelectorAll('#sound, .sound');
  for (const button of buttons) button.addEventListener('click', () => { const on = sound(!sound()); for (const one of buttons) one.setAttribute('aria-pressed', on); });
  for (const type of ['pointerup', 'keydown']) addEventListener(type, wake, true);
}
return { draw, cut, listen, cellOf, isPlayed, tileOf };
})();
const $page = (() => {
const { isSeen, mount } = $core;

const KEY = Symbol.for('toolkit.lib.roots');
if (!globalThis[KEY]?.has(document)) mount(document); // the board did it already where there is one

const onward = () => { const to = location.hash.length > 1 && document.getElementById(location.hash.slice(1)); if (to && 'moved' in to.dataset) location.replace(to.href); };
onward();
addEventListener('hashchange', onward);

const make = (tag, more = {}, ...inside) => { const el = Object.assign(document.createElement(tag), more); el.append(...inside); return el; };

const heard = make('p', { className: 'hush', role: 'status' });
document.body.append(heard);
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* no permission, or no https */ }
  const box = make('textarea', { value: text, className: 'hush' });
  document.body.append(box);
  box.select();
  const done = document.execCommand('copy');
  box.remove();
  return done;
}
document.addEventListener('click', async e => {
  const button = e.target.closest('.copy');
  if (!button) return;
  const { of } = button.dataset, here = (of ? document.querySelector(`.example iframe[src$="/${of}"]`)?.closest('.example') : button.closest('figure'))?.querySelector('pre code');
  const code = here?.textContent ?? await fetch(`${button.dataset.from}.json`).then(r => r.json()).then(part => part.examples.find(e => e.page.endsWith(`/${of}`)).code, () => '');
  const text = of ? [...document.querySelectorAll('.code code')].find(c => c.textContent.includes('<!-- the example -->')).textContent.replace('<!-- the example -->', () => code) : code;
  const done = !!code && await copy(text), word = button.dataset.word ??= button.textContent;
  button.focus();
  button.textContent = heard.textContent = done ? 'Copied' : 'Select it';
  if (!done && here) getSelection().selectAllChildren(here);
  setTimeout(() => { button.textContent = word; heard.textContent = ''; }, 2000);
});
document.addEventListener('click', e => {
  const more = e.target.closest('.more');
  if (more) { const open = more.getAttribute('aria-expanded') !== 'true'; more.setAttribute('aria-expanded', open); more.dataset.word ??= more.textContent; more.textContent = open ? 'Show less' : more.dataset.word; }
});

const allLooks = document.getElementById('all-looks'), themes = document.getElementById('themes');
allLooks?.addEventListener('click', () => { const open = allLooks.getAttribute('aria-expanded') !== 'true'; allLooks.setAttribute('aria-expanded', open); allLooks.dataset.word ??= allLooks.textContent; allLooks.textContent = open ? 'One row' : allLooks.dataset.word; });
if (themes) { const edges = () => { themes.toggleAttribute('data-before', themes.scrollLeft > 2); themes.toggleAttribute('data-after', themes.scrollLeft + themes.clientWidth < themes.scrollWidth - 2); }; themes.addEventListener('scroll', edges, { passive: true }); new ResizeObserver(edges).observe(themes); }
const forms = document.querySelector('.forms'), tiles = document.getElementById('played');
if (forms) {
  const names = [...forms.children].map(item => item.value), first = document.querySelector('.copy.form');
  const follow = () => { const on = forms.querySelector('[aria-checked="true"]'); if (!first) return; first.hidden = !on?.dataset.of; if (on?.dataset.of) Object.assign(first.dataset, { of: on.dataset.of, from: on.dataset.from }); };
  new MutationObserver(follow).observe(forms, { subtree: true, attributeFilter: ['aria-checked'] });
  follow();
  forms.addEventListener('partchange', e => tiles.scrollTo({ left: names.indexOf(e.detail.value) * (tiles.clientWidth + 12), behavior: 'instant' }));
  tiles.addEventListener('scroll', () => { const at = Math.round(tiles.scrollLeft / (tiles.clientWidth + 12)); [...forms.children].forEach((item, i) => { if (item.getAttribute('aria-checked') !== String(i === at)) item.setAttribute('aria-checked', i === at); }); }, { passive: true });
}

const find = document.getElementById('find'), query = document.getElementById('query');
let came = 'ready' in find.dataset;
const bring = () => {
  if (came || 'ready' in find.dataset) return;
  came = true;
  document.head.append(make('script', { src: `${find.dataset.from}js/find.js`, onerror() { this.remove(); came = false; find.dataset.open = ''; document.getElementById('found-now').textContent = 'The search did not load. Type again.'; } }));
};
query.addEventListener('focus', bring);
query.addEventListener('input', bring);
find.addEventListener('submit', e => { e.preventDefault(); if (!('ready' in find.dataset)) find.dataset.waits = 'go'; });
query.addEventListener('keydown', e => { if (e.key === 'ArrowDown' && !('ready' in find.dataset)) { e.preventDefault(); find.dataset.waits = 'open'; } });
document.addEventListener('keydown', e => {
  if (e.key !== '/' || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.composedPath()[0].closest?.('input, textarea, select, [contenteditable], [role="textbox"], dialog[open]')) return;
  e.preventDefault();
  query.focus();
  query.select();
});
if (document.activeElement === query) bring();

const menu = document.querySelector('.side'), own = menu?.querySelector('[aria-current="page"]'), marks = [...document.querySelectorAll('.side a[href^="#"]')];
const keep = (id, open) => { try { sessionStorage.setItem('library menu', JSON.stringify({ ...JSON.parse(sessionStorage.getItem('library menu')), [id]: open })); } catch { /* private: it stays for this page */ } };
menu?.addEventListener('partchange', e => { if (e.target.dataset.el === 'body') keep(e.target.id, e.detail.open); });
menu?.addEventListener('click', e => {
  const link = e.target.closest('a[data-el="link"]');
  if (!link || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  if (link !== own) return keep(`places-${link.pathname.split('/').at(-1).replace('.html', '')}`, true);
  if (!own.hasAttribute('aria-controls')) return;
  e.preventDefault();
  e.stopPropagation();
  const open = own.getAttribute('aria-expanded') !== 'true';
  own.setAttribute('aria-expanded', open);
  keep(own.getAttribute('aria-controls'), open);
});
own?.addEventListener('keydown', e => { if (e.key === ' ' && own.hasAttribute('aria-controls')) { e.preventDefault(); if (!e.repeat) own.click(); } });
if (own && !menu.hasAttribute('popover')) {
  const now = [...menu.querySelectorAll('[data-el="head"][aria-current]'), own].findLast(isSeen);
  if (now) menu.scrollTop += now.getBoundingClientRect().top - menu.getBoundingClientRect().top - menu.clientHeight / 3;
  const name = menu.querySelector('h2'), foot = menu.getBoundingClientRect().top + name.offsetHeight + parseFloat(getComputedStyle(name).top), half = [...menu.querySelectorAll('a')].filter(isSeen).map(a => a.getBoundingClientRect()).find(r => r.top <= foot && r.bottom > foot);
  if (half && menu.scrollTop) menu.scrollTop += half.top - foot + 6;
}
if (marks.length) {
  const at = [...new Set(marks.map(a => a.hash.slice(1)))].map(id => document.getElementById(id));
  let wait = 0;
  const look = () => { wait = 0; const now = at.findLast(h => h.getBoundingClientRect().top < innerHeight / 3); for (const a of marks) a.toggleAttribute('data-now', !!now && a.hash === `#${now.id}`); };
  addEventListener('scroll', () => { wait ||= requestAnimationFrame(look); }, { passive: true });
  look();
}

for (const a of document.querySelectorAll('.files a')) a.download = '';

const frames = [...document.querySelectorAll('.live iframe')];
const left = (frame, to) => { frame.closest('figure').querySelector('.left').textContent = to; };
addEventListener('message', e => {
  const frame = frames.find(f => f.contentWindow === e.source), { high, to } = e.data?.example ?? {};
  if (!frame) return;
  if (high) frame.height = Math.max(high, 48);
  if (to) left(frame, `It left the page for ${to}`);
});
for (const frame of frames) {
  const src = frame.getAttribute('src');
  let loads = 0;
  frame.addEventListener('load', () => { if ((loads += 1) % 2 === 0) { left(frame, 'It left the page'); frame.src = src; } });
}
return {  };
})();
}
