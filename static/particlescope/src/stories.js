// History shown before each simulation. Images live in assets/history/ (public-domain or
// CC-licensed; the credit line is shown under the picture). A missing image simply hides the figure.
export const STORIES = {
  rutherford: {
    year: '1909 – 1911', title: 'Gold foil: discovering the nucleus',
    who: 'Hans Geiger & Ernest Marsden · Ernest Rutherford · Manchester',
    body: [
      'Atoms were thought to be soft balls of charge, with nothing hard inside. Geiger and Marsden fired alphas at thin gold foil, and a few <em>bounced straight back</em>. Rutherford’s answer (1911): an atom’s mass sits in a tiny, charged <em>nucleus</em>.',
    ],
    img: 'rutherford.png', fit: 'contain', src: 'https://commons.wikimedia.org/wiki/File:Geiger-Marsden_diagram.gif', credit: 'The apparatus, from Geiger & Marsden’s 1913 paper: radium source R, gold foil F, zinc-sulphide screen S and microscope M, which turn together on platform A. Public domain, via Wikimedia Commons.',
  },
  '': {
    year: '1911 · 1936', title: 'The cloud chamber',
    who: 'C. T. R. Wilson · Cavendish Laboratory, Cambridge',
    body: [
      'Charles Wilson saw droplets form along the paths of single particles (Nobel Prize 1927). This continuous version (Langsdorf, 1936) shows natural radiation live: cosmic muons, electrons and alphas from radon in the air.',
    ],
    img: 'cloud.jpg', src: 'https://commons.wikimedia.org/wiki/File:Cloud_chamber_1912_X-ray.jpg', credit: 'C. T. R. Wilson, 1912: tracks of electrons freed by X-rays. Public domain, via Wikimedia Commons.',
  },
  anderson: {
    year: '1932', title: 'The positron: the first antimatter',
    who: 'Carl D. Anderson · Caltech, Pasadena',
    body: [
      'Dirac predicted an anti-electron. In 1932 Anderson photographed a track bending the “wrong” way after a lead plate: a <em>positive electron</em>, the first antimatter (Nobel Prize 1936).',
    ],
    img: 'anderson.jpg', src: 'https://commons.wikimedia.org/wiki/File:PositronDiscovery.jpg', credit: 'C. D. Anderson, 1932: the first positron (Phys. Rev. 43, 491). Public domain, via Wikimedia Commons.',
  },
  blackett: {
    year: '1933', title: 'Showers and the birth of pairs',
    who: 'Patrick Blackett & Giuseppe Occhialini · Cavendish Laboratory',
    body: [
      'Geiger counters fired the camera only when a cosmic ray passed. The photos caught electrons and positrons <em>born together from energy</em>: E = mc² at work (Nobel Prize 1948).',
    ],
    img: 'blackett.jpg', src: 'https://commons.wikimedia.org/wiki/File:Giuseppe_(%27Beppo%27)_P.S._Occhialini_(1907%E2%80%931993)_and_Patrick_M.S._Blackett_(1897%E2%80%931974)_in_1932_or_1933.png', credit: 'Occhialini (left) and Blackett, 1932–33. Public domain, via Wikimedia Commons.',
  },
  emulsion: {
    year: '1947', title: 'Nuclear emulsion: the pion',
    who: 'Cecil Powell, César Lattes & Giuseppe Occhialini · Bristol',
    body: [
      'Photographic plates carried up mountains recorded cosmic rays as rows of silver grains. In 1947 they revealed the <em>pion</em>: it stops and gives birth to a muon that always runs the same distance (Nobel Prize 1950).',
    ],
    img: 'emulsion.jpg', fit: 'contain', src: 'https://commons.wikimedia.org/wiki/File:The_%22k_track_plate%22_showing_three-pion_decay_mode_of_a_kaon,_15_Jan_1949.png', credit: 'A Bristol emulsion plate, 15 January 1949: a kaon (k) stops and decays into three pions. Public domain, via Wikimedia Commons.',
  },
  rochester: {
    year: '1947', title: 'The strange “V”',
    who: 'George Rochester & Clifford Butler · University of Manchester',
    body: [
      'Two tracks spring from one point in empty gas: something <em>neutral and invisible</em> made them. These “V particles”, now called kaons, led to a new property, strangeness, and then to quarks.',
    ],
    img: 'rochester.jpg', src: 'https://commons.wikimedia.org/wiki/File:George_dixon_rochester.jpg', credit: 'George Rochester. Public domain, via Wikimedia Commons.',
  },
  scint: {
    year: '1948', title: 'Scintillation crystals',
    who: 'Robert Hofstadter · Princeton',
    body: [
      'Some crystals turn a particle’s energy into a flash of light. In 1948 Hofstadter found sodium iodide bright enough to <em>measure a gamma ray’s energy</em>. Such crystals now work in PET scanners, airport radiation portals and particle physics experiments.',
    ],
    img: 'scint.jpg', src: 'https://commons.wikimedia.org/wiki/File:NaI-Tl-crystals.jpg', credit: 'Sodium iodide crystals doped with thallium, NaI(Tl), sealed in their aluminium cans. Photo: Materialscientist, CC BY-SA 4.0, via Wikimedia Commons.',
  },
  bubble: {
    year: '1952', title: 'The bubble chamber',
    who: 'Donald Glaser · Luis Alvarez · Brookhaven and CERN',
    body: [
      'A liquid about to boil bubbles first along a particle’s path (Glaser, Nobel Prize 1960). Huge hydrogen chambers revealed the <em>particle zoo</em>, and in 1964 the Ω⁻ that the quark model predicted.',
    ],
    img: 'bubble.jpg', src: 'https://commons.wikimedia.org/wiki/File:Liquid_hydrogen_bubble_chamber_photograph_of_an_anti-proton_colliding_with_a_proton.jpg', credit: 'Antiproton hitting a proton in a liquid-hydrogen bubble chamber. U.S. Dept. of Energy, public domain, via Wikimedia Commons.',
  },
  spark: {
    year: '1959', title: 'The spark chamber',
    who: 'S. Fukui & S. Miyamoto · Lederman, Schwartz & Steinberger',
    body: [
      'High voltage makes every gap spark along a particle’s trail. In 1962 a 10-tonne spark chamber showed there are <em>two kinds of neutrino</em> (Nobel Prize 1988). Today spark chambers show cosmic rays in museums.',
    ],
    img: 'spark.jpg', src: 'https://commons.wikimedia.org/wiki/File:Two-neutrino_experiment_spark_chamber.jpg', credit: 'The 1962 two-neutrino spark chamber at Brookhaven. U.S. Dept. of Energy, public domain, via Wikimedia Commons.',
  },
  superk: {
    year: '1983 · 1996', title: 'Super-Kamiokande',
    who: 'Kamioka Observatory, Japan · Takaaki Kajita, Masatoshi Koshiba',
    body: [
      '50,000 tonnes of pure water, deep under a mountain. A particle faster than light in water makes a <em>ring of blue light</em> on 11,000 sensors. In 1998 it showed that neutrinos change type, so they have mass (Nobel Prize 2015).',
    ],
    img: 'superk.jpg', src: 'https://commons.wikimedia.org/wiki/File:Photomultiplier_Tube_(PMT).jpg', credit: 'One of Super-K’s 11,146 photomultipliers, 50 cm across (museum exhibit, Japan). Photo: Motokoka, CC BY-SA 4.0, via Wikimedia Commons.',
  },
  timepix: {
    year: '2006', title: 'Timepix: a camera for particles',
    who: 'Medipix collaboration · CERN',
    body: [
      'A silicon chip with 65,536 pixels, each measuring the energy that lands on it, so <em>every particle draws its own shape</em>. Chips like it watch radiation on the Space Station and image X-rays in medicine.',
    ],
    img: 'timepix.jpg', src: 'https://commons.wikimedia.org/wiki/File:Quad_board.jpg', credit: 'Four Medipix2 chips on one board: the chip family Timepix belongs to, each 1.4 cm across. Nikhef, public domain, via Wikimedia Commons.',
  },
  drift: {
    year: '1968', title: 'Drift tubes: listening to the gas',
    who: 'Georges Charpak · CERN · the ATLAS muon spectrometer',
    body: [
      'Charpak replaced cameras with wires: electrons from a passing particle <em>drift to a wire</em> and become an electric pulse (Nobel Prize 1992). ATLAS at CERN has about 350,000 such tubes; in 2012 they caught muons from Higgs-boson decays.',
    ],
    img: 'drift.jpg', src: 'https://commons.wikimedia.org/wiki/File:ATLAS_MDT_big_wheel.jpg', credit: 'ATLAS muon drift-tube chambers on the “Big Wheel”, CERN. Photo: alpinethread, CC BY-SA 2.0, via Wikimedia Commons.',
  },
};
