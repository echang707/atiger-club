export type Medium = "Eat" | "Create" | "Move" | "Explore" | "Serve" | "Learn" | "Play";

export const mediums: { name: Medium; icon: string; description: string }[] = [
  {
    name: "Eat",
    icon: "/images/icons/eat.png",
    description: "Dinners, noodle nights, and tables full of strangers who won't stay strangers.",
  },
  {
    name: "Create",
    icon: "/images/icons/create.png",
    description: "Paint, draw, build. Hands-on nights with nothing to prove and no talent required.",
  },
  {
    name: "Move",
    icon: "/images/icons/move.png",
    description: "Runs, watch parties, and anything that gets the heart rate up alongside people.",
  },
  {
    name: "Explore",
    icon: "/images/icons/explore.png",
    description: "Festivals, traditions, and flavors from cultures near and far. Atlanta's whole world.",
  },
  {
    name: "Serve",
    icon: "/images/icons/serve.png",
    description: "Cleanups, drives, and days spent leaving the city a little better than we found it.",
  },
  {
    name: "Learn",
    icon: "/images/icons/learn.png",
    description: "Workshops, talks, and skills worth picking up alongside people just as curious.",
  },
  {
    name: "Play",
    icon: "/images/icons/play.png",
    description: "Game nights, pickup matches, and the kind of nonsense that needs no reason.",
  },
];

// Cities Tiger Club operates in. Atlanta is the only one live today, but
// every event carries a `city` field and the filter UI already supports
// more than one option — so adding the next city is just: add it here,
// and start tagging events with it in the array below.
export const cities: string[] = ["Atlanta"];

export type RegistrationType = "EXTERNAL" | "NATIVE";

/* Whether registration is open right now. Separate from EventStatus so
   that "the event is on but the door is shut" (sold out, closed early)
   is expressible without cancelling the event. */
export type RegistrationStatus =
  | "OPEN"
  | "CLOSED"
  | "SOLD_OUT"
  | "WAITLIST"
  | "NOT_REQUIRED";

export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";

export type TigerEvent = {
  id: string;
  title: string;
  medium: Medium;
  city: string;
  date: string;
  month: string;
  day: string;
  location: string;
  description: string;
  image: string;
  link?: string;
  linkLabel?: string;
  /* Start/end time as it should read on the page, e.g. "10am – 12pm". */
  time?: string;
  /* Secondary line, e.g. ticket price. Kept out of the description. */
  price?: string;

  /* -------------------------------------------------------------------
     Ticketing fields. All optional, all absent from today's events —
     the site keeps rendering exactly as before until they are filled in.

     `price` above is free prose ("$45 per person, tax and gratuity
     included") and stays that way for legacy entries. `priceCents` is
     the structured value the pricing module reads. When both exist the
     structured one wins for calculation and `price` is treated as a
     footnote, so the two can coexist during the migration rather than
     needing a big-bang rewrite of every event.
     ------------------------------------------------------------------- */

  /* URL-safe identifier for a future /experiences/[slug] page. Falls back
     `id`, which is already slug-shaped, via eventSlug() below. */
  slug?: string;
  address?: string;
  /* ISO 8601 with offset. The existing `date`/`month`/`day` strings are
     display values and carry no year or time; these are the machine
     values that registration, calendar export and history sorting need.
     Both are kept because the display strings are hand-tuned copy. */
  startsAt?: string;
  /* TEMPORARY: a second way to RSVP while people move over to the site.
     When set, the event page shows a small "or RSVP on Partiful" link
     under the site's RSVP button. Delete the values (or this field) to
     remove it. */
  partifulUrl?: string;
  endsAt?: string;
  capacity?: number | null;

  /* Integer cents. 0 means genuinely free; omitted means "no structured
     price yet", which renders no pricing UI at all. */
  priceCents?: number | null;
  /* Overrides membershipConfig.defaultMemberDiscountPercentage. */
  memberDiscountPercentage?: number | null;
  /* An explicit member price, for events priced by hand rather than by
     percentage. Beats the percentage when present. */
  memberPriceCents?: number | null;

  /* EXTERNAL — registration happens on Eventbrite/a partner
     site, and `link` is where we send people. NATIVE — registration
     happens here. Everything today is EXTERNAL; this field is what lets
     events move across one at a time. */
  registrationType?: RegistrationType;
  externalTicketUrl?: string;
  registrationStatus?: RegistrationStatus;
  eventStatus?: EventStatus;
/* Every event is one of three kinds:

       original — Tiger Club creates and hosts it from scratch
       pick     — an existing Atlanta experience we curate and bring
                  people to; we don't host it
       collab   — co-created with another organisation, venue or community

     Defaults to "original" when omitted, since most events are ours. */
  kind?: "original" | "pick" | "collab";
  /* Who runs it (picks) or who we made it with (collabs). */
  presentedBy?: string;
};

