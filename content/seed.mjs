import galleries from './galleries.mjs';
import { more, addPages } from './more.mjs';
import { peoples } from './deep-peoples.mjs';
import { longer } from './deep-people.mjs';
import { corners } from './deep-corners.mjs';
import { history } from './deep-history.mjs';
import { names } from './names.mjs';
import { slugify } from '../src/wiki-core.js';
// First pages of the wiki. The server copies them to data/pages once; after that, edit in the wiki.
const pages = [];
const P = (title, kind, body, o = {}) => pages.push({ title, kind, body: body.trim(), ...o, facts: Object.entries(o.facts || {}) });
const who = (title, image, race, cls, height, factions, align, body, { extra, ...o } = {}) =>
  P(title, 'People', body, { image: image && `art/p-${image}.webp`, facts: { Race: `[${race}]`, Class: `[${cls}]`, Height: height, Factions: factions, Alignment: align, ...(extra && { 'Crew number': extra }) }, ...o });

P('Shots in the Void', 'Games', `
The story of how people got off Earth, and of who was left behind.

It is several games in one universe. [Carry On] follows you, a nobody in an orange jacket, from an apartment block to the ramp of the [Ark]. [We Were Never Cargo] follows the prisoners who were left behind and took a ship of their own. [Mostly Habitable] gives you a dead planet and lets you bring it to life. [New Tennessee] is planned.

All of them help pay for the big one: [the open world].

The title is [Sarge]'s. He says it in the dark before anything else happens:

> I spent half my life shouting through a locked door. When I finally got it open, there was a wall behind it. All those years I thought someone was holding it shut. I’d been firing shots in the void.

## Before this
The same universe has gone by [Wayward Sails], and long before that it was an online game called [Wayward Souls]. Before any of that it was a dream: see [How it began].`, { aliases: ['Shots in the Dark'], image: 'art/cover.webp' });
P('Carry On', 'Games', `
A tactical game played in rounds, with cover, flanking and a squad of four. You start with a second skin full of pinholes and no class, sign up to build an [Ark] for a bed and three meals, and end up standing next to [Sarge] when it matters.

It covers [2052] to [2067] on Earth and one very long day at the [trade hub]. What you decide is remembered: small choices early on change who is standing on the ramp at the end.

## Classes
- [Combatant]
- [Enforcer]
- [Scout]
- [Saboteur]
- [Engineer]
- [Medic]
- [Psionic]
- [Symbologist]`, { aliases: ['Carry-On'], image: 'art/rally.webp' });
P('We Were Never Cargo', 'Games', `
Earth leaves, and leaves its worst criminals behind. The ones nobody came for take an unfinished prison transport and go anyway. About ten of them wake up after the crew is gone, floating, with the air running down.

You keep the ship alive: greenhouse, reactor, water, beds, and the families people choose to start. Nothing goes to waste. It never settles anywhere, because anywhere they stopped, Earth's manifest would make them prisoners again.

Out there are the [Sethari], who own the old roads, and the [Gorf]. The people you free along the way include the [Grenk], the [Kelrin] and the [Draveth].

## Theme
> This is our ship now. We're no longer prisoners. We want to make families. We want to have our own lives.`, { aliases: ['Never Cargo'], image: 'art/cargo-left.webp' });
P('Mostly Habitable', 'Games', `
A planet game. You evolve life, terraform a dead world into a living one, then rewind it for Spores and seed the galaxy.

It is out now and free to play in a browser on RookieGamers. It started out under the name Eco Terraist.

Part of [Shots in the Void]. What it earns goes toward [the open world].`, { aliases: ['Eco Terraist', 'Barely Habitable'], image: 'art/habitable.webp' });
P('New Tennessee', 'Games', `
The next game in the [Shots in the Void] universe.`);
P('The open world', 'Games', `
The master game. [Carry On], [We Were Never Cargo], [Mostly Habitable] and [New Tennessee] all lead up to it.

The idea goes back to [Wayward Souls], which was an open world in the browser with trading, alignments and a full working economy.`, { aliases: ['Open world', 'Master game'], image: 'art/pange.webp' });
P('Wayward Sails', 'Games', `The name this universe carried between [Wayward Souls] and [Shots in the Void]. You can still spot it on the [Clearing Crew]'s character sheets.`);

