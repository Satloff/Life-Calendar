import type { Icon, Note } from './events'
import { calendarDate, daysBetween } from './calendar'
import { months } from './constants'

// Historical anniversaries use the local date of the event (UTC for spacecraft).
const history: Record<string, [number, string, Icon]> = {
  '1-26': [1915, 'Rocky Mountain National Park is born', 'mountain'],
  '1-31': [1958, 'Explorer 1 launches from Florida', 'rocket'],
  '2-18': [2021, 'Perseverance lands on Mars', 'rocket'],
  '2-26': [1919, 'Grand Canyon becomes a national park', 'mountain'],
  '3-1': [1872, 'Yellowstone becomes a national park', 'mountain'],
  '3-2': [1899, 'Mount Rainier becomes a national park', 'mountain'],
  '4-12': [1961, 'Gagarin becomes the first human in space', 'rocket'],
  '5-11': [1910, 'Glacier National Park is born', 'mountain'],
  '5-29': [1953, 'Tenzing and Hillary summit Everest', 'mountain'],
  '6-18': [1983, 'Sally Ride flies to space', 'rocket'],
  '7-20': [1969, 'Apollo 11 lands on the Moon', 'moon'],
  '8-1': [1916, 'Hawaii National Park is established', 'mountain'],
  '8-25': [1989, 'Voyager 2 flies past Neptune', 'rocket'],
  '9-5': [1977, 'Voyager 1 leaves Earth', 'rocket'],
  '10-1': [1890, 'Yosemite becomes a national park', 'mountain'],
  '10-4': [1957, 'Sputnik 1 enters orbit', 'star'],
  '11-2': [2000, 'The first crew moves into the ISS', 'rocket'],
  '11-19': [1919, 'Zion becomes a national park', 'mountain'],
  '12-6': [1947, 'Everglades National Park is dedicated', 'leaf'],
  '12-17': [1903, 'The Wrights fly for 12 seconds', 'star'],
}

const dates: Record<string, string> = {
  '1-2': 'Science Fiction Day. Pick a time machine.',
  '1-3': 'Festival of Sleep. Five more minutes.',
  '1-4': 'Trivia Day. Seven factorial is 5,040.',
  '1-5': 'National Bird Day. Learn a local call.',
  '1-9': 'Static Electricity Day. Beware of socks.',
  '1-13': 'Rubber Ducky Day',
  '1-14': 'World Logic Day',
  '1-19': 'Popcorn Day. Salt or sugar?',
  '1-20': 'Penguin Awareness Day',
  '1-22': "Answer Your Cat's Questions Day",
  '1-24': 'International Day of Education',
  '1-25': 'Opposite Day. Definitely ignore this.',
  '1-27': 'Holocaust Remembrance Day',
  '1-29': 'Puzzle Day. What comes after 1, 4, 9, 16?',
  '2-4': 'Thank a Mail Carrier Day',
  '2-9': 'Pizza Day. Save the last slice.',
  '2-10': 'World Pulses Day. Lentils count.',
  '2-11': 'Women and Girls in Science Day',
  '2-13': 'World Radio Day. Try a new station.',
  '2-17': 'Random Acts of Kindness Day',
  '2-19': 'Chocolate Mint Day',
  '2-21': 'International Mother Language Day',
  '3-3': 'World Wildlife Day',
  '3-4': 'March forth. Best date for a parade.',
  '3-10': 'MAR 10 looks a lot like MARIO.',
  '3-15': 'Beware the Ides of March.',
  '3-20': 'International Francophonie Day. Salut!',
  '3-21': 'World Poetry Day. Write a terrible poem.',
  '3-22': 'World Water Day',
  '3-25': 'Tolkien Reading Day',
  '3-30': 'Take a Walk in the Park Day',
  '4-11': 'Submarine Day',
  '4-15': 'World Art Day. Draw without looking.',
  '4-17': 'Haiku Day. Five beats in this line.',
  '4-23': 'World Book and Copyright Day',
  '4-30': 'International Jazz Day. Improvise.',
  '5-2': 'World Tuna Day',
  '5-3': 'World Press Freedom Day',
  '5-5': 'Cinco de Mayo',
  '5-16': 'International Day of Light',
  '5-20': 'World Bee Day. Find a flower in bloom.',
  '5-22': 'International Day for Biological Diversity',
  '5-25': "Towel Day. Don't panic.",
  '6-3': 'World Bicycle Day. Take the long way.',
  '6-5': 'World Environment Day',
  '6-8': 'World Oceans Day',
  '6-28': 'Tau = 2 times pi = 6.283185 and so on',
  '6-30': 'International Asteroid Day',
  '7-7': 'Kiswahili Language Day',
  '7-18': 'Nelson Mandela International Day',
  '7-26': 'A day for the mangrove forests',
  '7-30': 'Friendship Day. Call an old friend.',
  '8-9': "International Day of the World's Indigenous Peoples",
  '8-12': 'International Youth Day',
  '8-19': 'National Aviation Day',
  '8-26': 'Dog Appreciation Day. Extra walk?',
  '9-7': 'International Day of Clean Air for Blue Skies',
  '9-8': 'International Literacy Day',
  '9-15': 'International Day of Democracy',
  '9-21': 'International Day of Peace',
  '9-23': 'International Day of Sign Languages',
  '10-5': "World Teachers' Day. Thank a teacher.",
  '10-6': 'International Geodiversity Day',
  '10-10': 'Last day of World Space Week',
  '10-11': 'International Day of the Girl',
  '10-29': 'World Coding Day. Hello, world!',
  '11-3': 'International Day for Biosphere Reserves',
  '11-10': 'World Science Day for Peace and Development',
  '11-16': 'International Day for Tolerance',
  '11-18': 'International Day of Islamic Art',
  '11-21': 'World Television Day',
  '11-26': 'World Olive Tree Day',
  '12-1': 'World AIDS Day',
  '12-2': 'World Futures Day',
  '12-3': 'International Day of Persons with Disabilities',
  '12-5': 'World Soil Day',
  '12-10': 'Human Rights Day',
  '12-18': 'World Arabic Language Day',
  '12-26': 'Boxing Day',
  '12-30': 'Tomorrow is the last square of the year.',
}