// Pulled from atigercub.com/events — swap in real photography when available.
export const events: TigerEvent[] = [
  {
    time: "4pm \u2013 8pm",
    id: "indonesia-independence-81",
    title: "81st Indonesia Independence Day Celebration",
    medium: "Explore",
    city: "Atlanta",
    date: "Aug 30",
    month: "AUG",
    day: "30",
    location: "Korean Community Culture Center, Norcross, GA",
    description:
      "Spend the evening inside Atlanta's Indonesian community with Indonesian food, traditional and pop performances, karaoke, games, and a celebration of 81 years of independence.",
    image: "/images/indonesia.jpg",
    kind: "pick",
    presentedBy: "Indonesian Community Heritage Foundation",
  },
  {
    kind: "pick",
    /* The festival itself opens at 6pm on the Friday and runs all
       weekend (Fri 6pm–12am, Sat & Sun 1pm–12am). 7pm is when Tiger
       Club is going, which is what this row advertises — the full run is
       in the description so nobody turns up on Sunday expecting us. */
    time: "7pm",
    id: "le-hoi-mua-thu-fall-festival",
    title: "L\u1ec5 H\u1ed9i M\u00f9a Thu Fall Festival",
    medium: "Explore",
    city: "Atlanta",
    date: "Sep 4",
    month: "SEP",
    day: "4",
    location: "Holy Vietnamese Martyrs Catholic Church, Norcross, GA",
    description:
      "The largest gathering of Vietnamese people in the Southeast \u2014 more than 35,000 over one weekend. Live music from Vietnamese and Vietnamese-American artists, food stalls, lantern and \u00e1o d\u00e0i contests, carnival games, and a raffle. Free to get in, and everyone is welcome. We're going Friday at 7pm; the festival runs Friday 6pm to midnight and Saturday and Sunday from 1pm.",
    image: "/images/fall-festival.jpg",
    link: "https://fallfestival.hvmatl.org",
    linkLabel: "Festival Info",
    presentedBy: "Holy Vietnamese Martyrs Catholic Church",
  },
  {
    id: "world-cup-watch-party",
    title: "World Cup Semifinal Watch Party",
    medium: "Move",
    city: "Atlanta",
    date: "Jul 15",
    month: "JUL",
    day: "15",
    location: "Milam Park",
    description: "A big screen, a loud crowd, and a reason to cheer with people you haven't met yet.",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1400&auto=format&fit=crop",
  },
  {
    id: "bite-club-korea",
    title: "Bite Club: Bite of Korea",
    medium: "Eat",
    city: "Atlanta",
    date: "Jul 16",
    month: "JUL",
    day: "16",
    location: "Tucker, GA",
    description: "Korean food, conversation, and a table that keeps growing all night.",
    image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=1400&auto=format&fit=crop",
    linkLabel: "RSVP",
  },
  {
    id: "creative-coffee-doraville",
    title: "Creative Coffee Meetup",
    medium: "Create",
    city: "Atlanta",
    date: "Jul 17",
    month: "JUL",
    day: "17",
    location: "Doraville, GA",
    description: "A relaxed coffee-shop gathering for artists, designers, and builders around ATL.",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=1400&auto=format&fit=crop",
    linkLabel: "RSVP",
  },
  {
    time: "10am \u2013 12pm",
    linkLabel: "RSVP",
    id: "creative-cafe-social",
    title: "Creative Café Social",
    medium: "Create",
    city: "Atlanta",
    date: "Sep 13",
    month: "SEP",
    day: "13",
    location: "Recuerdos Cafe, Atlanta",
    description:
      "Bring something you've been making, finished or unfinished, grab a coffee, and spend the morning swapping stories and ideas with other creative people around Atlanta.",
    image: "/images/create-mural.jpg",
  },
  {
    kind: "collab",
    time: "6am \u2013 4pm",
    id: "dragon-boat-festival",
    title: "Atlanta Hong Kong Dragon Boat Festival",
    medium: "Explore",
    city: "Atlanta",
    date: "Sep 12",
    month: "SEP",
    day: "12",
    location: "Lake Lanier Olympic Park",
    description:
      "Watch dragon boats race across Lake Lanier while exploring food, performances, traditions, and Atlanta's Asian communities. Stop by Tiger Club's cultural storytelling space between races.",
    image: "/images/dragon-boat.jpg",
    link: "https://www.dragonboatatlanta.com/",
    linkLabel: "Learn More",
  },
  {
    kind: "pick",
    time: "10am \u2013 10pm",
    id: "mini-kennycon",
    title: "Mini-KennyCon 2026",
    medium: "Learn",
    city: "Atlanta",
    date: "Sep 12",
    month: "SEP",
    day: "12",
    location: "West Cobb Church, Marietta",
    description:
      "Spend a Saturday discovering new tabletop games, learning as you go, and jumping into a table whenever something catches your eye. No board game expertise required.",
    image: "/images/kennycon.jpg",
    link: "https://fancons.com/events/info/28147/mini-kennycon-2026",
    linkLabel: "Learn More",
  },
  {
    price: "$45 per person, tax and gratuity included",
    time: "6:30pm \u2013 8:30pm",
    linkLabel: "RSVP",
    id: "bite-club-mexico",
    title: "Bite Club: A Taste of México",
    medium: "Eat",
    city: "Atlanta",
    date: "Sep 16",
    month: "SEP",
    day: "16",
    location: "CT Reforma, Buckhead",
    description:
      "Join us at CT Reforma for Mexican Independence Day and travel three courses through Mexican food, stories, and tradition, ending with café de olla and El Grito. Come hungry and leave knowing a little more than what was on your plate.",
    image: "/images/eat-dinner.jpg",
  },
  {
    kind: "collab",
    presentedBy: "Community Bucket",
    time: "6:45pm",
    id: "beltline-lantern-parade",
    title: "BeltLine Lantern Parade Volunteer Group",
    medium: "Serve",
    city: "Atlanta",
    date: "Sep 19",
    month: "SEP",
    day: "19",
    location: "Adair Park II, BeltLine tent near the Tift Avenue parking lot",
    description:
      "Don't just watch the Lantern Parade. Help make it happen. Join our volunteer crew to guide the parade, support performers, and see one of Atlanta's favorite traditions from inside the action.",
    image: "/images/lantern-parade.jpg",
  },
  {
    kind: "collab",
    time: "9am – 12pm",
    id: "refuge-coffee-run",
    title: "The Refuge Coffee Run: Welcome Home",
    medium: "Move",
    city: "Atlanta",
    date: "Sep 19",
    month: "SEP",
    day: "19",
    location: "Clarkston, GA",
    description:
      "Run, walk, or cheer, then stick around with Tiger Club after the finish line for coffee, treats, and an easygoing hangout instead of heading straight home.",
    image: "/images/refuge-run.jpg",
    link: "https://www.refugecoffeeco.com/events/refuge-coffee-run/",
    linkLabel: "Learn More",
  },
  {
    kind: "pick",
    time: "10am – 5pm",
    id: "japanfest",
    title: "JapanFest 2026",
    medium: "Explore",
    city: "Atlanta",
    date: "Sep 20",
    month: "SEP",
    day: "20",
    location: "Gas South Convention Center, Duluth",
    description:
      "Spend the day wandering JapanFest together through Japanese food, performances, martial arts, traditional crafts, vendors, and plenty of things you probably didn't know existed in Atlanta. We'll explore in small Tiger Club groups so nobody has to go alone.",
    image: "/images/japanfest.jpg",
    link: "https://www.japanfest.org/",
    linkLabel: "Learn More",
  },
  {
    kind: "pick",
    presentedBy: "The Bakery Atlanta",
    time: "8pm \u2013 12am",
    id: "bakery-cloud-nine",
    title: "Cloud Nine: The Bakery Atlanta's 9th Birthday Party",
    medium: "Explore",
    city: "Atlanta",
    date: "Oct 9",
    month: "OCT",
    day: "9",
    location: "The Supermarket, 638 N Highland Ave NE",
    address: "638 N Highland Ave NE, Atlanta, GA 30306",
    description:
      "Come spend Friday night on Cloud Nine. The Bakery Atlanta has spent nine years supporting the city's emerging, DIY, and underground arts scene, and we're bringing a group to celebrate at their birthday party. Expect a full night of live music, DJs, karaoke, art, installations, drag, and plenty of Atlanta creative energy. Come alone or bring a friend: we'll have a Tiger Club group there, make introductions, and experience the night together. Tickets are through The Bakery, and Tiger Club gets a discount, so DM us for the access code before you buy. RSVP here on the site so we know who's coming with the group.",
    image: "/images/cloud-nine.jpg",
    /* Ticket page, shown as the secondary "Tickets" link. */
    link: "https://www.tickettailor.com/events/thebakeryatlanta/2384479",
    linkLabel: "Tickets",
  },
  {
    kind: "pick",
    time: "10am \u2013 1pm",
    id: "doghead-farm-volunteer-social",
    title: "Doghead Farm Volunteer Social",
    medium: "Serve",
    city: "Atlanta",
    date: "Oct 17",
    month: "OCT",
    day: "17",
    location: "Doghead Farm, Sylvan Hills, Atlanta",
    description:
      "Spend the morning on Concrete Jungle's half-acre urban farm planting, cultivating, and harvesting produce to donate. Lend a hand, learn a thing or two about farming, and meet the rest of the crew over the rows.",
    image: "/images/doghead-farm.jpg",
    presentedBy: "Concrete Jungle",
  },
  {
    kind: "collab",
    time: "1pm \u2013 5pm",
    id: "compassioncon",
    title: "CompassionCon",
    medium: "Serve",
    city: "Atlanta",
    date: "Oct 25",
    month: "OCT",
    day: "25",
    location: "Legacy Decatur",
    description:
      "An afternoon of neighborhood tables, live music, hands-on workshops, and free food in Decatur, where dozens of small Atlanta organizations set up shop and you can wander, taste, ask questions, and leave with three new things to do.",
    image: "/images/compassioncon.jpg",
    link: "https://compassioncon.org/",
    linkLabel: "Learn More",
  },
  {
    kind: "original",
    time: "3:30pm – 5pm",
    id: "creative-cafe-collage-oct",
    title: "Creative Café Social — Collage Night",
    medium: "Create",
    city: "Atlanta",
    date: "Oct 11",
    month: "OCT",
    day: "11",
    location: "Postern Coffee",
    description:
      "Scissors, magazines, glue sticks, and good company. Bring yourself — we'll bring everything else. Show up, cut things up, make something, meet people.",
    image: "/images/collage-night.jpg",
  },
  {
    kind: "collab",
    time: "1pm – 4pm",
    id: "chefs-club-potluck-picnic",
    title: "Fall Potluck",
    medium: "Eat",
    city: "Atlanta",
    date: "Oct 18",
    month: "OCT",
    day: "18",
    location: "Piedmont Park, Atlanta",
    description:
      "A relaxed fall afternoon in Piedmont Park with the Chefs Club and Tiger Club communities. Bring a dish, a snack, a dessert, or something from your favorite Atlanta spot — no pressure to cook. We'll have music, mini pumpkin painting, and a pie-eating competition. Grab a plate, find a blanket, and meet some people.",
    image: "/images/fall-potluck.jpg",
    presentedBy: "Chefs Club",
  },
  {
    kind: "pick",
    time: "10am – 12pm",
    id: "atl-donut-crawl-5k",
    title: "ATL Donut Crawl 5K",
    medium: "Move",
    city: "Atlanta",
    date: "Nov 7",
    month: "NOV",
    day: "7",
    location: "Atlanta",
    description:
      "The sweetest 5K in Atlanta. Walk to some of the city's best donut shops, try delicious treats, and meet new people along the way. Some donuts will be discounted, some free, some available to buy. All of them worth it.",
    image: "/images/atl-donut-crawl.jpg",
  },
  {
    kind: "pick",
    time: "9am \u2013 12pm",
    id: "plantlanta-2026",
    title: "Plantlanta 2026",
    medium: "Serve",
    city: "Atlanta",
    date: "Nov 14",
    month: "NOV",
    day: "14",
    location: "Freedom Park, Atlanta",
    description:
      "Trees Atlanta\u2019s biggest volunteer event of the year. We\u2019ll spend the morning at Freedom Park planting trees alongside volunteers from across Atlanta, helping make the city greener while meeting new people along the way. Plantlanta brings hundreds of volunteers together to plant hundreds of trees across Atlanta in just two days, and we\u2019re bringing a Tiger Club group to be part of it. No planting experience is needed: Trees Atlanta provides the guidance and everything you need to get started. Just come ready to get your hands dirty, meet some new people, and leave a lasting impact on one of Atlanta\u2019s green spaces.",
    image: "/images/plantlanta.jpg",
    presentedBy: "Trees Atlanta",
  },
  {
    kind: "original",
    time: "10am",
    id: "great-atlanta-race",
    title: "The Great Atlanta Race",
    medium: "Move",
    city: "Atlanta",
    date: "Nov 15",
    month: "NOV",
    day: "15",
    location: "Decatur → Inman Park → Va-Hi → Midtown → Piedmont Park",
    description:
      "A real-life city adventure. Teams of 4–5 race through four Atlanta neighborhoods using MARTA and walking only, completing challenges in each neighborhood along the way. Each challenge is specific to where you are — discovery, physical, creative, puzzle, and social tasks that make Atlanta itself the game board. First team to reach Piedmont Park wins. More details and team sign-up coming soon.",
    image: "/images/great-atlanta-race.jpg",
  },
  {
    kind: "collab",
    presentedBy: "Atlanta International Night Market",
    time: "Fri 5–10pm · Sat 2–10pm",
    id: "atl-night-market-creative-corner",
    title: "The Creative Corner — ATL Night Market",
    medium: "Create",
    city: "Atlanta",
    date: "Nov 6",
    month: "NOV",
    day: "6",
    location: "Lillian Webb Park, Norcross, GA",
    address: "33 College St, Norcross, GA",
    description:
      "Tiger Club is curating an interactive creative corner at the Atlanta International Night Market — two nights of artists, makers, and hands-on activities inspired by cultures from around the world.",
    image: "/images/atl-night-market.jpg",
    link: "https://atlantanightmarket.com",
    linkLabel: "Night Market Info",
  },
  {
    kind: "collab",
    presentedBy: "Out of Hand Theater",
    time: "1:30pm – 3pm",
    id: "we-hold-these-truths",
    title: "We Hold These Truths",
    medium: "Learn",
    city: "Atlanta",
    date: "Nov 14",
    month: "NOV",
    day: "14",
    location: "Woodley Plaza, Brookhaven",
    address: "1382 Dresden Dr NE, Brookhaven, GA",
    description:
      "A meal, a play, and a conversation about the American Dream. Tiger Club joins Out of Hand Theater for a free community experience — enjoy a free meal, watch a short thought-provoking play, then join a small-group discussion guided by trained facilitators. Come curious and ready to hear someone else's perspective.",
    image: "/images/we-hold-these-truths.png",
    price: "Free",
  },
  {
    kind: "original",
    time: "6pm – 9pm",
    id: "multicultural-friendsgiving",
    title: "Multicultural Friendsgiving",
    medium: "Eat",
    city: "Atlanta",
    date: "Nov 19",
    month: "NOV",
    day: "19",
    location: "Chow À La Carte, Atlanta",
    address: "2440 Piedmont Rd, Atlanta, GA",
    description:
      "This Friendsgiving, we're bringing the world to the table. Ten local food pop-ups and vendors will be sharing dishes rooted in their cultures, family traditions, and celebrations — available to purchase à la carte.",
    image: "/images/multicultural-friendsgiving.png",
    price: "À la carte",
  },
  {
    kind: "original",
    time: "10am – 12pm",
    id: "tiny-art-exchange",
    title: "Creative Café: Tiny Art Exchange",
    medium: "Create",
    city: "Atlanta",
    date: "Nov 21",
    month: "NOV",
    day: "21",
    location: "Amistad Coffee, Atlanta",
    address: "1270 W Peachtree St NW, Atlanta, GA 30309",
    description:
      "Make a tiny piece of art, exchange it with someone new, and take home something handmade.",
    image: "/images/tiny-art-exchange.png",
  },
  {
    kind: "collab",
    presentedBy: "The Bakery Atlanta",
    time: "7pm – 9pm",
    id: "letter-writing-social",
    startsAt: "2026-12-09T19:00:00-05:00",
    endsAt: "2026-12-09T21:00:00-05:00",
    title: "Letter Writing Social",
    medium: "Create",
    city: "Atlanta",
    date: "Dec 9",
    month: "DEC",
    day: "9",
    location: "The Supermarket, Atlanta",
    address: "638 N Highland Ave NE, Atlanta, GA",
    description:
      "Tiger Club and The Bakery Atlanta team up for an evening of letter writing, creativity, and connection. Put pen to paper and write to a friend, a loved one, or yourself — then meet the people around you over a relaxed evening of conversation. Come solo or with a friend, no writing experience needed. $5 per person, paid at the door. RSVP here so we know you're coming.",
    price: "$5, pay at the door",
    image: "/images/letter-writing-social.png",
    link: "https://www.tickettailor.com/events/thebakeryatlanta/2514786",
    linkLabel: "Get Tickets",
  },
  {
    kind: "original",
    time: "7:30pm – 10:30pm",
    id: "board-game-night",
    startsAt: "2026-12-10T19:30:00-05:00",
    endsAt: "2026-12-10T22:30:00-05:00",
    title: "Board Game Night",
    medium: "Play",
    city: "Atlanta",
    date: "Dec 10",
    month: "DEC",
    day: "10",
    location: "Round Trip Brewing Co., Atlanta",
    address: "1279 Seaboard Industrial Blvd NW, Atlanta, GA 30318",
    description:
      "Join us for a laid-back board game night at Round Trip Brewing Co.! Bring your favorite board game or jump into one with new friends. Whether you're into strategy games, party games, or just here to hang out, there's a seat at the table for you. Come solo or bring friends. No experience needed, just show up ready to play. Bring a game if you have one; we'll have games to share too!",
    image: "/images/board-game-night.png",
    price: "Free entry",
  },
  {
    kind: "original",
    time: "11am – 1pm",
    id: "creative-cafe-ornament-making",
    startsAt: "2026-12-12T11:00:00-05:00",
    endsAt: "2026-12-12T13:00:00-05:00",
    title: "Creative Café: Ornament Making",
    medium: "Create",
    city: "Atlanta",
    date: "Dec 12",
    month: "DEC",
    day: "12",
    location: "Postern Coffee, Doraville",
    address: "2421 Van Fleet Cir, Unit 124, Doraville, GA",
    description:
      "A holiday edition of Creative Café Social at Postern Coffee. Make your own ornaments, sip on something warm, and meet new people in a relaxed, creative setting. No experience needed — ornament-making supplies provided while supplies last.",
    image: "/images/ornament-making.png",
  },
  {
    kind: "collab",
    presentedBy: "Atlanta Pen Pushers & Made for Belonging",
    time: "2pm",
    id: "english-avenue-sketchwalk",
    startsAt: "2026-12-13T14:00:00-05:00",
    title: "Atlanta Sketchwalk: Historic English Avenue School",
    medium: "Create",
    city: "Atlanta",
    date: "Dec 13",
    month: "DEC",
    day: "13",
    location: "English Avenue School, Atlanta",
    address: "627 English Ave NW, Atlanta, GA",
    description:
      "Discover Atlanta through art, history, and community. Join Tiger Club and Atlanta Pen Pushers for an afternoon of urban sketching at the historic English Avenue School, on the 66th anniversary of the racially motivated bombing that took place there in 1960. This is an opportunity to connect with fellow creatives, learn more about our city's past, and appreciate the stories held within its historic spaces. Please bring a pen and some kind of notebook or sketchbook! We usually have extra pens and paper if anyone forgets theirs.",
    image: "/images/english-avenue-sketchwalk.png",
  },
  {
    kind: "collab",
    presentedBy: "Atlanta Global Shapers & Community Bucket",
    time: "7pm – 10pm",
    id: "holiday-mixer-canned-drive",
    startsAt: "2026-12-20T19:00:00-05:00",
    endsAt: "2026-12-20T22:00:00-05:00",
    title: "Holiday Mixer & Canned Food Drive",
    medium: "Serve",
    city: "Atlanta",
    date: "Dec 20",
    month: "DEC",
    day: "20",
    location: "The Supermarket, Atlanta",
    address: "638 N Highland Ave NE, Atlanta, GA",
    price: "Entry is 1 canned food item",
    capacity: 50,
    description:
      "Let's celebrate the holiday season by bringing people together and giving back! Join Tiger Club, Atlanta Global Shapers and Community Bucket for a Holiday Mixer & Canned Food Drive. Come meet new people, enjoy some fun games, and connect with others who care about making Atlanta a better place. Your ticket in? A can of food! Bring at least one non-expired canned food item to donate and help support our local community this holiday season. Space is limited to 50, first come, first served. Hope to see you there!",
    image: "/images/holiday-mixer-canned-drive.jpg",
  },
  {
    kind: "collab",
    presentedBy: "ZenTea",
    time: "9am – 10:45am",
    id: "tea-and-tiny-notes",
    partifulUrl: "https://partiful.com/e/t3VuSArJOYOA4gi3LpqI",
    startsAt: "2027-01-16T09:00:00-05:00",
    endsAt: "2027-01-16T10:45:00-05:00",
    title: "Tea & Tiny Notes",
    medium: "Eat",
    city: "Atlanta",
    date: "Jan 16",
    month: "JAN",
    day: "16",
    location: "ZenTea, Chamblee",
    address: "5356 Peachtree Rd, Atlanta, GA",
    price: "$6 for unlimited tea, paid on arrival",
    description:
      "Join Tiger Club at ZenTea for a cozy morning of tea tasting and connection. Sip on delicious teas and spread a little kindness by writing small, uplifting notes for others. Enjoy unlimited tastings of six curated teas: Earl Grey de la Crème, Crème Brûlée, Raspberry Hibiscus, Jasmine Rose, Thai Ginger Rooibos and Peach Rooibos. Free RSVP. $6 for unlimited tea, paid on arrival.",
    image: "/images/tea-tiny-notes.jpg",
  },
  {
    kind: "original",
    time: "3pm – 5pm",
    id: "matcha-and-mosaics",
    partifulUrl: "https://partiful.com/e/2sDtqYiViHvp0uiPPK1l",
    startsAt: "2027-01-23T15:00:00-05:00",
    endsAt: "2027-01-23T17:00:00-05:00",
    title: "Creative Café: Matcha & Mosaics",
    medium: "Create",
    city: "Atlanta",
    date: "Jan 23",
    month: "JAN",
    day: "23",
    location: "San by Kin, Atlanta",
    address: "4966 Buford Hwy, Atlanta, GA",
    price: "Free admission",
    description:
      "Join Tiger Club for Matcha & Mosaics, a cozy afternoon of creativity and connection at San by Kin. Create your own miniature mountain-inspired mosaic using colorful glass tiles and wooden bases while enjoying matcha, good conversation and new friendships. No artistic experience is needed, and all crafting materials will be provided. Free admission. Limited spots available.",
    image: "/images/matcha-mosaics.jpg",
  },
];

