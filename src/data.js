export const OBJECTS = {
  sun: { name: 'Sun', type: 'Star', category: 'star', model: '/models/sun.glb', diameter: '1,392,700 km', day: 'About 27 days', year: 'Galactic orbit: ~230 million years', moons: '8 planets in orbit', atmosphere: 'Hydrogen and helium plasma', summary: 'The star at the centre of our solar system supplies its light, heat, and dominant gravity.', accent: '#ffc65c', displaySize: 2.25 },
  mercury: { name: 'Mercury', type: 'Terrestrial planet', category: 'rocky', model: '/models/mercury.glb', diameter: '4,879 km', day: '58.6 Earth days', year: '88 Earth days', moons: '0', atmosphere: 'Extremely thin exosphere', summary: 'The smallest planet and the closest to the Sun has a cratered surface and extreme temperatures.', accent: '#c7b8a0', displaySize: 0.78 },
  venus: { name: 'Venus', type: 'Terrestrial planet', category: 'rocky', model: '/models/venus.glb', diameter: '12,104 km', day: '243 Earth days', year: '225 Earth days', moons: '0', atmosphere: 'Carbon dioxide and nitrogen', summary: 'A dense carbon-dioxide atmosphere creates the hottest surface of any planet.', accent: '#f5b76c', displaySize: 1.1 },
  earth: { name: 'Earth', type: 'Terrestrial planet', category: 'rocky', model: '/models/earth-pbr.glb', diameter: '12,742 km', day: '23 h 56 m', year: '365.25 days', moons: '1', atmosphere: 'Nitrogen and oxygen', summary: 'Our ocean world is the only known planet with abundant surface liquid water and life.', accent: '#58b8ff', displaySize: 1.15 },
  moon: { name: 'Moon', type: 'Natural satellite', category: 'moon', model: '/models/moon.glb', diameter: '3,475 km', day: '27.3 Earth days', year: 'Orbits Earth in 27.3 days', moons: '0', atmosphere: 'Trace exosphere', summary: 'Earth’s tidally locked natural satellite helps drive ocean tides and stabilise our planet’s axial tilt.', accent: '#d8dfeb', displaySize: 0.7 },
  mars: { name: 'Mars', type: 'Terrestrial planet', category: 'rocky', model: '/models/mars-pbr.glb', diameter: '6,779 km', day: '24 h 37 m', year: '687 Earth days', moons: '2', atmosphere: 'Mostly carbon dioxide', summary: 'Iron minerals give Mars its red colour. It is home to Olympus Mons and evidence of ancient water.', accent: '#ff725e', displaySize: 0.94 },
  jupiter: { name: 'Jupiter', type: 'Gas giant', category: 'giant', model: '/models/jupiter-pbr.glb', diameter: '139,820 km', day: '9 h 56 m', year: '11.86 Earth years', moons: '95+', atmosphere: 'Hydrogen and helium', summary: 'The largest planet is a world of powerful storms, including the centuries-old Great Red Spot.', accent: '#f2c078', displaySize: 1.55 },
  saturn: { name: 'Saturn', type: 'Gas giant', category: 'giant', model: '/models/saturn-pbr.glb', diameter: '116,460 km', day: '10 h 42 m', year: '29.45 Earth years', moons: '140+', atmosphere: 'Hydrogen and helium', summary: 'Saturn is encircled by thousands of ringlets made mostly of water ice, rock, and dust.', accent: '#e8d8a9', displaySize: 1.85 },
  uranus: { name: 'Uranus', type: 'Ice giant', category: 'giant', model: '/models/uranus.glb', diameter: '50,724 km', day: '17 h 14 m', year: '84 Earth years', moons: '27+', atmosphere: 'Hydrogen, helium, and methane', summary: 'Uranus rotates on its side. Methane in its atmosphere gives the ice giant a blue-green colour.', accent: '#8ee5e7', displaySize: 1.25 },
  neptune: { name: 'Neptune', type: 'Ice giant', category: 'giant', model: '/models/neptune.glb', diameter: '49,244 km', day: '16 h 6 m', year: '164.8 Earth years', moons: '14+', atmosphere: 'Hydrogen, helium, and methane', summary: 'The most distant major planet has the fastest winds measured anywhere in the solar system.', accent: '#4f7cff', displaySize: 1.2 },
};

