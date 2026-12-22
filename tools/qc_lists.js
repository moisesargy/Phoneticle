// Curated lists for tools/check_puzzles.js. Add to these only after a
// human-style review: would an ordinary player see this emoji / crossed-out
// word and say exactly this word, first try?

// Emoji whose single obvious reading is the listed sound.
const EMOJI_WORDS = {
  '🐜': ['ANT'], '🐞': ['LADYBUG'], '🔑': ['KEY'], '⭕': ['OH', 'O'], '👁️': ['EYE', 'I'],
  '📱': ['PHONE'], '🎨': ['ART'], '🚗': ['CAR'], '🐱': ['CAT'], '🚪': ['DOOR'], '🥫': ['CAN'],
  '🐝': ['BEE', 'B'], '🫛': ['PEA', 'PEAS'], '🐫': ['CAMEL'], '🍐': ['PEAR'], '🪰': ['FLY'],
  '🔒': ['LOCK'], '🪚': ['SAW'], '📖': ['BOOK'], '🧝': ['ELF'], '🔫': ['GUN'], '🧽': ['SPONGE'],
  '🌸': ['FLOWER'], '⛽': ['GAS'], '8️⃣': ['EIGHT', 'ATE'], '🌽': ['CORN'], '☀️': ['SUN'],
  '🐻': ['BEAR'], '🔥': ['FIRE'], '🎤': ['MIC', 'MIKE'], '🛒': ['CART'], '🐶': ['DOG'],
  '🌰': ['NUT'], '🗼': ['TOWER'], '🎩': ['HAT'], '🧀': ['CHEESE'], '🪆': ['DOLL'], '🦁': ['LION'],
  '🖊️': ['PEN'], '🐏': ['RAM'], '🐂': ['BULL'], '⚽': ['BALL'], '🥇': ['GOLD'], '🚣': ['ROW'],
  '🧊': ['ICE'], '🐄': ['COW'], '🐟': ['FISH'], '🦆': ['DUCK'], '🐸': ['FROG'],
  '🐢': ['TURTLE'], '🦉': ['OWL'], '🐴': ['HORSE'], '🐷': ['PIG'], '🐭': ['MOUSE'], '🐀': ['RAT'],
  '🦈': ['SHARK'], '🐙': ['OCTOPUS'], '🦀': ['CRAB'], '🍎': ['APPLE'], '🍌': ['BANANA'],
  '🍋': ['LEMON'], '🍒': ['CHERRY'], '🍇': ['GRAPE', 'GRAPES'], '🍓': ['STRAWBERRY'],
  '🥜': ['PEANUT', 'NUT'], '🍯': ['HONEY'], '🥚': ['EGG'], '🍕': ['PIZZA'], '🍩': ['DONUT'],
  '🎈': ['BALLOON'], '⏰': ['CLOCK'], '🔔': ['BELL'], '⭐': ['STAR'], '🌙': ['MOON'], '🪐': ['PLANET'],
  '💍': ['RING'], '👑': ['CROWN'], '🧦': ['SOCK', 'SOCKS'], '👟': ['SHOE'], '🎸': ['GUITAR'],
  '🥁': ['DRUM'], '🎺': ['TRUMPET'], '🔨': ['HAMMER'], '✂️': ['SCISSORS'], '🧲': ['MAGNET'],
  '🛏️': ['BED'], '🪑': ['CHAIR'], '🚲': ['BIKE'], '🚌': ['BUS'], '🚂': ['TRAIN'], '✈️': ['PLANE'],
  '🚀': ['ROCKET'], '⚓': ['ANCHOR'], '🏹': ['BOW'], '🕸️': ['WEB'],
  '🧂': ['SALT'], '🥄': ['SPOON'], '🍴': ['FORK'], '🔪': ['KNIFE'], '🪣': ['PAIL', 'BUCKET'],
  '🧹': ['BROOM'], '🧻': ['TOILET PAPER'], '🦴': ['BONE'], '👂': ['EAR'], '👃': ['NOSE'],
  '👄': ['LIPS'], '🦷': ['TOOTH'], '🦶': ['FOOT'], '✋': ['HAND'], '🫀': ['HEART'], '🧠': ['BRAIN'],
  '❤️': ['HEART', 'LOVE'], '🐐': ['GOAT'], '🦌': ['DEER'], '🐍': ['SNAKE'], '🐺': ['WOLF'],
  '🦊': ['FOX'], '🐰': ['BUNNY', 'RABBIT'], '🐯': ['TIGER'], '🐘': ['ELEPHANT'], '🦒': ['GIRAFFE'],
  '🐧': ['PENGUIN'], '🦅': ['EAGLE'], '🐦': ['BIRD'], '🐛': ['BUG'], '🦋': ['BUTTERFLY'],
  '🕷️': ['SPIDER'], '🐌': ['SNAIL'], '🐳': ['WHALE'], '🐬': ['DOLPHIN'],
  '🎂': ['CAKE'], '🍪': ['COOKIE'], '🥧': ['PIE'], '🍞': ['BREAD'], '🧈': ['BUTTER'],
  '🥕': ['CARROT'], '🥔': ['POTATO'], '🍅': ['TOMATO'], '🧅': ['ONION'], '🍄': ['MUSHROOM'],
  '🌵': ['CACTUS'], '🌹': ['ROSE'], '🌻': ['SUNFLOWER'], '🍁': ['LEAF'], '❄️': ['SNOW'],
  '🌈': ['RAINBOW'], '⚡': ['LIGHTNING'], '🌊': ['WAVE'], '🗝️': ['KEY'], '💡': ['IDEA', 'BULB'],
  '📦': ['BOX'], '✉️': ['LETTER'], '🎁': ['GIFT'], '🧩': ['PUZZLE'], '🎲': ['DIE', 'DICE'],
  '🃏': ['JOKER'], '🏆': ['TROPHY'], '🪙': ['COIN'], '💰': ['MONEY'], '🧭': ['COMPASS'],
  '🪞': ['MIRROR'], '🕯️': ['CANDLE'], '🧪': ['TEST TUBE'], '🔬': ['MICROSCOPE'], '🔭': ['TELESCOPE'],
  '🧺': ['BASKET'], '🪁': ['KITE'], '🛶': ['CANOE'], '🏰': ['CASTLE'], '⛺': ['TENT'],
  '🗽': ['STATUE'], '🧙': ['WIZARD'], '🧛': ['VAMPIRE'], '🧟': ['ZOMBIE'], '👻': ['GHOST'],
  '🤖': ['ROBOT'], '👽': ['ALIEN'], '💀': ['SKULL'], '🦖': ['DINOSAUR', 'T-REX'],
  '🍿': ['POPCORN'], '🥤': ['SODA'], '☕': ['COFFEE'], '🍵': ['TEA', 'T'], '🥛': ['MILK'],
  '🍷': ['WINE'], '🍺': ['BEER'], '🧃': ['JUICE'], '🍉': ['WATERMELON'], '🥥': ['COCONUT'],
  '🥝': ['KIWI'], '🍑': ['PEACH'], '🍍': ['PINEAPPLE'], '🥑': ['AVOCADO'], '🌮': ['TACO'],
  '🌭': ['HOT DOG'], '🍔': ['BURGER'], '🍟': ['FRIES'], '🥞': ['PANCAKE', 'PANCAKES'],
  '🧇': ['WAFFLE'], '🥨': ['PRETZEL'], '🥯': ['BAGEL'], '🍝': ['PASTA', 'SPAGHETTI'],
  '🍜': ['NOODLES', 'RAMEN'], '🍣': ['SUSHI'], '🍦': ['ICE CREAM'], '🍭': ['LOLLIPOP'],
  '🍬': ['CANDY'], '🍫': ['CHOCOLATE'], '⏳': ['HOURGLASS'],
  '🎯': ['TARGET', 'BULLSEYE'], '🏁': ['FINISH'], '🚩': ['FLAG'], '🗡️': ['DAGGER', 'SWORD'],
  '🛡️': ['SHIELD'], '🪓': ['AXE'], '🔧': ['WRENCH'], '🪛': ['SCREWDRIVER'], '🔩': ['BOLT'],
  '⚙️': ['GEAR'], '🧱': ['BRICK'], '🌳': ['TREE'], '☁️': ['CLOUD'], '🦵': ['LEG'],
  '😡': ['ANGRY'], '🧸': ['TEDDY BEAR', 'TEDDY'], '🪵': ['LOG'], '🌱': ['SPROUT'], '🌿': ['HERB'],
  '🏀': ['BASKETBALL'], '🏈': ['FOOTBALL'], '👦': ['BOY'],
  '🎀': ['BOW', 'RIBBON'], '♌': ['LEO'], '🔟': ['TEN'], '👔': ['TIE'], '⛪': ['CHURCH'],
  '💊': ['PILL'], '🧢': ['CAP'], '🤧': ['ACHOO', 'SNEEZE'], '2️⃣': ['TWO', 'TOO', 'TO'],
  '🥱': ['YAWN'], '👼': ['ANGEL'], '🧎': ['KNEEL'], '😈': ['DEVIL'], '👨': ['MAN'], '🛁': ['TUB', 'BATH'], '🧦': ['SOCK', 'SOCKS'], '🪚': ['SAW'], '🥚': ['EGG'], '🐑': ['LAMB', 'SHEEP'], '🐀': ['RAT'], '🦢': ['SWAN'], '🦩': ['FLAMINGO'], '🐊': ['CROCODILE', 'ALLIGATOR']
};