// Little discoveries in words and numbers, mixed with things to try off-screen.
// These aren't claimed to be official observances.
const discoveries = [
  'STRESSED reads DESSERTS backwards.',
  'A cube has 12 edges but only 8 corners.',
  'The letters in LISTEN also spell SILENT.',
  '1,001 = 7 x 11 x 13',
  'Bookkeeper has three double letters in a row.',
  'A million seconds is almost 12 days.',
  'A palindrome: Never odd or even.',
  'Four has as many letters as its value.',
  'A billion seconds is nearly 32 years.',
  'A Venus year is shorter than one spin on its axis.',
  'A year on Mercury lasts about 88 Earth days.',
  'Phobos and Deimos are the two moons of Mars.',
  'The Moon drifts about 3.8 cm farther away each year.',
  'Saturn is the second largest planet around our Sun.',
  'Uranus takes about 84 Earth years to orbit the Sun.',
  'One year on Neptune takes about 165 Earth years.',
  'Jupiter spins once in just under 10 hours.',
  'Venus is hotter than Mercury.',
  'There are seasons on Mars.',
  'Our Sun is about 4.5 billion years old.',
  'Jellyfish are about 95 percent water.',
  'Octopuses have three hearts.',
  'Squid have blue blood.',
  'Male seahorses give birth.',
  'Sea otters use rocks to crack open clams.',
  'Mercury is the smallest planet in our solar system.',
  'Uranus rotates on its side.',
  'Picture a blue sunset. That happens on Mars.',
  'Sputnik 1 was about the size of a beach ball.',
  'Take the long way to a familiar place.',
  'Try to name all eight planets in order.',
  'Find a word you can type with one hand.',
  'Ask a friend for a book they would read twice.',
  'Make a tiny map of your first neighborhood.',
  'Try to draw your favorite mountain from memory.',
  'Name a tune from its first two notes.',
  'Fold a paper plane. Give it a flight number.',
  'Save one sound you would miss if you moved.',
  'Write a postcard to yourself one year from now.',
  'Look for an animal hiding in a cloud.',
  'Find the oldest coin in your pocket.',
  'Recreate a childhood photo with the same pose.',
  'Give the nearest hill a new name.',
  'Photograph something that looks like a face.',
  'Find a street named after a tree.',
  'Make a three-song soundtrack for the day.',
  'Try a new route on a familiar walk.',
  'Learn a word in a language you cannot speak.',
  'Find a building older than your grandparents.',
  'Tell a friend the first thing you remember of them.',
  'Send someone a photo of a place you shared.',
  'Try to draw a perfect circle in one go.',
  'See how far you can count in another language.',
  'Give today a one-word title.',
  'Draw the view from your window in 30 seconds.',
  'A googol is a one followed by 100 zeros.',
  '11 x 11 = 121. Try 111 x 111.',
  'The word ALMOST is in alphabetical order.',
  'The sum of 1 through 100 is 5,050.',
  'A single chessboard holds 204 squares of all sizes.',
  'Three hours hold 10,800 seconds.',
  'The letters in NIGHT also spell THING.',
  'A dozen dozen is a gross.',
  'The square of 1111 is 1234321.',
  'A palindrome: Was it a car or a cat I saw?',
  'The first three odd numbers add up to 3 squared.',
  'A triangle has no diagonals.',
  'Seven 24-hour days contain 10,080 minutes.',
  'The letters in EARTH also spell HEART.',
  'The only even prime is 2.',
  'A circle has infinitely many lines of symmetry.',
  '1 + 3 + 5 + 7 + 9 = 25',
  'A palindrome: Do geese see God?',
  'Forty is spelled in alphabetical order.',
  '99 x 99 = 9,801',
  'Rearrange ASTRONOMER to get MOON STARER.',
  'The sum of the angles of a flat pentagon is 540.',
  'A deck of 52 cards has about 8 x 10^67 orders.',
  'A palindrome: Step on no pets.',
  'A day of 24 hours has 86,400 seconds.',
  'The letters in BELOW also spell ELBOW.',
  'A hexagon has nine diagonals.',
  '1/7 = 0.142857 repeating.',
  'CHIMP is in alphabetical order.',
  'A regular octagon has eight lines of symmetry.',
  '1, 8, 27, 64, 125. The first five positive cubes.',
  'The letters in SAVE also spell VASE.',
  'A century has 1,200 months.',
  'A palindrome: A nut for a jar of tuna.',
  'A pyramid with a square base has eight edges.',
  'The first ten positive odd numbers sum to 100.',
  'The letters in BRAIN also spell BRIAN.',
  'Three weekdays occur 5 times in a 31-day month.',
  '1, 3, 6, 10, 15. Count the dots in a triangle.',
  'A palindrome: No lemon, no melon.',
  'An hour holds 3,600,000 milliseconds.',
  'One octet holds 256 possible bit patterns.',
  'The letters in RESCUE also spell SECURE.',
  'Multiples of 9 have digit sums divisible by 9.',
  '2, 3, 5, 7. All the single-digit primes.',
  'A cube has 11 different nets.',
  'A palindrome: Borrow or rob?',
  'One million square millimeters fits in 1 sq m.',
  '12 x 12 = 144. Reverse it: 21 x 21 = 441.',
  'The letters in DORMITORY spell DIRTY ROOM.',
  'A tetrahedron has four triangular faces.',
  'One kilometer holds a million millimeters.',
  'A palindrome: Live on time, emit no evil.',
  'A quarter hour is 900 seconds.',
  'The first four positive cubes add up to 100.',
  'The letters in OCEAN also spell CANOE.',
  '1 yard = 3 feet = 36 inches.',
  'A 3 x 4 rectangle has a diagonal of 5.',
  'A palindrome: Taco cat.',
  'Every square number ends in 0, 1, 4, 5, 6 or 9.',
  'A nonagon has 27 diagonals.',
  'The letters in ANGEL also spell GLEAN.',
  'A right angle is a quarter of a turn.',
  '3 squared + 4 squared = 5 squared.',
  "A palindrome: Madam, in Eden, I'm Adam.",
  'A full turn is 2 pi radians.',
  '8! = 40,320 ways to line up eight friends.',
  'A regular dodecahedron has 12 pentagonal faces.',
  'Rearrange SCHOOL MASTER to get THE CLASSROOM.',
  'A hectare fits 100 squares of 10 by 10 meters.',
  'A palindrome: A man, a plan, a canal, Panama!',
  'A thousand hours is 41 days and 16 hours.',
  'One percent of a 24-hour day is 14m 24s.',
  'Find a perfect circle on your way home.',
  'A pair of dice can roll 7 six different ways.',
  'Add one to 999,999 and six digits change to 0.',
  'The word SWIMS still works upside down in caps.',
  'Write a six-word story about today.',
  '1 + 2 + 4 + 8 + 16 + 32 + 64 = 127',
  'A palindrome: Draw, O coward!',
  'The letters in FRIED also spell FIRED.',
  'Name five things you can hear right now.',
  'A regular hexagon fits six equilateral triangles.',
  'A 5 x 5 grid contains 55 squares of all sizes.',
  '1,234,567,890 uses every digit exactly once.',
  'Send a friend the oldest photo of you two.',
  'The letters in STONE also spell NOTES.',
  'The first five prime numbers add up to 28.',
  'A palindrome: We panic in a pew.',
  'Try drawing a bicycle entirely from memory.',
  'A dozen hours is 43,200 seconds.',
  'Twenty questions allow 1,048,576 yes/no paths.',
  'A palindrome: Mr. Owl ate my metal worm.',
  'Walk one block without checking the time.',
  'A triangle with sides 5, 12 and 13 is right.',
  'The letters in TEACH also spell CHEAT.',
  'One quarter of an hour is 1/96 of a 24-hour day.',
  'Try signing your name with your other hand.',
  'A 2 x 2 x 2 cube contains eight unit cubes.',
  '1,729 = 1 cubed + 12 cubed = 9 cubed + 10 cubed.',
  'The letters in TRAIN also spell IN ART.',
  'Pick a color. Count it on your next walk.',
  '2 x 3 x 5 x 7 x 11 x 13 = 30,030',
  'The minute hand turns 6 degrees per minute.',
  'The letters in FILE also spell LIFE.',
  'Learn the name of a tree you pass a lot.',
  '0.999 repeating equals 1 exactly.',
  'A piano octave spans 12 semitones.',
  'A palindrome: Top spot.',
  'Trade a favorite song with someone today.',
  'A 3 x 3 grid has 14 squares of all sizes.',
  'Eight bits can write every number from 0 to 255.',
  'The letters in CINEMA also spell ICEMAN.',
  'Write down one thing you hope to remember.',
  'A year with 365 days has 52 weeks plus a day.',
  'The sum of 1 through 1,000 is 500,500.',
  'The letters in LEMON also spell MELON.',
  'Take a photo of the sky at lunchtime.',
  'A quarter turn is 90 degrees.',
  'Which song sends you straight back to age 15?',
  'Give a stranger a compliment today.',
  'Find a pair of mismatched socks worth wearing.',
  'Can you draw a star without lifting your pen?',
  'What was the last new thing you tried?',
  'Leave a note in a book for the next reader.',
  'Make a playlist with one song per decade.',
  'Read the first sentence of your favorite book.',
  'A palindrome: Never a foot too far, even.',
  '3 x 3 x 3 x 3 x 3 = 243',
  'A full set of double-six dominoes has 28 tiles.',
  'A leap year holds 52 weeks and two extra days.',
  'A row of 10 dots has 9 spaces between them.',
  'A palindrome: Pull up if I pull up.',
  'Call somebody who remembers you as a kid.',
  'The letters in DIARY also spell DAIRY.',
  'A right triangle can have two equal sides.',
  'A dozen gross is 1,728.',
  'Look for the moon before sunset.',
  'A square has two diagonals of the same length.',
  'The letters in CIDER also spell CRIED.',
  'A 30-day month lasts 720 hours at 24 per day.',
  'Ask someone what they wanted to be at age 8.',
]

