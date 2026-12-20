import { history } from './discoveries'
import type { Note } from './events'
import { calendarDate } from './calendar'

const dateStamp = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})

const dates: Record<string, Note> = {
  '1-2': {
    title: 'Science Fiction Day',
    text: 'Star Trek fans helped rename a space shuttle from Constitution to Enterprise.',
    icon: 'rocket',
  },
  '1-3': {
    title: 'Festival of Sleep',
    text: 'Ducks on the ends of a sleeping row keep one eye open, facing out.',
    icon: 'duck',
  },
  '1-4': {
    title: 'World Braille Day',
    text: 'A six-dot Braille cell has 64 possible patterns. One of them is a blank space.',
    icon: 'star',
  },
  '1-5': {
    title: 'National Bird Day',
    text: 'A bird called a killdeer fakes a broken wing to lead predators away from its nest.',
    icon: 'leaf',
  },
  '1-9': {
    title: 'Static Electricity Day',
    text: 'The tiny electric charge on a bee can make a flower release more perfume.',
    icon: 'star',
  },
  '1-13': {
    title: 'National Rubber Ducky Day',
    text: 'Early rubber ducks sank because they were solid chew toys.',
    icon: 'duck',
  },
  '1-19': {
    title: 'National Popcorn Day',
    text: 'Popcorn jumps with a tiny leg of starch that springs out and kicks off the pan.',
    icon: 'sun',
  },
  '1-20': {
    title: 'Penguin Awareness Day',
    text: "Adelie penguins steal pebbles from their neighbors' nests to build their own.",
    icon: 'snow',
  },
  '1-21': {
    title: 'Squirrel Appreciation Day',
    text: 'Squirrels fake burying nuts to fool thieves.',
    icon: 'tree',
  },
  '1-23': {
    title: 'National Pie Day',
    text: 'A 1598 cookbook explains how to hide live birds in a pie so they fly out at dinner.',
    icon: 'cake',
  },
  '1-24': {
    title: 'National Peanut Butter Day',
    text: "The man behind Kellogg's cereal also patented an early form of peanut butter.",
    icon: 'leaf',
  },
  '1-27': { text: 'Holocaust Remembrance Day', icon: 'candle' },
  '1-28': {
    title: 'International LEGO Day',
    text: 'LEGO filed for its brick patent at 1:58 pm in 1958.',
    icon: 'cube',
  },
  '1-29': {
    title: 'National Puzzle Day',
    text: 'Early jigsaws were geography lessons. Children rebuilt maps cut along borders.',
    icon: 'cube',
  },
  '2-3': {
    title: 'National Carrot Cake Day',
    text: 'Purple carrots were around before orange ones.',
    icon: 'cake',
  },
  '2-4': {
    title: 'Stuffed Mushroom Day',
    text: 'One fungus in Oregon spans over 2,300 acres.',
    icon: 'tree',
  },
  '2-9': {
    title: 'National Pizza Day',
    text: 'In 2001, a space station commander filmed a pizza ad in orbit.',
    icon: 'pizza',
  },
  '2-11': {
    title: 'Women and Girls in Science Day',
    text: 'John Glenn wanted Katherine Johnson to double-check the computer before he flew.',
    icon: 'rocket',
  },
  '2-13': {
    title: 'World Radio Day',
    text: 'AM stations reach farther at night because less radio energy gets absorbed overhead.',
    icon: 'note',
  },
  '2-19': {
    title: 'National Chocolate Mint Day',
    text: "Mint tricks the same nerves that tell you when you're cold.",
    icon: 'leaf',
  },
  '2-23': {
    title: 'National Banana Bread Day',
    text: 'Under UV light, the brown spots on ripe bananas glow blue around the edges.',
    icon: 'leaf',
  },
  '2-27': {
    title: 'International Polar Bear Day',
    text: 'A polar bear can ask another bear for food by touching noses.',
    icon: 'paw',
  },
  '3-3': {
    title: 'World Wildlife Day',
    text: 'Every zebra wears a different stripe pattern.',
    icon: 'leaf',
  },
  '3-7': {
    title: 'National Cereal Day',
    text: 'Cheerios bend the surface of the milk. Nearby rings slide down the slope together.',
    icon: 'sun',
  },
  '3-10': { title: 'MAR10 Day', text: 'Mario went by Jumpman in his first arcade game.', icon: 'cube' },
  '3-15': {
    title: 'Ides of March',
    text: "The Ides fall on the 15th in March, May, July and October. Otherwise it's the 13th.",
    icon: 'clock',
  },
  '3-22': {
    title: 'International Day of the Seal',
    text: 'Weddell seals keep air holes open with their teeth.',
    icon: 'snow',
  },
  '3-23': {
    title: 'National Puppy Day',
    text: 'Puppies are born with their ear canals sealed.',
    icon: 'paw',
  },
  '3-25': {
    title: 'Tolkien Reading Day',
    text: 'In The Lord of the Rings, Sauron falls on March 25.',
    icon: 'tree',
  },
  '3-30': {
    title: 'National Pencil Day',
    text: 'The U.S. Supreme Court weighed in on whether you could patent a pencil with an eraser.',
    icon: 'mirror',
  },
  '3-31': {
    title: 'National Crayon Day',
    text: 'On this day in 2017, Crayola announced that the color Dandelion was retiring.',
    icon: 'cube',
  },
  '4-7': {
    title: 'International Beaver Day',
    text: 'Iron in their enamel turns beaver teeth orange.',
    icon: 'tree',
  },
  '4-11': { title: 'Submarine Day', text: 'A hand crank propelled a sub called Turtle.', icon: 'wave' },
  '4-12': {
    title: 'National Grilled Cheese Day',
    text: 'Cheese melts especially well at a pH of 5.3 to 5.5. Gouda hits that sweet spot.',
    icon: 'sun',
  },
  '4-13': {
    title: 'National Scrabble Day',
    text: 'A carpenter scored 365 points in one turn by playing QUIXOTRY.',
    icon: 'cube',
  },
  '4-18': {
    title: 'National Animal Crackers Day',
    text: 'The circus box of animal crackers doubled as a Christmas ornament.',
    icon: 'paw',
  },
  '4-25': {
    title: 'World Penguin Day',
    text: 'Scientists find penguin colonies by spotting their droppings from space.',
    icon: 'snow',
  },
  '4-26': {
    title: 'National Pretzel Day',
    text: 'An alkaline bath speeds up browning, giving a pretzel its dark crust and distinct flavor.',
    icon: 'heart',
  },
  '4-27': {
    title: 'National Gummi Bear Day',
    text: "Haribo's 1922 original was a dancing bear.",
    icon: 'paw',
  },
  '4-30': {
    title: 'National Bubble Tea Day',
    text: 'The chewy pearls at the bottom of the cup start out as a root called cassava.',
    icon: 'mug',
  },
  '5-2': {
    title: 'World Tuna Day',
    text: 'A single bluefin tuna sold at auction in Tokyo for over $3 million.',
    icon: 'wave',
  },
  '5-5': {
    title: 'Cinco de Mayo',
    text: 'Mexico defeated French forces at Puebla in 1862.',
    icon: 'flag',
  },
  '5-9': {
    title: 'Lost Sock Memorial Day',
    text: 'Ancient Egyptian socks had split toes for sandals.',
    icon: 'star',
  },
  '5-10': {
    title: 'National Shrimp Day',
    text: 'A snapping shrimp can close its claw so fast it produces a flash of light.',
    icon: 'wave',
  },
  '5-15': {
    title: 'National Chocolate Chip Day',
    text: 'Nestle once sold chocolate bars with a tiny chopper so you could make your own chips.',
    icon: 'cookie',
  },
  '5-16': {
    title: 'International Day of Light',
    text: 'Light can spend 170,000 years inside the Sun, then reach Earth in eight minutes.',
    icon: 'sun',
  },
  '5-20': {
    title: 'World Bee Day',
    text: 'A bee dancing straight up the honeycomb is telling other bees to fly toward the Sun.',
    icon: 'flower',
  },
  '5-21': {
    title: 'International Tea Day',
    text: 'British tanks come with a built-in way to boil water for tea.',
    icon: 'mug',
  },
  '5-23': { title: 'World Turtle Day', text: 'Sea turtles cry to get rid of extra salt.', icon: 'wave' },
  '5-25': {
    title: 'Towel Day',
    text: 'Fans carry towels to honor author Douglas Adams, even in space.',
    icon: 'rocket',
  },
  '5-26': {
    title: 'National Paper Airplane Day',
    text: 'In 2022 a paper plane flew nearly 290 feet.',
    icon: 'rocket',
  },
  '5-27': {
    title: 'National Grape Popsicle Day',
    text: 'An 11-year-old left soda and a stir stick out overnight and woke up to a Popsicle.',
    icon: 'icePop',
  },
  '5-28': {
    title: 'National Hamburger Day',
    text: 'A Dutch chef put a burger topped with gold and caviar on the menu for 5,000 euros.',
    icon: 'sun',
  },
  '6-6': {
    title: 'World Tetris Day',
    text: 'Even players with amnesia who forgot playing Tetris saw falling blocks as they dozed off.',
    icon: 'cube',
  },
  '6-8': {
    title: 'World Oceans Day',
    text: "Earth's tallest waterfall is underwater. Cold, dense water sinks below warmer water.",
    icon: 'wave',
  },
  '6-10': {
    title: 'National Iced Tea Day',
    text: 'A 2003 joke bill in Georgia would have made serving only unsweetened iced tea a crime.',
    icon: 'mug',
  },
  '6-23': {
    title: 'National Typewriter Day',
    text: 'On a QWERTY keyboard, TYPEWRITER fits on one row.',
    icon: 'cube',
  },
  '6-29': {
    title: 'National Camera Day',
    text: 'To get your prints from the first Kodak, you mailed back the whole camera.',
    icon: 'sun',
  },
  '6-30': {
    title: 'International Asteroid Day',
    text: 'The Tunguska blast flattened a Siberian forest without leaving an impact crater.',
    icon: 'moon',
  },
  '7-17': {
    title: 'World Emoji Day',
    text: "Apple's calendar emoji shows July 17 because that's when it announced iCal.",
    icon: 'clock',
  },
  '7-23': {
    title: 'National Vanilla Ice Cream Day',
    text: "Thomas Jefferson's handwritten vanilla ice cream recipe calls for six egg yolks.",
    icon: 'icePop',
  },
  '7-29': {
    title: 'International Tiger Day',
    text: 'Tiger stripes run right down to the skin.',
    icon: 'paw',
  },
  '7-30': {
    title: 'National Cheesecake Day',
    text: 'Medieval English cheesecake featured elderflowers.',
    icon: 'cake',
  },
  '8-3': {
    title: 'National Watermelon Day',
    text: 'To grow seedless watermelons, farmers plant seeded ones nearby for their pollen.',
    icon: 'wave',
  },
  '8-4': {
    title: 'National Chocolate Chip Cookie Day',
    text: 'Third graders got Massachusetts to adopt chocolate chip as its official state cookie.',
    icon: 'cookie',
  },
  '8-8': {
    title: 'International Cat Day',
    text: 'Hungry cats can slip a high-pitched cry into their purr to get your attention.',
    icon: 'paw',
  },
  '8-9': {
    title: 'National Book Lovers Day',
    text: 'One edition of Old King Cole is only 1 mm tall.',
    icon: 'cube',
  },
  '8-10': {
    title: "National S'mores Day",
    text: 'A 1927 Girl Scout recipe called them Some Mores.',
    icon: 'cookie',
  },
  '8-12': {
    title: 'World Elephant Day',
    text: 'African elephants use calls that act like names.',
    icon: 'leaf',
  },
  '8-19': {
    title: 'National Potato Day',
    text: 'In 1995, potatoes grew aboard a space shuttle.',
    icon: 'rocket',
  },
  '8-20': {
    title: 'World Mosquito Day',
    text: 'Mosquitoes follow the carbon dioxide in your breath, then home in on body heat.',
    icon: 'leaf',
  },
  '8-24': {
    title: 'National Waffle Day',
    text: 'Nike cofounder Bill Bowerman ruined a waffle iron molding rubber soles for running shoes.',
    icon: 'cube',
  },
  '8-26': {
    title: 'National Dog Day',
    text: 'Dogs exhale through side slits in their noses, drawing fresh scents toward the front.',
    icon: 'paw',
  },
  '8-30': {
    title: 'National Slinky Day',
    text: 'Drop a stretched Slinky. The bottom hangs in midair until the top catches up.',
    icon: 'wave',
  },
  '9-9': {
    title: 'National Teddy Bear Day',
    text: 'Teddy Roosevelt spared a bear and inspired a toy.',
    icon: 'paw',
  },
  '9-12': {
    title: 'National Video Games Day',
    text: 'An early Pong machine broke down because its coin box was too full of quarters.',
    icon: 'cube',
  },
  '9-16': {
    title: 'National Guacamole Day',
    text: 'Every Hass avocado traces back to one tree grown by a California mail carrier.',
    icon: 'leaf',
  },
  '9-23': {
    title: 'International Day of Sign Languages',
    text: 'People use over 300 different sign languages.',
    icon: 'heart',
  },
  '9-29': {
    title: 'National Coffee Day',
    text: 'A car drove from London to Manchester on coffee. Heating the grounds produced fuel gas.',
    icon: 'mug',
  },
  '10-6': {
    title: 'International Geodiversity Day',
    text: 'Wind and thin ice move rocks in Death Valley.',
    icon: 'mountain',
  },
  '10-8': {
    title: 'World Octopus Day',
    text: 'Inky escaped a New Zealand aquarium through a drainpipe that led to the sea.',
    icon: 'heart',
  },
  '10-17': {
    title: 'National Pasta Day',
    text: "Dry spaghetti rarely snaps cleanly in two. MIT's trick is to twist it almost a full turn.",
    icon: 'wave',
  },
  '10-20': {
    title: 'International Sloth Day',
    text: "A sloth's fur parts at the belly so rain runs off when it hangs upside down.",
    icon: 'tree',
  },
  '10-26': {
    title: 'National Pumpkin Day',
    text: 'Gary Kristensen paddled 58 miles down the Columbia River in a hollow pumpkin.',
    icon: 'leaf',
  },
  '10-29': {
    title: 'World Coding Day',
    text: 'Punch cards once programmed weaving looms.',
    icon: 'cube',
  },
  '10-30': {
    title: 'National Candy Corn Day',
    text: "Candy corn was once sold as 'Chicken Feed.'",
    icon: 'sun',
  },
  '11-3': {
    title: 'National Sandwich Day',
    text: 'A team in Lebanon made a sandwich nearly half a mile long.',
    icon: 'wave',
  },
  '11-6': {
    title: 'National Nachos Day',
    text: "Nacho was inventor Ignacio Anaya's nickname.",
    icon: 'sun',
  },
  '11-14': {
    title: 'National Pickle Day',
    text: 'The Philadelphia Eagles drank pickle juice to play in the Dallas heat in 2000.',
    icon: 'wave',
  },
  '11-21': {
    title: 'World Television Day',
    text: "People kept tripping over the cord on Zenith's first TV remote.",
    icon: 'cube',
  },
  '12-4': {
    title: 'National Cookie Day',
    text: 'One chocolate chip cookie took over two hours to bake on the space station.',
    icon: 'cookie',
  },
  '12-7': {
    title: 'National Cotton Candy Day',
    text: "At the 1904 World's Fair, a dentist sold cotton candy for half the price of admission.",
    icon: 'cube',
  },
  '12-8': {
    title: 'National Brownie Day',
    text: "Chicago's Palmer House still makes its 1893 World's Fair brownies with apricot glaze.",
    icon: 'cake',
  },
  '12-13': {
    title: 'National Cocoa Day',
    text: 'Tap your mug after stirring cocoa. The pitch climbs as bubbles escape.',
    icon: 'mug',
  },
  '12-14': { title: 'Monkey Day', text: 'Snow monkeys in Japan take hot spring baths.', icon: 'snow' },
  '12-17': {
    title: 'National Maple Syrup Day',
    text: 'Maple syrup is ready about 7 degrees Fahrenheit above the local boiling point of water.',
    icon: 'leaf',
  },
  '12-18': {
    title: 'World Arabic Language Day',
    text: 'Algebra takes its name from the Arabic al-jabr.',
    icon: 'mirror',
  },
  '12-23': { title: 'Festivus', text: 'On Seinfeld, an aluminum pole replaces the tree.', icon: 'star' },
  '12-26': {
    title: 'National Candy Cane Day',
    text: 'A priest named Gregory Keller invented a machine to bend the hooks on candy canes.',
    icon: 'snow',
  },
  '12-28': {
    title: 'Card Playing Day',
    text: 'Nintendo was already making playing cards in 1889, long before Mario.',
    icon: 'cube',
  },
  '12-30': {
    title: 'National Bacon Day',
    text: 'Apollo 11 packed bacon in bite-sized squares.',
    icon: 'moon',
  },
}