export const OBJECT_KEYS = Object.keys(OBJECTS);
export const PLANET_KEYS = OBJECT_KEYS.filter((key) => ['rocky', 'giant'].includes(OBJECTS[key].category));

export const EXPLORER_DATA = {
  sun: { orbitRadius: 0, orbitSpeed: 0, phase: 0, distanceKm: 0, gravity: '274 m/s²', temperature: '≈5,500°C surface', distance: 'System centre', majorMoons: [], study: 'Solar activity, magnetic fields, and the flow of energy that shapes every planetary environment.', surprise: 'The Sun contains more than 99.8% of the Solar System’s mass.', scale: 1.16, readableScale: 0.84, temperatureColor: '#ffc65c' },
  mercury: { orbitRadius: 2.15, orbitSpeed: 1.35, phase: 0.4, distanceKm: 57900000, gravity: '3.7 m/s²', temperature: '−180°C to 430°C', distance: '57.9 million km', majorMoons: [], study: 'Its oversized iron core, magnetic field, polar ice, and heavily cratered history.', surprise: 'A day on Mercury lasts longer than its year.', scale: 0.28, readableScale: 0.72, temperatureColor: '#ff8a5b' },
  venus: { orbitRadius: 3.2, orbitSpeed: 1.05, phase: 2.2, distanceKm: 108200000, gravity: '8.87 m/s²', temperature: '≈465°C', distance: '108.2 million km', majorMoons: [], study: 'Runaway greenhouse warming, volcanic activity, cloud chemistry, and atmospheric circulation.', surprise: 'Venus rotates backwards compared with most planets.', scale: 0.46, readableScale: 0.72, temperatureColor: '#ff5d3f' },
  earth: { orbitRadius: 4.3, orbitSpeed: 0.85, phase: 4.1, distanceKm: 149600000, gravity: '9.81 m/s²', temperature: '≈15°C average', distance: '149.6 million km', majorMoons: ['Moon'], study: 'Climate, oceans, plate tectonics, the magnetosphere, and the conditions that allow life.', surprise: 'Earth is the only known world with stable liquid oceans on its surface.', scale: 0.49, readableScale: 0.72, temperatureColor: '#58b8ff' },
  moon: { orbitRadius: 0, orbitSpeed: 0, phase: 0, distanceKm: 384400, gravity: '1.62 m/s²', temperature: '−173°C to 127°C', distance: '384,400 km from Earth', majorMoons: [], study: 'Lunar geology, polar water ice, impact history, and records of the early Solar System.', surprise: 'The same lunar hemisphere usually faces Earth because the Moon is tidally locked.', scale: 0.18, readableScale: 0.3, temperatureColor: '#d8dfeb' },
  mars: { orbitRadius: 5.4, orbitSpeed: 0.68, phase: 1.1, distanceKm: 227900000, gravity: '3.71 m/s²', temperature: '≈−63°C average', distance: '227.9 million km', majorMoons: ['Phobos', 'Deimos'], study: 'Ancient water, habitability, atmospheric loss, polar ice, and the planet’s volcanic past.', surprise: 'Mars is home to Olympus Mons, the tallest known volcano in the Solar System.', scale: 0.36, readableScale: 0.72, temperatureColor: '#d96b55' },
  jupiter: { orbitRadius: 6.95, orbitSpeed: 0.42, phase: 3.4, distanceKm: 778500000, gravity: '24.79 m/s²', temperature: '≈−110°C cloud tops', distance: '778.5 million km', majorMoons: ['Io', 'Europa', 'Ganymede', 'Callisto'], study: 'The Great Red Spot, deep atmosphere, intense magnetosphere, and ocean-bearing moons.', surprise: 'Jupiter has the shortest day of any planet.', scale: 1.02, readableScale: 0.76, temperatureColor: '#a9c8df' },
  saturn: { orbitRadius: 8.75, orbitSpeed: 0.32, phase: 5.2, distanceKm: 1430000000, gravity: '10.44 m/s²', temperature: '≈−140°C cloud tops', distance: '1.43 billion km', majorMoons: ['Titan', 'Enceladus', 'Rhea', 'Iapetus'], study: 'Ring dynamics, atmospheric storms, Titan’s climate, and Enceladus’s subsurface ocean.', surprise: 'Saturn’s average density is lower than liquid water.', scale: 0.86, readableScale: 0.74, temperatureColor: '#9fc3e5' },
  uranus: { orbitRadius: 10.25, orbitSpeed: 0.24, phase: 2.8, distanceKm: 2870000000, gravity: '8.69 m/s²', temperature: '≈−195°C', distance: '2.87 billion km', majorMoons: ['Titania', 'Oberon', 'Ariel', 'Umbriel'], study: 'Its extreme axial tilt, faint rings, unusual magnetic field, and ice-rich interior.', surprise: 'Uranus rotates almost completely on its side.', scale: 0.63, readableScale: 0.74, temperatureColor: '#78a9ff' },
  neptune: { orbitRadius: 11.65, orbitSpeed: 0.19, phase: 0.1, distanceKm: 4500000000, gravity: '11.15 m/s²', temperature: '≈−200°C', distance: '4.50 billion km', majorMoons: ['Triton', 'Nereid', 'Proteus'], study: 'Supersonic winds, storm systems, internal heat, and Triton’s captured orbit.', surprise: 'Neptune has the fastest winds measured in the Solar System.', scale: 0.61, readableScale: 0.74, temperatureColor: '#4f7cff' },
};