// Emoji whose obvious reading is NOT one word; never use these as clues.
const EMOJI_AMBIGUOUS = {
  '💨': 'reads as wind, dash, blow or air', '🤒': 'reads as sick, ill, fever or flu',
  '👋': 'reads as hi, bye, hello or wave', '🔊': 'reads as loud, volume, sound or speaker',
  '🧘': 'reads as yoga, meditate or zen', '🍠': 'reads as sweet potato or yam',
  '🇬🇧': 'reads as UK, Britain, England or British', '🟦': 'reads as blue, square or box',
  '⛳': 'reads as golf, flag or hole', '🏠': 'reads as house or home', '🥅': 'reads as goal or net', '📁': 'reads as folder or file', '🌶️': 'reads as pepper, chili or hot',
  '🇨🇳': 'reads as China or Chinese flag'
};

// Crossed-out word -> the ONE opposite an ordinary player says first.
const ANTONYMS = {
  PM: 'AM', AM: 'PM', YOUR: 'MY', MY: 'YOUR', OUTS: 'INS', INS: 'OUTS', STAYS: 'GOES', GOES: 'STAYS', "ISN'T": 'IS',
  INTERESTED: 'BORED', BORED: 'INTERESTED', HEALTHY: 'SICK', SICK: 'HEALTHY',
  HIM: 'HER', HER: 'HIM', HE: 'SHE', SHE: 'HE', OFF: 'ON', ON: 'OFF', OUT: 'IN', IN: 'OUT',
  UP: 'DOWN', DOWN: 'UP', SUBTRACT: 'ADD', ADD: 'SUBTRACT', PRO: 'CON', CON: 'PRO', MOON: 'SUN', SUN: 'MOON',
  LOW: 'HIGH', HIGH: 'LOW', STOP: 'GO', GO: 'STOP', YES: 'NO', NO: 'YES', LESS: 'MORE',
  MORE: 'LESS', ME: 'YOU', DAY: 'NIGHT', NIGHT: 'DAY', COLD: 'HOT', HOT: 'COLD',
  EMPTY: 'FULL', FULL: 'EMPTY', SMART: 'DUMB', HI: 'BYE', HELLO: 'GOODBYE', CAN: "CAN'T",
  WIN: 'LOSE', LOSE: 'WIN', BUY: 'SELL', SELL: 'BUY', PUSH: 'PULL', PULL: 'PUSH',
  OPEN: 'CLOSED', TOP: 'BOTTOM', LEFT: 'RIGHT', RIGHT: 'LEFT', OLD: 'NEW', FAST: 'SLOW',
  SLOW: 'FAST', WET: 'DRY', DRY: 'WET', LIGHT: 'DARK', DARK: 'LIGHT', EARLY: 'LATE',
  LATE: 'EARLY', BEFORE: 'AFTER', AFTER: 'BEFORE', FIRST: 'LAST', LAST: 'FIRST',
  ALWAYS: 'NEVER', NEVER: 'ALWAYS', BOY: 'GIRL', GIRL: 'BOY', KING: 'QUEEN', QUEEN: 'KING',
  TRUE: 'FALSE', FALSE: 'TRUE', WAR: 'PEACE', PEACE: 'WAR', LOVE: 'HATE', HATE: 'LOVE',
  FRIEND: 'ENEMY', ENEMY: 'FRIEND', ABOVE: 'BELOW', BELOW: 'ABOVE', OVER: 'UNDER',
  UNDER: 'OVER', ASK: 'ANSWER', BLACK: 'WHITE', WHITE: 'BLACK', THICK: 'THIN', THIN: 'THICK',
  SWEET: 'SOUR', SOUR: 'SWEET', ODD: 'EVEN', EVEN: 'ODD', SINK: 'FLOAT', FLOAT: 'SINK',
  CRY: 'LAUGH', LAUGH: 'CRY', WORK: 'PLAY', HERE: 'THERE', THERE: 'HERE', PAST: 'FUTURE',
  NORTH: 'SOUTH', SOUTH: 'NORTH', EAST: 'WEST', WEST: 'EAST', START: 'FINISH', ENTER: 'EXIT',
  EXIT: 'ENTER', MAX: 'MIN', MIN: 'MAX', FRONT: 'BACK', WORST: 'BEST', BEST: 'WORST',
  AWAY: 'HOME', HOME: 'AWAY', THEM: 'US', US: 'THEM', YOU: 'ME', SHARP: 'DULL', DULL: 'SHARP', NONE: 'ALL',
  GOOD: 'BAD', BAD: 'GOOD', YEA: 'NAY', NAY: 'YEA'
};

