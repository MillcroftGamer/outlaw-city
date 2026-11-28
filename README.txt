OUTLAW CITY
===========
Open index.html in a browser to play (double-click it; no server needed).

Files (loaded in this order, they share one global scope):
 css/style.css              page + UI styling
 js/config.js               constants, settings, helpers
 js/assets.js               procedural pixel-art tiles + palettes
 js/world.js                world generation, spatial hash, collision
 js/player.js               player data (PD), movement, inventory, camera
 js/renderer.js             sprites (DR draw table), render loop
 js/lighting.js             time of day, weather, night lighting (Env)
 js/hud.js                  HUD, minimap, toast
 js/ui.js                   screens, key handling, game start
 js/npc.js                  NPC + AI system, dialogue, police, economy
 js/interaction-and-shops.js  items, businesses (BIZ), shop UI, E/R interaction (AC registry)
 js/interior-objects.js     interior object art + interactions (IA)
 js/interiors.js            building interiors engine + layouts (Int)
 js/vehicles.js             vehicles + ambient traffic (Veh, Traf)
 js/events.js               dynamic objects + world events (Dyn, Ev)
 js/exploration.js          world setup, secrets, collectibles (Disc)
 js/economy.js              money ledger, bank, prices, stock, business simulation, economic events (Eco)
 js/business.js             business ownership: buy/sell, staff, upgrades, pricing (Biz)
 js/jobs.js                 14 jobs, applications, shifts, pay, XP, achievements (Jobs, JB)
 js/jobs-tasks-a.js         task logic: delivery, taxi, truck, courier
 js/jobs-tasks-b.js         task logic: shop, restaurant, warehouse, factory, cleaner
 js/jobs-tasks-c.js         task logic: construction, mechanic, security, farmer, owner
 js/eco-ui.js               Jobs & Economy menu (J), HUD tracker, work bar, minigame
 js/jobs-world.js           job boards, ATMs, task-object drawing + interaction hooks
 js/vehicle-hud.js          driving HUD
 js/main.js                 main loop

Controls: WASD move, Shift sprint, E interact, R alternate action, F use item,
Q drop, Space attack / brake, 1-9 hotbar, I inventory, C status, J jobs & economy menu, M map, Esc pause.

Adding a new interactive object: add it to INTER (interaction-and-shops.js),
give it an AC entry (name + E/R actions), a DR draw function and an HB hitbox,
then place it with World.addProp(kind,x,y).


Jobs & Economy
 - Apply: read a job board and pick an ad (applies right there), talk to a shopkeeper/employer ("Ask about work"), inspect a workplace door (R at the door), or read job boards.
 - Work: J menu -> Start shift (or inspect the workplace). Follow the yellow task markers; R is used from inside vehicles.
 - Add a job: add a JB entry (jobs.js), a JT module (jobs-tasks-*.js) with begin/tick/enter, and list it in Jobs.gen's employer table.
 - One ledger: always change cash with Eco.q/Eco.spend (or PD.money, which is recorded automatically).
 - Local economy: wages paid by businesses become NPC income; district wealth (Eco.siteCond) rises with employment and falls when employers close (News tab).
 - Business desks: owned interiors get a Manager's Desk (E manage, R collect). Per-item prices are set in the manage panel.