export const EXPLORER_LENSES = {
  natural: { name: 'Readable', copy: 'Clear, collision-safe presentation' },
  scale: { name: 'Relative size', copy: 'More faithful size relationships' },
  temperature: { name: 'Temperature', copy: 'Environmental heat map' },
};

export const EXPLORER_OVERLAYS = {
  orbits: { name: 'Orbit paths', copy: 'Show each orbital band' },
  labels: { name: 'Planet labels', copy: 'Name every visible world' },
  moons: { name: 'Major moons', copy: 'Reveal representative moon systems' },
  distances: { name: 'Distances', copy: 'Measure from Earth to the world under your pointer' },
};

export const ECLIPSE_SIMULATIONS = {
  solar: {
    name: 'Solar Eclipse', shortName: 'Solar', accent: '#f2c078', durationMinutes: 240,
    promise: 'Follow the Moon’s shadow across Earth and reveal the path of totality.',
    safety: 'Never view the Sun directly without certified eclipse protection, except during the brief total phase from inside the path of totality.',
    phases: [
      { from: 0, to: 0.14, name: 'Approach', detail: 'The Moon approaches the Sun–Earth line.' },
      { from: 0.14, to: 0.42, name: 'Partial ingress', detail: 'The penumbra reaches Earth before the narrow umbra.' },
      { from: 0.42, to: 0.58, name: 'Totality', detail: 'The umbra crosses Earth and the solar corona becomes visible.' },
      { from: 0.58, to: 0.86, name: 'Partial egress', detail: 'The umbra departs while the wider penumbra still covers part of Earth.' },
      { from: 0.86, to: 1.01, name: 'Complete', detail: 'Direct sunlight returns across the modeled region.' },
    ],
    impacts: {
      geometry: { name: 'Shadow geometry', metric: 'Umbra + penumbra', peak: 'Narrow path of totality', copy: 'The dark umbra produces totality. The much wider penumbra produces a partial eclipse.' },
      light: { name: 'Light and temperature', metric: 'Localized solar input', peak: 'Twilight-like totality', copy: 'The sudden loss of direct solar radiation creates brief local darkness and measurable cooling.' },
      atmosphere: { name: 'Upper atmosphere', metric: 'Ionospheric ionization', peak: 'Electron density decreases', copy: 'Reduced ultraviolet radiation temporarily lowers ionization and cools portions of the upper atmosphere.' },
      signals: { name: 'Radio and navigation', metric: 'HF radio + GPS', peak: 'Propagation conditions shift', copy: 'Changing ionospheric density can alter signal reflection, absorption, refraction, and navigation accuracy.' },
    },
  },
  lunar: {
    name: 'Lunar Eclipse', shortName: 'Lunar', accent: '#d98a72', durationMinutes: 360,
    promise: 'Move the Moon through Earth’s shadow and see why totality turns red.',
    safety: 'A lunar eclipse is safe to view directly. It is visible from the nighttime half of Earth when the Moon is above the horizon.',
    phases: [
      { from: 0, to: 0.12, name: 'Full Moon', detail: 'The Moon approaches Earth’s outer shadow.' },
      { from: 0.12, to: 0.28, name: 'Penumbral ingress', detail: 'The Moon dims subtly inside Earth’s faint outer shadow.' },
      { from: 0.28, to: 0.43, name: 'Partial ingress', detail: 'Earth’s dark umbra appears to take a growing bite from the Moon.' },
      { from: 0.43, to: 0.57, name: 'Totality', detail: 'The Moon is fully inside the umbra and filtered red light reaches its surface.' },
      { from: 0.57, to: 0.72, name: 'Partial egress', detail: 'Direct sunlight returns across part of the lunar surface.' },
      { from: 0.72, to: 0.88, name: 'Penumbral egress', detail: 'Only the faint outer shadow remains.' },
      { from: 0.88, to: 1.01, name: 'Complete', detail: 'The full Moon returns to direct sunlight.' },
    ],
    impacts: {
      geometry: { name: 'Earth’s shadow', metric: 'Penumbra + umbra', peak: 'Moon fully inside umbra', copy: 'A lunar eclipse occurs at full Moon when Earth lies precisely between the Sun and Moon.' },
      color: { name: 'Atmospheric color', metric: 'Refracted sunlight', peak: 'Red-orange totality', copy: 'Earth’s atmosphere scatters shorter blue wavelengths and bends longer red wavelengths into the shadow.' },
      thermal: { name: 'Lunar cooling', metric: 'Surface temperature', peak: 'About 160–200 K', copy: 'Sunlit terrain can be about 300–400 K before cooling by more than 100 K per hour in eclipse.' },
      science: { name: 'What scientists learn', metric: 'Thermal inertia', peak: 'Regolith and rock differences', copy: 'Different cooling rates reveal particle size, exposed rock, crater material, and other surface properties.' },
    },
  },
};