export type Memory = {
  id: string;
  title: string;
  location: string;
  date: string;
  attendees: string;
  note: string;
  image: string;
  x: number;
  y: number;
};

// x/y are rough percentage positions on the metro Atlanta map in TigerWasHere.
export const memories: Memory[] = [
  {
    id: "bite-club-01",
    title: "BITE CLUB #01",
    location: "Tucker, GA",
    date: "July 16, 2026",
    attendees: "52 people.",
    note: "Korean food + strangers + a very crowded restaurant.",
    image: "/images/bite-club-01.jpeg",
    x: 72,
    y: 27,
  },
  {
    id: "creative-coffee-01",
    title: "CREATIVE COFFEE #01",
    location: "Doraville, GA",
    date: "July 17, 2026",
    attendees: "24 people.",
    note: "Sketchbooks, laptops, and one very long conversation about fonts.",
    image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=1200&auto=format&fit=crop",
    x: 66,
    y: 30,
  },
  {
    id: "world-cup-01",
    title: "WATCH PARTY #01",
    location: "Milam Park",
    date: "July 15, 2026",
    attendees: "80 people.",
    note: "One shared screen, way too much noise for a park.",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1200&auto=format&fit=crop",
    x: 54,
    y: 55,
  },
  {
    id: "coffee-run-01",
    title: "COFFEE RUN #01",
    location: "Clarkston, GA",
    date: "Sept 19, 2026",
    attendees: "45 people.",
    note: "Nobody ran a good pace. Everybody finished.",
    image: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=1200&auto=format&fit=crop",
    x: 78,
    y: 38,
  },
  {
    id: "grant-park-01",
    title: "PARK DAY #01",
    location: "Grant Park",
    date: "June 2026",
    attendees: "31 people.",
    note: "Gloves on, trash bags full, everyone stayed for pizza after.",
    image: "https://images.unsplash.com/photo-1618477388954-7852f32655ec?q=80&w=1200&auto=format&fit=crop",
    x: 53,
    y: 61,
  },
  {
    id: "dragon-boat-01",
    title: "DRAGON BOAT #01",
    location: "Lake Lanier",
    date: "Sept 12, 2026",
    attendees: "60 people.",
    note: "Raced badly, cheered loudly, stayed for the after-party.",
    image: "https://images.unsplash.com/photo-1533900298318-6b8da08a523e?q=80&w=1200&auto=format&fit=crop",
    x: 85,
    y: 22,
  },
];

