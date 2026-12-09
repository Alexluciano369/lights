// Tree cover and weather by area, used on town gutter guard pages.
// Each zone has several phrasings so pages in the same area do not read the same.
// General regional facts only: no rainfall totals, no job counts.

export const ZONES = {
  inner: {
    label: "South Jersey suburbs",
    trees: ["pin oak", "red maple", "sweetgum", "sycamore", "tulip poplar"],
    treeText: [
      "Most {T} streets were planted when the houses went up, so the oaks, red maples and sweetgums are now taller than the roof. Oaks drop a heavy, wet mat in late October and November. Maples add helicopter seeds in spring, and sweetgums drop spiky balls that roll straight into an open gutter.",
      "The canopy over {T} is mostly pin oak, red maple and sycamore, with sweetgum and tulip poplar mixed in. That means two debris seasons: seeds and flowers in April and May, then leaves from October into December. A coarse screen stops the leaves but lets the seeds through, and the seeds are what glue the next layer of leaves in place.",
      "Look up on almost any {T} block and you will see mature shade trees reaching over the eaves. Oak leaves, maple seeds, sycamore bark and sweetgum balls all end up on the roof, and the gutters on the shady side of the house fill first.",
    ],
    weatherText: [
      "South Jersey winters swing above and below freezing, so a clogged gutter holds slush that refreezes overnight and pulls on the hangers. Summer thunderstorms dump a lot of rain in a short time, which is when a gutter packed with leaves overflows onto the foundation.",
      "{county} sees nor'easters in the cooler months and short, heavy thunderstorms in summer. Both test whether the gutter can move water fast. Freeze-thaw nights in January and February are hard on gutters that are already holding wet debris.",
      "The weather here is not extreme, but it is wet. Nor'easters, summer downpours and freeze-thaw cycles all push water through the gutter, and a gutter only works if the trough and outlet are clear.",
    ],
    bestGuard: "Micro-mesh, because oak leaves, maple seeds and sweetgum balls all stay on top of the fine mesh while rain goes through.",
  },
  pinelands: {
    label: "Pinelands",
    trees: ["pitch pine", "scrub oak", "white cedar", "blackjack oak"],
    treeText: [
      "{T} sits in pine-and-oak country. Pitch pines drop needles almost every month, and scrub and blackjack oaks add leaves and catkins. Needles are the problem: they slide through screens and the holes in most plastic covers, then knit together into a mat that holds water.",
      "Around {T}, the trees over the roof are usually pitch pine and oak, sometimes cedar. Pine needles fall in every season, not just in the fall, which is why homeowners here end up cleaning gutters more than twice a year.",
      "Pine needles are the main debris in {T}. They are thin enough to pass through a standard screen or the gaps in a reverse-curve cover, and they are stiff enough to stand up in foam inserts. Oak catkins in spring and oak leaves in fall add to the load.",
    ],
    weatherText: [
      "Sandy soil drains fast, but an overflowing gutter still drops water right at the foundation. Summer storms are the test, and winter freeze-thaw is hard on gutters already holding a wet needle mat.",
      "{county} gets nor'easters and summer thunderstorms like the rest of South Jersey. When pine needles have matted in the gutter, a short heavy storm is enough to overflow it.",
      "Freeze-thaw nights in winter turn a needle-packed gutter into a block of ice and debris. In summer, heavy storms overflow that same gutter. Keeping needles out is what keeps the gutter working in both seasons.",
    ],
    bestGuard: "Stainless micro-mesh. Its openings are smaller than a pine needle, so needles stay on top and blow off instead of matting in the gutter.",
  },
  coastal: {
    label: "Jersey Shore",
    trees: ["pitch pine", "black pine", "oak", "holly"],
    treeText: [
      "Near the shore there are fewer big shade trees, but the yard pines and oaks drop needles and leaves, and the wind adds sand, grit and whatever it picks up. That fine debris is what slips past a standard screen.",
      "The trees around {T} are mostly pines, oaks and hollies in the yards, and they drop needles and small leaves that collect along the gutter. Wind-blown sand and shingle grit settle in with them.",
      "Debris at the shore is fine rather than heavy: needles, small leaves, sand and roof grit. It packs into the bottom of the gutter and slows the outlet, which is why gutters here overflow even on houses without big trees.",
    ],
    weatherText: [
      "Nor'easters and coastal storms bring wind-driven rain that hits the roof sideways. Salt air also corrodes cheap metal screens and plastic covers, which is why stainless mesh is the right material here.",
      "Salt air is hard on anything metal on the house. Guards made from plain steel or plastic break down. Coastal storms add wind-driven rain, and the gutter has to move that water to the downspout without overflowing.",
      "{county} takes the brunt of nor'easters. Strong wind can lift snap-in screens, and salt air corrodes non-stainless metal. A fastened stainless micro-mesh guard holds up to both.",
    ],
    bestGuard: "Stainless steel micro-mesh, fastened down. It resists salt air better than plain steel or plastic and keeps sand and grit out.",
  },
  urban: {
    label: "City blocks",
    trees: ["London plane", "honey locust", "maple", "ginkgo"],
    treeText: [
      "City gutters fill with street-tree leaves, seed pods and roof grit. London planes and maples line many blocks, and on row homes one tree can drop leaves into several gutters in a row.",
      "On {T} blocks, debris comes from street trees and from the roof itself. Older shingles shed grit that settles in the gutter, and leaves from planes, maples and locusts land on top of it.",
      "The trees here are street trees, so the debris is a mix of leaves, seed pods, grit and litter blown up from the street. Short gutters on row homes clog quickly because there is so little trough before the downspout.",
    ],
    weatherText: [
      "Row homes have little or no yard between the downspout and the foundation, so an overflowing gutter dumps water against the brick right away. Summer downpours and nor'easters are when that happens.",
      "With homes this close together, overflow runs down party walls and into basements. Heavy summer storms and winter freeze-thaw are the two times gutters fail most.",
      "City roofs shed water fast, and short gutter runs have to keep up. A clogged outlet during a summer storm sends water straight down the front of the house.",
    ],
    bestGuard: "Rigid micro-mesh paired with a downspout flush, because fine grit and seed pods are what clog city gutters.",
  },
  piedmont: {
    label: "Philadelphia suburbs and central Jersey",
    trees: ["white oak", "red oak", "sugar maple", "tulip poplar", "beech"],
    treeText: [
      "The rolling ground around {T} holds big hardwoods: oaks, maples, tulip poplars and beeches, many older than the houses. They drop a deep leaf layer in the fall, and the maples and poplars add seeds and flowers in spring.",
      "Mature oaks and tulip poplars are common over {T} roofs. Oak leaves are heavy and stay wet, and poplar flowers and maple seeds are small enough to slip through screens. Together they clog a gutter fast.",
      "{T} sits in hardwood country. The leaves come down in a big wave from late October through November, and if the gutter is open, that wave packs it in a few weeks. Spring adds a second, finer round of seeds and pollen.",
    ],
    weatherText: [
      "Winters here bring more freeze-thaw than South Jersey and an occasional heavy snow. Packed gutters hold slush that refreezes, which pulls hangers loose over time. Summer storms are the other test.",
      "{county} gets nor'easters, summer thunderstorms and real winter freeze-thaw. A gutter has to stay open in all three, and that only happens if the leaves stay out.",
      "Snow, ice and spring storms all run through these gutters. When a gutter is clogged, meltwater has nowhere to go and freezes at the eave. Keeping the trough clear lets it drain.",
    ],
    bestGuard: "Stainless micro-mesh. It stops heavy oak leaves and the small seeds and flowers that pass through screens.",
  },
  highlands: {
    label: "North Jersey hills",
    trees: ["oak", "sugar maple", "white pine", "hemlock", "beech"],
    treeText: [
      "The hills around {T} are wooded, and many lots were cut out of the forest. Oaks, sugar maples and beeches drop heavy leaf loads in fall, and white pines and hemlocks drop needles all year.",
      "{T} homes often sit with trees on three sides. Hardwoods fill the gutters in October and November, and evergreens add needles through the winter. That mix is why gutters here can need cleaning several times a year.",
      "Wooded hills mean a lot of debris per foot of gutter. Oak and maple leaves, beech husks, pine and hemlock needles all reach the roof, and the uphill side of the house usually catches the most.",
    ],
    weatherText: [
      "The north Jersey hills get colder winters and more snow than South Jersey, so freeze-thaw and ice at the eaves are real concerns. No guard prevents ice, but a clear gutter lets meltwater drain instead of backing up behind a clog.",
      "Winter in {county} brings snow, ice and repeated freeze-thaw. A guard here has to be rigid and screwed down so snow load and ice do not bend or lift it.",
      "Snow loads and long freezes are part of every winter here. Meltwater needs a clear path to the downspout, and a gutter full of leaves and needles blocks it, which is how ice builds at the edge of the roof.",
    ],
    bestGuard: "Stainless micro-mesh on a rigid frame, fastened to the gutter. It handles leaves and needles and does not bend under snow.",
  },
  valley: {
    label: "Lehigh Valley, Berks and Lancaster",
    trees: ["maple", "oak", "ash", "black walnut", "spruce"],
    treeText: [
      "Around {T}, yard trees are mostly maples and oaks, with walnut and spruce on older properties. Many lots back onto fields or tree lines, so wind carries seeds and leaves in from beyond the yard.",
      "{T} has a mix of older town homes under big street trees and newer houses near open land. Maple seeds, oak leaves and wind-blown field debris are the main things that collect in gutters here.",
      "The debris in {T} gutters is a mix of yard-tree leaves and fine material blown in from open land: seeds, chaff and grit. Coarse screens let that through. Fine mesh does not.",
    ],
    weatherText: [
      "This part of Pennsylvania is colder and snowier than the Philadelphia area. Freeze-thaw cycles and snow load are hard on gutters, and a clogged gutter turns meltwater into ice at the eaves.",
      "{county} winters bring real snow and long freezes. A guard here should be rigid and fastened, not snapped in, so snow and ice do not bend it or pull it loose.",
      "Winter weather is the main test here: snow, ice and freeze-thaw. Spring and summer storms are the second. A gutter that stays clear handles both.",
    ],
    bestGuard: "Rigid stainless micro-mesh, fastened down, because it stops fine wind-blown debris and stands up to snow load.",
  },
  "coastal-plain": {
    label: "Delaware and the upper Chesapeake",
    trees: ["loblolly pine", "sweetgum", "red maple", "willow oak"],
    treeText: [
      "The trees over {T} roofs are often loblolly pines, sweetgums, red maples and oaks. Pines drop needles all year, sweetgums drop spiky balls in winter, and maples add seeds in spring.",
      "In {T}, gutter debris is a mix of pine needles, sweetgum balls, oak leaves and maple seeds. Each one clogs an open gutter in a different season, so the gutter never stays clean for long.",
      "Flat ground and big yard trees are typical here. Needles and sweetgum balls are the debris homeowners mention most, and both slip into gutters that have no cover or a coarse screen.",
    ],
    weatherText: [
      "Flat coastal-plain lots drain slowly, so water that overflows a gutter tends to pool at the foundation. Summer storms and nor'easters are when that happens most.",
      "{county} gets heavy summer storms and occasional nor'easters. Winters are milder than up north but still bring freeze-thaw nights that are hard on clogged gutters.",
      "Humid summers, heavy storms and mild but wet winters mean gutters work all year here. Keeping them clear is what keeps water away from the house.",
    ],
    bestGuard: "Stainless micro-mesh, because pine needles and sweetgum balls stay on top of it instead of filling the gutter.",
  },
};