export const TOUR_ROUTES = {
  rocky: { name: 'Rocky Worlds', promise: 'Four solid worlds shaped by heat, impact, atmosphere, and time.', keys: ['sun', 'mercury', 'venus', 'earth', 'moon', 'mars'], clips: ['01-opening.mp3', '02-sun.mp3', '03-mercury.mp3', '04-venus.mp3', '05-earth.mp3', '06-moon.mp3', '07-mars.mp3', '08-rocky-worlds-conclusion.mp3', '13-tour-ending.mp3'] },
  giant: { name: 'Giant Worlds', promise: 'Four enormous worlds built from atmosphere, storms, rings, and extreme weather.', keys: ['sun', 'jupiter', 'saturn', 'uranus', 'neptune'], clips: ['01-opening.mp3', '02-sun.mp3', '09-jupiter.mp3', '10-saturn.mp3', '11-uranus.mp3', '12-neptune.mp3', '13-tour-ending.mp3'] },
};

export const LAB_MISSIONS = [
  { id: 'fastest-day', title: 'Find the fastest day', copy: 'Inspect rotation periods and identify the fastest-spinning planet.', required: ['jupiter'], type: 'inspect' },
  { id: 'hottest-world', title: 'Find the hottest world', copy: 'Compare atmosphere and temperature clues to locate Venus.', required: ['venus'], type: 'inspect' },
  { id: 'rocky-family', title: 'Build a rocky family', copy: 'Inspect Mercury, Venus, Earth, and Mars.', required: ['mercury', 'venus', 'earth', 'mars'], type: 'inspect' },
  { id: 'giant-family', title: 'Build a giant family', copy: 'Inspect Jupiter, Saturn, Uranus, and Neptune.', required: ['jupiter', 'saturn', 'uranus', 'neptune'], type: 'inspect' },
  { id: 'earth-moon', title: 'Earth and Moon', copy: 'Compare a planet with its natural satellite.', required: ['earth', 'moon'], type: 'compare' },
  { id: 'ring-systems', title: 'Ring systems', copy: 'Inspect Saturn and uncover what its rings contain.', required: ['saturn'], type: 'inspect' },
  { id: 'tilted-world', title: 'Tilted world', copy: 'Rotate Uranus and reveal its extreme axial tilt.', required: ['uranus'], type: 'inspect' },
  { id: 'scale-energy', title: 'Scale and energy', copy: 'Compare the Sun with any planet.', required: ['sun'], type: 'compare-any' },
];

