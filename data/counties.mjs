export const counties = [
  {
    slug: "camden-county-nj",
    name: "Camden County",
    state: "NJ",
    stateFull: "New Jersey",
    lat: 39.8,
    lng: -74.96,
    description:
      "Gutter guards, gutter cleaning, seamless gutters and permanent lighting across Camden County, NJ, from our Cherry Hill shop. Free estimate: 856-874-6640.",
    intro: [
      "Camden County is home base. Our shop is in Cherry Hill, so towns like Haddonfield, Voorhees, Collingswood and Pennsauken are a short drive for Alex, and estimates here are usually the quickest to schedule.",
      "Much of the county was built out before and just after the Second World War, which means mature oaks, maples and sycamores hanging over older rooflines. Boroughs such as Haddonfield and Collingswood tend to have narrow lots, steep roofs and original downspout runs, while Cherry Hill and Voorhees split-levels carry long, low gutter runs that fill fast every fall.",
    ],
    towns: ["cherry-hill-nj", "haddonfield-nj", "voorhees-nj", "collingswood-nj", "pennsauken-nj", "camden-nj", "mount-ephraim-nj", "haddon-heights-nj", "haddon-township-nj", "audubon-nj", "bellmawr-nj", "lindenwold-nj", "blackwood-nj", "berlin-nj"],
  },
  {
    slug: "burlington-county-nj",
    name: "Burlington County",
    state: "NJ",
    stateFull: "New Jersey",
    lat: 39.88,
    lng: -74.67,
    description:
      "Gutter guards, gutter cleaning, seamless gutters and permanent lighting across Burlington County, NJ, from the river towns to the Pinelands. Call 856-874-6640.",
    intro: [
      "Burlington County is the largest county in New Jersey by land area, and the gutter problems change as you cross it. River towns like Burlington City, Florence and Willingboro sit along the Delaware, while Mount Laurel, Moorestown and Marlton fill the suburban middle of the county.",
      "Heading east toward Medford and Pemberton, the edge of the Pinelands brings pine needles and oak tassels that slip through ordinary screens. That is where fine stainless micro-mesh earns its keep, and it is why we look closely at roof pitch and tree cover on every Burlington County estimate.",
    ],
    towns: ["mount-laurel-nj", "marlton-nj", "moorestown-nj", "medford-nj", "burlington-nj", "florence-nj", "willingboro-nj", "pemberton-nj", "maple-shade-nj", "cinnaminson-nj", "delran-nj", "mount-holly-nj", "bordentown-nj", "tabernacle-nj"],
  },
  {
    slug: "gloucester-county-nj",
    name: "Gloucester County",
    state: "NJ",
    stateFull: "New Jersey",
    lat: 39.72,
    lng: -75.14,
    description:
      "Gutter guards, gutter cleaning, seamless gutters and permanent lighting across Gloucester County, NJ, from Woodbury to Mullica Hill. Call 856-874-6640.",
    intro: [
      "Gloucester County runs from the Delaware River waterfront in Paulsboro and West Deptford, through the county seat of Woodbury, out to Glassboro and the farm country around Mullica Hill in Harrison Township.",
      "Open fields and long sightlines mean wind does a lot of the work here, pushing leaves, seed pods and storm debris into gutters even on homes without big trees overhead. Newer developments around Sewell often have tall two-story rooflines, so we size downspouts and guards for heavy summer downpours as well as fall leaves.",
    ],
    towns: ["woodbury-nj", "glassboro-nj", "mullica-hill-nj", "sewell-nj", "west-deptford-nj", "paulsboro-nj"],
  },
];

export const countyForTown = new Map(counties.flatMap((county) => county.towns.map((town) => [town, county])));
