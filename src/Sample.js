/**
 * Guest Page: a made-up cottage for the demo. Not a real property, host or phone number.
 */

var SAMPLE_INFO = [
  ['Field', 'Value'],
  ['Property name', 'Redwood Hollow Cottage (sample)'],
  ['Welcome line', 'Welcome! Everything you need for your stay is on this page.'],
  ['Address', '500 Example Ln, Arcata, CA 95521'],
  ['Host name', 'Jess'],
  ['Host phone', '(707) 555-0177'],
  ['Check-in time', 'After 3 pm'],
  ['Check-out time', 'By 11 am'],
  ['Wi-Fi name', 'RedwoodHollow-Guest'],
  ['Wi-Fi password', 'bananaslug2026'],
  ['Parking', 'Driveway, left side. One car, please.'],
  ['Emergency', 'Call 911. Nearest hospital: Mad River Community Hospital, 3800 Janes Rd, Arcata. Fuse box: laundry closet.'],
];

var SAMPLE_STEPS = [
  ['When', 'Step', 'Detail'],
  ['Arriving', 'Park in the driveway', 'Left side, behind the blue truck.'],
  ['Arriving', 'Let yourself in', 'The front door has a keypad. Your code is in your booking app messages.'],
  ['Arriving', 'Heat', 'The wall heater is in the hallway: turn the dial to 68.'],
  ['Leaving', 'Strip the beds', 'Leave sheets and towels in the bathroom basket.'],
  ['Leaving', 'Dishes', 'Run the dishwasher, no need to empty it.'],
  ['Leaving', 'Lock up', 'Press the lock button on the keypad on your way out.'],
];

var SAMPLE_RULES = [
  ['Rule'],
  ['Quiet hours 10 pm to 7 am: the neighbors are early birds.'],
  ['No smoking anywhere on the property.'],
  ['Well-behaved dogs welcome: please keep them off the beds.'],
  ['Trash and recycling bins are by the side gate.'],
];

var SAMPLE_PICKS = [
  ['Category', 'Name', 'Why we love it', 'Link'],
  ['Coffee & breakfast', 'Driftwood Café (sample)', 'Chowder, pie and the best latte in town', ''],
  ['Walks', 'Arcata Community Forest', 'Redwood trails 5 minutes away', 'https://www.cityofarcata.org/'],
  ['Walks', 'Arcata Marsh', 'Flat loop, great for birds at sunset', ''],
  ['Beaches', 'Moonstone Beach', 'Tide pools at low tide, 20 minutes north', ''],
  ['Rainy day', 'Arcata Plaza', 'Farmers market on Saturdays, bookstores and cafés', ''],
];

var SAMPLE_FAQ = [
  ['Question', 'Answer'],
  ['Is there a washer and dryer?', 'Yes, in the laundry closet off the kitchen. Detergent is on the shelf.'],
  ['Can we check in early?', 'Text Jess the day before. We\'ll do our best.'],
  ['Where are extra blankets?', 'The cedar chest at the foot of the bed.'],
];

if (typeof module !== 'undefined') {
  module.exports = { SAMPLE_INFO: SAMPLE_INFO, SAMPLE_STEPS: SAMPLE_STEPS, SAMPLE_RULES: SAMPLE_RULES, SAMPLE_PICKS: SAMPLE_PICKS, SAMPLE_FAQ: SAMPLE_FAQ };
}
