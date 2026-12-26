export const sites = [
  [
    'Great Barrier Reef',
    'Queensland',
    -16.65,
    146.19,
    'Drift past coral gardens and look for green turtles in the blue beyond the reef.',
    1,
  ],
  [
    'Ningaloo Reef',
    'Western Australia',
    -22.32,
    113.88,
    'Follow the fringing reef where clear Indian Ocean water meets the red coast.',
    5,
  ],
  [
    'Ribbon Reefs',
    'Queensland',
    -14.69,
    145.65,
    'Explore narrow coral ridges and the channels between them on a northern expedition.',
    0,
  ],
  [
    'Osprey Reef',
    'Coral Sea',
    -13.88,
    146.55,
    'Look out into open water from a remote reef wall on a multi-day voyage.',
    4,
  ],
  [
    'Lady Elliot Island',
    'Queensland',
    -24.11,
    152.71,
    'Watch for the unhurried sweep of manta wings around the coral cay.',
    4,
  ],
  [
    'Sydney',
    'New South Wales',
    -33.9,
    151.29,
    'Look closer at kelp, rocky ledges and the small creatures of the temperate coast.',
    2,
  ],
  [
    'Byron Bay',
    'New South Wales',
    -28.61,
    153.63,
    'Search for turtles and rays around rocky outcrops off the northern coast.',
    0,
  ],
  [
    'Rottnest Island',
    'Western Australia',
    -32,
    115.51,
    'Glide along limestone ledges in the clear waters beyond Perth.',
    1,
  ],
  [
    'SS Yongala',
    'Queensland',
    -19.3,
    147.62,
    'See the silhouette of a shipwreck now home to dense schools of fish.',
    3,
  ],
]
export const dives = [
  [
    'First breath',
    'Beginner',
    'Half day',
    245,
    0,
    'Take your first look beneath the surface with a guide beside you. Start with a shoreside introduction and a sheltered session before a guided reef visit.',
    [0, 1, 4, 5, 7],
  ],
  [
    'Coral gardens',
    'Open water',
    'Full day',
    365,
    1,
    'Spend a day following the colours of the reef. Join two guided outings with time for lunch and a conversation about the species you spotted.',
    [0, 1, 2, 4, 6, 7],
  ],
  [
    'After dark',
    'Advanced',
    '3 hours',
    295,
    2,
    'Watch the reef change shifts as daylight fades. Meet the team at dusk for an evening guided by torchlight.',
    [0, 5, 7],
  ],
  [
    'Wreck expedition',
    'Advanced',
    'Full day',
    485,
    3,
    'Trace a ship’s outline from the outside. Hear its story on the crossing, then see the reef that has grown around it.',
    [8],
  ],
  [
    'Underwater photography',
    'Open water',
    'Full day',
    445,
    0,
    'Work with natural light and learn how framing changes underwater. Review your images with a photography guide after the dive.',
    [0, 1, 4, 5, 6],
  ],
  [
    'Wildlife encounters',
    'Open water',
    'Full day',
    395,
    5,
    'Follow a local guide into open blue water. Encounters depend on the season and the animals. No sighting is guaranteed.',
    [0, 1, 2, 4, 6, 7],
  ],
  [
    'Private expedition',
    'Bespoke',
    'Full day',
    895,
    4,
    'Plan a private day around the places and subjects that interest you most. A dedicated guide helps shape the itinerary.',
    [0, 1, 4, 5, 6, 7],
  ],
  [
    'Blue water passage',
    'Advanced',
    '3 days',
    1490,
    0,
    'Head offshore for three days of wall diving and open ocean views. Review the itinerary and experience requirements with the expedition lead.',
    [2, 3],
  ],
]
export const courses = [
  [
    'Introductory scuba',
    'First time',
    'Half day',
    'A pool introduction followed by a guided session.',
    'No previous dives',
  ],
  [
    'Open Water Diver',
    'Beginner',
    '4 days',
    'Theory, confined water skills and supervised open water sessions.',
    'Entry assessment',
  ],
  [
    'Advanced Open Water',
    'Intermediate',
    '2 days',
    'Build your navigation and observation skills in a series of guided dives.',
    'Open water qualification',
  ],
  [
    'Rescue Diver',
    'Advanced',
    '3 days',
    'Practice teamwork and incident response with a qualified trainer.',
    'Previous training and first aid review',
  ],
  [
    'Specialty courses',
    'Intermediate',
    '1–3 days',
    'Choose photography, marine ecology or a specialist skills workshop.',
    'Varies by specialty',
  ],
  [
    'Divemaster training',
    'Professional',
    '6 weeks',
    'Work alongside a mentor on planning, leadership and supporting a group.',
    'Rescue training and logbook review',
  ],
]
export const species = [
  [
    'Green sea turtle',
    'Seagrass beds',
    'A turtle often returns to the same patch of seagrass. Look for its long, paddle-shaped forelimbs.',
    9,
    0,
  ],
  [
    'Manta ray',
    'Reef channels',
    'Wide fins carry the ray across a reef in slow, sweeping beats. The pattern on its underside is unique.',
    4,
    4,
  ],
  [
    'Whale shark',
    'Open ocean',
    'White spots break up the outline of this gentle filter feeder. Each animal has a distinctive pattern.',
    5,
    1,
  ],
  [
    'Blacktip reef shark',
    'Outer reef',
    'Look for a sleek silhouette where a reef wall meets deeper blue water.',
    3,
    3,
  ],
  [
    'Clownfish',
    'Anemones',
    'A flash of orange between tentacles gives away a tiny resident of the reef.',
    1,
    0,
  ],
  [
    'Dolphin',
    'Coastal waters',
    'A curved dorsal fin breaks the surface as a pod travels along the coast.',
    0,
    6,
  ],
  [
    'Jellyfish',
    'Water column',
    'In open water, a translucent bell catches light with each pulse.',
    2,
    5,
  ],
  [
    'Octopus',
    'Rocky crevices',
    'Look for a change in texture along a rock. Its resident can blend in almost completely.',
    2,
    7,
  ],
  [
    'Butterflyfish',
    'Shallow coral',
    'A narrow body helps this reef fish slip between branches of coral.',
    1,
    0,
  ],
]
export const crew = [
  [
    'Mia Ellis',
    'Reef guide',
    'Coral ecology',
    'English · Italian',
    'Mia likes to spend an entire session exploring one small coral garden.',
  ],
  [
    'Noah Bennett',
    'Expedition lead',
    'Wreck photography',
    'English · French',
    'Noah plans his day around the way light moves through open water.',
  ],
  [
    'Ava Chen',
    'Course mentor',
    'First dives',
    'English · Mandarin',
    'Ava helps first-time visitors find a comfortable pace in the water.',
  ],
]
export const packages = [
  ['Discovery', 0, 'A gentle introduction with a guide and rental gear.'],
  ['Explorer', 1, 'Two reef dives with lunch and a local guide.'],
  ['Signature', 6, 'A private guide, photography and a tailored itinerary.'],
]
export const journal = [
  [
    'Where the reef meets the desert',
    'Destinations',
    5,
    'On the western shore of Australia, red dust gives way to a ribbon of clear water. At Ningaloo, the ocean feels close enough to carry into town.',
    'Plan a morning on the coast and leave the afternoon unhurried. Look down from the headland before heading for the water. The pale channels between dark patches of reef give a first glimpse of the world below.',
    'Build a spare day into the trip. It leaves room to move an outing if the weather changes, or simply to revisit a stretch of coast you loved.',
  ],
  [
    'The quiet art of waiting',
    'Photography',
    0,
    'A wide shot begins before the subject appears. Find the fall of light, look at the edge of the frame and wait for a shape to enter it.',
    'Start with a simple silhouette against open water. A single diver gives the scene scale. Let the surrounding blue carry some of the image.',
    'When photographing an animal, leave the direction and distance to your subject. The best photograph may come from staying exactly where you are.',
  ],
  [
    'Reading a coral garden',
    'Marine life',
    1,
    'An entire neighbourhood can fit beneath a single branch of coral. First look for the moving shadows, then for the places they return to.',
    'Small fish form loose clouds above the reef. When a larger fish passes, the cloud contracts into the branches and then slowly expands again.',
    'Try recording three shapes in a journal after your visit. A fan, a table and a small mound each tell a story about shelter and light.',
  ],
  [
    'Choosing your first outing',
    'Beginners',
    4,
    'Start by deciding what you want from the day. An introduction focuses on getting comfortable. A course gives you time to work towards a qualification.',
    'Ask your operator about group size, the meeting point and what is included. Tell the instructor about your previous experience and questions before committing to a date.',
    'Leave time after the outing to talk through what you saw. Even a short conversation can turn a blur of colour into a list of species to look for next time.',
  ],
]
export const faq = [
  [
    'Can I join as a beginner?',
    'First breath is our introductory option. The instructor must confirm eligibility and conditions before a session.',
  ],
  [
    'Do I need to be able to swim?',
    'Swimming requirements vary by course. Ask the instructor to confirm the assessment for your chosen programme.',
  ],
  [
    'Is there a minimum age?',
    'Age limits depend on the activity. Include the participant’s age group in your enquiry for the instructor to review.',
  ],
  [
    'What equipment is included?',
    'Discovery includes rental equipment. For other outings, choose equipment hire in the trip planner or bring your own approved kit.',
  ],
  [
    'How do I book a dive?',
    'Choose an outing and a date in Book now. This preview creates a demo reservation only. No real trip is scheduled.',
  ],
  [
    'Can I cancel or request a refund?',
    'Demo reservations involve no charge. Live cancellation and refund terms will be provided by the operator before sales open.',
  ],
  [
    'What happens if the weather changes?',
    'The operator decides whether an outing can proceed and will advise participants of changes.',
  ],
  [
    'Can I add photography?',
    'Yes. Select the photo package in the planner. It is included in Signature.',
  ],
  [
    'Can I book a group?',
    'The planner supports up to eight guests per outing. For a larger group, use the enquiry form.',
  ],
  [
    'What should I bring?',
    'Ask for the trip checklist. It typically includes swimwear, a towel and any required certification documents.',
  ],
  [
    'What are the health requirements?',
    'Ask the operator about screening requirements. Discuss personal health questions with a qualified diving medical professional.',
  ],
]
export const gallery = [
  ['In the blue', 0, 'Divers'],
  ['The garden', 1, 'Reefs'],
  ['Torchlight', 2, 'Divers'],
  ['A second life', 3, 'Wrecks'],
  ['In flight', 4, 'Wildlife'],
  ['Spotted giant', 5, 'Wildlife'],
  ['Above the corals', 9, 'Wildlife'],
]
export const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-$/, '')
export const money = (n) => 'A$' + n.toLocaleString('en-AU')
export const extras = [
  ['Equipment hire', 55],
  ['Photography', 95],
  ['Private guide', 250],
]
export const included = (d, i) => (d === 0 && i === 0) || (d === 6 && i > 0)
export const quote = (b, prices = {}, catalog = dives) => {
  let d = b.dive,
    n = b.guests
  let items = [[catalog[d][0], (prices[d] ?? catalog[d][3]) * n]]
  extras.forEach(([s, v], i) => {
    if (b.add.includes(i) || included(d, i))
      items.push([s, included(d, i) ? 0 : v * (i === 0 ? n : 1)])
  })
  return { items, total: items.reduce((a, b) => a + b[1], 0) }
}
export const localDay = (offset = 0) => {
  let d = new Date(Date.now() + 3600000 * 10 + offset * 86400000)
  return d.toISOString().slice(0, 10)
}
export const defaults = {
  prices: {},
  capacity: 8,
  closed: [],
  phone: '',
  social: '',
  email: '',
  crew,
  faq,
  journal,
  dives,
  sites,
  packages,
  gallery,
  courses,
  reviews: [
    [
      'A little orange fish kept coming back to the same piece of coral. Our guide waited with me until I finally saw where it lived.',
      'Leah · Coral gardens',
    ],
    [
      'I came home with one photograph of a manta and a whole memory of the way it moved.',
      'James · Wildlife encounters',
    ],
    [
      'The best part was having time to ask all my questions before we left the boat.',
      'Jo · First breath',
    ],
  ],
}
