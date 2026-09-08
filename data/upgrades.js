// ---------------------------------------------------------------------------
// upgrades.js
// Things the player can buy that permanently grow their storage.
//
// Scarcity is the point. A full gear inventory forces you to decide what a
// setup is FOR, which is the actual strategic decision in this game - so
// these should always feel a little behind what the player wants.
// (Design spec 9.1.)
//
// - grows_store     which inventory gets bigger: gear, bait, livewell, or one
//                     of the four tiered trophy walls (display_creek,
//                     display_river, display_lake, display_ocean)
// - extra_slots     how many more slots it adds
// - requires_upgrade  the id of an upgrade that must be bought first, so tiers
//                     have to be climbed in order. Leave it out for tier one.
//
// The trophy walls are chains of plain +1 upgrades - lake climbs from its
// base 5 slots to 8, ocean from 10 to 20, one bracket at a time. Creek and
// river never get an upgrade at all; their base capacity (see
// inventory_caps in game_config.js) is the whole story. (Roadmap 2, phase 31.)
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// ---------------------------------------------------------------------------

defineContent("upgrades.js", [
  {
    "id": "tackle_tray",
    "name": "Extra Tackle Tray",
    "description": "A second tray for the box. Five more places to put things you will never use.",
    "cost": 1050,
    "grows_store": "gear",
    "extra_slots": 5
  },
  {
    "id": "gear_bag",
    "name": "Shoulder Gear Bag",
    "description": "Canvas, waterproof, and far heavier than it looks once it is full.",
    "cost": 3600,
    "grows_store": "gear",
    "extra_slots": 6,
    "requires_upgrade": "tackle_tray"
  },
  {
    "id": "rolling_gear_case",
    "name": "Rolling Gear Case",
    "description": "You have become the sort of person who wheels their fishing gear around.",
    "cost": 12000,
    "grows_store": "gear",
    "extra_slots": 8,
    "requires_upgrade": "gear_bag"
  },

  {
    "id": "bait_cooler",
    "name": "Bait Cooler",
    "description": "Keeps live bait alive and cut bait from becoming a problem.",
    "cost": 900,
    "grows_store": "bait",
    "extra_slots": 4
  },
  {
    "id": "aerated_bait_tank",
    "name": "Aerated Bait Tank",
    "description": "Bubbles. Somehow this counts as equipment.",
    "cost": 4500,
    "grows_store": "bait",
    "extra_slots": 5,
    "requires_upgrade": "bait_cooler"
  },

  {
    "id": "bucket_and_stringer",
    "name": "Bucket and Stringer",
    "description": "Low technology, high capacity. Five more fish before you have to walk back.",
    "cost": 1350,
    "grows_store": "livewell",
    "extra_slots": 5
  },
  {
    "id": "portable_livewell",
    "name": "Portable Livewell",
    "description": "A battery, a pump, and a lid that never quite shuts.",
    "cost": 5400,
    "grows_store": "livewell",
    "extra_slots": 6,
    "requires_upgrade": "bucket_and_stringer"
  },
  {
    "id": "insulated_hauler",
    "name": "Insulated Hauler",
    "description": "You can now stay out until the fish run out instead of the space.",
    "cost": 16500,
    "grows_store": "livewell",
    "extra_slots": 8,
    "requires_upgrade": "portable_livewell"
  },

  {
    "id": "lake_wall_shelf",
    "name": "Lake Wall Shelf",
    "description": "A single extra shelf bolted in below the mantel.",
    "cost": 3750,
    "grows_store": "display_lake",
    "extra_slots": 1
  },
  {
    "id": "lake_wall_extension",
    "name": "Lake Wall Extension",
    "description": "The shelf grows into a proper row.",
    "cost": 6250,
    "grows_store": "display_lake",
    "extra_slots": 1,
    "requires_upgrade": "lake_wall_shelf"
  },
  {
    "id": "lake_wall_annex",
    "name": "Lake Wall Annex",
    "description": "The whole wall, finished corner to corner.",
    "cost": 10000,
    "grows_store": "display_lake",
    "extra_slots": 1,
    "requires_upgrade": "lake_wall_extension"
  },

  {
    "id": "ocean_teak_shelf",
    "name": "Teak Shelf",
    "description": "One teak shelf screwed into the cabin wall.",
    "cost": 4500,
    "grows_store": "display_ocean",
    "extra_slots": 1
  },
  {
    "id": "ocean_brass_rail",
    "name": "Brass Trophy Rail",
    "description": "A brass rail along the cabin wall, one more mount than the shelf alone.",
    "cost": 6300,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_teak_shelf"
  },
  {
    "id": "ocean_corner_mount",
    "name": "Corner Mount",
    "description": "The corner nobody was using for anything else.",
    "cost": 8700,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_brass_rail"
  },
  {
    "id": "ocean_second_row",
    "name": "Second Row",
    "description": "A second row above the first, up out of the spray.",
    "cost": 11700,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_corner_mount"
  },
  {
    "id": "ocean_cross_beam",
    "name": "Cabin Cross Beam",
    "description": "A beam run across the cabin ceiling, upside down and proud of it.",
    "cost": 15750,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_second_row"
  },
  {
    "id": "ocean_cabin_extension",
    "name": "Cabin Extension",
    "description": "The cabin wall itself, pushed out another foot.",
    "cost": 21000,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_cross_beam"
  },
  {
    "id": "ocean_stern_gallery",
    "name": "Stern Gallery",
    "description": "A gallery built onto the stern, glass on three sides.",
    "cost": 27750,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_cabin_extension"
  },
  {
    "id": "ocean_flying_bridge_rack",
    "name": "Flying Bridge Rack",
    "description": "A rack up on the flying bridge, where only the captain sees it first.",
    "cost": 36000,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_stern_gallery"
  },
  {
    "id": "ocean_tower_mount",
    "name": "Tuna Tower Mount",
    "description": "The tuna tower, put to a better use than spotting fish.",
    "cost": 46500,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_flying_bridge_rack"
  },
  {
    "id": "ocean_captains_wall",
    "name": "Captain's Wall",
    "description": "The captain's own cabin wall - the last open space left on the boat.",
    "cost": 60000,
    "grows_store": "display_ocean",
    "extra_slots": 1,
    "requires_upgrade": "ocean_tower_mount"
  }
]);