who('Sarge', 'sarge', 'Human', 'Enforcer', '6\'2', '[AIF], [Frontier Corps]', '[Ordered], [Collective]', `
Ex-Marine, then LAPD SWAT. When martial law came he was moved to security at the [Ark] site, and he is the first person there to tell you what to do. He is calm under pressure and leads without shouting. His team comes first, always.

He has a daughter, June, and tells her bedtime stories over the phone in which nobody gets hurt.

> ’Cause I’m the one telling it.

## In a fight
He carries a riot shield, draws fire on purpose and is precise with a sidearm.`, { image: 'art/p-sarge.webp' });
who('Briggs', 'briggs', 'Human', 'Engineer', '5\'8', '[AIF], [Frontier Corps]', '[Adaptive], [Collective]', `
A young drone pilot brought in during martial law. Quiet, always snacking, and speaks when it matters. He joins you at the Texas lithium mine, where [Helix Dynamics] has taken the site off the military.

He has a backup hat. His good hat is at his ex's. Her name is [Shelby Rae]; he proposed three times and she stole his truck twice.

## In a fight
Drones that scan, stun and hold ground.`);
who('Lamar', 'lamar', 'Human', 'Scout', '5\'11', '[AIF], [Frontier Corps]', '[Chaotic], [Dominion]', `
A US sniper on overwatch. Tall, nerdy, and loves Trigun and Cowboy Bebop. Every Thursday at nine he locks his door and puts on a clean shirt, and the whole crew has money on why.

Works closely with [Briggs], who has already lost one pool about him this month.

## In a fight
One target at a time, from very far away.`);
who('Nurse Alex', 'alex', 'Human', 'Medic', '5\'2', '[AIF], [Frontier Corps]', '[Adaptive], [Collective]', `
Alejandra, a field medic of Venezuelan origin. Warm, direct and hard to push around. She worked the medical line at the [Ark] until she saw her own signature on orders she never gave.

Her brother [Rafa] still lives on the block she got out of. She goes every Sunday to talk him into leaving, and every Sunday he feeds her.

She was the first to read the records on [Sanguina].`, { aliases: ['Alejandra', 'Alex'] });
who('Sanguina', 'sanguina', 'Human', 'Saboteur', '5\'7', '[Earth Underworld], [Red Ledger]', '[Chaotic], [Self]', `
Marisol, daughter of a corrupt police officer, raised in violence and very good at it. Elegant, controlled and dangerous in quiet ways. [Sarge] puts it this way: the cartel hires her when they want the conversation over.

She leaves knives behind, and she is not on your side. Sometimes she is going the same way.

## In a fight
Bleeding, poison and one last cut at close range.`, { aliases: ['Marisol'] });
who('Demo', 'demo', 'Vatkin', 'Combatant', '7\'3', '[Frontier Corps], [Colonial Works Authority]', '[Chaotic], [Collective]', `
Nicodemus to nobody but his paperwork. A [Vatkin], so a clone, and sterile. He swings an industrial hammer for the [Clearing Crew] and serves in the [Frontier Corps] when they need him. Loud, crude and the life of any party, with a big heart he hides under the brute.

> Ain’t no wall too thick, no bug too ugly… let me swing first!

## In a fight
- **Clearing Swing**: one massive hammer strike that hits everyone in front of him
- **Crew Shield**: temporary shields for the people around him
- **Impact Quake**: slams the ground, throws swarms back and staggers them

There was [The first Nicodemus|another Nicodemus] long before him.`, { aliases: ['Nicodemus'], extra: 'CLR-07' });
who('Broc', '', 'Human', 'Saboteur', '5\'2', '[Rift Rats], [Unbound Collective]', '[Adaptive], [Dominion]', `
A convict on work release with the clearing crews, and a chemist. Part greaser, part pastel goth, with a pompadour. Takes nothing seriously and is extremely dangerous.

Works the same crew as [Demo], under [Selee].`);
who('Selee', 'selee', 'Synth', 'Scout', '5\'9', '[Colonial Works Authority], [Red Ledger]', '[Ordered], [Collective]', `
Leads the [Clearing Crew] on [Pange Alpha], from the front. A [Synth], built alive. No wasted motion, no wasted words. She is protective of her crew and trusts no one else. She takes a bounty contract now and then.

> One target. One shot. Don’t waste either.

## In a fight
Her right arm is an ion cannon.
- **Ion Blast**: a charged, piercing beam made for a single target
- **Concussion Rockets**: a spread of micro-rockets that damage an area and knock it back
- **Target Lock Protocol**: marks one target so the whole team hurts it more`, { extra: 'CLR-01' });
who('Dink', 'dink', 'Half-Pthylane', 'Engineer', '6\'3', '[Colonial Works Authority], [Overclockers]', '[Chaotic], [Dominion]', `
Dinkali, control engineer for the [Clearing Crew]. Smooth talker, sharper mind: charm on the surface, calculations underneath. He sees every weak point and prefers precision to force. Loyal to the crew, not to systems.

Dink and his sister [Donk] are twins. They share the same spider drones, use them in opposite ways, and never stop arguing about it.

> Every lock has a flaw. You just gotta look in the right place.

## In a fight
- **Web Lattice**: spider drones lay a sticky field that slows whatever walks in
- **Anchor Nodes**: drones grip the surfaces around an area and lock it down
- **System Override**: drones latch onto a target, break its gear and disrupt its abilities for a while`, { aliases: ['Dinkali'], extra: 'CLR-12' });
who('Donk', 'donk', 'Half-Pthylane', 'Medic', '6\'2', '[Colonial Works Authority], [Overclockers]', '[Chaotic], [Collective]', `
Donkul, combat medic for the [Clearing Crew]. Louder talker, warmer heart. She solves problems by overdoing it, and keeps everyone alive whether they like it or not. Loyal to the crew, not to systems.

Donk and her brother [Dink] are twins. She thinks he overcomplicates everything. They bicker constantly and are perfectly in step whenever it counts.

> You can plan it clean… or you can keep them alive. I’ll take the loud option.

## In a fight
- **Swarm Burst**: releases healing spider drones that quickly restore everyone nearby
- **Drone Attach**: drones lock onto allies and heal them over time
- **Stabilize**: an emergency burst that stops someone going down and clears critical effects`, { aliases: ['Donkul'], extra: 'CLR-13' });
who('Varduc', 'varduc', 'Half-Pthylane', 'Engineer', '6\'5', '[Consilium], [Galactic Federation]', '[Ordered], [Collective]', `
Leader of the [Federation of Colonies], a collection of people their own governments found inconvenient. Dry, composed, and protective of anyone he has decided is his.

He files the [Appeal] for Earth. The head of the [Pthylane] council is his father, which does not help. He carries a pendant of his mother and turns it over in his fingers like a poker chip.

> They step away. Or they move too late. Either way… we win.

## His court
- [Gowry], Praetor Prime
- [Saro], Prefect
- [Kyv], Tribune
- [Undara], Quaestor, and his sister
- [Ayana], Notarius`);
who('Gowry', 'gowry', 'Pthylane', 'Psionic', '7\'0', '[Consilium], [Directive]', '[Ordered], [Dominion]', `
Praetor Prime. Once a royal guard, now [Varduc]'s right hand. Hooded robes, a scarred face and one white eye. He could have had power in the [Galactic Federation] and stayed with Varduc instead.

The robe has twelve pockets. [Kyv] still has to carry the snacks.`);
who('Saro', 'saro', 'Human', 'Symbologist', '5\'6', '[Consilium], [Verdant Accord]', '[Adaptive], [Self]', `
Prefect of [Varduc]'s court, in charge of intelligence. Human, but not from Earth: she was bred in the same birthing system as Varduc, to preserve human genes. Dreadlocks, tattoos over her whole body, and no trust to spare.

She collects signals from planets that aren't going to be there. She would like the cats saved too.

Her class is the oldest one still in the game. See [Symbology].`);
who('Undara', 'undara', 'Half-Pthylane', 'Medic', '5\'11', '[Consilium], [Directive]', '[Ordered], [Dominion]', `
Quaestor, and [Varduc]'s sister. She used to research birthing pods; now she runs resources, funding and population. Cold, precise, and usually right.

> Efficiency is mercy.`);
who('Kyv', 'kyv', 'Vatkin', 'Saboteur', '6\'11', '[Consilium], [Rift Rats]', '[Chaotic], [Collective]', `
Kyv “Knife”, Tribune. A former mining slave from Aesorta III who now carries out [Varduc]'s will among soldiers and criminals alike. Flashy, charming and never entirely safe to stand next to.

On the [Sethari]: “Their skin makes good boots.”`, { aliases: ['Knife'] });
who('Ayana', 'ayana', 'Synth', 'Combatant', '5\'10', '[Consilium], [Red Ledger]', '[Ordered], [Dominion]', `
Notarius. She records everything the court does and keeps the official truth. Before that she led the [Built Alive] movement.

> Correct. And I am not upgrading.`);
who('oomi Prime', 'siart', 'Siart', 'Scout', '3\'1, or 5\'0 in his suit', '[Consilium], [Overclockers]', '[Adaptive], [Dominion]', `
One of the younger [Siart] who are tired of watching. He walks into the fight in a mechanized suit and works out where you will be before you do. He represents the Siart in the [Consul Envoy]. His cousin speaks for the Siart in the [Galactic Federation].`, { aliases: ['oomi'] });
who('voori Sub', '', 'Siart', 'Psionic', 'About 2\'10', '[Frontier Corps], [Verdant Accord]', '[Adaptive], [Collective]', `
Lives on [Pange Alpha], outside the court. Calm and observant. The bear is her host; the light that spills out of her hands is the Siart herself. She gets inside minds and bends what they see, and she uses it to protect the place she lives.

> Your thoughts… aren’t private.`, { aliases: ['voori'] });
P('Jay Linden', 'People', `The hacker who puts the files up in full. He tells everyone to check the dates: the governments knew in [2052]. See [the leak].

In [2057] the President pardons him on a stage in front of the whole world.`, { image: 'art/p-jay.webp', aliases: ['Jay'] });
P('Uncle X', 'People', `An old [Burnt One] who sits on a stack of cinder blocks way back by the fence of the [Ark construction yard], where you can see the whole ship. No second skin, a sun medallion on his chest, and strong opinions about your boots.

He says the third rib on the port side is crooked. Count from the bow. He's right.

> The sun will consume all! All power comes through the sun!`, { image: 'art/p-unclex.webp' });
P('Beau', 'People', `Logistics. If it's on the [Ark construction yard], he hauled it, and if it isn't, he hauled it somewhere else. He believes everything you tell him. There may be a goat in the truck.`, { image: 'art/p-beau.webp' });
P('Rafa', 'People', `[Nurse Alex]'s brother, twenty-three. He never left the block they grew up on, and half the street depends on him for something. Do you eat? Tell him you eat.`, { image: 'art/p-rafa.webp' });