const dateIcons: Record<string, Icon> = {
  '1-13': 'duck',
  '1-27': 'candle',
  '2-17': 'heart',
  '3-3': 'leaf',
  '3-30': 'tree',
  '4-30': 'note',
  '5-16': 'sun',
  '5-20': 'flower',
  '5-22': 'leaf',
  '6-5': 'tree',
  '6-30': 'rocket',
  '7-26': 'tree',
  '7-30': 'heart',
  '9-7': 'sun',
  '9-21': 'leaf',
  '10-10': 'rocket',
  '10-29': 'alien',
  '11-26': 'tree',
  '12-1': 'candle',
}
function dateFact(date: Date, key: string, day: number): Note | undefined {
  const anniversary = history[key]
  if (anniversary && date.getUTCFullYear() >= anniversary[0]) {
    const [year, what, icon] = anniversary
    return { text: what, anniversaryYear: year, icon }
  }
  if (dates[key]) return { text: dates[key], icon: dateIcons[key] }
  const square = Math.sqrt(day)
  if (Number.isInteger(square))
    return { text: 'A square day! ' + square + ' x ' + square + ' = ' + day, icon: 'star' }
  const triangle = (Math.sqrt(8 * day + 1) - 1) / 2
  if (Number.isInteger(triangle)) return { text: 'Day ' + day + ' is the sum of 1 through ' + triangle + '.' }
  if (day % 30 === 0) return { text: 'Day ' + day + ' in binary: ' + day.toString(2), icon: 'alien' }
  if (day % 28 === 0) return { text: 'Week ' + day / 7 + ' of the year wraps up today.' }
  if (date.getUTCDate() === 31) {
    const weekday = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
      date.getUTCDay()
    ]
    return { text: 'A fifth ' + weekday + ' in ' + months[date.getUTCMonth()] + '!' }
  }
  if (date.getUTCDate() === 1) {
    const count = calendarDate(date.getUTCFullYear(), date.getUTCMonth() + 2, 0).getUTCDate()
    return { text: months[date.getUTCMonth()] + ' has ' + count + ' squares this year.' }
  }
  if (day % 16 === 0) {
    const target = calendarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate() + 100)
    return {
      text:
        '100 days from now: ' +
        months[target.getUTCMonth()] +
        ' ' +
        target.getUTCDate() +
        ', ' +
        target.getUTCFullYear(),
    }
  }
  if (day % 13 === 0) {
    const next = calendarDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate() + 7)
    const remaining = Math.ceil(daysBetween(next, calendarDate(date.getUTCFullYear() + 1, 1, 1)) / 7)
    const weekday = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'][
      date.getUTCDay()
    ]
    return { text: remaining + ' more ' + (remaining === 1 ? weekday.slice(0, -1) : weekday) + ' this year.' }
  }
}

