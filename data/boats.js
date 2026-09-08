// ---------------------------------------------------------------------------
// boats.js
// Boats the player can buy outright. Not an upgrade: an upgrade only grows
// one inventory and cannot express "removes the boat rental fee", so boats
// get their own content type. (Roadmap 2, phase 28.)
//
// - grows          which inventories get bigger, and by how much - any subset
//                   of gear, bait, livewell, display. A boat typically grows
//                   gear and livewell, since that is what a boat actually
//                   carries.
// - requires_boat  the id of a boat that must be bought first, so the chain
//                   has to be climbed in order. Leave it out for tier one.
//
// Owning ANY boat, whichever tier, permanently removes the per-visit boat
// rental fee everywhere - there is no separate flag for this, it is simply
// what owning a boat means. See isBoatRentalActive/refreshBoatOwnership in
// js/game/world.js.
//
// EDIT THE LIST BETWEEN THE TWO WRAPPER LINES.
// ---------------------------------------------------------------------------

defineContent("boats.js", [
  {
    "id": "jon_boat",
    "name": "Aluminum Jon Boat",
    "description": "Flat-bottomed, a little dented, and no longer at the mercy of the rental dock's hours.",
    "cost": 15000,
    "grows": {
      "gear": 5,
      "livewell": 6
    }
  },
  {
    "id": "bay_boat",
    "name": "Center Console Bay Boat",
    "description": "Room to move around, and a livewell that actually keeps up with you.",
    "cost": 45000,
    "grows": {
      "gear": 10,
      "livewell": 10
    },
    "requires_boat": "jon_boat"
  },
  {
    "id": "sport_fisher",
    "name": "Offshore Sport Fisher",
    "description": "The kind of boat other people on the dock ask you about.",
    "cost": 112500,
    "grows": {
      "gear": 20,
      "livewell": 16
    },
    "requires_boat": "bay_boat"
  }
]);
