# start

Startside med links til familiens apps på **start.bronimo.dk**. Statisk HTML uden build, login og data.
Ligger på GitHub Pages ligesom de andre apps (udgives fra `main`).

Ny app: kopiér et `<a class="app">` i `index.html`, og læg appens ikon (192 px) i `icons/`.

## Baggrunde

Knappen øverst til højre skifter mellem tre levende baggrunde. Valget huskes i browseren (`localStorage`, nøgle `baggrund`).

- `bg/landskab.js` (standard): følger klokken og årstiden; lyst/mørkt følger solen.
- `bg/nordlys.js`: WebGL; lyst/mørkt følger enheden. Springes over, hvis WebGL mangler.
- `bg/bobler.js`: lyst/mørkt følger enheden. Springer ved tryk.
- `bg/start.js`: vælger, skifter og tegner. Højst 30 billeder i sekundet, og stillestående ved "Reducer bevægelse".

Prøv et andet tidspunkt eller en anden måned fra konsollen: `baggrund({hour: 22, month: 6})` (januar er 0).
