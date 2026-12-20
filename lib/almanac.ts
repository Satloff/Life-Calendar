import { discoveries } from './discoveries'
import type { Icon, Note } from './events'
import { calendarDate, daysBetween } from './calendar'

// Historical anniversaries use the local date of the event (UTC for spacecraft).
const dateStamp = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
})
const history: Record<string, [number, string, Icon]> = {
  '1-15': [1885, 'Wilson Bentley photographed a single snowflake.', 'snow'],
  '1-26': [1915, 'Rocky Mountain became a national park.', 'mountain'],
  '1-31': [1958, 'Explorer 1 launched from Florida.', 'rocket'],
  '2-18': [2021, 'The Perseverance rover landed on Mars.', 'rocket'],
  '2-26': [1919, 'The Grand Canyon became a national park.', 'mountain'],
  '3-1': [1872, 'Yellowstone became a national park.', 'mountain'],
  '5-11': [1910, 'Glacier National Park was established.', 'mountain'],
  '5-29': [1953, 'Tenzing Norgay and Edmund Hillary reached the summit of Everest.', 'mountain'],
  '6-18': [1983, 'Sally Ride became the first American woman in space.', 'rocket'],
  '6-26': [1974, 'A pack of gum became the first retail item scanned with a UPC.', 'cube'],
  '7-20': [1969, 'Apollo 11 landed on the Moon.', 'moon'],
  '8-1': [1916, 'Hawaii National Park was established.', 'mountain'],
  '8-25': [1989, 'Voyager 2 flew past Neptune.', 'rocket'],
  '9-5': [1977, 'Voyager 1 launched from Earth.', 'rocket'],
  '10-1': [1890, 'Yosemite became a national park.', 'mountain'],
  '10-4': [1957, 'Sputnik 1 entered orbit.', 'star'],
  '11-19': [1919, 'Zion became a national park.', 'mountain'],
  '11-22': [1995, 'Toy Story opened as the first fully computer-animated feature film.', 'star'],
  '12-3': [1992, "The first text message read 'Merry Christmas'.", 'heart'],
  '12-21': [1891, 'The first basketball game used two peach baskets as hoops.', 'sun'],
}