// Categories too vague to help a player.
const VAGUE_CATEGORIES = ['word', 'words', 'thing', 'things', 'mystery', 'misc', 'other', 'phrase', 'stuff', 'random', 'general'];

// Fill-in-the-blank clues whose blank has several common answers (owner,
// Dec 2026: "Have your ___" -> SAY was "way too broad": say, way, cake,
// turn...). Lowercased, punctuation and quotes stripped, blank = "_".
// A clue in this list is an error; add every new one the owner catches.
const OPEN_BLANKS = [
  'have your _', 'window _', 'its _ turn', 'guys and _ s', 'gym _', 'hockey _',
  'gym _ a fitness fan', 'take a _', 'make a _', 'give it a _', 'on the _',
  'in the _', 'big _', 'good _', 'come _', 'go _', 'get _', 'all _'
];

// Clues the owner rejected (normalized like OPEN_BLANKS keys; matched as a
// substring of the clue). "Pass the ___, shift the blame" (BUCK, Buccaneer,
// Dec 22 2026): an idiom blank needs the player to know the idiom, and the
// gloss explains the idiom, not the word. Use a plain definition instead.
const REJECTED_CLUES = [
  'pass the _'
];

module.exports = { EMOJI_WORDS, EMOJI_AMBIGUOUS, ANTONYMS, VAGUE_CATEGORIES, OPEN_BLANKS, REJECTED_CLUES };
