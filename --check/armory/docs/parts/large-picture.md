[Reading and media](../components.md#reading-and-media)

# Large picture

(In progress)

A small picture that opens over the whole page, where one comes nearer, turns it and goes to the next.

It works, but not each theme draws it yet.

## The component

### Pictures of a delivery

**Good.** One reads the small print with + and the arrows, and a scan on its side is turned with R.

large-picture.delivery.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/large-picture.css">
<style>[data-el="pictures"] { gap: 12px; } [data-el="view"] { border: 0; padding: 0; background: #fff; color: #111; } [data-el="head"], [data-el="foot"] { gap: 12px; padding: 12px 16px; } button { min-width: 44px; min-height: 44px; font: inherit; } button[data-sign]::before { content: var(--sign); } [data-sign="cross"] { --sign: "×"; } [data-sign="before"] { --sign: "←"; } [data-sign="after"] { --sign: "→"; } [data-sign="minus"] { --sign: "−"; } [data-sign="plus"] { --sign: "+"; } [data-sign="turn"] { --sign: "↻"; } [data-el="map"] { border: 1px solid; background: #fff; } [data-el="seen"] { border: 2px solid #c00; }</style>

<div data-part="large-picture" data-el="large-picture" id="pictures">
<ul data-el="pictures" role="list" aria-label="Pictures of this order"><li><a data-el="enlarge" id="yard" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1600' height='1200' viewBox='0 0 1600 1200' font-family='Arial, sans-serif' fill='%2316161a'%3E%3Cpath fill='%23e9e6dc' d='M0 0h1600v1200H0z'/%3E%3Cpath fill='%23c9c4b4' d='M0 860h1600v340H0z'/%3E%3Cpath fill='%23fff' stroke='%2316161a' stroke-width='6' d='M160 160h820v560H160z'/%3E%3Cpath fill='%23fff' stroke='%2316161a' stroke-width='6' d='M980 360h380v360H980z'/%3E%3Cpath stroke='%2316161a' stroke-width='6' d='M560 160v300M560 580v140' fill='none'/%3E%3Cpath fill='%23d8433f' d='M1100 714h120v14h-120z'/%3E%3Cpath fill='%237a8a6a' d='M260 940h300v130H260z'/%3E%3Cpath fill='%2316161a' d='M1180 760v90l-22-22-10 10 40 40 40-40-10-10-22 22v-90z'/%3E%3Ctext x='220' y='230' font-size='34' %3EOvens%3C/text%3E%3Ctext x='620' y='230' font-size='34' %3ECounter%3C/text%3E%3Ctext x='1020' y='430' font-size='34' %3EStore%3C/text%3E%3Ctext x='300' y='1016' font-size='30' fill='%23fff'%3EVan%3C/text%3E%3Ctext x='1060' y='694' font-size='17' %3EBack door, code at the bell%3C/text%3E%3Ctext x='1240' y='834' font-size='17' %3EFrom five on%3C/text%3E%3Ctext x='60' y='1150' font-size='17' %3EYard of the bakery, seen from above. One step is one metre.%3C/text%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1600' height='1200' viewBox='0 0 1600 1200' font-family='Arial, sans-serif' fill='%2316161a'%3E%3Cpath fill='%23e9e6dc' d='M0 0h1600v1200H0z'/%3E%3Cpath fill='%23c9c4b4' d='M0 860h1600v340H0z'/%3E%3Cpath fill='%23fff' stroke='%2316161a' stroke-width='6' d='M160 160h820v560H160z'/%3E%3Cpath fill='%23fff' stroke='%2316161a' stroke-width='6' d='M980 360h380v360H980z'/%3E%3Cpath stroke='%2316161a' stroke-width='6' d='M560 160v300M560 580v140' fill='none'/%3E%3Cpath fill='%23d8433f' d='M1100 714h120v14h-120z'/%3E%3Cpath fill='%237a8a6a' d='M260 940h300v130H260z'/%3E%3Cpath fill='%2316161a' d='M1180 760v90l-22-22-10 10 40 40 40-40-10-10-22 22v-90z'/%3E%3Ctext x='220' y='230' font-size='34' %3EOvens%3C/text%3E%3Ctext x='620' y='230' font-size='34' %3ECounter%3C/text%3E%3Ctext x='1020' y='430' font-size='34' %3EStore%3C/text%3E%3Ctext x='300' y='1016' font-size='30' fill='%23fff'%3EVan%3C/text%3E%3Ctext x='1060' y='694' font-size='17' %3EBack door, code at the bell%3C/text%3E%3Ctext x='1240' y='834' font-size='17' %3EFrom five on%3C/text%3E%3Ctext x='60' y='1150' font-size='17' %3EYard of the bakery, seen from above. One step is one metre.%3C/text%3E%3C/svg%3E" alt="The way to the back door" width="1600" height="1200"></a></li><li><a data-el="enlarge" id="label" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='1200' viewBox='0 0 900 1200' font-family='Arial, sans-serif' fill='%2316161a'%3E%3Cpath fill='%23b98a55' d='M0 0h900v1200H0z'/%3E%3Cpath fill='%23a2773f' d='M0 0h900v90H0zM0 1110h900v90H0z'/%3E%3Cpath fill='%23fff' d='M150 210h600v780H150z'/%3E%3Cpath fill='%2316161a' d='M150 210h600v110H150z'/%3E%3Ctext x='190' y='284' font-size='46' fill='%23fff'%3EOrder 1042%3C/text%3E%3Ctext x='190' y='400' font-size='34' %3EMill Bakery%3C/text%3E%3Ctext x='190' y='440' font-size='20' %3EBack door, before six%3C/text%3E%3Ctext x='210' y='540' font-size='24' %3ERye, 1 kg%3C/text%3E%3Ctext x='690' y='540' font-size='24' text-anchor='end'%3E24%3C/text%3E%3Ctext x='210' y='586' font-size='24' %3ESpelt, 750 g%3C/text%3E%3Ctext x='690' y='586' font-size='24' text-anchor='end'%3E12%3C/text%3E%3Ctext x='210' y='632' font-size='24' %3ERolls with seeds%3C/text%3E%3Ctext x='690' y='632' font-size='24' text-anchor='end'%3E80%3C/text%3E%3Ctext x='210' y='678' font-size='24' %3EButter, 250 g%3C/text%3E%3Ctext x='690' y='678' font-size='24' text-anchor='end'%3E10%3C/text%3E%3Cpath stroke='%2316161a' stroke-width='2' d='M190 740h520'/%3E%3Ctext x='190' y='790' font-size='15' %3EPacked at 04:10. Keep the rye dry, it is cut on the day after.%3C/text%3E%3Cpath d='M190 840h3v90h-3z'/%3E%3Cpath d='M203 840h10v90h-10z'/%3E%3Cpath d='M216 840h9v90h-9z'/%3E%3Cpath d='M229 840h8v90h-8z'/%3E%3Cpath d='M242 840h7v90h-7z'/%3E%3Cpath d='M255 840h6v90h-6z'/%3E%3Cpath d='M268 840h5v90h-5z'/%3E%3Cpath d='M281 840h4v90h-4z'/%3E%3Cpath d='M294 840h3v90h-3z'/%3E%3Cpath d='M307 840h10v90h-10z'/%3E%3Cpath d='M320 840h9v90h-9z'/%3E%3Cpath d='M333 840h8v90h-8z'/%3E%3Cpath d='M346 840h7v90h-7z'/%3E%3Cpath d='M359 840h6v90h-6z'/%3E%3Cpath d='M372 840h5v90h-5z'/%3E%3Cpath d='M385 840h4v90h-4z'/%3E%3Cpath d='M398 840h3v90h-3z'/%3E%3Cpath d='M411 840h10v90h-10z'/%3E%3Cpath d='M424 840h9v90h-9z'/%3E%3Cpath d='M437 840h8v90h-8z'/%3E%3Cpath d='M450 840h7v90h-7z'/%3E%3Cpath d='M463 840h6v90h-6z'/%3E%3Cpath d='M476 840h5v90h-5z'/%3E%3Cpath d='M489 840h4v90h-4z'/%3E%3Cpath d='M502 840h3v90h-3z'/%3E%3Cpath d='M515 840h10v90h-10z'/%3E%3Cpath d='M528 840h9v90h-9z'/%3E%3Cpath d='M541 840h8v90h-8z'/%3E%3Cpath d='M554 840h7v90h-7z'/%3E%3Cpath d='M567 840h6v90h-6z'/%3E%3Cpath d='M580 840h5v90h-5z'/%3E%3Cpath d='M593 840h4v90h-4z'/%3E%3Cpath d='M606 840h3v90h-3z'/%3E%3Cpath d='M619 840h10v90h-10z'/%3E%3Cpath d='M632 840h9v90h-9z'/%3E%3Cpath d='M645 840h8v90h-8z'/%3E%3Cpath d='M658 840h7v90h-7z'/%3E%3Cpath d='M671 840h6v90h-6z'/%3E%3Cpath d='M684 840h5v90h-5z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='900' height='1200' viewBox='0 0 900 1200' font-family='Arial, sans-serif' fill='%2316161a'%3E%3Cpath fill='%23b98a55' d='M0 0h900v1200H0z'/%3E%3Cpath fill='%23a2773f' d='M0 0h900v90H0zM0 1110h900v90H0z'/%3E%3Cpath fill='%23fff' d='M150 210h600v780H150z'/%3E%3Cpath fill='%2316161a' d='M150 210h600v110H150z'/%3E%3Ctext x='190' y='284' font-size='46' fill='%23fff'%3EOrder 1042%3C/text%3E%3Ctext x='190' y='400' font-size='34' %3EMill Bakery%3C/text%3E%3Ctext x='190' y='440' font-size='20' %3EBack door, before six%3C/text%3E%3Ctext x='210' y='540' font-size='24' %3ERye, 1 kg%3C/text%3E%3Ctext x='690' y='540' font-size='24' text-anchor='end'%3E24%3C/text%3E%3Ctext x='210' y='586' font-size='24' %3ESpelt, 750 g%3C/text%3E%3Ctext x='690' y='586' font-size='24' text-anchor='end'%3E12%3C/text%3E%3Ctext x='210' y='632' font-size='24' %3ERolls with seeds%3C/text%3E%3Ctext x='690' y='632' font-size='24' text-anchor='end'%3E80%3C/text%3E%3Ctext x='210' y='678' font-size='24' %3EButter, 250 g%3C/text%3E%3Ctext x='690' y='678' font-size='24' text-anchor='end'%3E10%3C/text%3E%3Cpath stroke='%2316161a' stroke-width='2' d='M190 740h520'/%3E%3Ctext x='190' y='790' font-size='15' %3EPacked at 04:10. Keep the rye dry, it is cut on the day after.%3C/text%3E%3Cpath d='M190 840h3v90h-3z'/%3E%3Cpath d='M203 840h10v90h-10z'/%3E%3Cpath d='M216 840h9v90h-9z'/%3E%3Cpath d='M229 840h8v90h-8z'/%3E%3Cpath d='M242 840h7v90h-7z'/%3E%3Cpath d='M255 840h6v90h-6z'/%3E%3Cpath d='M268 840h5v90h-5z'/%3E%3Cpath d='M281 840h4v90h-4z'/%3E%3Cpath d='M294 840h3v90h-3z'/%3E%3Cpath d='M307 840h10v90h-10z'/%3E%3Cpath d='M320 840h9v90h-9z'/%3E%3Cpath d='M333 840h8v90h-8z'/%3E%3Cpath d='M346 840h7v90h-7z'/%3E%3Cpath d='M359 840h6v90h-6z'/%3E%3Cpath d='M372 840h5v90h-5z'/%3E%3Cpath d='M385 840h4v90h-4z'/%3E%3Cpath d='M398 840h3v90h-3z'/%3E%3Cpath d='M411 840h10v90h-10z'/%3E%3Cpath d='M424 840h9v90h-9z'/%3E%3Cpath d='M437 840h8v90h-8z'/%3E%3Cpath d='M450 840h7v90h-7z'/%3E%3Cpath d='M463 840h6v90h-6z'/%3E%3Cpath d='M476 840h5v90h-5z'/%3E%3Cpath d='M489 840h4v90h-4z'/%3E%3Cpath d='M502 840h3v90h-3z'/%3E%3Cpath d='M515 840h10v90h-10z'/%3E%3Cpath d='M528 840h9v90h-9z'/%3E%3Cpath d='M541 840h8v90h-8z'/%3E%3Cpath d='M554 840h7v90h-7z'/%3E%3Cpath d='M567 840h6v90h-6z'/%3E%3Cpath d='M580 840h5v90h-5z'/%3E%3Cpath d='M593 840h4v90h-4z'/%3E%3Cpath d='M606 840h3v90h-3z'/%3E%3Cpath d='M619 840h10v90h-10z'/%3E%3Cpath d='M632 840h9v90h-9z'/%3E%3Cpath d='M645 840h8v90h-8z'/%3E%3Cpath d='M658 840h7v90h-7z'/%3E%3Cpath d='M671 840h6v90h-6z'/%3E%3Cpath d='M684 840h5v90h-5z'/%3E%3C/svg%3E" alt="The label on the crate" width="900" height="1200"></a></li><li><a data-el="enlarge" id="rolls" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1600' height='1200' viewBox='0 0 1600 1200' font-family='Arial, sans-serif' fill='%2316161a'%3E%3Cpath fill='%232c2620' d='M0 0h1600v1200H0z'/%3E%3Cpath fill='%23c98f4e' d='M170 330a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M260 290l40 120M340 280l40 120'/%3E%3Cpath fill='%23b97b3b' d='M630 330a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M720 290l40 120M800 280l40 120'/%3E%3Cpath fill='%23d3a05f' d='M1090 330a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M1180 290l40 120M1260 280l40 120'/%3E%3Cpath fill='%23b97b3b' d='M170 640a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M260 600l40 120M340 590l40 120'/%3E%3Cpath fill='%23d3a05f' d='M630 640a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M720 600l40 120M800 590l40 120'/%3E%3Cpath fill='%23a86a2f' d='M1090 640a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M1180 600l40 120M1260 590l40 120'/%3E%3Cpath fill='%23d3a05f' d='M170 950a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M260 910l40 120M340 900l40 120'/%3E%3Cpath fill='%23a86a2f' d='M630 950a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M720 910l40 120M800 900l40 120'/%3E%3Cpath fill='%23c98f4e' d='M1090 950a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M1180 910l40 120M1260 900l40 120'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1600' height='1200' viewBox='0 0 1600 1200' font-family='Arial, sans-serif' fill='%2316161a'%3E%3Cpath fill='%232c2620' d='M0 0h1600v1200H0z'/%3E%3Cpath fill='%23c98f4e' d='M170 330a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M260 290l40 120M340 280l40 120'/%3E%3Cpath fill='%23b97b3b' d='M630 330a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M720 290l40 120M800 280l40 120'/%3E%3Cpath fill='%23d3a05f' d='M1090 330a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M1180 290l40 120M1260 280l40 120'/%3E%3Cpath fill='%23b97b3b' d='M170 640a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M260 600l40 120M340 590l40 120'/%3E%3Cpath fill='%23d3a05f' d='M630 640a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M720 600l40 120M800 590l40 120'/%3E%3Cpath fill='%23a86a2f' d='M1090 640a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M1180 600l40 120M1260 590l40 120'/%3E%3Cpath fill='%23d3a05f' d='M170 950a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M260 910l40 120M340 900l40 120'/%3E%3Cpath fill='%23a86a2f' d='M630 950a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M720 910l40 120M800 900l40 120'/%3E%3Cpath fill='%23c98f4e' d='M1090 950a170 110 0 0 1 340 0v60a170 110 0 0 1-340 0z'/%3E%3Cpath stroke='%232c2620' stroke-width='12' fill='none' d='M1180 910l40 120M1260 900l40 120'/%3E%3C/svg%3E" alt="The loaves before they were packed" width="1600" height="1200"></a></li><li><a data-el="enlarge" id="note" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='900' viewBox='0 0 1200 900' font-family='Arial, sans-serif' fill='%2316161a'%3E%3Cpath fill='%238b8f94' d='M0 0h1200v900H0z'/%3E%3Cpath fill='%23fbf8ee' d='M130 90h940v720H130z'/%3E%3Cg transform='translate(200 760) rotate(-90)'%3E%3Ctext x='0' y='0' font-size='40' %3ETaken by the driver%3C/text%3E%3Ctext x='0' y='60' font-size='22' %3E24 December, 05:20%3C/text%3E%3Ctext x='0' y='150' font-size='24' %3ERye, 1 kg%3C/text%3E%3Ctext x='480' y='150' font-size='24' text-anchor='end'%3E24%3C/text%3E%3Ctext x='0' y='196' font-size='24' %3ESpelt, 750 g%3C/text%3E%3Ctext x='480' y='196' font-size='24' text-anchor='end'%3E12%3C/text%3E%3Ctext x='0' y='242' font-size='24' %3ERolls with seeds%3C/text%3E%3Ctext x='480' y='242' font-size='24' text-anchor='end'%3E80%3C/text%3E%3Ctext x='0' y='288' font-size='24' %3EButter, 250 g%3C/text%3E%3Ctext x='480' y='288' font-size='24' text-anchor='end'%3E10%3C/text%3E%3Cpath stroke='%2316161a' stroke-width='2' d='M0 360h560'/%3E%3Ctext x='0' y='410' font-size='22' %3EOne bag of rolls is missing. The rest on Monday.%3C/text%3E%3Cpath fill='none' stroke='%232a4f9c' stroke-width='6' stroke-linecap='round' d='M10 560c40-90 70-90 60-20s60 20 80-20 30-20 40 20 70 10 100-30'/%3E%3C/g%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='900' viewBox='0 0 1200 900' font-family='Arial, sans-serif' fill='%2316161a'%3E%3Cpath fill='%238b8f94' d='M0 0h1200v900H0z'/%3E%3Cpath fill='%23fbf8ee' d='M130 90h940v720H130z'/%3E%3Cg transform='translate(200 760) rotate(-90)'%3E%3Ctext x='0' y='0' font-size='40' %3ETaken by the driver%3C/text%3E%3Ctext x='0' y='60' font-size='22' %3E24 December, 05:20%3C/text%3E%3Ctext x='0' y='150' font-size='24' %3ERye, 1 kg%3C/text%3E%3Ctext x='480' y='150' font-size='24' text-anchor='end'%3E24%3C/text%3E%3Ctext x='0' y='196' font-size='24' %3ESpelt, 750 g%3C/text%3E%3Ctext x='480' y='196' font-size='24' text-anchor='end'%3E12%3C/text%3E%3Ctext x='0' y='242' font-size='24' %3ERolls with seeds%3C/text%3E%3Ctext x='480' y='242' font-size='24' text-anchor='end'%3E80%3C/text%3E%3Ctext x='0' y='288' font-size='24' %3EButter, 250 g%3C/text%3E%3Ctext x='480' y='288' font-size='24' text-anchor='end'%3E10%3C/text%3E%3Cpath stroke='%2316161a' stroke-width='2' d='M0 360h560'/%3E%3Ctext x='0' y='410' font-size='22' %3EOne bag of rolls is missing. The rest on Monday.%3C/text%3E%3Cpath fill='none' stroke='%232a4f9c' stroke-width='6' stroke-linecap='round' d='M10 560c40-90 70-90 60-20s60 20 80-20 30-20 40 20 70 10 100-30'/%3E%3C/g%3E%3C/svg%3E" alt="The note of the driver, scanned on its side" width="1200" height="900"></a></li></ul>
<dialog data-part="sheet" data-el="view">
<div data-el="head"><h2 data-el="heading">The tent on a field, closed</h2><p data-el="at" data-text="{n} of {all}">1 of 4</p><button type="button" data-el="close" data-sign="cross" aria-label="Close"></button></div>
<div data-el="stage"><img data-el="picture" alt="" draggable="false"><p data-el="said" role="status"><span data-el="start" hidden>The picture is on its way</span><span data-el="failed" hidden>The large picture did not come. This is the small one</span></p><div data-el="map" aria-hidden="true" hidden><span data-el="seen"></span></div></div>
<div data-el="foot"><div><button type="button" data-el="before" data-sign="before" aria-label="The one before"></button><button type="button" data-el="after" data-sign="after" aria-label="The next one"></button></div><div><button type="button" data-el="less" data-sign="minus" aria-label="Smaller"></button><span data-el="size" data-text="{n} %">100 %</span><button type="button" data-el="more" data-sign="plus" aria-label="Larger"></button></div><div><button type="button" data-el="turn" data-sign="turn" aria-label="Turn to the right"></button></div></div>
<p data-el="told" role="status" data-picture="{name}, {n} of {all}" data-size="{n} per cent" data-turned="Turned by {n} degrees"></p>
</dialog>
</div>
<script type="module">
import './lib/large-picture.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

## Build with AI

Give your AI this address and tell it what you want.

```
Read https://apcanario.github.io/portfolio/systems/library/llms.txt and use Large picture from armory to build: [what you want]
```

## Install

In the folder of your app, with Git and Python 3.9 or newer. The files come into `lib/` with a lock that names their commit. Name all components of your app in one call. With `--look minimal`, or another theme to take, its drawing comes too, into `lib/look/`.

Install:

```sh
git clone https://github.com/apcanario/armory ../armory
python3 ../armory/ui/take.py large-picture --into lib
```

Or copy these files by hand into `lib/`, those of instruments/ into `lib/instruments/`. Then you have no lock.

- [`core.js`](../try/lib/core.js)
- [`art.js`](../try/lib/art.js)
- [`large-picture.js`](../try/lib/large-picture.js)
- [`said.js`](../try/lib/said.js)
- [`sheet.js`](../try/lib/sheet.js)
- [`strokes.js`](../try/lib/strokes.js)
- [`zoom.js`](../try/lib/zoom.js)
- [`lib.css`](../try/lib/lib.css)
- [`large-picture.css`](../try/lib/large-picture.css)

Then put an example into an empty page beside `lib/`, and serve the folder: `python3 -m http.server`. A browser loads no module from a file that is opened by itself. “Copy a whole page”, over the live component, has this page round the example already.

index.html:

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>A page</title>
</head>
<body>
<!-- the example -->
</body>
</html>
```

## Why use it

### Use it when

- The detail matters: small print on a label, a scratch, a plan (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Large picture": opens it large, with zoom, turn and next)
- A scan or a photo lies on its side (Seen in [README.md](https://github.com/apcanario/toolkit/blob/main/docs/plans/ar-17/README.md), the line "Large picture": states: zoomed, turned)

### Not when

- One compares pictures of a thing that is for sale, beside its text
  
  **Then: [Gallery](../parts/gallery.md)**. The large one stands in the page, and nothing opens.
- The picture is only there to look nice
  
  **Then: Nothing here**. A plain img: a window would promise more.
- It is a film
  
  **Then: [Film](../parts/film.md)**. It plays in its place.

**Other components send you here when**

- One picture is to be seen large (Rather than [File preview](file-preview.md): this tile leads there: its name is the button that opens it)
- One picture is to be seen large (Rather than [Compare](compare.md): it takes the whole page, and turns too)
- A person must see a small detail (Rather than [Gallery](gallery.md): this component does not zoom; that one does, and turns it too)
- A small picture in a text, that one opens to see it large (Rather than [Stage](stage.md): it takes the whole window and closes again. The stage stays in the page)

## How to use it

### Your app gives

- A small file and a large one for each picture, and its words
- Width and height on each small one, or the page jumps
- A server that sends the large file only to those who may see it

**The markup alone, with no script**

large-picture.html:

```html
<div data-part="large-picture" data-el="large-picture">
<ul data-el="pictures" role="list" aria-label="The tent, pictures">
<li><a data-el="enlarge" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='6.6' cy='1.3' r='0.5' fill='%23f6edd2'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%238f430f' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent on a field, closed" width="800" height="600"></a></li>
<li><a data-el="enlarge" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%23d3e4ea' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%236d8052' d='M0 4.5h8v1.5h-8z'/%3E%3Cpath fill='%23c2641d' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%233d2c22' d='M4 2.2L5 5H3z'/%3E%3C/svg%3E" alt="The tent with its door open" width="800" height="600"></a></li>
<li><a data-el="enlarge" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='800' viewBox='0 0 6 8'%3E%3Cpath fill='%23e2dccf' d='M0 0h6v8h-6z'/%3E%3Cpath fill='%23c2641d' d='M1.6 2.4h2.8v4.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 3.1h2.8v0.4h-2.8z'/%3E%3Cpath fill='%233d2c22' d='M1.6 5.6h2.8v0.4h-2.8z'/%3E%3C/svg%3E" alt="The tent in its bag" width="600" height="800"></a></li>
<li><a data-el="enlarge" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='600' viewBox='0 0 8 6'%3E%3Cpath fill='%231f2a44' d='M0 0h8v6h-8z'/%3E%3Cpath fill='%2318202f' d='M0 4.5h8v1.5h-8z'/%3E%3Ccircle cx='1.4' cy='1.2' r='0.4' fill='%23f6edd2'/%3E%3Cpath fill='%23f3bd63' d='M4 1.4L6.4 5H1.6z'/%3E%3Cpath fill='%23dd9440' d='M4 1.4L6.4 5H4z'/%3E%3C/svg%3E" alt="The tent at night, with a light in it" width="800" height="600"></a></li>
</ul>
<dialog data-part="sheet" data-el="view">
<div data-el="head"><h2 data-el="heading">The tent on a field, closed</h2><p data-el="at" data-text="{n} of {all}">1 of 4</p><button type="button" data-part="button" data-el="close" data-sign="cross" aria-label="Close"></button></div>
<div data-el="stage"><img data-el="picture" alt="" draggable="false"><p data-el="said" role="status"><span data-el="start" hidden>The picture is on its way</span><span data-el="failed" hidden>The large picture did not come. This is the small one</span></p><div data-el="map" aria-hidden="true" hidden><span data-el="seen"></span></div></div>
<div data-el="foot"><div><button type="button" data-part="button" data-el="before" data-sign="before" aria-label="The one before"></button><button type="button" data-part="button" data-el="after" data-sign="after" aria-label="The next one"></button></div><div><button type="button" data-part="button" data-el="less" data-sign="minus" aria-label="Smaller"></button><span data-el="size" data-text="{n} %">100 %</span><button type="button" data-part="button" data-el="more" data-sign="plus" aria-label="Larger"></button></div><div><button type="button" data-part="button" data-el="turn" data-sign="turn" aria-label="Turn to the right"></button></div></div>
<p data-el="told" role="status" data-picture="{name}, {n} of {all}" data-size="{n} per cent" data-turned="Turned by {n} degrees"></p>
</dialog>
</div>
```

## Get the most out of it

### Words

- The alt says what is on it: "The label on the crate"
- A short name for the head when the alt is long
- The buttons have names, for they show signs alone

### Limits

- No app has it yet, and the pages here show it in four themes; `take.py` brings it in all but rstr
- Before the script runs the link opens the file as a page
- The keys are letters and signs of one press: they work only while the window is open
- A turn is not kept: the next time the picture is as it was
- Eight times is the end; for a map or a plan of a city take a map
- No person has tested it with a screen reader, and no hand on a real phone

### The same small file, only larger

**Not so.** One comes nearer and sees squares. Link the large file.

large-picture.bad-same.html:

```html
<link rel="stylesheet" href="./lib/lib.css">
<link rel="stylesheet" href="./lib/large-picture.css">
<style>[data-el="pictures"] { gap: 12px; } [data-el="view"] { border: 0; padding: 0; background: #fff; color: #111; } [data-el="head"], [data-el="foot"] { gap: 12px; padding: 12px 16px; } button { min-width: 44px; min-height: 44px; font: inherit; } button[data-sign]::before { content: var(--sign); } [data-sign="cross"] { --sign: "×"; } [data-sign="before"] { --sign: "←"; } [data-sign="after"] { --sign: "→"; } [data-sign="minus"] { --sign: "−"; } [data-sign="plus"] { --sign: "+"; } [data-sign="turn"] { --sign: "↻"; } [data-el="map"] { border: 1px solid; background: #fff; } [data-el="seen"] { border: 2px solid #c00; }</style>

<div data-part="large-picture" data-el="large-picture" id="pictures">
<ul data-el="pictures" role="list" aria-label="Pictures of this order"><li><a data-el="enlarge" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='36' viewBox='0 0 4 3'%3E%3Cpath fill='%23b98a55' d='M0 0h4v3H0z'/%3E%3Cpath fill='%23fff' d='M1 .5h2v2H1z'/%3E%3C/svg%3E"><img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='36' viewBox='0 0 4 3'%3E%3Cpath fill='%23b98a55' d='M0 0h4v3H0z'/%3E%3Cpath fill='%23fff' d='M1 .5h2v2H1z'/%3E%3C/svg%3E" alt="The label on the crate" width="48" height="36"></a></li></ul>
<dialog data-part="sheet" data-el="view">
<div data-el="head"><h2 data-el="heading">The tent on a field, closed</h2><p data-el="at" data-text="{n} of {all}">1 of 4</p><button type="button" data-el="close" data-sign="cross" aria-label="Close"></button></div>
<div data-el="stage"><img data-el="picture" alt="" draggable="false"><p data-el="said" role="status"><span data-el="start" hidden>The picture is on its way</span><span data-el="failed" hidden>The large picture did not come. This is the small one</span></p><div data-el="map" aria-hidden="true" hidden><span data-el="seen"></span></div></div>
<div data-el="foot"><div><button type="button" data-el="before" data-sign="before" aria-label="The one before"></button><button type="button" data-el="after" data-sign="after" aria-label="The next one"></button></div><div><button type="button" data-el="less" data-sign="minus" aria-label="Smaller"></button><span data-el="size" data-text="{n} %">100 %</span><button type="button" data-el="more" data-sign="plus" aria-label="Larger"></button></div><div><button type="button" data-el="turn" data-sign="turn" aria-label="Turn to the right"></button></div></div>
<p data-el="told" role="status" data-picture="{name}, {n} of {all}" data-size="{n} per cent" data-turned="Turned by {n} degrees"></p>
</dialog>
</div>
<script type="module">
import './lib/large-picture.js';
import { mount } from './lib/core.js';

mount(document);
</script>
```

### Beside it

[Gallery](../parts/gallery.md), [Sheet](../parts/sheet.md), [Picture dictionary](../parts/picture-dictionary.md), [Picture row](../parts/picture-row.md), [Compare](../parts/compare.md), [File preview](../parts/file-preview.md), [Stage](../parts/stage.md)

## Keys and access

| Key | What it does |
|---|---|
| `Enter` | native, on a small picture: opens it. With Ctrl or Cmd the browser opens the file in a tab |
| `+, -` | larger, smaller; = is + too |
| `0` | all of the picture |
| `R, Shift+R` | a quarter to the right, to the left |
| `ArrowRight, ArrowLeft` | the next picture, the one before; from right to left the other way. When it is larger than its place: over the picture |
| `ArrowUp, ArrowDown` | over the picture, when it is larger than its place |
| `PageDown, PageUp` | the next picture, the one before, at each size |
| `Home, End` | the first picture, the last one |
| `Tab` | the buttons, and round |
| `Escape` | closes it |

| Gesture | What it does |
|---|---|
| wheel | nearer and further, at the mouse |
| drag | over the picture |
| two fingers | nearer, further and over it |
| two taps | nearer at that place, and back to all of it |
| wipe | one finger to the side over a whole picture: the next one |

- All of it goes by key, and nothing needs two fingers or a drag
- The name, which one of how many, the size and the turn are heard
- When it closes the focus is on the picture that was seen last
- With less motion the picture is at its new size at once

## What it is made of

### Elements

- **large-picture**: any element; it is the component
- **pictures**: optional: a ul with `role="list"` and a name, round the small ones. They can stand anywhere in the component
- **enlarge**: a native link to the large file, 1 or more, with one img in it and its alt. `data-name`: a name for the head, when the alt is too long for one
- **view**: a native dialog with `data-part="sheet"`: it takes the whole window
- **head**: round heading, at and close
- **heading**: h2: the name of the picture. It names the dialog
- **at**: a p, which one of how many: `data-text`, "{n} of {all}"
- **close**: a native button with a name
- **stage**: the place of the picture
- **picture**: an img with `alt=""` and no src
- **said**: a p with `role="status"` and two spans with hidden: start, it is on its way, and failed
- **start**: see said
- **failed**: see said
- **map**: optional: a box with `aria-hidden="true"` and hidden, for the whole picture. The library shows it when only a piece is seen
- **seen**: in map: the piece that one sees
- **foot**: round three groups of buttons
- **before**: a native button with a name
- **after**: a native button with a name
- **less**: a native button with a name: smaller
- **size**: how large it is: `data-text`, "{n} %". 100 is all of the picture in view
- **more**: a native button with a name: larger
- **turn**: a native button with a name: a quarter to the right
- **told**: a p with `role="status"` that is heard and not seen: `data-picture` with {name}, {n} and {all}, `data-size` with {n}, `data-turned` with {n}

#### Layout

`large-picture.css`: name on top, buttons at the foot, the picture in all the room between, never larger than its file until one comes nearer

#### The rule

an app that draws the links again keeps their id or their address. Each picture begins whole and not turned. At the first and at the last one it stops. When it closes, the focus is on the small picture of the one that was seen last. While the large file is on its way nothing of the old one is seen

### States

- **closed**: `view:not([open])`
- **open**: `view:modal`
- **rest**: as it is
- **hover**: a small picture or a button: `:hover`
- **focus**: `:focus-visible`
- **pressed**: `:active`
- **near**: `data-moves` on the stage: a piece is seen, and map is there
- **turned**: `--picture-turn` on the picture; `data-side` on the stage when it lies on its side
- **at an end**: `aria-disabled="true"` on before, after, less or more
- **on its way**: `data-is="work"`
- **failed**: `data-is="failed"`: the small file stands in its place
- **dense**: optional: inside `[data-size="dense"]`, for a mouse: smaller, and a target of 24 by 24 px or more

### Events

- **`partchange`**: {open: true, value: the address of the file, item: the link}, before the window opens and before it goes to another picture; `preventDefault()` stops it. {open: false} when it is closed. A size and a turn send nothing

#### Calls

- **show(el, link)**: opens it with this picture, or goes to it. No event comes

```js
import { show } from './lib/large-picture.js';
```

### Rules

#### The library never

- loads a large file before somebody asks for it
- saves a turned picture
- makes a small file from a large one

#### The library writes

- hidden on at, before, after and map
- the words of heading, at, size and told
- src and alt of picture
- `aria-disabled` on the buttons, `aria-haspopup` on the links
- `data-is`, `data-side`, `data-moves`, and the `--picture-`... of the picture and of the map
- what the component sheet sets on the dialog

#### When your app draws the state (data-controlled)

the app calls `show()` and closes the dialog. Size, turn and what is said of the file stay with the library

#### A theme draws

- the small ones as something that opens, in more than a mouse over them
- a ground over the whole page that nothing shines through
- the map and the piece in it with 3:1
- that the large file did not come, in more than colour
- a focus mark with 3:1 against the ground
- a hit area of 44 by 44 px or more; 24 or more when dense
- text at 4.5:1
- no motion with prefers-reduced-motion

### Status

- **State**: (In progress)
- **Since**: [`c74ee47b`](https://github.com/apcanario/toolkit/commit/c74ee47b), 2026-12-29
- **Tested by a person with a screen reader**: Not yet

**In the changelog**

- Version 0.6.0 (2026-12-29)

**Where it comes from**

docs/plans/ar-17/README.md, the line "Large picture", and the pattern dialog (modal) of WAI-ARIA. No app has it yet. It stands on the component sheet

## Themes

- **Drawn in**: esc, grv, portfolio, rcl
- **From its values alone, with take.py and not on this page**: minimal, ram, wado, rdr, academy, rlx, fantasy, scifi, eightbit, tube
- **Not drawn yet in**: rstr

Version 0.6.0. Commit [0d7f63e](https://github.com/apcanario/toolkit/commit/0d7f63e21c8a8ad865131e0a32ac479729070bd0).