// Weekday-based celebrations stay with the almanac so holidays and birthdays take priority.
function movingDay(date: Date, day: number): Note | undefined {
  const month = date.getUTCMonth() + 1
  const weekday = date.getUTCDay()
  const n = date.getUTCDate()
  if (month === 1 && weekday === 1 && n >= 25)
    return {
      title: 'Bubble Wrap Appreciation Day',
      text: 'Bubble Wrap began as an idea for wallpaper.',
      icon: 'cube',
    }
  if (month === 2 && weekday === 6 && n <= 7)
    return {
      title: 'Ice Cream for Breakfast Day',
      text: 'A mom in Rochester started the tradition to cheer up her kids on a snowy day.',
      icon: 'icePop',
    }
  if (day === 88)
    return {
      title: 'Piano Day',
      text: 'Piano Day falls on day 88 because a standard piano has 88 keys.',
      icon: 'note',
    }
  if (month === 9 && weekday === 6 && n <= 7)
    return {
      title: 'National Hummingbird Day',
      text: 'A ruby-throat can beat its wings 50 times a second.',
      icon: 'flower',
    }
  if (month === 9 && weekday === 6 && n >= 15 && n <= 21)
    return {
      title: 'International Red Panda Day',
      text: 'Red pandas use a wrist bone like a thumb to grip bamboo.',
      icon: 'paw',
    }
}

// Every month and day has its own entry, including the facts behind Desk greetings.
export function almanac(date: Date, day: number): Note {
  const month = date.getUTCMonth() + 1
  const key = month + '-' + date.getUTCDate()
  const moving = movingDay(date, day)
  if (moving && key !== '1-27') return moving
  if (dates[key]) return dates[key]
  const [year, text, icon] = history[key]
  // A preview before an event should never announce it as history.
  if (date.getUTCFullYear() < year) return { text: 'Day ' + day + ' of ' + date.getUTCFullYear(), icon: 'clock' }
  const occurred = calendarDate(year, month, date.getUTCDate())
  return { title: dateStamp.format(occurred), text, icon }
}
