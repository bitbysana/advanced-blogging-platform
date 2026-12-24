CATEGORIES = [
    ("Design", "design", "Layout, type and the small choices people feel."),
    ("Engineering", "engineering", "Building software that stays easy to change."),
    ("Food", "food", "Simple cooking and why it works."),
    ("Learning", "learning", "Study habits, notes and staying curious."),
    ("Outdoors", "outdoors", "Walking, packing and paying attention."),
    ("Photography", "photography", "Light, framing and everyday pictures."),
]

USERS = [
    ("nora_hale", "Nora", "Hale", "Demo author. Writes about interfaces, type and quiet design."),
    ("sam_rivers", "Sam", "Rivers", "Demo author. Likes small programs and long walks."),
    ("ivy_stone", "Ivy", "Stone", "Demo author. Cooks, photographs, repeats."),
    ("leo_marsh", "Leo", "Marsh", "Demo reader who always has one more question."),
]

POSTS = [
    {
        "author": "nora_hale",
        "category": "design",
        "style": "tiles",
        "tags": ["Layout", "Typography"],
        "title": "White Space Is a Material",
        "body": """
Beginners treat empty space as the part of the page that is not finished yet. After a while you start to see it the way a carpenter sees a joint: it holds the visible pieces together.

## Space says what belongs together

Put a caption close to a picture and nobody asks which picture it describes. Move it halfway to the next one and you need a line, a box or an arrow to explain what distance used to say for free.

A useful test is to remove every border from a screen. If the groups are still clear, the borders were decoration. If everything falls apart, the spacing was not doing its job.

## Three steps are enough

You rarely need a long scale. Most screens work with three distances:

- **Small** inside one thing, such as an icon and its label
- **Medium** between related things
- **Large** between topics

> When two gaps are almost equal, make them equal. When they are meant to differ, make it obvious.

## Leave some of it alone

The hardest part is defending space after launch. Every empty corner looks like an invitation. Before you fill one, ask what the reader will stop noticing because of it.
""",
    },
    {
        "author": "sam_rivers",
        "category": "engineering",
        "style": "orbits",
        "tags": ["Python", "Clean Code"],
        "title": "Write the Function You Wish You Had",
        "body": """
When a piece of code feels heavy, I stop writing it and write the line that would call it instead. That single line usually tells me what the function should be named, what it needs and what it should return.

## Start from the outside

Say you want to greet the people who joined this week. Write that sentence first:

```
for member in joined_since(last_monday):
    send_welcome(member)
```

Neither function exists yet, and that is the point. You have already decided that one finds people and the other talks to them. They will not get mixed up later.

## Then fill in the middle

Now each part is small enough to be boring:

```
def joined_since(moment):
    return Member.objects.filter(joined_at__gte=moment)
```

Boring code is a compliment. You can read it once, trust it and move on.

## Signs that you skipped the first step

1. The name contains the word *and*.
2. It takes a flag that changes what it does.
3. You need a comment to explain the call, not the body.

None of these are crimes. They are just a hint that the outside was never designed.
""",
    },
    {
        "author": "ivy_stone",
        "category": "food",
        "style": "arches",
        "tags": ["Bread", "Beginners"],
        "title": "A Loaf for People Who Think They Can't Bake",
        "body": """
This loaf needs four ingredients, one bowl and almost no effort. What it does need is time, and time is happening anyway.

## What goes in

| Ingredient | Amount |
| --- | --- |
| Strong white flour | 500 g |
| Water, cool | 375 g |
| Salt | 10 g |
| Dry yeast | 2 g |

## What you do

1. Stir everything until no dry flour is left. It will look rough. Good.
2. Cover the bowl and leave it on the counter overnight.
3. In the morning, fold the edges into the middle and turn the dough over.
4. Let it rest while an empty lidded pot heats in the oven at 240 °C.
5. Bake in the pot for 30 minutes with the lid on, then about 15 without.

## Why it works

Kneading lines up gluten by force. A wet dough left alone does much of the same work slowly. The lid traps steam, so the crust stays soft long enough for the loaf to rise.

Let it cool before cutting. This is the only difficult step.
""",
    },
    {
        "author": "ivy_stone",
        "category": "photography",
        "style": "hills",
        "tags": ["Light", "Beginners"],
        "title": "One Window, Seven Photographs",
        "body": """
Before you buy a lens, spend a day with a window. Put a cup on a table beside it and photograph the same cup seven times between breakfast and dusk.

## Only the light changes

Keep the cup, the table and your position fixed. By the third frame you will notice things you normally walk past:

- Morning light comes in low and draws long shadows.
- At midday the room looks flat, even though it is brighter.
- Clouds act like a curtain and soften every edge.

## Turn off the lamp

Mixing a warm bulb with cool daylight gives the camera two answers to the question *what is white?* Pick one source. If the shadows are too dark, lean a sheet of white paper opposite the window.

## Look at them side by side

Lay the seven pictures out in order and choose the one you like. Now describe why, without using the word *nice*. That sentence is worth more than any setting, because you can use it tomorrow with a different cup.
""",
    },
    {
        "author": "sam_rivers",
        "category": "outdoors",
        "style": "hills",
        "tags": ["Packing", "Walking"],
        "title": "Pack for the Walk You Are Taking",
        "body": """
Most heavy bags are full of other trips. There is the rain jacket from last autumn, the spare battery for a camera left at home and a rope, for reasons nobody remembers.

## Empty it first

Start from nothing every time. Lay things on the floor and make each one answer a question:

- Will I use it today?
- Will I be in trouble without it?

If both answers are no, it stays.

## The short list

For a day on a marked path in mild weather, mine looks like this:

1. Water and something to eat
2. One warm layer and one dry one
3. A paper map, because it never runs out of battery
4. A small first aid kit
5. A torch, even in the morning

Mountains, winter and remote places need more than this. Check the local advice before you go.

## Leave a note

Tell someone where you are going and when you expect to be back. It weighs nothing and it is the most useful thing on the list.
""",
    },
    {
        "author": "nora_hale",
        "category": "learning",
        "style": "orbits",
        "tags": ["Notes", "Habits"],
        "title": "Notes You Will Read Again",
        "body": """
I used to copy down everything and read none of it. The notebooks were tidy and useless. What changed was a simple rule: write for someone who was not in the room.

## That person is you

In three months you will have forgotten the context. A line such as *check the second option* is a riddle. *Try the smaller font on phones, the long titles wrap badly* is a note.

## Use your own words

If you can only repeat the original sentence, you have not understood it yet. Close the book, wait a moment, then write what stayed. The gaps show you what to read again.

> A note is finished when it still makes sense with the source taken away.

## Give each note one job

- One idea for each note
- A title that states the idea, not the topic
- A link to the note that made you think of it

*Colour* is a topic. *People notice contrast before colour* is an idea, and you can argue with it later.
""",
    },
    {
        "author": "sam_rivers",
        "category": "engineering",
        "style": "tiles",
        "tags": ["WebSockets", "Realtime"],
        "title": "When a Page Should Update Itself",
        "body": """
Live updates feel magical, so it is tempting to add them everywhere. They also mean open connections, new failure modes and content that moves while somebody is reading it.

## Ask who is waiting

A conversation is a good fit. Two people are looking at the same thing and each is waiting for the other. A monthly report is not. Nobody is staring at it, hoping for a new row.

## Plan for the gap

Connections drop. A laptop sleeps, a train enters a tunnel. The useful question is not *how do I stay connected* but *what happens in between*:

1. Show that the page is no longer live.
2. Fall back to asking the server every few seconds.
3. After reconnecting, load what was missed before trusting new messages.

The third step is the one people forget. Without it, the page looks healthy and is quietly missing a message.

## Do not move the furniture

If new content arrives above the reader, their paragraph jumps. Mark new items, count them, let people choose when to look. Live should mean *fresh*, never *restless*.
""",
    },
    {
        "author": "nora_hale",
        "category": "design",
        "style": "arches",
        "tags": ["Accessibility", "Mobile"],
        "title": "Design for the Thumb",
        "body": """
Hold your phone in one hand and try to touch the top corner. You either stretch, shuffle the phone down your palm or bring in the other hand. Now think about how many apps put the most important button there.

## Two zones

It helps to split a tall screen in half. The upper part is for **looking**: titles, pictures, status. The lower part is for **doing**: tabs, confirmations, the next step.

A large title at the top is not wasted space in this model. It pushes the first useful row down to where a thumb can reach it.

## Big enough to miss a little

Targets need room for imprecise fingers. The icon can stay small as long as the area around it responds. Leave some distance between *Save* and *Delete* too.

## Test it properly

- Use only one hand
- Use the other hand
- Make the text as large as it goes
- Try it while walking slowly somewhere safe

Things that seemed fine at a desk will annoy you within a minute. That is the cheapest research you will ever do.
""",
    },
    {
        "author": "ivy_stone",
        "category": "food",
        "style": "orbits",
        "tags": ["Kitchen", "Habits"],
        "title": "Season in Layers, Not at the End",
        "body": """
Two pots of soup can use the same amount of salt and taste completely different. The difference is when it went in.

## Early salt travels

Salt added to onions draws out water and helps them soften. Salt in the pasta water reaches the inside of the pasta. Salt sprinkled on top at the table stays on top, and you taste it first and only there.

## Taste more often than feels normal

Taste after each new ingredient, not only when the dish is done. You are not checking whether it is good. You are learning what each step changed.

When something is flat but already salty enough, reach for something else:

- **Lemon or vinegar** makes it brighter
- **Butter or oil** makes it rounder
- **A pinch of sugar** softens sharp tomatoes

## Keep a clean spoon nearby

It sounds silly, but most people stop tasting because there is no spoon within reach. Put three in a glass by the stove and your cooking will improve by the weekend.
""",
    },
    {
        "author": "nora_hale",
        "category": "photography",
        "style": "tiles",
        "tags": ["Framing", "Practice"],
        "title": "Crop With Your Feet",
        "body": """
It is easy to stand still and let the zoom do the work. The picture gets bigger, but it does not get closer, and you can feel the difference.

## Moving changes the story

Take two steps forward and the background shrinks behind your subject. Kneel, and a small plant becomes a tree. Step left and the bin that ruined the picture disappears behind a wall.

None of this can be repaired later. Cropping removes things from the edges. It never moves what is in the middle.

## A small exercise

Pick something ordinary, like a bicycle, and make ten pictures without repeating a position:

1. Three from standing height
2. Three from the ground
3. Three so close that you only show a part
4. One from as far away as you can go

The first few will look like every bicycle picture you have seen. Somewhere around the sixth you run out of habits, and then it gets interesting.
""",
    },
    {
        "author": "sam_rivers",
        "category": "learning",
        "style": "hills",
        "tags": ["Practice", "Habits"],
        "title": "Stay a Beginner on Purpose",
        "body": """
Getting good at something is pleasant, and it is also a trap. You begin to choose tasks you already know how to finish.

## Keep one thing you are bad at

For me it is drawing. My hands do not do what I ask, so I have to look properly. An hour of that makes me more patient with people who are new to the things I find easy.

## Make the first step tiny

Big plans mostly produce planning. A smaller promise survives a bad day:

- One sketch, not one sketchbook
- Ten words, not a chapter
- One scale, not the concerto

If you want to continue, continue. If not, you still kept the promise.

## Ask the obvious question

Beginners are allowed to ask why something is done this way. Keep the permission after you have earned the title. Often the honest answer is that nobody remembers, and that is where improvements hide.
""",
    },
    {
        "author": "ivy_stone",
        "category": "outdoors",
        "style": "arches",
        "tags": ["Walking", "Attention"],
        "title": "The Same Path, Every Week",
        "body": """
There is a path near my home that takes forty minutes. I have stopped looking for better ones. Walking the same route each week shows you something a new place cannot: change.

## You need a baseline

On a first visit everything is new, so nothing stands out. By the tenth, you notice that the hedge was cut, the stream is lower and one gate now closes by itself.

## Pick three things to watch

I chose a tree, a puddle and a bench. The tree keeps time. The puddle reports the weather. The bench tells me who else walks here, by what they leave behind.

> Familiar is not the opposite of interesting. It is what lets you see the interesting part.

## Leave the headphones for the way back

Walk out in silence and home with music if you like. The first half is for noticing. The second is for whatever the first half made you think about.
""",
    },
    {
        "author": "sam_rivers",
        "category": "engineering",
        "style": "arches",
        "tags": ["Clean Code", "Teamwork"],
        "title": "Leave Smaller Pull Requests Behind",
        "body": """
A reviewer reads twenty changed lines carefully. Show them two thousand and they check the spelling, sigh and approve.

## One reason to change

A good pull request has a title without the word *also*. Renaming a file, fixing a bug and updating a library are three stories. Told together, each one hides the others.

## How to split work that feels whole

1. **Prepare.** Move code without changing what it does.
2. **Add.** Introduce the new path, still unused.
3. **Switch.** Point the application at it.
4. **Clean.** Remove the old path.

Each step can be released on its own. If something breaks after step three, you undo one small change and not a week of work.

## Write the description first

If you cannot explain the change in a few sentences, the change is not ready to be reviewed. Often, writing the description shows you exactly where to cut it in half.
""",
    },
    {
        "author": "nora_hale",
        "category": "design",
        "style": "orbits",
        "tags": ["Typography"],
        "title": "Ideas for Choosing a Reading Typeface",
        "status": "draft",
        "body": """
Rough outline. Needs examples before it goes live.

## Points to cover

- Read a full page, not the alphabet
- Check the numbers and the quotation marks
- Look at it in dark mode, where thin strokes disappear
""",
    },
    {
        "author": "nora_hale",
        "category": None,
        "style": None,
        "tags": [],
        "title": "Loose Thoughts on Empty States",
        "status": "draft",
        "body": "An empty screen is the first screen most people see.",
    },
]

COMMENTS = [
    (
        "leo_marsh",
        "Tried this on a form I was fighting with. Removing the borders showed me the problem.",
        [("nora_hale", "That test never fails to be a little humbling.")],
    ),
    (
        "sam_rivers",
        "The part about doing it **before** you need it is the bit I always forget.",
        [
            ("leo_marsh", "Same here. Do you keep a list somewhere?"),
            ("sam_rivers", "Just a sticky note on the monitor."),
        ],
    ),
    ("ivy_stone", "Saved this one. I would love a follow-up with more examples.", []),
    ("leo_marsh", "Short and useful. Thank you for writing it.", []),
    (
        "nora_hale",
        "I disagree a little with the last section, but it made me think about why.",
        [("ivy_stone", "Now I want to read that post too.")],
    ),
]