export const ACHIEVEMENTS = [
  { id: 'first-orbit', name: 'First Orbit', description: 'Inspect your first Guided Tour object.' },
  { id: 'rock-collector', name: 'Rock Collector', description: 'Inspect all four rocky planets.' },
  { id: 'giant-steps', name: 'Giant Steps', description: 'Inspect all four giant planets.' },
  { id: 'earth-system', name: 'Earth System', description: 'Compare Earth and the Moon.' },
  { id: 'scale-seeker', name: 'Scale Seeker', description: 'Complete the Sun scale mission.' },
  { id: 'ring-specialist', name: 'Ring Specialist', description: 'Complete the Saturn ring mission.' },
  { id: 'deep-explorer', name: 'Deep Explorer', description: 'Investigate every object in Solar System Explorer.' },
  { id: 'perfect-run', name: 'Perfect Run', description: 'Finish a Challenge Run without a mistake.' },
  { id: 'return-visitor', name: 'Return Visitor', description: 'Complete three sessions.' },
];

const q = (id, difficulty, lineup, prompt, answer, choices, hint, fact) => ({ id, difficulty, lineup, prompt, answer, choices, hint, fact });

export const QUESTION_BANK = [
  q('e1', 'easy', 'rocky', 'Which planet is called the Red Planet?', 'mars', ['mercury', 'venus', 'earth', 'mars'], 'Iron minerals give its surface a rusty colour.', 'Mars gets its red appearance from iron oxide.'),
  q('e2', 'easy', 'rocky', 'Which planet is closest to the Sun?', 'mercury', ['mercury', 'venus', 'earth', 'mars'], 'It also has the shortest year.', 'Mercury completes one orbit in 88 Earth days.'),
  q('e3', 'easy', 'rocky', 'Which planet has the hottest surface?', 'venus', ['mercury', 'venus', 'earth', 'mars'], 'A thick atmosphere traps enormous amounts of heat.', 'Venus is hotter than Mercury despite being farther from the Sun.'),
  q('e4', 'easy', 'rocky', 'Which planet is our home?', 'earth', ['mercury', 'venus', 'earth', 'mars'], 'It has abundant liquid surface water.', 'About 71% of Earth’s surface is covered by water.'),
  q('e5', 'easy', 'bonus', 'Which object is Earth’s natural satellite?', 'moon', ['sun', 'moon', 'mars', 'venus'], 'It orbits Earth and reflects sunlight.', 'The Moon is Earth’s only natural satellite.'),
  q('e6', 'easy', 'giant', 'Which is the largest planet?', 'jupiter', ['jupiter', 'saturn', 'uranus', 'neptune'], 'It is also the fastest-spinning planet.', 'Jupiter is the largest planet in the solar system.'),
  q('e7', 'easy', 'giant', 'Which planet is best known for its bright rings?', 'saturn', ['jupiter', 'saturn', 'uranus', 'neptune'], 'Its rings contain ice, rock, and dust.', 'Saturn’s rings are countless separate orbiting particles.'),
  q('e8', 'easy', 'bonus', 'What kind of object is the Sun?', 'star', ['planet', 'star', 'moon', 'comet'], 'It produces its own light and energy.', 'The Sun is the star at the centre of our solar system.'),
  q('m1', 'medium', 'rocky', 'Which planet has the shortest year?', 'mercury', ['mercury', 'venus', 'earth', 'mars'], 'It is closest to the Sun.', 'A Mercury year lasts 88 Earth days.'),
  q('m2', 'medium', 'rocky', 'Why is Venus hotter than Mercury?', 'thick-atmosphere', ['closer-to-sun', 'thick-atmosphere', 'faster-spin', 'more-moons'], 'Distance is not the only control on temperature.', 'Venus has a powerful greenhouse effect.'),
  q('m3', 'medium', 'rocky', 'Which world has persistent liquid oceans on its surface?', 'earth', ['mercury', 'venus', 'earth', 'mars'], 'It is the only currently known world with surface life.', 'Earth’s atmosphere and temperature allow persistent surface water.'),
  q('m4', 'medium', 'bonus', 'What creates most of Earth’s ocean tides?', 'moon-gravity', ['earth-spin', 'moon-gravity', 'solar-wind', 'clouds'], 'The Moon pulls on Earth’s oceans.', 'The Sun contributes too, but the Moon is the dominant influence.'),
  q('m5', 'medium', 'rocky', 'Which planet has the volcano Olympus Mons?', 'mars', ['mercury', 'venus', 'earth', 'mars'], 'It is the Red Planet.', 'Olympus Mons is the tallest known volcano in the solar system.'),
  q('m6', 'medium', 'giant', 'Which planet has a day shorter than ten hours?', 'jupiter', ['jupiter', 'saturn', 'uranus', 'neptune'], 'It spins extremely quickly.', 'Jupiter rotates in roughly 9 hours and 56 minutes.'),
  q('m7', 'medium', 'giant', 'What are Saturn’s rings mostly made of?', 'ice-rock-dust', ['gas-only', 'liquid-water', 'ice-rock-dust', 'solid-metal'], 'They are not one solid disc.', 'The rings contain countless pieces of ice, rock, and dust.'),
  q('m8', 'medium', 'giant', 'Why does Uranus appear blue-green?', 'methane', ['oxygen', 'methane', 'dust', 'water-oceans'], 'Look at its upper atmosphere.', 'Methane absorbs red light, leaving blue-green light to be reflected.'),
  q('h1', 'hard', 'rocky', 'Why does Mercury experience extreme temperature changes?', 'thin-atmosphere', ['thin-atmosphere', 'many-moons', 'thick-clouds', 'ocean-currents'], 'Almost nothing retains heat after sunset.', 'Mercury has almost no atmosphere to retain heat.'),
  q('h2', 'hard', 'rocky', 'Which planet rotates opposite to most planets?', 'venus', ['mercury', 'venus', 'earth', 'mars'], 'The Sun would appear to rise in the west.', 'Venus has retrograde rotation.'),
  q('h3', 'hard', 'bonus', 'Why does the same side of the Moon usually face Earth?', 'tidal-lock', ['no-rotation', 'tidal-lock', 'solar-wind', 'magnetism'], 'Its rotation and orbital periods match.', 'The Moon is tidally locked to Earth.'),
  q('h4', 'hard', 'giant', 'Why can Jupiter have such a short day?', 'rapid-rotation', ['rapid-rotation', 'small-size', 'close-to-sun', 'solid-surface'], 'Its enormous atmosphere spins very quickly.', 'Jupiter rotates faster than any other planet.'),
  q('h5', 'hard', 'giant', 'Why is Saturn’s average density unusually low?', 'hydrogen-helium', ['iron-core-only', 'hydrogen-helium', 'empty-interior', 'water-ocean'], 'Consider what most of the planet is made from.', 'Saturn is composed mainly of low-density hydrogen and helium.'),
  q('h6', 'hard', 'giant', 'Why does Uranus appear to roll around the Sun?', 'axial-tilt', ['axial-tilt', 'ring-weight', 'moon-pull', 'slow-orbit'], 'Its axis is tilted by about 98 degrees.', 'Uranus has the most extreme axial tilt of any planet.'),
  q('h7', 'hard', 'giant', 'Which distant planet has the fastest measured winds?', 'neptune', ['jupiter', 'saturn', 'uranus', 'neptune'], 'It is the outermost major planet.', 'Neptune’s winds can exceed 2,000 kilometres per hour.'),
  q('h8', 'hard', 'bonus', 'What two roles make the Sun essential to the solar system?', 'gravity-energy', ['rings-moons', 'gravity-energy', 'oceans-clouds', 'rotation-tilt'], 'Think about orbit and climate.', 'The Sun’s gravity holds the system together and its energy drives planetary climates.'),
];