P('Human', 'Species', `About 2.2 billion are left on Earth by the time of the [Appeal]. Some already live out among the [Federation of Colonies], which turns out to matter a great deal.

The [Terran] say humans are not Terran. The [Sethari] and the [Pthylane] have both made use of Earth before, and neither asked.`, { aliases: ['Humans', 'Humanity'] });
P('Pthylane', 'Species', `Tall, thin and very old. Long skulls, longer necks, dark eyes, and smooth skin somewhere between gray and purple. Earth called them the Greys.

They are masters of genetics and medicine, they hold a seat on the council of the [Galactic Federation], and they can no longer have children on their own. That last part is why Earth ever met them. See [the pact].

[Gowry] is Pthylane. The head of their council is the father of [Varduc] and [Undara].

If you played [Wayward Souls], you knew them as the Phylon.`, { aliases: ['Phylon', 'Grey', 'Greys'], image: 'art/p-pthylane.webp' });
P('Half-Pthylane', 'Species', `Part [Pthylane], part [Human], and a people of their own. The head is larger than a human's and smaller than a Pthylane's, usually bald, with solid dark eyes, and a long neck. Some are gray, and some are more on the pink side. [Varduc], [Undara] and the twins [Dink] and [Donk] are all half-Pthylane.

If you played [Wayward Souls], you knew them as the [Phylon-H].`, { aliases: ['Half-Phylon', 'Half Phylon'], image: 'art/p-varduc.webp' });
P('Vatkin', 'Species', `Big, strong and rarely quiet. [Kyv] was a mining slave before he was a Tribune, and [Demo] clears land on [Pange Alpha].

If you played [Wayward Souls], you knew them as Clones.`, { aliases: ['Vatkins'], image: 'art/p-demo.webp' });
P('Synth', 'Species', `Self-aware androids. Their movement for recognition is [Built Alive]. [Ayana] once led it and now keeps the record at [Varduc]'s court. [Selee] runs clearing crews.`, { aliases: ['Syntherian', 'Syntherians'], image: 'art/p-synth.webp' });
P('Siart', 'Species', `One people, two shapes. On its own a Siart is a drifter: four wings of light round a bright center, trailing fine threads. In a host it can be a small blue creature with enormous eyes, or a wolf, or a bear.

They began in the oceans and now live on worlds without number. They watch, they remember, and they trade in what they know. They were the only ones who voted to save [Earth] the first time.

A younger generation, [oomi Prime] among them, thinks watching is not enough.`, { image: 'art/p-siart-blue.webp', aliases: ['Drifter', 'Drifters'] });
P('Sethari', 'Species', `The reptilians, and conquerors with half a million years of practice. Bronze and gray scales, dark eyes, sharp teeth and a long tongue. They win wars, and they win committees.

Earth sits in their space, and they gain the most if it dies. They enslaved humans in ancient Sumer and Egypt, and their smuggling [warpgates] still cross Earth's orbit.

In [We Were Never Cargo] they are the main threat: the stolen ship is running along their old trade roads.`, { aliases: ['Reptilian', 'Reptilians'], image: 'art/p-sethari.webp' });
P('Gorf', 'Species', `A hive. Runners, spitters and heavies, and they keep coming. They hit the [trade hub] the day before the [Appeal], and the attack was aimed at [Varduc]'s delegation.

In [We Were Never Cargo] their hive ships are the last and worst place to go.`);
P('Terran', 'Species', `The first humans. Their civilization is more than 1.3 million years old, they helped found the [Galactic Federation], and Earth is a branch of the family that forgot where it came from.

The Terrans have not forgotten. They think of [humans] as a stain on their dynasty, and they hold a vote on the council.`, { aliases: ['Terrans'], image: 'art/p-terran.webp' });
P('Grenk', 'Species', `More Humpty Dumpty than Hutt. A round, egg-shaped body with the head built into it, almost no neck, short thick limbs and broad feet. The hide is rough, wrinkled and gray-brown. It can look like stone, but it is skin.

They come from worlds with extreme gravity, so there is no wasted space in them: dense inside, enormously strong, and very hard to knock over. They move as little as they need to.

In [We Were Never Cargo] a Grenk does half again as much work as anyone else on the ship and eats for two. The first ones aboard are freed from slavers.

## The details
- Shape: an egg. Head built into the body, almost no neck, short thick limbs, broad planted feet
- Hide: thick, rough, wrinkled, gray-brown. Organic, not mineral
- Face: broad and flat, with small dark deep-set eyes
- Build: layered bundles of muscle with no wasted space. No slug tail, no bodybuilder outline
- Movement: efficient, with very few gestures
- Politics: worlds this heavy are hard to expand from, so there are few of them and they have little influence`, { image: 'art/s-grenk.webp' });
P('Kelrin', 'Species', `An aquatic people. The body is rounded, blue and half see-through, like deep water holding a shape, with dark mottling, small green eyes, a slight curved mouth and long webbed fingers.

Out of the water they need water with them: a filled helmet, and a suit that works like a walking aquarium. The suit is how they get by, not who they are.

In [We Were Never Cargo] the suit cleans dirty water as it goes and its pumps run on your power. The first ones aboard are freed from slavers.

## The details
- Body: rounded, blue, fluid and half see-through, with dark mottling
- Face: a round head, small green eyes, a slight curved mouth
- Hands: long, broad, webbed fingers
- Out of the water: a helmet full of clear water, joined to a walking aquarium suit. The glass can be subtle, but the water is always there
- Not a green alien, and not an astronaut`, { image: 'art/s-kelrin.webp' });
P('Draveth', 'Species', `The person is the moss. The rock and the crystal are a body it grows for itself, each piece made for a job.

The head is mostly crystal, and the crystals are not decoration: they are where a Draveth keeps its memories. Rock and mineral plates carry and protect the rest. The moss binds it all together, and some of them style it like hair.

A body cracks, reforms and keeps growing, so no Draveth has one fixed shape for life. They tend to think slowly, forget almost nothing, and take their time saying so.

In [We Were Never Cargo] they eat raw iron, barely breathe, and shed a finished part every fourth meal. The first ones aboard are freed from slavers.

## The details
- Head: more crystal than rock, always, with large growths you can see from a distance. Never a stone human face with a few spikes
- Moss: alive and visible, holding the whole body together. It can look like hair, but it is not fur
- Body: broad, heavy mineral limbs in layered plates, with purple crystal. Color and arrangement vary from one to the next
- Inside: a heat core
- Diet: minerals, radiation and heat
- Mind: slow to start, stable, near-perfect recall
- Voice: deliberate, heavy, delayed`, { image: 'art/s-draveth.webp' });
P('Vorlune', 'Species', `Somewhere between a person and a bat in the face, with huge ears made for hearing their way around. Very long, very thin arms and legs, three long clawed fingers on each hand, and a big fluffy middle that does not match any of it.

You will find them around the [trade hub].

## The details
- Mammal, and hears by echolocation
- Face: between human and bat. Not a mouse, not a rat, and not an [Alorian]
- Ears: large, a bat's. The fur never swallows the face
- Hands: exactly three long fingers, each with a talon
- Limbs: long and very skinny
- Middle: far too big and far too fluffy for the rest`, { image: 'art/s-vorlune.webp' });
P('Thessari', 'Species', `A smooth, tapered, sea-green head with two bright cyan slits for eyes and no mouth to be seen. Instead of hands they have two long flat arms like ribbons, which curl and flex around whatever they are holding.

You will find them around the [trade hub].

## The details
- Head: a smooth tapered oval, sea-green, with no mouth showing
- Eyes: two bright cyan slits that glow
- Arms: two, flat like ribbons, narrowing toward the ends. They curl and flex. No fingers, and no extra tentacles
- Body: narrow and upright, on two legs
- They do not change shape`, { image: 'art/s-thessari.webp' });
P('Braxil', 'Species', `Broad, sturdy and horned like a horned toad, with rough overlapping scales the colour of earth, a wide blunt face, dark eyes and a crown of short spikes.

You will find them around the [trade hub].

## The details
- Looks: a horned toad, before anything else
- Skin: rough, overlapping, earthy scales
- Head: broad, flat and blunt, with dark eyes and short horns on the crown and cheeks. Never a long dragon snout
- Build: sturdy and upright, with heavy shoulders and limbs`, { image: 'art/s-braxil.webp' });
P('Velari', 'Species', `Smooth, gray-green and understated: a long rounded skull, dark almond eyes, a small mouth. Where you would look for an ear there is only an almond-shaped hollow with a fine ridge around it.

You will find them around the [trade hub].

## The details
- Skin: smooth, gray-green
- Head: long but rounded skull, dark almond eyes, small mouth, narrow jaw
- Ears: an almond-shaped hole on each side with a small even ridge, flush with the head. No flap, no panel, nothing mechanical
- Build: upright and plain. No horns, no fins, no glowing eyes`, { image: 'art/s-velari.webp' });
P('Voruk', 'Species', `It looks like a helmet. It is the head. A smooth peaked shell, purple skin like a spider's, a small mouth set in among the ridges, and four glowing purple eyes in two pairs.

You will find them around the [trade hub].

## The details
- Head: a smooth, peaked organic shell shaped like a medieval helmet. It does not come off
- Eyes: exactly four, glowing purple, in two pairs
- Mouth: small, set in, with ridges around it that match the face
- Skin: purple, textured like a spider's. No spider limbs, and not insects; that is the [Gorf]
- Build: upright, two legs, ordinary travel clothes`, { image: 'art/s-voruk.webp' });
P('Ornix', 'Species', `Short, orange and a little like a gnome, with large dark eyes and one long rounded crest that rises out of the head and curves at the tip. It is not a hat.

You will find them around the [trade hub].

## The details
- Skin: orange
- Crest: one, long and rounded, growing out of the head, tapering and curving slightly. Not a hat, not an antenna, not ears
- Face: large dark expressive eyes, small nose and mouth
- Build: short and compact, small under that head`, { image: 'art/s-ornix.webp' });
P('Kethra', 'Species', `The Continuance Scarabs. The Kethra is the beetle: long, dark, armoured, a little larger than a human brain, with a blue-green glow inside.

It attaches to someone who has died and takes the place of the brain. Its own blue-green fluid slowly restores the body and preserves it, so what gets up again is not rotting. It does smell terrible.

There is no hive mind. Each scarab is one person, and it can pass everything it knows to its larva. One line of memory can run for more than a million years and through countless bodies.

## Two ways to see it
To the Kethra, carrying a life forward is beautiful. To somebody whose father is being worn, it can feel like the worst disrespect there is. People call them Stinkbait and Rotwalkers, and those are not kind words.

## The details
- Scarab: long, dark, segmented shell, small legs, blue-green glow. Somewhat larger than a human brain
- On a host: the shell sits where the top of the skull was
- Host: muscle and connective tissue are kept, fat and flesh are used up. What is left is semi-hard and blue-gray with blue-green veins
- Smell: extremely foul
- Offspring: a scarab makes its own larva and hands down what it knows`, { aliases: ['Zombie Scarab', 'Continuance Scarabs'], image: 'art/s-kethra.webp' });
P('Lyrae', 'Species', `They float in open space, above and around the ports. You see them through the window, not at the bar.

The picture is an early idea. Neither their shape nor the spelling of their name is final.

## The details
- Shape: see-through and jellyfish-like, with flowing membranes and thin trailing filaments
- Light: soft cyan and violet
- Place: open space. Not a bar patron, not a biped, not in a spacesuit`, { aliases: ['Lyrare'], image: 'art/s-lyrae.webp' });
P('Vyrex', 'Wildlife', `A hunting cat built like a panther, purple and black in panda-like patches. Four barbed tendrils come out of its neck to grab prey and pin it down. Its natural enemy is the [Grathorn].

The [Clearing Crew] knocks them out and moves them. It never kills them.

Wildlife of [Pange Alpha].`, { image: 'art/s-vyrex.webp' });
P('Grathorn', 'Wildlife', `A giant dog-bear: the body of a black bear, a shaggy matted coat, and the face of an American Bully. Its natural enemy is the [Vyrex].

The [Clearing Crew] knocks them out and moves them. It never kills them.

Wildlife of [Pange Alpha].`, { image: 'art/s-grathorn.webp' });
P('Thragg', 'Wildlife', `A rhino the size of a wild boar, with smooth thick skin, two big tusks and a separate horn on the nose. They breed fast, and they have overrun other planets after being shipped there.

The [Clearing Crew] may kill them for food.

Wildlife of [Pange Alpha].`, { image: 'art/s-thragg.webp' });
P('Lontri', 'Wildlife', `A small deer-like body on very long legs. It reaches the treetops by standing tall, not by stretching its neck.

Wildlife of [Pange Alpha].`, { image: 'art/s-lontri.webp' });
P('Murrin', 'Wildlife', `A burrower the size of a prairie dog and halfway to being a monkey, with thumbs, dense dark hair and a bare face like a gorilla's.

Wildlife of [Pange Alpha].`, { image: 'art/s-murrin.webp' });
P('Skael', 'Wildlife', `A flying insect as big as a vulture, something like a mosquito and something like a flying ant. Its bite paralyses mammals.

Wildlife of [Pange Alpha].`, { image: 'art/s-skael.webp' });
P('Skreek', 'Wildlife', `A small flying creature closer to a pterodactyl than a parrot, with a long bill full of teeth. It can learn to mimic a little human speech.

Wildlife of [Pange Alpha].`, { image: 'art/s-skreek.webp' });
P('Glyde', 'Wildlife', `A gerbil with the wings of a bat. It is not a bat.

Wildlife of [Pange Alpha].`, { image: 'art/s-glyde.webp' });

