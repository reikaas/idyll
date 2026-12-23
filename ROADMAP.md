# Idyll — roadmap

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
- [x] Moving ocean waves
- [x] Weather system: clouds and their shadows, rain, snow, fog
- [x] Buildings with wear: crooked roofs, patched tiles, moss, missing planks
- [x] Domkirken drawn as the iconic cathedral (spire, nave, buttresses)
- [x] Softer forest edge

## Step 3 — UI overhaul (Beyond the Veil style)
- [x] Character portrait in the top-left with health/energy
- [x] Selection card: portrait, stats, *inferred* occupation (accuracy depends on social skill)
- [x] Ability bar along the bottom, mapped to 1–5
- [x] Conversations with portraits and numbered replies; chat bubbles as in Beyond the Veil
- [x] Minimap and a quest log / journal *(suggested)*


## Lifted from Beyond the Vale ✅
- [x] Saves kept with your Claude account (cloud copy, newest wins), not just the browser
- [x] Cutscene player (letterbox, camera moves, titles, narration, choices; Escape twice skips) and an opening scene
- [x] Music: day springar, night bells, sea, tavern reel; tension drums when chased (N toggles)
- [x] Errands from townsfolk (deliver, fetch, message) in conversation, in the journal and on the minimap
- [x] The town gossips about recent deeds (burglaries, runs, arrests…)
- [x] Fog of the unknown: the archipelago fills in as you see it
- [x] Your character's own thoughts at first moments (night, fog, Domkirken, cutters, heat…)
- [ ] Later: lantern lighting with shadows from houses; lifting roofs to see inside; inventory with gear slots; painted portraits for main characters

## Seasons and a working town economy ✅ first pass
- [x] Eight-day year: spring, summer, autumn, winter; light, temperature, weather and colours follow the season
- [x] Needs: the town eats (bread, potatoes, fish), keeps warm (firewood, coal; five times as much in winter) and drinks (beer); it buys at Torvet, cheapest first
- [x] Supply chain: Lund farms (planted in spring, lifted in autumn, stored for winter), grain/coal/timber at Tangen (fewer steamers in winter, none in a gale), Markens bakery and Christianssands Bryggeri, carters hauling to Torvet when the price gap pays
- [x] Shortages raise prices and are announced; taverns need beer in the cellar to earn; new plots to buy: Kirkegata bakery, Otra brewery
- [ ] Services for people's needs: doctor and apothecary (health, winter colds), barber and bathhouse (hygiene, status), school, lodging houses, church alms
- [ ] Households with their own purses and needs (rich/poor), unrest when needs go unmet, more goods (wool, cloth, tools)

## Your house (The Guild's dynasty) ✅ first pass
- [x] Found a house at character creation (or later from the House sheet): name, colours and kind: Family, Gang, Trading house, Militia
- [x] Grow it: talk people into joining, court someone over several days and marry at Domkirken, send for cousins from the country; children born to the married head grow up (a year every five days) and join at sixteen
- [x] Orders for every grown member: stay home, walk with you as a bodyguard, take a town job (wages to the purse), run your business, and for gangs work the crowds or raid lobster pots
- [x] Daily house accounts: wages and takings in, keep out; loyalty grows with time and falls when money runs short; the disloyal leave; members can be caught and jailed
- [x] Bodyguards can tackle a constable so you get away; militia cools your heat
- [ ] Play as another member (switch character), succession when the head is jailed or dies
- [ ] A family home to buy and live in; titles and offices for the house; rival houses (the Gravane Gang, the Brass Compass) competing with you

## Fighting (rethought)
- [x] Guns and the skirmish test mode dropped. Fighting will be close-quarters brawls and assassination attempts inside the main game.
- [x] Click / tap to move: routes planned along streets with corners cut, drawn as a lit trail with travel time; double-tap to hurry; mouse hover previews the route
- [ ] Brawls and assassinations (turn-based or pausable, to be decided)
- [ ] Walk-in interiors: roofs lift when you step inside; rooms, doors, furniture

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

## Landmarks (Dec 2026)
- Done: steamer arrival intro (auto-playing, locked camera), Domkirken on Torvet, Rådhuset, Tollboden (pay the clerks to cool your heat), Latinskolen, Gimle gård, Ravnedalen, Baneheia, Posebyen label, lore lines and gossip.
- Next: distinct drawings for Rådhuset/Tollboden/Gimle, Posebyen's wooden houses, Lagmannsholmen, a voiced intro.

## Streets that matter (idea, Dec 2026)
- Streets as more than walking paths: count foot, cart and carriage traffic per street segment.
- Traffic past a shop's door feeds its custom (a busy Markens gate corner beats a back alley); quiet streets suit smugglers and fences.
- Period rules of the road (check what applied in 1889), toll points, market-day crowds, night watch routes.

## The houses and the market (Dec 2026) — done, first pass
- Every business has an owner: ~16 families (2 dominant, 2 large, mid and small), 2 gangs; a few plots for sale.
- Full chain: farms, woodlots, fishing stations, shipping houses → bakeries, breweries, smokehouses, salteries, canneries → taverns, stores; gangs run card rooms and pawnbrokers.
- Town producers removed; prices from stock; owners staff by margin, buy inputs, sell at the best market, build where short, sell off losers, go bankrupt.
- Families age, marry (alliances), have children, inherit, split into branches, die out; newcomers arrive; gangs collect protection, war, get raided, new gangs form.
- "Watch the town" on the title screen: no character, up to 5 years a second, chart, chronicle, tap a business.
- Next: player-facing (offers to buy from houses, contracts with them, marrying in), a starting business by background, street traffic counted live, tuning food prices (chronic glut).

## 1889 town that grows (Dec 2026) — done, first pass
- Only Kvadraturen, the harbour and a few villages stand at the start; the rest of today's buildings are fields and meadow.
- Buildings appear in order of distance from the old town as the population grows; a new business raises its building at once.
- The year's luck: droughts, potato blight, bumper harvests, herring years, hard and mild winters.
- Player: offer to buy from houses, sell to a house, staff the simple businesses, a starting business by background.
- Next: thin out modern roads in the empty land, live street traffic, food glut in good years.