const NJ_HIGHLANDS = new Set(["Morris County", "Sussex County", "Bergen County", "Passaic County", "Warren County"]);
const NJ_COASTAL = new Set(["Atlantic County", "Cape May County", "Ocean County", "Monmouth County"]);
const NJ_PIEDMONT = new Set(["Mercer County", "Middlesex County", "Somerset County", "Hunterdon County", "Union County"]);
const PA_VALLEY = new Set(["Lehigh County", "Northampton County", "Berks County", "Lancaster County", "Dauphin County", "Lebanon County", "York County", "Cumberland County"]);

const OVERRIDES = {
  "freehold-nj": "piedmont", "howell-nj": "piedmont", "lakewood-nj": "pinelands",
  "bensalem-pa": "piedmont", "mount-ephraim-nj": "inner", "paulsboro-nj": "inner",
};

export function zoneFor(city) {
  if (city.zone && ZONES[city.zone]) return city.zone;
  if (OVERRIDES[city.slug]) return OVERRIDES[city.slug];
  if (city.region === "urban") return "urban";
  if (city.region === "pinelands") return "pinelands";
  if (city.region === "shore") return "coastal";
  const c = city.county || "";
  if (city.state === "NJ") {
    if (NJ_HIGHLANDS.has(c)) return "highlands";
    if (NJ_COASTAL.has(c)) return "coastal";
    if (NJ_PIEDMONT.has(c)) return "piedmont";
    return "inner";
  }
  if (city.state === "PA") {
    if (c === "Philadelphia County") return "urban";
    if (PA_VALLEY.has(c)) return "valley";
    return "piedmont";
  }
  if (city.state === "DE") return city.lat > 39.68 ? "piedmont" : "coastal-plain";
  return "coastal-plain";
}