const cls = (t, role, races, moves, extra = '', o = {}) => P(t, 'Classes', `
${role}

## Moves
${moves.map(m => `- **${m[0]}**: ${m[1]}`).join('\n')}
${extra}`, { facts: { 'Open to': races }, ...o });
const H = '[Human]', PT = '[Pthylane]', HP = '[Half-Pthylane]', SY = '[Synth]', VA = '[Vatkin]';
cls('Combatant', 'Gets close and stays there. [Ayana] and [Demo] are Combatants.', [H, SY, VA].join(', '), [['Breach', 'pierce armor'], ['Firebomb', 'burn a cluster'], ['Adrenaline', 'gain 2 action points and focus'], ['Crossfire', 'suppress a cluster']], `
## Where it came from
A new class. [Wayward Souls] had one fighter class, the [Landing Crew Forces], and this is part of what it became.`);
cls('Enforcer', 'Stands in front. Draws fire, holds a shield and takes the hit meant for somebody else. [Sarge] is the one to copy.', [H, SY, VA].join(', '), [['Shield wall', 'shield allies within three tiles'], ['Taunt', 'draw fire and brace'], ['Sidearm precision', 'an accurate shot that may stun'], ['Shield bash', 'stun and strip armor']], `
## Where it came from
A new class. [Wayward Souls] had one fighter class, the [Landing Crew Forces], and this is part of what it became.`);
cls('Scout', 'One target, one shot, a long way off. [Lamar], [Selee] and [oomi Prime] are Scouts.', [H, HP, SY, VA].join(', '), [['Marked shot', 'expose a priority target'], ['Overwatch+', 'two reaction shots'], ['Deadeye', 'ignore cover, with extra damage to bosses'], ['Pinning shot', 'root and suppress']]);
cls('Saboteur', 'Bleeding, poison and patience. [Sanguina], [Kyv] and [Broc] are Saboteurs.', [H, VA, HP, SY].join(', '), [['Throwing knives', 'stack bleeding'], ['Venom', 'poison and slow'], ['Execution', 'finish a target below 40% health'], ['Lacerate', 'bleed and poison a cluster']], `
## Older names
The launch document calls this class Fixer. Before that, the nearest thing in [Wayward Souls] was the [Scavenger Type].`, { aliases: ['Fixer'] });
cls('Engineer', 'Drones, turrets and anything that stops people moving. [Briggs], [Dink] and [Varduc] are Engineers.', [H, PT, SY, HP].join(', '), [['Drone scan', 'mark and slow a cluster'], ['Drone stun', 'stun a target'], ['Anchor', 'root a cluster'], ['Sentry', 'deploy a turret for three rounds']]);
cls('Medic', 'Keeps people standing. [Nurse Alex], [Donk] and [Undara] are Medics.', [H, PT, HP, SY].join(', '), [['Triage', 'heal 16 and cleanse'], ['Stabilize', 'revive, or heal 12 and shield'], ['Field clinic', 'heal and cleanse the squad'], ['Stimulant', 'grant 1 action point and focus']]);
cls('Psionic', 'Fights inside other people’s heads. Rare. [Gowry] and [voori Sub] are Psionics.', [H, PT, HP].join(', '), [['Compel', 'turn a target on its friends'], ['Silence', 'suppress a cluster'], ['Mind lock', 'stun and mark'], ['Fracture', 'confuse a cluster']], `
## Older names
Called [Psionics] in [Wayward Souls], with its own badge.`);
cls('Symbologist', 'Makes everyone else better. Rare. [Saro] is a Symbologist.', [HP, H].join(', '), [['War script', 'more damage and aim for the squad'], ['Ward', 'shield the team'], ['Quickscript', 'grant 2 action points'], ['Erase', 'strip armor and mark']], `
## Older names
Called [Symbology] in [Wayward Souls]. The badge shows a tattoo machine and a strand of DNA.`);
P('Alignment', 'Classes', `Everyone has a method and a motive.

Method is [Ordered], [Adaptive] or [Chaotic]. Motive is [Collective], [Self] or [Dominion].

Three people in a squad who share one get a bonus, and four get a bigger one. Two is not enough. A squad can hold one method bonus and one motive bonus at the same time, and there is no penalty for mixing.

## Method
- Ordered: health and attack
- Adaptive: speed
- Chaotic: critical hits

## Motive
- Collective: healing and shields
- Self: personal damage
- Dominion: damage to weakened enemies`, { aliases: ['Ordered', 'Adaptive', 'Chaotic', 'Collective', 'Self', 'Dominion'] });