const dates: Record<string, Note> = {
  '1-2': {
    title: 'Science Fiction Day',
    text: 'Star Trek fans helped name the shuttle Enterprise.',
    icon: 'rocket',
  },
  '1-3': { title: 'Festival of Sleep', text: 'Ducks can sleep with one eye open.', icon: 'duck' },
  '1-4': { title: 'World Braille Day', text: 'Louis Braille developed his code at 15.', icon: 'star' },
  '1-5': {
    title: 'National Bird Day',
    text: 'Owls turn their heads because their eyes are fixed.',
    icon: 'leaf',
  },
  '1-9': {
    title: 'Static Electricity Day',
    text: 'Charged hairs stand up by pushing each other away.',
    icon: 'star',
  },
  '1-13': {
    title: 'National Rubber Ducky Day',
    text: 'Early rubber ducks sank because they were solid chew toys.',
    icon: 'duck',
  },
  '1-19': { title: 'National Popcorn Day', text: 'A popping kernel can jump three feet.', icon: 'sun' },
  '1-20': {
    title: 'Penguin Awareness Day',
    text: 'Adelie penguins build nests out of pebbles.',
    icon: 'snow',
  },
  '1-21': {
    title: 'Squirrel Appreciation Day',
    text: 'Squirrels fake burying nuts to fool thieves.',
    icon: 'tree',
  },
  '1-23': {
    title: 'National Pie Day',
    text: 'A 1381 apple pie recipe includes figs and pears.',
    icon: 'cake',
  },
  '1-24': {
    title: 'National Peanut Butter Day',
    text: 'It takes about 540 peanuts to fill a 12-ounce jar of peanut butter.',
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
    text: 'An early jigsaw was a map cut along borders.',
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
  '2-9': { title: 'National Pizza Day', text: 'In 2001, a salami pizza went up to the ISS.', icon: 'pizza' },
  '2-11': {
    title: 'Women and Girls in Science Day',
    text: "Katherine Johnson checked John Glenn's orbital calculations by hand.",
    icon: 'rocket',
  },
  '2-13': { title: 'World Radio Day', text: 'Radio saved the Eiffel Tower from demolition.', icon: 'note' },
  '2-19': {
    title: 'National Chocolate Mint Day',
    text: 'Menthol sets off the same sensors as cold.',
    icon: 'leaf',
  },
  '2-21': {
    text: "In February, sunset can make Yosemite's Horsetail Fall glow orange.",
    icon: 'mountain',
  },
  '2-23': { title: 'National Banana Bread Day', text: 'Botanically, bananas are berries.', icon: 'leaf' },
  '2-27': {
    title: 'International Polar Bear Day',
    text: 'Polar bears have black skin under their transparent fur.',
    icon: 'paw',
  },
  '3-3': { title: 'World Wildlife Day', text: 'Every zebra wears a different stripe pattern.', icon: 'leaf' },
  '3-7': { title: 'National Cereal Day', text: 'Cheerios hit shelves in 1941 as Cheerioats.', icon: 'sun' },
  '3-9': {
    text: 'Barbie made her debut in 1959 wearing a black and white striped swimsuit.',
    icon: 'wave',
  },
  '3-10': { title: 'MAR10 Day', text: 'Mario went by Jumpman in his first arcade game.', icon: 'cube' },
  '3-15': { title: 'Ides of March', text: 'Every Roman month had Ides, on the 13th or 15th.', icon: 'clock' },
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
    text: 'In 1858, the pencil and eraser shared a patent.',
    icon: 'mirror',
  },
  '3-31': {
    title: 'National Crayon Day',
    text: 'The first Crayola box held just eight colors.',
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
    text: 'Early grilled cheese was served open-faced.',
    icon: 'sun',
  },
  '4-13': {
    title: 'National Scrabble Day',
    text: 'Two of the 100 tiles in an English Scrabble set are blank.',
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
    text: 'An alkaline dip gives pretzels their brown crust.',
    icon: 'heart',
  },
  '4-27': {
    title: 'National Gummi Bear Day',
    text: "Haribo's 1922 original was a dancing bear.",
    icon: 'paw',
  },
  '4-30': { title: 'National Bubble Tea Day', text: 'Tapioca pearls come from cassava roots.', icon: 'mug' },
  '5-2': { title: 'World Tuna Day', text: 'Bluefin can keep warmer than the sea around them.', icon: 'wave' },
  '5-5': { title: 'Cinco de Mayo', text: 'Mexico defeated French forces at Puebla in 1862.', icon: 'flag' },
  '5-9': {
    title: 'Lost Sock Memorial Day',
    text: 'Ancient Egyptian socks had split toes for sandals.',
    icon: 'star',
  },
  '5-10': {
    title: 'National Shrimp Day',
    text: "A snapping shrimp's claw makes a bubble that pops.",
    icon: 'wave',
  },
  '5-15': {
    title: 'National Chocolate Chip Day',
    text: 'Nestle started selling bags of morsels in 1939.',
    icon: 'cookie',
  },
  '5-16': {
    title: 'International Day of Light',
    text: 'Sunlight takes about eight minutes to reach you.',
    icon: 'sun',
  },
  '5-20': { title: 'World Bee Day', text: 'Honeybees dance to give directions to food.', icon: 'flower' },
  '5-21': {
    title: 'International Tea Day',
    text: 'Black and green tea come from the same plant.',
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
    text: 'The Popsicle was first called the Epsicle.',
    icon: 'icePop',
  },
  '5-28': { title: 'National Hamburger Day', text: "Hamburger means 'from Hamburg' in German.", icon: 'sun' },
  '6-6': {
    title: 'World Tetris Day',
    text: 'Tetris gets its name from the Greek word for four and the sport of tennis.',
    icon: 'cube',
  },
  '6-8': { title: 'World Oceans Day', text: "Earth's tallest waterfall is underwater.", icon: 'wave' },
  '6-10': { title: 'National Iced Tea Day', text: 'Americans drink most of their tea cold.', icon: 'mug' },
  '6-23': {
    title: 'National Typewriter Day',
    text: 'On a QWERTY keyboard, TYPEWRITER fits on one row.',
    icon: 'cube',
  },
  '6-29': {
    title: 'National Camera Day',
    text: 'The original Kodak camera came loaded with film for 100 round photos.',
    icon: 'sun',
  },
  '6-30': {
    title: 'International Asteroid Day',
    text: 'One asteroid has a moon made of two touching rocks.',
    icon: 'moon',
  },
  '7-17': {
    title: 'World Emoji Day',
    text: "Apple's calendar emoji is always set to July 17.",
    icon: 'clock',
  },
  '7-23': {
    title: 'National Vanilla Ice Cream Day',
    text: 'Vanilla beans grow on an orchid.',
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
  '8-2': { text: 'Signing of the Declaration of Independence began on August 2, 1776.', icon: 'flag' },
  '8-3': {
    title: 'National Watermelon Day',
    text: 'Water makes up 92 percent of a watermelon.',
    icon: 'wave',
  },
  '8-4': {
    title: 'National Chocolate Chip Cookie Day',
    text: 'Ruth Wakefield made the first batch with a chopped-up chocolate bar.',
    icon: 'cookie',
  },
  '8-8': { title: 'International Cat Day', text: "Cats can't taste sweetness.", icon: 'paw' },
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
  '8-20': { title: 'World Mosquito Day', text: 'Male mosquitoes never bite you.', icon: 'leaf' },
  '8-24': {
    title: 'National Waffle Day',
    text: 'Nike made a running shoe sole in a waffle iron.',
    icon: 'cube',
  },
  '8-26': { title: 'National Dog Day', text: 'Dogs sweat through the pads of their paws.', icon: 'paw' },
  '8-30': {
    title: 'National Slinky Day',
    text: 'The Slinky grew out of an experiment with springs for ships.',
    icon: 'wave',
  },
  '9-9': {
    title: 'National Teddy Bear Day',
    text: 'Teddy Roosevelt spared a bear and inspired a toy.',
    icon: 'paw',
  },
  '9-12': {
    title: 'National Video Games Day',
    text: 'A pizza with a missing slice inspired Pac-Man.',
    icon: 'pizza',
  },
  '9-16': {
    title: 'National Guacamole Day',
    text: 'Guacamole comes from Nahuatl for avocado sauce.',
    icon: 'leaf',
  },
  '9-23': {
    title: 'International Day of Sign Languages',
    text: 'People use over 300 different sign languages.',
    icon: 'heart',
  },
  '9-25': {
    title: 'National Lobster Day',
    text: 'Lobsters use one claw to crush shells and the other to tear food.',
    icon: 'wave',
  },
  '9-29': {
    title: 'National Coffee Day',
    text: 'Coffee beans are the seeds of a fruit called a coffee cherry.',
    icon: 'mug',
  },
  '10-6': {
    title: 'International Geodiversity Day',
    text: 'Wind and thin ice move rocks in Death Valley.',
    icon: 'mountain',
  },
  '10-8': {
    title: 'World Octopus Day',
    text: "Two of an octopus's three hearts pump blood to its gills.",
    icon: 'heart',
  },
  '10-15': {
    text: 'In 1582, people in Rome went to bed on October 4 and woke up on October 15.',
    icon: 'clock',
  },
  '10-17': { title: 'National Pasta Day', text: 'Spaghetti means little cords in Italian.', icon: 'wave' },
  '10-20': {
    title: 'International Sloth Day',
    text: 'Algae growing in sloth fur can turn it green.',
    icon: 'tree',
  },
  '10-23': {
    title: 'National Boston Cream Pie Day',
    text: 'Boston cream pie is actually a cake.',
    icon: 'cake',
  },
  '10-26': {
    title: 'National Pumpkin Day',
    text: 'A pumpkin is a type of berry called a pepo.',
    icon: 'leaf',
  },
  '10-29': { title: 'World Coding Day', text: 'Punch cards once programmed weaving looms.', icon: 'cube' },
  '10-30': {
    title: 'National Candy Corn Day',
    text: "Candy corn was once sold as 'Chicken Feed.'",
    icon: 'sun',
  },
  '11-3': {
    title: 'National Sandwich Day',
    text: 'Captain Cook called Hawaii the Sandwich Islands.',
    icon: 'wave',
  },
  '11-6': { title: 'National Nachos Day', text: "Nacho was inventor Ignacio Anaya's nickname.", icon: 'sun' },
  '11-14': {
    title: 'National Pickle Day',
    text: 'Pickleball got its name from a rowing term.',
    icon: 'wave',
  },
  '11-21': {
    title: 'World Television Day',
    text: 'Early TV tests starred a wooden Felix the Cat.',
    icon: 'cube',
  },
  '12-1': {
    title: 'National Christmas Lights Day',
    text: 'An 1882 tree glowed with 80 hand-wired bulbs.',
    icon: 'tree',
  },
  '12-4': {
    title: 'National Cookie Day',
    text: 'Cookie comes from the Dutch for little cake.',
    icon: 'cookie',
  },
  '12-5': {
    title: 'World Soil Day',
    text: "Soil sets the bounce on Wimbledon's grass courts.",
    icon: 'leaf',
  },
  '12-7': {
    title: 'National Cotton Candy Day',
    text: 'A dentist helped invent the cotton candy machine.',
    icon: 'cube',
  },
  '12-8': {
    title: 'National Brownie Day',
    text: "Chicago's Palmer House tops its brownies with an apricot glaze.",
    icon: 'cake',
  },
  '12-13': { title: 'National Cocoa Day', text: 'The Maya used cacao beans as money.', icon: 'mug' },
  '12-14': { title: 'Monkey Day', text: 'Snow monkeys in Japan take hot spring baths.', icon: 'snow' },
  '12-17': {
    title: 'National Maple Syrup Day',
    text: 'A gallon of syrup takes about 40 gallons of sap.',
    icon: 'leaf',
  },
  '12-18': {
    title: 'World Arabic Language Day',
    text: 'Algebra takes its name from the Arabic al-jabr.',
    icon: 'mirror',
  },
  '12-20': {
    title: 'Go Caroling Day',
    text: "Astronauts played 'Jingle Bells' in space on a harmonica and sleigh bells.",
    icon: 'note',
  },
  '12-23': { title: 'Festivus', text: 'On Seinfeld, an aluminum pole replaces the tree.', icon: 'star' },
  '12-26': { title: 'National Candy Cane Day', text: 'Early candy canes were plain white.', icon: 'snow' },
  '12-28': {
    title: 'Card Playing Day',
    text: 'Nintendo started out making playing cards in 1889.',
    icon: 'cube',
  },
  '12-29': {
    text: "The first Times Square ball lit up New Year's Eve in 1907 with 100 bulbs.",
    icon: 'star',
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

// Keep fixed events in their own slots so birthdays and moving holidays
// never change what someone else sees on subsequent dates.
let cachedYear = 0
let slots: Note[] = []
export function almanac(date: Date, day: number): Note {
  const year = date.getUTCFullYear()
  if (cachedYear !== year) {
    const start = calendarDate(year, 1, 1)
    const count = daysBetween(start, calendarDate(year + 1, 1, 1))
    // Rotate the starting point each January without using the system clock.
    let next = ((((year - 2027) * 79) % discoveries.length) + discoveries.length) % discoveries.length
    slots = Array.from({ length: count }, (_, i) => {
      const d = calendarDate(year, 1, i + 1)
      const key = d.getUTCMonth() + 1 + '-' + d.getUTCDate()
      const moving = movingDay(d, i + 1)
      // A solemn observance takes priority over an informal celebration.
      if (moving && key !== '1-27') return moving
      const anniversary = history[key]
      if (anniversary && year >= anniversary[0]) {
        const [eventYear, text, icon] = anniversary
        const occurred = calendarDate(eventYear, d.getUTCMonth() + 1, d.getUTCDate())
        return { title: dateStamp.format(occurred), text, icon }
      }
      return dates[key] ?? discoveries[next++ % discoveries.length]
    })
    cachedYear = year
  }
  return slots[day - 1]
}