// Assign the remaining slots in date order, independent of request order or
// birthday overrides. Keep at most one year's worth of indices per process.
let cachedYear = 0
let slots: Note[] = []
export function almanac(date: Date, day: number): Note {
  const year = date.getUTCFullYear()
  if (cachedYear !== year) {
    const start = calendarDate(year, 1, 1)
    const count = daysBetween(start, calendarDate(year + 1, 1, 1))
    const stride = discoveries.length % 31 === 0 ? 1 : 31
    let next = 0
    slots = Array.from({ length: count }, (_, i) => {
      const d = calendarDate(year, 1, i + 1)
      const note = dateFact(d, d.getUTCMonth() + 1 + '-' + d.getUTCDate(), i + 1)
      if (note) return note
      const pos = next++
      // Spread adjacent subjects across the year. The stride is coprime
      // with the list length, so all entries appear before any repeats.
      if (pos < discoveries.length) return { text: discoveries[(pos * stride + year) % discoveries.length] }
      return { text: 'Day ' + (i + 1) + ' in Roman numerals: ' + roman(i + 1) }
    })
    cachedYear = year
  }
  return slots[day - 1]
}

function roman(value: number) {
  const units = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX']
  const tens = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC']
  return 'C'.repeat(Math.floor(value / 100)) + tens[Math.floor(value / 10) % 10] + units[value % 10]
}