const fac = (t, type, body, o = {}) => P(t, 'Factions', body, { facts: { Type: type }, ...o });
fac('Federation of Colonies', 'Coalition', `Outsiders from everywhere, led by [Varduc]. There are already [humans] among them, which gives him the right to speak for Earth. They are the ones who file the [Appeal]. Governed by the [Consilium]. Its people bring their own causes with them: the [Verdant Accord], [Built Alive] and [The Awakened] among them.`);
fac('Galactic Federation', 'Government', `The council that decided once already to let Earth die. The [Terran], [Sethari], [Pthylane] and [Siart] all vote. See the [Appeal].`);
fac('Consilium', 'Governing body', `[Varduc]'s court, and the central authority of the [Federation of Colonies]. It deals with the outside through the [Consul Envoy].

- [Gowry], Praetor Prime: loyalty and enforcement
- [Saro], Prefect: foresight and disruption
- [Kyv], Tribune: execution and chaos
- [Undara], Quaestor: control and logic
- [Ayana], Notarius: truth and memory`, { aliases: ['The Consilium'], image: 'art/pendant.webp' });
fac('Consul Envoy', 'Diplomacy', `Eight members who speak for their people to the [Consilium]: six from Earth and two who are not human.`);
fac('Frontier Corps', 'Military', `What the [AIF] became. First in, boots on the ground, wherever people are being moved or a colony is in trouble. [Sarge], [Briggs], [Lamar] and [Nurse Alex] all serve.`);
fac('AIF', 'Military', `The force [Sarge] and his crew belong to on Earth. It later becomes the [Frontier Corps].`);
P('Clearing Crew', 'Factions', `The people who go in first on [Pange Alpha] and make the land safe to live on. They work for the [Colonial Works Authority]. They are builders, not soldiers, and the planet does not care about the difference.

## The crew
- [Selee], CLR-01, scout and squad lead
- [Demo], CLR-07, combatant
- [Dink], CLR-12, engineer
- [Donk], CLR-13, medic
- [Broc], on work release

## What lives there
[Vyrex] and [Grathorn] are knocked out and moved, never killed. [Thragg] are invasive, and dinner.`, { aliases: ['Clearing Crews', 'Land clearing crew'], image: 'art/p-selee.webp' });
fac('Colonial Works Authority', 'Construction', `Clears land, builds, hauls and gets a planet ready to live on. Dangerous work. [Selee], [Demo], [Dink] and [Donk] are on the crews.`);
fac('Red Ledger', 'Contracts', `Bounties, assassinations and recovery, run as a contract system with no government behind it. [Sanguina], [Selee] and [Ayana] all have a line in it.`);
fac('Earth Underworld', 'Criminal', `Earth's cartels and syndicates, still working after they leave Earth. [Sanguina] came up through it.`);
fac('Rift Rats', 'Haulers', `Spacefaring traders. Mostly legal, with a good deal of smuggling. [Broc] and [Kyv] know them well.`);
fac('Unbound Collective', 'Anarchist', `No government, no law, no authority, and no headquarters to complain to. [Broc] has friends there.`);
fac('Overclockers', 'Technology', `Hackers and augmenters who think the body is a first draft. [Dink], [Donk] and [oomi Prime] are members.`);
fac('Verdant Accord', 'Preservation', `Wants every living thing kept alive, on every planet. [Saro] belongs, which explains the cats.`);
fac('The Directive', 'Order', `Believes strict law and hierarchy are what keep people alive. [Gowry] and [Undara] agree.`, { aliases: ['Directive'] });
fac('The Awakened', 'Belief', `People of many species who share one idea: most beings are not aware of a deeper reality. It has no single doctrine.`, { aliases: ['Awakened'] });
fac('Built Alive', 'Movement', `The [Synth] movement to be recognised as people. [Ayana] led it.`);
fac('Helix Dynamics', 'Private army', `Took the Texas lithium mine off the military, with the governor of Texas behind them. Without lithium the [Arks] go nowhere.`, { aliases: ['Helix'], image: 'art/p-helix.webp' });

