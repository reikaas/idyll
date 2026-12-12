# Brass & Brine (working title; Tang & Tare?) — roadmap

Sorted from Robin's playtest notes (12 Dec 2026). Each step is small enough to build, test and ship on its own.
Items marked *(suggested)* were added by Claude and can be dropped.

## Step 1 — Fixes and feel  ✅ done
- [x] People can walk across plazas and parks (Wergelandsparken, Torvet), not only along streets
- [x] People and the player can cross bridges; boats pass under them
- [x] Boats stop stacking up half-beached on the shore; better moorings
- [x] Boats moored around town where boats naturally lie: Otra river, Gravane, Lagmannsholmen, the guest harbour
- [x] Long-distance pathfinding no longer stalls the game
- [x] Camera: closer default zoom on the player, smarter follow
- [x] Player name no longer floats above the head
- [x] Street lamps at street corners and along main streets, not random
- [x] Vehicles bigger (alternate universe: steam lorries, big carts)
- [x] Island and district names on the map (Bragdøya, Randøya, Odderøya, Kvadraturen, Lund …)

Also fixed in step 1: sea pathfinding had a rounding bug that made searches run 400 000 steps and fail (boats stuck, game stalling); it now finds a 10 km route in tens of milliseconds and impossible trips fail instantly.

## Step 2 — Graphics pass
- [ ] Moving ocean waves
- [ ] Weather system: clouds and their shadows, rain, snow, fog
- [ ] Buildings with wear: crooked roofs, patched tiles, moss, missing planks
- [ ] Domkirken drawn as the iconic cathedral (spire, nave, buttresses)
- [ ] Softer forest edge

## Step 3 — UI overhaul (Beyond the Veil style)
- [ ] Character portrait in the top-left with health/energy
- [ ] Selection card: portrait, stats, *inferred* occupation (accuracy depends on social skill)
- [ ] Ability bar along the bottom, mapped to 1–5
- [ ] Conversations with portraits and numbered replies; chat bubbles as in Beyond the Veil
- [ ] Minimap and a quest log / journal *(suggested)*

## Step 4 — New opening and main quest
- [ ] Start waiting on the quay at Tømmerstø; your cousin picks you up in his leaky boat
- [ ] Trip past Kristiansand to his place: chit-chat, engine trouble (fix it with Mechanics 1), the weather turns, fuel runs low and must be found, a fishing rod and first fishing
- [ ] Stay at the cousin's place for free for a limited time
- [ ] The dumb-but-connected local friend who meddles in crime: the thread of the main quest
- [ ] New skill: Mechanics

## Step 5 — Small boats, small jobs
- [ ] Raiding other people's crab and lobster pots (paltosk!) at night
- [ ] Outboard theft (steam/kerosene outboards) and fencing them
- [ ] Cheap rowing boat; rowing trains Strength and Seamanship
- [ ] Fishing with a rod from any boat (fishing gear)
- [ ] Delivery and water-taxi missions

## Step 6 — The wider world
- [ ] Roads through the forest connecting areas, with small settlements, fuel stations, the odd house
- [ ] A few fictional farms in the forest (potatoes!)
- [ ] Activity on the islands: hideouts and crime, but also fishing camps and legal work
- [ ] Prison island offshore; getting caught sends you there
- [ ] Wergelandsparken: crowded, petty crime, illicit trade hotspot

## Step 7 — Economy and the underworld
- [ ] Food industry: fishermen + farms → lorry drivers → restaurants and cheap shops
- [ ] Narcotics: buy cheap in Denmark, haul home, sell to suppliers; street dealing in Wergelandsparken
- [ ] Two rival crime syndicates
- [ ] Faction reputation: police, syndicates, Lodge, fishermen *(suggested)*
- [ ] Town newspaper and wanted posters *(suggested)*

## Step 8 — Ships and piracy
- [ ] Many more ship types: large sailing vessels, more kinds of fishing boats
- [ ] Stealing boats
- [ ] Pirates capturing whole ships, cargo and all (and you doing it)

## Later *(suggested)*
- [ ] Injury and healing
- [ ] Your own place: rented room, boathouse, stash
- [ ] Settings: graphics quality, save slots
