// ---------------------------------------------------------------------------
// upgrades.js
// Things the player can buy that permanently grow their storage.
//
// Scarcity is the point. A full gear inventory forces you to decide what a
// setup is FOR, which is the actual strategic decision in this game - so
// these should always feel a little behind what the player wants.
// (Design spec 9.1.)
//
// - grows_store     which inventory gets bigger: gear, bait, livewell, display
// - extra_slots     how many more slots it adds
// - requires_upgrade  the id of an upgrade that must be bought first, so tiers
//                     have to be climbed in order. Leave it out for tier one.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// ---------------------------------------------------------------------------

defineContent("upgrades.js", [
  {
    "id": "tackle_tray",
    "name": "Extra Tackle Tray",
    "description": "A second tray for the box. Five more places to put things you will never use.",
    "cost": 350,
    "grows_store": "gear",
    "extra_slots": 5
  },
  {
    "id": "gear_bag",
    "name": "Shoulder Gear Bag",
    "description": "Canvas, waterproof, and far heavier than it looks once it is full.",
    "cost": 1200,
    "grows_store": "gear",
    "extra_slots": 6,
    "requires_upgrade": "tackle_tray"
  },
  {
    "id": "rolling_gear_case",
    "name": "Rolling Gear Case",
    "description": "You have become the sort of person who wheels their fishing gear around.",
    "cost": 4000,
    "grows_store": "gear",
    "extra_slots": 8,
    "requires_upgrade": "gear_bag"
  },

  {
    "id": "bait_cooler",
    "name": "Bait Cooler",
    "description": "Keeps live bait alive and cut bait from becoming a problem.",
    "cost": 300,
    "grows_store": "bait",
    "extra_slots": 4
  },
  {
    "id": "aerated_bait_tank",
    "name": "Aerated Bait Tank",
    "description": "Bubbles. Somehow this counts as equipment.",
    "cost": 1500,
    "grows_store": "bait",
    "extra_slots": 5,
    "requires_upgrade": "bait_cooler"
  },

  {
    "id": "bucket_and_stringer",
    "name": "Bucket and Stringer",
    "description": "Low technology, high capacity. Five more fish before you have to walk back.",
    "cost": 450,
    "grows_store": "livewell",
    "extra_slots": 5
  },
  {
    "id": "portable_livewell",
    "name": "Portable Livewell",
    "description": "A battery, a pump, and a lid that never quite shuts.",
    "cost": 1800,
    "grows_store": "livewell",
    "extra_slots": 6,
    "requires_upgrade": "bucket_and_stringer"
  },
  {
    "id": "insulated_hauler",
    "name": "Insulated Hauler",
    "description": "You can now stay out until the fish run out instead of the space.",
    "cost": 5500,
    "grows_store": "livewell",
    "extra_slots": 8,
    "requires_upgrade": "portable_livewell"
  },

  {
    "id": "wall_mounts",
    "name": "Wall Mounts",
    "description": "Four more brackets for the fish you refuse to sell.",
    "cost": 900,
    "grows_store": "display",
    "extra_slots": 4
  },
  {
    "id": "glass_display_case",
    "name": "Glass Display Case",
    "description": "Lit from underneath, which is more than most of these fish deserve.",
    "cost": 3200,
    "grows_store": "display",
    "extra_slots": 6,
    "requires_upgrade": "wall_mounts"
  }
]);