P('Earth', 'Places', `Hot, short of water and running out of time. The high is one-eighteen and nobody goes out without a [second skin]. Governments learned in [2052] that an [extinction event] was coming.

Most people get up, check their collar and go to work.`, { image: 'art/earth.webp' });
P('Ark', 'Places', `The ships built to carry people off [Earth]. If you help build one you get a bed, three meals and a seat. The American one is going up at the [Ark construction yard].

On their own the Arks could only ever reach open space. The [warpgates] change that.`, { aliases: ['Arks'], image: 'art/cover.webp' });
P('Ark construction yard', 'Places', `Where the American [Ark] is being built, and where you live once you sign the form. There is a kitchen, sometimes. [Beau] does the hauling. [Uncle X] sits at the back by the fence.`, { aliases: ['Ark yard'] });
P('Pange Alpha', 'Places', `The planet [Varduc] offers. Mass landing zones by region, sixty days of quarantine, and then a choice: a condo near the city or land with a small house to live in while you build a bigger one.

In [Wayward Souls] the settlers landed on New Pangaea, named for its single landmass.

## Wildlife
- Hunters: [Vyrex] and [Grathorn], who hate each other
- Grazers and burrowers: [Lontri], [Murrin] and the invasive [Thragg]
- In the air: [Skael], [Skreek] and [Glyde]`, { aliases: ['New Pange', 'New Pangaea'], image: 'art/pange.webp' });
P('Trade hub', 'Places', `A small trade planet, one hop from the hearing. The delegation of the [Federation of Colonies] stays here the day before the [Appeal]. So do the [Gorf], briefly.

## Who you meet
- [Draveth], [Grenk] and [Kelrin]
- [Vorlune], [Thessari] and [Braxil]
- [Velari], [Voruk] and [Ornix]
- [Kethra]
- [Lyrae], outside the window

## Other hubs
Who fills a hub depends on who owns it. In a hub run by one power, about seven in ten people are theirs, so a hub in [Sethari] space is mostly Sethari. Hubs in neutral space are mixed. Far out, it is mostly everyone else.`, { image: 'art/s-trade-hub.webp' });
P('Warpgate', 'Places', `Old [Sethari] smuggling gates sit just outside Earth's atmosphere. They were built to take things from Earth. [Varduc] wants them to take people.`, { aliases: ['Warpgates'], image: 'art/gate.webp' });

P('Second skin', 'Things', `What you wear so the sun doesn't kill you. Hold it up to a lamp every morning and look for pinholes. Seal the collar. Good patches are hard to find and the bad ones fall off around noon.

People who stop wearing one are called [Burnt Ones].

The suit goes all the way back to [Wayward Souls], which had an Earth Skin and an Earth Old Second Skin. It is part of daily life in two of the early stories, [Hope's Fading] and [The Diaries of Jim Reece].`, { aliases: ['Second skins'] });
P('Burnt One', 'Things', `Someone who has stopped wearing a [second skin]. They say the sun is not angry with us. People step around them. [Uncle X] is the best known.

Their rise is one of the subjects of [Hope's Fading], an early story.`, { aliases: ['Burnt Ones'] });
P('Extinction event', 'Events', `What is coming for [Earth]. It was found in [2052], with 27 years on the clock, which makes it 2079. People need to be gone well before that, about 20 years after it was found.`);
P('2052', 'Events', `Governments learn about the [extinction event], and tell the public the instruments were wrong.`, { image: 'art/secret.webp' });
P('The leak', 'Events', `After [2052] and before the stage in [2057], [Jay Linden] publishes everything: what is coming, when, and who signed off on the lie.`, { aliases: ['Leak'] });
P('2057', 'Events', `The Stage. The President pardons [Jay Linden], declares martial law and guarantees a seat to anyone who works on the [Arks]. Then somebody shoots at him, and you are standing close enough to do something about it. [Sarge] notices.`, { aliases: ['The Stage'], image: 'art/rally.webp' });
P('2067', 'Events', `Ten years after the stage. The [Appeal] is heard.`);
P('Appeal', 'Events', `The [Galactic Federation] votes on whether to help [Earth], and the first vote goes against it. In [2067] [Varduc] demands a second one. The first time, only the [Siart] voted to help. The [Sethari] will never turn. The [Pthylane] and the [Terran] are the ones to watch.`, { aliases: ['The appeal'], image: 'art/court.webp' });

