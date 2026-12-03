var guests = 0,
  mealType = "appetizer",
  costTier = "mid";
var shopItems = {},
  generalItems = {},
  boardSelected = {};
var vboardStyle = "oval-board",
  dragItem = null,
  dragOffX = 0,
  dragOffY = 0;
var communityPosts = [],
  activeFilter = "all",
  shareFormOpen = false;
var mealMultipliers = { appetizer: 1, main: 1.8, grazing: 2.5 };
var mealNotes = {
  appetizer: "For a pre-dinner appetizer spread, guests graze lightly. Pair with wine or cocktails.",
  main: "As a main course, guests eat significantly more.",
  grazing: "For all-day events, keep topping up. Start with 60% and replenish.",
};
var tierPrices = {
  budget: { meats: 8, cheeses: 6, crackers: 3, produce: 2, accents: 4, spreads: 3, specialty: 12 },
  mid: { meats: 14, cheeses: 10, crackers: 5, produce: 3, accents: 6, spreads: 5, specialty: 20 },
  premium: { meats: 22, cheeses: 18, crackers: 8, produce: 5, accents: 10, spreads: 8, specialty: 35 },
};
var tierNotes = {
  budget: "Budget: deli salamis, block cheddars, store-brand crackers.",
  mid: "Mid-range: imported prosciutto, specialty cheeses, artisan crackers.",
  premium: "Premium: Jamon Iberico, aged Gruyere, truffle accompaniments.",
  custom: "Type your own prices below.",
};
var boardItemDefs = {
  meats: {
    label: "Cured Meats",
    items: ["Prosciutto", "Serrano Ham", "Speck", "Salami", "Saucisson Sec", "Soppressata", "Coppa", "Bresaola", "Pepperoni", "Chorizo", "Mortadella", "Beef sticks"],
  },
  cheeses: {
    label: "Cheeses",
    items: ["Brie", "Aged Cheddar", "Manchego", "Gouda", "Gorgonzola", "Goat Cheese", "Gruyere", "Parmigiano"],
  },
  produce: {
    label: "Produce & Pickles",
    items: [
      "Grapes",
      "Strawberries",
      "Blackberries",
      "Raspberries",
      "Blueberries",
      "Figs",
      "Mango",
      "Pineapple",
      "Blood Orange",
      "Clementines",
      "Seasonal Melon",
      "Olives",
      "Cornichons",
      "Cherry tomatoes",
      "Apple slices",
      "Pear",
    ],
  },
  crackers: {
    label: "Crackers & Bread",
    items: [
      "Water crackers",
      "Sourdough crisps",
      "Rye crisps",
      "Crostini",
      "Fig crackers",
      "Pita chips",
      "Multigrain crackers",
    ],
  },
  accents: {
    label: "Accents & Sweets",
    items: [
      "Honeycomb",
      "Marcona almonds",
      "Walnuts",
      "Dark chocolate",
      "Dried apricots",
      "Candied pecans",
      "Pistachios",
    ],
  },
  spreads: {
    label: "Spreads & Dips",
    items: [
      "Dijon mustard",
      "Fig jam",
      "Strawberry jam",
      "Apricot jam",
      "Hot honey",
      "Hummus",
      "Pesto",
      "Berry preserve",
      "Grainy mustard",
      "Truffle honey",
    ],
  },
  specialty: {
    label: "Specialty Items",
    items: [
      "Pate",
      "Duck rillettes",
      "Caviar",
      "Smoked salmon",
      "Truffle salami",
      "Foie gras",
      "Jamon Iberico",
      "Nduja",
    ],
  },
};
var foodIcons = {
  meats: { emoji: "&#x1F969;", bg: "#FDEEE8" },
  cheeses: { emoji: "&#x1F9C0;", bg: "#3a311c" },
  produce: { emoji: "&#x1F347;", bg: "#12352f" },
  crackers: { emoji: "&#x1FAD3;", bg: "#1b2a40" },
  accents: { emoji: "&#x1F36F;", bg: "#2c2440" },
  spreads: { emoji: "&#x1FAD9;", bg: "#EEFAF8" },
  specialty: { emoji: "&#x2B50;", bg: "#FEF0E8" },
};
var itemEmojis = {
  Prosciutto: "&#x1F969;",
  "Beef sticks": "&#x1F356;",
  Salami: "&#x1F355;",
  Soppressata: "&#x1F336;",
  Chorizo: "&#x1F336;",
  Brie: "&#x1F9C0;",
  "Aged Cheddar": "&#x1F9C0;",
  Manchego: "&#x1F9C0;",
  Grapes: "&#x1F347;",
  Strawberries: "&#x1F353;",
  Blackberries: "&#x1FAD0;",
  Raspberries: "&#x1F353;",
  Blueberries: "&#x1FAD0;",
  Figs: "&#x1F351;",
  Mango: "&#x1F96D;",
  Pineapple: "&#x1F34D;",
  "Blood Orange": "&#x1F34A;",
  Clementines: "&#x1F34A;",
  Olives: "&#x1FAD2;",
  Cornichons: "&#x1F952;",
  "Cherry tomatoes": "&#x1F345;",
  "Apple slices": "&#x1F34E;",
  Pear: "&#x1F350;",
  Honeycomb: "&#x1F36F;",
  "Marcona almonds": "&#x1F330;",
  Walnuts: "&#x1F330;",
  "Dark chocolate": "&#x1F36B;",
  Caviar: "&#x1F41F;",
  "Smoked salmon": "&#x1F41F;",
};
var flavorProfiles = {
  meats: { salty: 4, savory: 5, smoky: 3, sweet: 0, acidic: 1, bitter: 0, creamy: 0, crunchy: 0 },
  cheeses: { salty: 3, savory: 4, smoky: 0, sweet: 1, acidic: 1, bitter: 1, creamy: 5, crunchy: 0 },
  produce: { salty: 0, savory: 1, smoky: 0, sweet: 3, acidic: 3, bitter: 1, creamy: 0, crunchy: 2 },
  crackers: { salty: 2, savory: 2, smoky: 0, sweet: 0, acidic: 0, bitter: 0, creamy: 0, crunchy: 5 },
  accents: { salty: 1, savory: 1, smoky: 0, sweet: 5, acidic: 1, bitter: 2, creamy: 0, crunchy: 3 },
  spreads: { salty: 2, savory: 2, smoky: 0, sweet: 3, acidic: 2, bitter: 1, creamy: 3, crunchy: 0 },
  specialty: { salty: 3, savory: 5, smoky: 1, sweet: 0, acidic: 0, bitter: 1, creamy: 4, crunchy: 0 },
};
var flavorColors = {
  salty: "#C17A3A",
  savory: "#9B4A1F",
  smoky: "#6B5744",
  sweet: "#B84A7A",
  acidic: "#4A7A3A",
  bitter: "#3A4A7A",
  creamy: "#8B6914",
  crunchy: "#4A6741",
};
// Tools tab. "img" is the picture on the card (placeholder drawings for now; swap in your own photos with the same name).
// Each item lists Lynn's picks (Amazon Associates links that already carry her tag).
// An item can instead have "q" (an Amazon search) or "url"; amazonLink() adds the tag to those.
// To point an item at one specific product, replace "q" with "url": a SiteStripe link (https://amzn.to/...) or https://www.amazon.com/dp/....
var AMAZON_TAG = "882803f-20";
var toolsList = [
  { icon: "&#x1F381;", name: "Starter kit: board + knives", img: "img/tools/starter-kit.webp", desc: "A board and knife set together, the easiest way to start.", cat: "Starter kit", picks: [{ name: "SMIRLY bamboo board set with knives", url: "https://link.amazon/B07NcfPze" }] },
  { icon: "&#x1FAB5;", name: "Wood charcuterie boards", img: "img/tools/wood-boards.webp", desc: "Wood boards and plates in different shapes and sizes.", cat: "Boards", picks: [{ name: "Scalloped farmhouse board", url: "https://link.amazon/B0aBX4Toi" }, { name: "Toscana appetizer plates", url: "https://link.amazon/B07cnxPDr" }, { name: "Grazerie essential board", url: "https://link.amazon/B03PUhA6n" }] },
  { icon: "&#x2B1B;", name: "Slate serving boards", img: "img/tools/slate-boards.webp", desc: "Elegant dark slate for high-contrast presentation.", cat: "Boards", picks: [{ name: "MAPRIAL slate cheese boards", url: "https://link.amazon/B0cdlrZ1R" }, { name: "Large slate platter, 16 x 12 in", url: "https://link.amazon/B0fOmpFMc" }] },
  { icon: "&#x1F52A;", name: "Cheese prep & cheese knives", img: "img/tools/cheese-knives.webp", desc: "Spreaders, slicers, wires and knives for every texture.", cat: "Knives", picks: [{ name: "WoneNice cheese knives + markers", url: "https://link.amazon/B0eRAzkC5" }, { name: "Aeon cheese wire slicer", url: "https://link.amazon/B03exW0Df" }, { name: "Zyliss cheese knife", url: "https://link.amazon/B019XgWSB" }, { name: "ICOSA Living accessories set", url: "https://link.amazon/B0av6EEny" }, { name: "Astercook knife set", url: "https://link.amazon/B07D4g0In" }] },
  { icon: "&#x1F37D;", name: "Mini ramekins & bowls", img: "img/tools/ramekins.webp", desc: "For olives, jams, honey and dips.", cat: "Serveware", picks: [{ name: "Mora ceramic ramekins", url: "https://link.amazon/B00Z7OsXG" }, { name: "Le Creuset pinch bowls", url: "https://link.amazon/B072Vo4AF" }, { name: "Muso wood dip bowls", url: "https://link.amazon/B02XKxANA" }, { name: "Lyellfe dipping bowls", url: "https://link.amazon/B0h5YyNqC" }] },
  { icon: "&#x1F9C5;", name: "Charcuterie picks & forks", img: "img/tools/picks-forks.webp", desc: "Small picks for easy grabbing.", cat: "Serveware", picks: [{ name: "Appetizer picks", url: "https://link.amazon/B03MbCcfu" }, { name: "HXYCNNA cocktail picks", url: "https://link.amazon/B070JXQOw" }] },
  { icon: "&#x1FAD9;", name: "Small glass jars", img: "img/tools/glass-jars.webp", desc: "Perfect for portioned condiments.", cat: "Serveware", picks: [{ name: "Mini jars with lids", url: "https://link.amazon/B0gmAUICS" }, { name: "Syntic mini jars", url: "https://link.amazon/B086UQlwr" }] },
  { icon: "&#x1F4C4;", name: "Parchment & wax paper", img: "img/tools/parchment.webp", desc: "For lining boards and presentation.", cat: "Supplies", picks: [{ name: "SMARTAKE precut parchment, 200 sheets", url: "https://link.amazon/B0ect63x9" }, { name: "SMARTAKE unbleached parchment", url: "https://link.amazon/B05bQACTE" }] },
  { icon: "&#x1F33F;", name: "Fresh herb bundles", img: "img/tools/herbs.webp", desc: "Rosemary, thyme, sage. The cheapest visual upgrade: pick them up with your groceries.", cat: "Garnishes" },
  { icon: "&#x1F3F7;", name: "Mini chalk labels", img: "img/tools/chalk-labels.webp", desc: "Label cheeses and meats like a pro.", cat: "Supplies", picks: [{ name: "Mini chalkboard signs", url: "https://link.amazon/B03hg6NY9" }, { name: "Chalk labels, second pick", url: "https://link.amazon/A00qcxtap" }] },
  { icon: "&#x1F9FA;", name: "Grazing table liners", img: "img/tools/table-liners.webp", desc: "Butcher paper for lining a grazing table.", cat: "Supplies", picks: [{ name: "Brown kraft butcher paper roll", url: "https://link.amazon/B0hEgnIE7" }] },
  { icon: "&#x1F944;", name: "Serving tools", img: "img/tools/serving-tools.webp", desc: "Spoons, tongs and little utensils for serving.", cat: "Serveware", picks: [{ name: "Stainless serving set", url: "https://link.amazon/B0c1XbVvL" }, { name: "Charcuterie utensils + picks", url: "https://link.amazon/B0hO4kCve" }] },
  { icon: "&#x1F942;", name: "Fun party & hosting essentials", img: "img/tools/hosting.webp", desc: "Drinkware, a drink dispenser and festive extras.", cat: "Hosting", picks: [{ name: "Mumufy holiday charcuterie set", url: "https://link.amazon/B07lB1113" }, { name: "Kzovone serving utensils", url: "https://link.amazon/B05GNXZfU" }, { name: "Buaic beverage dispenser", url: "https://link.amazon/B0gdW0VdA" }, { name: "Crystal glasses", url: "https://link.amazon/B0bOewbpo" }, { name: "OJA celebration pick", url: "https://link.amazon/B0dST33Rk" }, { name: "Tulip champagne glasses", url: "https://link.amazon/B0efHgPvf" }] },
];
function amazonLink(tool) {
  // SiteStripe links (amzn.to, or ones that already carry a tag) are used exactly as Amazon gave them.
  if (tool.url && (/^https:\/\/(amzn\.to|link\.amazon)\//.test(tool.url) || /[?&]tag=/.test(tool.url))) return tool.url;
  if (tool.url) return tool.url + (tool.url.indexOf("?") > -1 ? "&" : "?") + "tag=" + AMAZON_TAG;
  return "https://www.amazon.com/s?k=" + tool.q + "&tag=" + AMAZON_TAG;
}
// Posts from Lynn's Everyday Rituals blog. Each card opens the full post on quinnandcogulfcoast.com.
// To add a post: copy one entry, change the title, link, short summary and photo (photo is optional).
var BLOG_HOME = "https://quinnandcogulfcoast.com/everyday-rituals-a-blog";
var blogPosts = [
  { title: "How to Build a Grazing Table for 40+ Guests", url: "https://quinnandcogulfcoast.com/everyday-rituals-a-blog/f/how-to-build-a-grazing-table-for-40-guests", summary: "How we build grazing tables that become the edible centerpiece of weddings, parties and milestone celebrations.", img: "https://img1.wsimg.com/isteam/ip/b5967de9-1d48-40b3-a7bb-31735b987bec/DSC_8579-2c457e8.jpg", color: "#0f4a43" },
  { title: "How to Keep Everyone Out of the Kitchen on Thanksgiving Day", url: "https://quinnandcogulfcoast.com/everyday-rituals-a-blog/f/how-to-keep-everyone-out-of-the-kitchen-on-thanksgiving-day", summary: "Give guests somewhere better to gather while you cook.", img: "https://img1.wsimg.com/isteam/ip/b5967de9-1d48-40b3-a7bb-31735b987bec/thanksgiving-grazing-board-bradenton.jpg.JPEG", color: "#4a1d2b" },
  { title: "DIY vs. Hiring Help: An Honest Guide to Where Your Money Matters", url: "https://quinnandcogulfcoast.com/everyday-rituals-a-blog/f/diy-vs-hiring-help-an-honest-guide-to-where-your-money-matters", summary: "You don't need to hire out everything. Here's where paying for help is worth it.", img: "https://img1.wsimg.com/isteam/stock/G7Kade", color: "#2c2440" },
  { title: "A Guide to Hosting Effortless Events on Florida's Gulf Coast", url: "https://quinnandcogulfcoast.com/everyday-rituals-a-blog/f/a-guide-to-hosting-effortless-events-on-floridas-gulf-coast", summary: "Our guide to relaxed, beautiful gatherings on the Gulf Coast.", img: "", color: "#123b3f" },
  { title: "Beat the Heat: Charcuterie Tips for Florida's Outdoor Events", url: "https://quinnandcogulfcoast.com/everyday-rituals-a-blog/f/beat-the-heat-charcuterie-tips-for-floridas-outdoor-events", summary: "Keep your board fresh and beautiful at outdoor gatherings in the heat.", img: "https://img1.wsimg.com/isteam/ip/b5967de9-1d48-40b3-a7bb-31735b987bec/IMG_2930.JPEG", color: "#1f2c4a" },
  { title: "Every Host Deserves to Slow Down and Savor the Moment", url: "https://quinnandcogulfcoast.com/everyday-rituals-a-blog/f/every-host-deserves-to-slow-down-and-savor-the-moment", summary: "A reminder to pause and enjoy the party you worked so hard on.", img: "https://img1.wsimg.com/isteam/ip/b5967de9-1d48-40b3-a7bb-31735b987bec/Colorful%20Spread.png", color: "#3a2f1c" },
];
var tips = [
  {
    title: "The rule of 3s",
    icon: "&#x1F3A8;",
    bg: "#3a1a2b",
    content: "Build visual balance with at least 3 meats, 3 cheeses, and 3 accompaniments.",
  },
  {
    title: "Temperature matters",
    blog: 4,
    icon: "&#x1F321;",
    bg: "#12352f",
    content: "Pull meats and cheeses from the fridge 30-45 minutes before serving.",
  },
  {
    title: "Board sizing guide",
    blog: 0,
    icon: "&#x1F4D0;",
    bg: "#1b2a40",
    content:
      '<ul><li><strong>1-4 guests:</strong> 10-12" board</li><li><strong>5-10 guests:</strong> 14-16" board</li><li><strong>11-20 guests:</strong> 18"+ plank</li><li><strong>20+ guests:</strong> Grazing table</li></ul>',
  },
  {
    title: "Classic pairings",
    icon: "&#x1F377;",
    bg: "#2c2440",
    content: "",
    pairings: [
      { cheese: "Brie", pair: "Champagne or Pinot Noir" },
      { cheese: "Aged Cheddar", pair: "Cabernet or IPA" },
      { cheese: "Manchego", pair: "Rioja or Tempranillo" },
      { cheese: "Gorgonzola", pair: "Port or dessert wine" },
      { cheese: "Goat Cheese", pair: "Sauvignon Blanc" },
      { cheese: "Gruyere", pair: "White Burgundy" },
    ],
  },
  {
    title: "Filling the board",
    icon: "&#x2736;",
    bg: "#3a311c",
    content:
      "Place cheeses first. Add vessels for wet items. Roll or fold meats for height. Fill gaps with produce and nuts.",
  },
  {
    title: "Pro quantity tips",
    icon: "&#x1F4A1;",
    bg: "#3a1a2b",
    content:
      "<ul><li>Always buy more than you think you need</li><li>Whole grapes look better than cut</li><li>Fresh herbs are the cheapest visual upgrade</li></ul>",
  },
];
// Lynn's tips, by topic (from the BoardCraft Tips & Tricks doc, 2026-12-02). Each item is [bold lead, rest].
tips.push({ title: "Building the board", icon: "&#x1FAB5;", bg: "#3a2a1c", items: [["Anchor first.", "Place bowls and ramekins on the board before any food, then build around them."], ["Cheese next, then meat.", "Space cheeses evenly so every side of the board has one, then fill the gaps with meats."], ["Make a river.", "Run a line of salami or crackers across the board in an S-curve. It guides the eye and looks abundant."], ["Odd numbers look natural.", "Group items in 3s or 5s instead of pairs."], ["Fill every gap.", "Tuck nuts, berries or dried fruit into empty spots. No wood should show in the middle of the board."], ["Height adds drama.", "Stand a wedge of cheese on its edge, stack crackers in a fan, or put dips in a footed bowl."], ["Color around the clock.", "Put red, green and dark items at different points around the board so it looks balanced from every side."], ["Pre-cut some, leave some whole.", "Slice part of each hard cheese so guests feel free to dig in, and leave a chunk whole for looks."]] });
tips.push({ title: "Cheese & charcuterie know-how", icon: "&#x1F9C0;", bg: "#3a311c", items: [["Mix textures.", "Aim for one soft (brie), one firm (cheddar or manchego), one crumbly or blue (gorgonzola), and one fun wildcard (smoked gouda or a flavored goat cheese)."], ["Mix milks.", "Cow, goat and sheep cheeses taste different, so one of each adds variety without extra cost."], ["Fold salami into roses.", "Layer slices over the rim of a wine glass, flip it over, and you have a salami rose."], ["Ribbon the prosciutto.", "Loosely fold or ruffle thin meats instead of laying them flat. They look fuller and are easier to grab."], ["One knife per cheese.", "It keeps flavors separate, especially blue cheese."], ["Label everything.", "Small chalk labels help guests with allergies and start conversations."], ["Sweet + salty wins.", "Put honey near blue cheese, fig jam near brie, and grapes near sharp cheddar."], ["Plan for dietary needs.", "Keep gluten-free crackers in their own bowl and add a vegetarian corner (marinated veggies, olives, hummus)."]] });
tips.push({ title: "Time savers & make-ahead", icon: "&#x23F1;", bg: "#1b2a40", items: [["Prep the night before.", "Slice hard cheeses, wash and dry fruit, and portion dips into ramekins. Cover and refrigerate."], ["Build up to 2 hours ahead.", "Cover the board with damp paper towels and plastic wrap so nothing dries out."], ["Add crackers last.", "Put crackers and bread on just before guests arrive so they stay crisp."], ["Slice apples and pears at the end,", "or toss them with a little lemon juice so they don't brown."], ["Take cheese out 30 to 60 minutes early.", "It tastes best at room temperature."], ["Do a dry run.", "Lay out your empty board and bowls the day before to check what fits."], ["Shop in two trips.", "Pantry items (crackers, nuts, jams) up to a week ahead; fresh items (cheese, fruit, herbs) 1 to 2 days before."], ["Keep a refill tray.", "Prep a second small tray in the fridge so you can top up the board without rebuilding it."]] });
tips.push({ title: "Washing fruit & vegetables", icon: "&#x1F353;", bg: "#12352f", items: [["The vinegar bath for fragile fruit.", "Soak berries and other delicate fruit briefly in a bowl of water with a splash of white vinegar (about 1 part vinegar to 3 parts water). Rinse thoroughly, then plunge into fresh, clean water so no vinegar taste is left."], ["Dry completely.", "Spread washed fruit on a clean towel or paper towels and let it air-dry. Wet fruit makes crackers soggy and cheese slippery."], ["Wash berries close to serving time.", "Once wet, berries soften and spoil faster. Raspberries are the most delicate, so handle them gently in a single layer."], ["Grapes:", "rinse the whole bunch under cool water, dry, then snip into small clusters with kitchen scissors so guests can grab a few at a time."], ["Apples, pears and stone fruit:", "rub under running water while gently scrubbing the skin, and slice at the last minute."], ["Melons and citrus:", "scrub the rind before cutting or zesting. The knife carries whatever is on the outside into the fruit."], ["Cucumbers, carrots and radishes:", "scrub with a vegetable brush. Cut carrots and radishes stay crisp in a container of cold water in the fridge."], ["Cherry tomatoes and snap peas:", "rinse in a colander and roll dry in a towel."], ["Mushrooms:", "wipe with a damp paper towel instead of soaking. They soak up water like a sponge."], ["Fresh herbs:", "swish in cool water, shake dry, and wrap loosely in a damp paper towel in the fridge until you garnish."], ["Skip the soap.", "Plain water (or your vinegar bath) is all fruit and vegetables need."]] });
tips.push({ title: "Party planning timeline", icon: "&#x1F4C5;", bg: "#2c2440", items: [["3 to 4 weeks before:", "pick the date, theme and guest list. Send invites (the RSVP link in BoardCraft does this for you)."], ["2 weeks before:", "plan the menu and recipes, and order anything special (a cake, rentals, decor)."], ["1 week before:", "check RSVPs, send a reminder update, and buy pantry items and drinks."], ["2 to 3 days before:", "clean, set up furniture, and pull out serving pieces."], ["1 day before:", "buy fresh food, prep what you can, and set the table."], ["Day of:", "build the board, chill drinks, and leave 30 minutes free before guests arrive to get ready yourself."], ["Work backward from start time.", "Write down when each dish needs to go in, come out, or be plated."], ["Use the to-do list.", "Add due dates in BoardCraft so overdue tasks stand out."]] });
tips.push({ title: "Hosting & guests", icon: "&#x1F942;", bg: "#3a1a2b", items: [["Plan for 10% more guests than RSVPs.", "Someone always brings a friend."], ["Ask about allergies on the invite.", "A quick note in the RSVP message saves surprises."], ["Set up stations, not one crowded table.", "Put food, drinks and desserts in different spots so people mingle."], ["Greet, then hand off.", "Point arriving guests to the drinks so you can get back to the door."], ["Have a plan for leftovers.", "Keep to-go containers or bags ready so guests can take a little home."], ["Send a thank-you update.", "A short note the day after makes guests feel special, and you can send it from the Guests tab in BoardCraft."], ["Enjoy your own party.", "Anything not done by the time guests arrive doesn't need doing."]] });
tips.push({ title: "Table styling & decor", icon: "&#x1F56F;", bg: "#2c2440", items: [["Pick 2 or 3 colors and repeat them.", "In napkins, flowers and even the food (red grapes, figs, pomegranate for a jewel-tone table)."], ["Fresh herbs are the cheapest upgrade.", "Tuck rosemary and thyme sprigs around the board for green and fragrance."], ["Edible flowers make it special.", "Pansies or violas scattered on top look magical in photos."], ["Layer your table.", "A runner or butcher paper under the board, then the board, then small risers for height."], ["Use what you have.", "Cake stands, cutting boards and baking sheets lined with parchment all work as serving pieces."], ["Light matters.", "Candles or string lights at dusk make even a simple spread feel elegant. Keep open flames away from paper and greenery."], ["Take your photo before guests arrive.", "The board never looks as good as it does the minute it's finished."]] });
tips.push({ title: "Drinks", icon: "&#x1F377;", bg: "#3a1a2b", items: [["Plan about 1 drink per guest per hour,", "plus water for everyone."], ["A bottle of wine pours about 5 glasses.", "A 3-hour party of 12 wine drinkers needs roughly 7 bottles."], ["Ice: about 1 pound per guest,", "more in summer."], ["Make one signature drink in a big batch.", "A pitcher or dispenser saves you from playing bartender all night."], ["Offer a great non-alcoholic option.", "Sparkling water with citrus and herbs looks just as festive."], ["Pair simply.", "Bubbly goes with almost everything on a board; light reds suit salami; crisp whites suit goat cheese."], ["Chill bottles in a tub of ice and water,", "not just ice. They cool in about 20 minutes."]] });
tips.push({ title: "Budget savers", icon: "&#x1F4B0;", bg: "#12352f", items: [["Splurge on one star cheese,", "then fill out the board with budget-friendly ones."], ["Stretch with produce.", "Grapes, apple slices, cucumbers and carrots fill space for a fraction of the cost of meat and cheese."], ["Buy cheese in blocks and slice it yourself.", "Pre-sliced costs much more per pound."], ["Check warehouse stores and discount grocers", "for nuts, crackers, olives and jams."], ["Make one thing from scratch.", "A homemade dip or spiced nuts feels special and costs little."], ["Borrow, reuse or thrift serving pieces", "instead of buying new ones for one party."], ["Use the Cost tab.", "It adds up your board before you shop, so you can swap pricey items early."]] });

var seedPosts = [
  {
    id: 1,
    title: "Gulf Coast Holiday Board",
    user: "@coastalchef",
    avatar: "CC",
    avatarColor: "#9B4A1F",
    occasion: "Holiday gathering",
    emoji: "&#127876;",
    bg: "linear-gradient(135deg,#1a4a2e,#2d6b45)",
    likes: 47,
    liked: false,
    items: ["Prosciutto", "Brie", "Grapes", "Honeycomb"],
    desc: "My go-to for the holidays!",
  },
  {
    id: 2,
    title: "Date Night Luxe Board",
    user: "@boardcraft_gal",
    avatar: "BG",
    avatarColor: "#374A8B",
    occasion: "Date night",
    emoji: "&#128329;",
    bg: "linear-gradient(135deg,#2c1a3a,#4a2d6b)",
    likes: 83,
    liked: false,
    items: ["Jamon Iberico", "Aged Cheddar", "Figs", "Caviar"],
    desc: "For when you want to really impress.",
  },
  {
    id: 3,
    title: "Backyard Summer Graze",
    user: "@gulfgrazin",
    avatar: "GG",
    avatarColor: "#4A6741",
    occasion: "Everyday grazing",
    emoji: "&#9728;",
    bg: "linear-gradient(135deg,#4a6b1a,#7aa030)",
    likes: 31,
    liked: false,
    items: ["Salami", "Manchego", "Strawberries", "Blueberries"],
    desc: "Light, fresh, and perfect for the patio.",
  },
  {
    id: 4,
    title: "Wedding Cocktail Hour",
    user: "@quinnandco",
    avatar: "QC",
    avatarColor: "#C17A3A",
    occasion: "Wedding / event",
    emoji: "&#128141;",
    bg: "linear-gradient(135deg,#6b4a1a,#a07030)",
    likes: 126,
    liked: false,
    items: ["Prosciutto", "Brie", "Pate", "Caviar", "Honeycomb"],
    desc: "Our signature wedding board!",
  },
];