export function getTourPulse(key) {
  const direct = QUESTION_BANK.find((item) => item.answer === key && item.choices.every((option) => OBJECTS[option]));
  if (direct) return direct;
  if (key === 'sun') return QUESTION_BANK.find((item) => item.id === 'e8');
  const object = OBJECTS[key];
  if (!object) return null;
  const answer = object.category === 'moon' ? 'moon' : object.category === 'star' ? 'star' : 'planet';
  return {
    id: 'tour-type-' + key,
    prompt: 'What kind of object is ' + object.name + '?',
    answer,
    choices: ['planet', 'star', 'moon', 'comet'],
    hint: 'Use the classification shown beside the world.',
    fact: object.name + ' is classified as ' + object.type.toLowerCase() + '.',
  };
}

export const ANSWER_LABELS = {
  sun: 'Sun', moon: 'Moon', mercury: 'Mercury', venus: 'Venus', earth: 'Earth', mars: 'Mars', jupiter: 'Jupiter', saturn: 'Saturn', uranus: 'Uranus', neptune: 'Neptune',
  star: 'A star', planet: 'A planet', comet: 'A comet', 'thick-atmosphere': 'Its thick atmosphere traps heat', 'closer-to-sun': 'It is closer to the Sun', 'faster-spin': 'It spins faster', 'more-moons': 'It has more moons',
  'moon-gravity': 'The Moon’s gravity', 'earth-spin': 'Earth’s rotation', 'solar-wind': 'The solar wind', clouds: 'Cloud movement', 'ice-rock-dust': 'Ice, rock, and dust', 'gas-only': 'Gas only', 'liquid-water': 'Liquid water',
  'solid-metal': 'One solid metal disc', methane: 'Methane', oxygen: 'Oxygen', dust: 'Dust', 'water-oceans': 'Surface oceans', 'thin-atmosphere': 'It has almost no atmosphere', 'many-moons': 'It has many moons',
  'thick-clouds': 'It has thick clouds', 'ocean-currents': 'Ocean currents', 'tidal-lock': 'It is tidally locked', 'no-rotation': 'It does not rotate', magnetism: 'Magnetism', 'rapid-rotation': 'It rotates extremely rapidly',
  'small-size': 'It is a small planet', 'close-to-sun': 'It is close to the Sun', 'solid-surface': 'It has a solid surface', 'hydrogen-helium': 'Mostly hydrogen and helium', 'iron-core-only': 'Only an iron core',
  'empty-interior': 'An empty interior', 'water-ocean': 'A global water ocean', 'axial-tilt': 'An axial tilt of about 98°', 'ring-weight': 'The weight of its rings', 'moon-pull': 'The pull of its moons',
  'slow-orbit': 'Its slow orbit', 'gravity-energy': 'Gravity and energy', 'rings-moons': 'Rings and moons', 'oceans-clouds': 'Oceans and clouds', 'rotation-tilt': 'Rotation and tilt',
};