const old = (t, body, o = {}) => P(t, 'Wayward Souls', body, { ...o });
old('Wayward Souls', `The first version of this universe: an online role-playing game on a message board, with races, classes, pets, trades and its own wiki. It ran from 2002 to 2011, and it grew out of stories that go back to a dream in 1997: see [How it began].

If you played it, you will know the badges: [Scavenger Type], [Symbology], [Psionics] and [Landing Crew Forces].

## People and peoples
- [Alorian]
- [Clone]
- [Cyborg]
- [Phylon-H]
- [Gorflaxian]
- [House of Tonuu]
- Tompkin, Talvis, [Gobo] and [The first Nicodemus|Nicodemus]

## Do you remember something?
Add it below. Put a name in brackets and it gets a page.`, { image: 'art/old/hologram.webp' });
P('How it began', 'Wayward Souls', `
In 1997 Bruce was sixteen and had a dream: everyone was being evacuated off [Earth] into a giant [Ark] ship. Bruce woke up and wrote a short story about it. Then a book, then several more short stories, and several more books.

The universe has been living in Bruce’s head ever since.

## The years
- **1997**: the dream, and the first short story
- **2002 to 2011**: [Wayward Souls] runs as an online game
- **2023**: work on the universe starts again, first as [Wayward Sails] and now as [Shots in the Void]

The ark from the dream is still at the centre of it. [Carry On] ends at its ramp.

## The stories
- [Hope's Fading]
- [The Diaries of Jim Reece]`, { aliases: ['The dream'] });
P('The Diaries of Jim Reece', 'Wayward Souls', `
One of the early stories of this universe, told as a journal. Jim Reece is 24, works for NASA on the Aura satellite, and describes himself as a typical nerd. His team has just worked out when life on [Earth] will end, and they are not allowed to tell anyone. He has not been outside without a [second skin] since he was six.

> I will say to you not to look at this as merely a journal but more of a warning to future civilizations.

## The message
Two listening stations on two continents pick up the same signal, 63 seconds long and repeating. It says to watch the crops, and gives a place in England. That night three men in plain clothes knock on Jim's door and put him on a military transport.

At the site he has to stand up in front of everyone and explain how and when they are all going to die. That evening two balls of light dance over the field, and when they go there are marks in the crops.

## The giant Etch-a-Sketch
Crop circles are a slow way to hold a conversation. So the team builds a giant version of an ancient piece of technology: the Etch-a-Sketch.

The aliens magnetise and polarise a symbol onto it. The team copies the picture down, the board erases, and the next symbol comes. Copy, erase, copy, erase, until they have long lines of code, and then the cipher key to read them.`, { aliases: ['Jim Reece', 'Jim Reese', 'The Diaries of Jim Reese', 'Etch-a-Sketch'] });
P("Hope's Fading", 'Wayward Souls', `
One of the early stories of this universe. No war room and no heroes: it follows a normal person through ordinary days on [Earth] while all of this is going on around them.

It is about the dull daily business of living in a [second skin], the rise of the [Burnt Ones], and the [New World philosophy].`, { aliases: ['Hopes Fading'] });
old('Scavenger Type', `Two pistols, a switchblade and a pile of coins on a red shield. This was the basic rogue class of [Wayward Souls], drawn alongside the Nomad.

Today, look at the [Saboteur].`, { aliases: ['Scavenger', 'Scavengers'], image: 'art/old/scavenger.webp' });
old('Symbology', `A tattoo machine, a strand of DNA and black tribal marks on a grey shield. The class lives on as the [Symbologist], and [Saro] is the one to watch.

See also the [House of Tonuu].`, { image: 'art/old/symbology.webp' });
old('Psionics', `A yellow shield, a face with a third eye, and spoons that will not stay straight. The original Psionic wore a crown and a seahorse at her throat, and her hair never came down. Today's class is the [Psionic].`, { image: 'art/old/psionics.webp' });
old('Landing Crew Forces', `LCF. Two swords and an officer's badge from [New Pangaea] on a blue shield. If you were a fighter in [Wayward Souls], this was you.

In the original story they are the large military presence aboard the ships that leave Earth. When the ships find a planet with a single landmass, the LCF are the first ones out of the door.

## Today
There is no single fighter class any more. The LCF was split into two new ones that did not exist back then:

- [Combatant]: gets close and does the damage
- [Enforcer]: holds the front line and takes the hits`, { aliases: ['LCF', 'Fighter'], image: 'art/old/lcf.webp' });
old('The first Nicodemus', `A Nicodemus turns up in the old [Wayward Souls] files, in a white hat and a pinstripe suit. The name came back years later on [Demo].

The [Clone] race had a pinstripe suit of its own, and Demo is a [Vatkin], which is what the Clones became.`, { image: 'art/old/nicodemus.webp' });
old('Alorian', `A tall, narrow, furred people who stand upright like meerkats. There is a pencil drawing, a colour version of it, and a figure sitting on a kerb next to a cyborg in one of the old street scenes.`, { aliases: ['Alorians', 'Alherain', 'Al-Harain'], image: 'art/old/alorian.webp' });
old('Clone', `One of the original races of [Wayward Souls], with its own men, women and pinstripe suit. Today they are the [Vatkin]. If you played a Clone, that is who you are now.

Where they came from is told in [The original story].`, { aliases: ['Clones'], image: 'art/old/clone.webp' });
old('Phylon-H', `Phylon spliced with human DNA, in experiments the Phylon first ran to cultivate [Earth].

Today they are the [Half-Pthylane].`, { image: 'art/old/tompkin.webp' });
old('House of Tonuu', `Said “tawn-ew”. Master Tonuu was a warlord who spliced his own children into [Phylon-H] and gave them a strict military upbringing. He is the grandfather of [Symbology].`, { aliases: ['Tonuu', 'Master Tonuu'] });
old('The original story', `The background players read before their first turn in [Wayward Souls]. The years have moved since then, but a lot of today's universe is already here.

## What it says
- **1960s**: an empire called the Universe Federation, run by the Phylon, collects slaves from other worlds. Humans turn out to be the toughest. One of the ships is lost in New Mexico
- **2002**: a plague kills all but about forty of the captive humans. The Federation learns to clone them, and a [Festa Beast] carries the litters, nine to twelve at a time. The [Clone|Clones] are stronger than any natural human
- **2092**: [Earth] is almost unlivable. People wear synthetic skin and rarely live past 22. Cold fusion arrives, too late
- **2098**: four giant ships leave early, before the people left behind can destroy them
- **2182**: the Federation builds [Cyborg|cyborgs] that never stop working. The Clones are sent to a small farming planet, and the Phylon there set them free
- **About forty years before the ships land**: it finds the [Gorflaxian|Gorflaxians], and the cyborgs are sent away and freed too
- **2294**: the ships land on New Pangaea. The [Landing Crew Forces] walk out and meet hairless people coming out of the houses. Those are the Clones

> What will you do? What will you become?

## What is still true
- A synthetic [second skin], and an [Ark]
- Greys who took people from Earth: the [Pthylane]
- A freed race of clones: the [Vatkin]
- Hive insects: the [Gorf]
- One planet with one landmass: see [Pange Alpha]`, { image: 'art/old/hologram.webp', aliases: ['Universe Federation'] });
old('Gobo', `A non-player character in [Wayward Souls]: green, broad and not smiling. You will find Gobo around the hologram table.`, { image: 'art/g/gobo-1.webp' });
old('Festa Beast', `The animal that carried the first [Clone|Clones] in [The original story], in litters of nine to twelve.`);
old('Cyborg', `The slaves who replaced the [Clone|Clones] in [The original story]. The Universe Federation built them in 2182 around an artificial mind it had found on another world. They were stronger than Clones and never had to stop, but it took thousands of Phylon to keep them running. When the [Gorflaxian|Gorflaxians] came along, the cyborgs were shipped off and freed.

There were several kinds, including one built for mining.

## Today
Look at the [Synth]: self-aware machines who want to be recognised as people.`, { aliases: ['Cyborgs'] });
old('Gorflaxian', `Insect-like people from the planet Gorflax who need very little food and can lift ten times their own weight. In [The original story] the Universe Federation enslaved them by killing their queen.

## Today
Look at the [Gorf].`, { aliases: ['Gorflaxians', 'Gorflax'] });
addPages(P);
for (const [t, text] of Object.entries(more)) { const p = pages.find(x => x.title === t); if (!p) throw new Error(`No page called ${t}`); p.body += '\n\n' + text.trim(); }
// The long pages. A people's page is replaced; the others get a longer opening and keep their sections.
const page = t => { const p = pages.find(x => x.title === t); if (!p) throw new Error(`No page called ${t}`); return p; };
P('Alherain', 'Species', '', { image: 'art/p-alherain.webp', aliases: ['Al-Harain'], facts: {'Height': '4½ to 5½ feet', 'Descended from': 'Small desert jumpers, like kangaroo mice', 'Home': 'A low-gravity world of deserts, volcanic islands and deep clear ocean', 'Sacred metal': '[Vaerun]', 'Seat on the council': 'None. They have not reached space', 'Playable': 'Not at first'} });
for (const [t, kind, body, o] of history) { const p = pages.find(x => x.title === t); if (p) { p.kind = kind; p.body = body; } else pages.push({ title: t, kind, body, ...o, facts: o?.facts || [] }); }
for (const [t, body] of Object.entries(peoples)) page(t).body = body;
for (const [t, d] of Object.entries({ ...longer, ...corners })) {
  const p = page(t), rest = p.body.split(/\n(?=## )/).slice(p.body.startsWith('## ') ? 0 : 1);
  for (const x of d.drop || []) if (!rest.some(s => s.startsWith(`## ${x}\n`))) throw new Error(`${t} has no section called ${x}`);
  p.body = [d.open, ...rest.filter(s => !(d.drop || []).some(x => s.startsWith(`## ${x}\n`))), d.after].filter(Boolean).map(s => s.trim()).join('\n\n');
}
const lose = (t, ...gone) => { const p = page(t); p.aliases = (p.aliases || []).filter(a => !gone.includes(a)); };
lose('Pthylane', 'Phylon'); lose('Half-Pthylane', 'Half-Phylon', 'Half Phylon'); lose('Alorian', 'Alherain', 'Al-Harain'); lose('Pange Alpha', 'New Pange', 'New Pangaea'); lose('Demo', 'Nicodemus');
page('Phylon-H').aliases = ['Half-Phylon', 'Half Phylon']; page('Vatkin').aliases = ['Vatkins']; page('The first Nicodemus').aliases = ['Nicodemus'];
page('2057').aliases = [...(page('2057').aliases || []), 'Martial law'];
page('Broc').image = 'art/p-broc.webp'; page('voori Sub').image = 'art/p-voori-sub.webp'; page('Saboteur').image = 'art/p-sanguina.webp';
page('Human').image = 'art/p-human.webp';
page('Human').facts.push(['Height', 'Any'], ['Descended from', '[Terran] settlers and the people already on [Earth]'], ['At Varduc’s court', '[Saro]'], ['Seat on the council', 'None'], ['Playable', 'Yes']);
page('Half-Pthylane').facts.push(['Descended from', '[Pthylane] and [human] parents'], ['Born', 'Off Earth, all of them'], ['At Varduc’s court', '[Varduc] and [Undara]'], ['Seat on the council', 'None of their own'], ['Playable', 'Yes']);
page('Vatkin').facts.push(['Height', "6'5 to 7'2"], ['Descended from', 'Cloned from [Terran] stock'], ['Hair', 'None'], ['Children', 'None. They were made sterile'], ['At Varduc’s court', '[Kyv]'], ['Seat on the council', 'None'], ['Playable', 'Yes']);
page('Synth').facts.push(['Full name', 'Syntherian'], ['What they are', 'Self-aware people, built and not born'], ['At Varduc’s court', '[Ayana]'], ['Seat on the council', 'None'], ['Playable', 'Yes']);
page('Pthylane').facts.push(['On Earth they are called', 'The Greys']); page('Sethari').facts.push(['On Earth they are called', 'Reptilians, and once, gods']); page('Siart').facts.push(['On Earth they are called', 'The Blues']);
for (const [now, today, then, first] of names) for (const t of [now, then]) {
  const f = page(t).facts, at = f.find(x => x[0] === 'Name today'), link = (p, n) => p === n ? `[${p}]` : `[${p}|${n}]`;
  if (at) at[1] += ` and ${link(now, today)}`; else f.unshift(['Original game name', link(then, first)], ['Name today', link(now, today)]);
}
for (const p of pages) p.gallery = galleries[p.title === 'Phylon' ? 'phylon' : slugify(p.title)] || [];
export default pages;
