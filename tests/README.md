# Checks that the buttons work

`main` is the live website, so anything merged is on the players' phones a minute later.

- **On every pull request:** only `static.js`, which takes seconds. Nothing else holds up a change.
- **Every night at 03:17 UTC:** everything else, on the live game ("Nightly button check"). A fault it finds is fixed the next day. It can also be started by hand from the Actions tab.

By hand:

```
cd tests && npm install
node static.js                 # a few seconds: reads the code
node buttons.js                # a few minutes: taps every button on every screen
node world.js                  # a few minutes: taps the things in every place and room
node holidays.js               # a minute: opens the game on each special day
node buttons.js pocket         # one screen from screens.js. V=1 prints progress, ALL=1 tries every item in long lists
node world.js village          # one place
SITE=/some/copy node static.js # check another copy of the site
node digup.js                 # a minute: plants seeds and takes them out again with the hoe
node loose.js                 # under a minute: moves a barrel and the bench, puts things away and gets them back
node bond.js                  # under a minute: strokes a cow, gives it a treat, walks with it and collects golden milk
node toolbar.js              # under a minute: swaps tools between the bar and the tool bag at three screen sizes
node pots.js                 # under a minute: puts crab pots in the sea, empties one and lifts one out
node pocket.js               # under a minute: uses everything in the Pocket that has a use-by-hand button
node meanwhile.js            # under a minute: the free thing to do under a costly job, and selling fish to Bram
node fruit.js                # a minute: the axe asks before it touches a fruit tree
node mending.js              # under a minute: Rowan at work on the cottage, and the finishing splash waiting for each player
node back.js                 # a minute: Android's back button, and messages kept while half written
```

They use a pretend save, never a real island.

## What each one catches

- **static.js**: a button calling a function the page cannot see (the dead "Open the map" button, December 2026), names that do not exist, buttons wired to an old copy of a function, and buttons no code ever uses.
- **buttons.js**: taps each button where it really is on the screen, as a finger would. It fails if the tap causes an error, changes nothing, or lands on something covering the button. Windows a tap opens are searched too.
- **world.js**: stands beside each different thing in every place and room and taps it.
- **holidays.js**: opens the game on each special day and checks the picture and Play lead to a home screen you can use.
- **digup.js**: plants a seed and digs it up again, tapping as on a phone and as on a computer.
- **loose.js**: moves things that stand about on the island, puts one away, takes it out of Build again, and opens the game again to see that it all stayed.
- **bond.js**: strokes a cow in the pasture, gives it a treat, goes for a walk with it, takes its present and collects golden milk.
- **toolbar.js**: swaps tools between the bar and the tool bag by tapping and dragging, follows the glow to the rod, the pickaxe and the moth net, catches a moth and checks the bar is saved.
- **pots.js**: puts crab pots in the sea by tapping the water, from the Pocket and from Make things, empties a full one and lifts one out, on a phone and on a computer.
- **pocket.js**: presses the button in the Pocket on every kind of thing you use by hand (seeds, compost, signs, saplings, lanterns, garden ornaments, the net) and puts it down or plants it by tapping. A new item to put down belongs here.
- **meanwhile.js**: checks that a costly job shows something free to do under it, taps it and picks one from the list, and sells fish to Bram up to his daily limit.
- **fruit.js**: taps a cherry, a young plum and an apple tree with the axe, checks it asks first, picks the fruit, then fells one on purpose. An ordinary tree is still chopped without a question.
- **mending.js**: with the cottage being mended, checks Rowan is hammering on the scaffold and taps him for a chat; once it is done, checks each player sees the finishing splash the next time they play, once only. Also checks the jobs list never draws over another window.
- **back.js**: types in every message box, checks back lets go of the keyboard, then shuts the window, then is left alone, and that half-written words are there next time and gone once sent. A new message box needs a line in `DRAFTS` in game.js.

## When you change the game

- **New window:** add a line to `screens.js`, unless a button on a listed screen already opens it.
- **New story, overheard chat or villager line:** add it to `../stories.js`, in English and Italian.
- **New special day:** add its date to `holidays.js`.
- **New place:** add it to `PLACES` in `world.js`.
- **A tap that rightly changes nothing** goes in `QUIET` in `screens.js`, with the reason.
- **Test by tapping the button**, never only by calling the function behind it. That is how the map button was missed.

## What they do not check

Whether a screen looks right, two real phones talking to each other, real iPhones and Androids, or evening-only and festival-only things.