/* The single source of truth for "is this event still ahead of us?".
   The events page had this logic inline; the homepage had none at all and
   was slicing the first five entries regardless of date, which is why
   July listings were still showing under "what are you doing this week?". */
export const EVENT_YEAR = 2026;

/* The display dates ("Jan 16") carry no year. An event with a startsAt
   takes its year from that; older events without one are all 2026. */
export function eventYear(e: TigerEvent): number {
  const y = e.startsAt ? Number(e.startsAt.slice(0, 4)) : NaN;
  return Number.isFinite(y) && y > 2000 ? y : EVENT_YEAR;
}

export function eventDate(e: TigerEvent) {
  return new Date(`${e.date}, ${eventYear(e)}`);
}

/* ---------------------------------------------------------------------
   Defaulting helpers. Every existing event predates the ticketing
   fields, so rather than backfill 19 records by hand (and risk getting
   one wrong), the defaults live here. Callers ask these functions
   instead of reading the raw optional field, which means adding a
   structured value to an event later changes behaviour with no code
   change anywhere else.
   --------------------------------------------------------------------- */

export function eventSlug(e: TigerEvent) {
  return e.slug ?? e.id;
}

/* Everything is EXTERNAL until explicitly moved. That is the safe
   default: an event wrongly marked NATIVE would offer a checkout that
   does not exist, whereas one wrongly marked EXTERNAL just links out. */
export function registrationTypeOf(e: TigerEvent): RegistrationType {
  return e.registrationType ?? "NATIVE";
}

export function eventStatusOf(e: TigerEvent): EventStatus {
  return e.eventStatus ?? "PUBLISHED";
}

export function registrationStatusOf(e: TigerEvent): RegistrationStatus {
  if (e.registrationStatus) return e.registrationStatus;
  // An external event with a link is "go register over there"; one
  // without any link asks nothing of the visitor.
  return e.link || e.externalTicketUrl ? "OPEN" : "NOT_REQUIRED";
}

export function ticketUrlOf(e: TigerEvent) {
  return e.externalTicketUrl ?? e.link ?? null;
}

/* The machine-readable start, preferring an explicit ISO timestamp and
   falling back to the display date. Returns null rather than an Invalid
   Date so callers must handle "we don't know when this is". */
export function eventStart(e: TigerEvent): Date | null {
  if (e.startsAt) {
    const d = new Date(e.startsAt);
    if (!Number.isNaN(d.getTime())) return d;
  }
  const d = eventDate(e);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function upcomingEvents(list: TigerEvent[] = events) {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  return list
    .filter((e) => eventDate(e) >= startOfToday)
    .sort((a, b) => eventDate(a).getTime() - eventDate(b).getTime());
}