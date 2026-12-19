import { discoveries } from './discoveries'
import type { Icon, Note } from './events'
import { calendarDate, daysBetween } from './calendar'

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

const dates: Record<string, Note> = {
  '1-2': {
    title: 'Science Fiction Day',
    text: 'Star Trek fans helped name the shuttle Enterprise.',
    icon: 'rocket',
  },
  '1-3': { title: 'Festival of Sleep', text: 'Ducks can sleep with one eye open.', icon: 'duck' },
  '1-4': { title: 'World Braille Day', text: 'Louis Braille developed his code at 15.', icon: 'star' },
  '1-5': { title: 'National Bird Day', text: 'Owl eyes are shaped like tubes, not balls.', icon: 'leaf' },
  '1-9': {
    title: 'Static Electricity Day',
    text: 'Charged hairs stand up by pushing each other away.',
    icon: 'star',
  },
  '1-13': { title: 'Rubber Ducky Day', text: 'Early rubber ducks were solid. They sank.', icon: 'duck' },
  '1-14': { text: 'World Logic Day' },
  '1-19': { title: 'Popcorn Day', text: 'Steam builds up until the kernel bursts.', icon: 'sun' },
  '1-20': {
    title: 'Penguin Awareness Day',
    text: 'Adelie penguins build nests out of pebbles.',
    icon: 'snow',
  },
  '1-22': { text: "Answer Your Cat's Questions Day" },
  '1-24': { text: 'International Day of Education' },
  '1-25': { title: 'Opposite Day', text: 'Definitely ignore this.' },
  '1-27': { text: 'Holocaust Remembrance Day', icon: 'candle' },
  '1-29': { title: 'Puzzle Day', text: 'What comes after 1, 4, 9, 16?' },
  '2-4': { text: 'Thank a Mail Carrier Day' },
  '2-9': { title: 'Pizza Day', text: 'A pizza reached the space station in 2001.', icon: 'rocket' },
  '2-10': { title: 'World Pulses Day', text: 'Lentils count.' },
  '2-11': {
    title: 'Women and Girls in Science Day',
    text: "Katherine Johnson checked Glenn's orbit by hand.",
    icon: 'rocket',
  },
  '2-13': {
    title: 'Before radio time signals',
    text: 'Ships on the Thames watched a red ball drop.',
    icon: 'clock',
  },
  '2-17': { text: 'Random Acts of Kindness Day', icon: 'heart' },
  '2-19': { title: 'Chocolate Mint Day', text: 'Menthol triggers the same sensors as cold.', icon: 'leaf' },
  '2-21': { text: 'International Mother Language Day' },
  '3-3': { title: 'World Wildlife Day', text: 'Every zebra wears a different stripe pattern.', icon: 'leaf' },
  '3-4': { title: 'March forth', text: 'Best date for a parade.' },
  '3-10': { text: 'MAR 10 looks a lot like MARIO.' },
  '3-15': { title: 'Ides of March', text: 'Every Roman month had Ides, on the 13th or 15th.', icon: 'clock' },
  '3-20': { title: 'International Francophonie Day', text: 'Salut!' },
  '3-21': { title: 'World Poetry Day', text: 'Write a terrible poem.' },
  '3-22': { title: 'World Water Day', text: 'Most fresh water is locked in ice.', icon: 'snow' },
  '3-25': {
    title: 'Tolkien Reading Day',
    text: 'March 25 is the day Sauron falls in the book.',
    icon: 'tree',
  },
  '3-30': { text: 'Take a Walk in the Park Day', icon: 'tree' },
  '4-11': { title: 'Submarine Day', text: 'A hand crank propelled a sub called Turtle.', icon: 'wave' },
  '4-15': { title: 'World Art Day', text: 'Draw without looking.' },
  '4-17': { title: 'Haiku Day', text: 'Five beats in this line.' },
  '4-23': { text: 'World Book and Copyright Day' },
  '4-30': { title: 'International Jazz Day', text: 'Improvise.', icon: 'note' },
  '5-2': { title: 'World Tuna Day', text: 'Bluefin can keep warmer than the sea around them.', icon: 'wave' },
  '5-3': { text: 'World Press Freedom Day' },
  '5-5': { text: 'Cinco de Mayo' },
  '5-16': {
    title: 'International Day of Light',
    text: 'Sunlight takes about eight minutes to reach you.',
    icon: 'sun',
  },
  '5-20': { title: 'World Bee Day', text: 'Honeybees dance to give directions to food.', icon: 'flower' },
  '5-22': { text: 'International Day for Biological Diversity', icon: 'leaf' },
  '5-25': { title: 'Towel Day', text: "Don't panic." },
  '6-3': { title: 'World Bicycle Day', text: 'Take the long way.' },
  '6-5': { text: 'World Environment Day', icon: 'tree' },
  '6-8': {
    title: 'World Oceans Day',
    text: 'The longest mountain range is under the sea.',
    icon: 'mountain',
  },
  '6-28': { text: 'Tau = 2 times pi = 6.283185 and so on' },
  '6-30': {
    title: 'International Asteroid Day',
    text: 'One asteroid has a moon made of two touching rocks.',
    icon: 'moon',
  },
  '7-7': { text: 'Kiswahili Language Day' },
  '7-18': { text: 'Nelson Mandela International Day' },
  '7-26': { text: 'A day for the mangrove forests', icon: 'tree' },
  '7-30': { title: 'Friendship Day', text: 'Call an old friend.', icon: 'heart' },
  '8-9': { text: "International Day of the World's Indigenous Peoples" },
  '8-12': { text: 'International Youth Day' },
  '8-19': {
    title: 'National Aviation Day',
    text: 'Part of the Wright Flyer landed on the Moon.',
    icon: 'moon',
  },
  '8-26': { title: 'Dog Appreciation Day', text: 'Dogs have unique nose prints.', icon: 'heart' },
  '9-7': { text: 'International Day of Clean Air for Blue Skies', icon: 'sun' },
  '9-8': { text: 'International Literacy Day' },
  '9-15': { text: 'International Day of Democracy' },
  '9-21': { text: 'International Day of Peace', icon: 'leaf' },
  '9-23': {
    title: 'International Day of Sign Languages',
    text: 'People use over 300 different sign languages.',
    icon: 'heart',
  },
  '10-5': { title: "World Teachers' Day", text: 'Thank a teacher.' },
  '10-6': {
    title: 'International Geodiversity Day',
    text: 'Wind and thin ice move rocks in Death Valley.',
    icon: 'mountain',
  },
  '10-10': {
    title: 'World Space Week ends',
    text: 'The Outer Space Treaty took effect today in 1967.',
    icon: 'planet',
  },
  '10-11': { text: 'International Day of the Girl' },
  '10-29': { title: 'World Coding Day', text: 'Punch cards once programmed weaving looms.', icon: 'cube' },
  '11-3': { text: 'International Day for Biosphere Reserves' },
  '11-10': { text: 'World Science Day for Peace and Development' },
  '11-16': { text: 'International Day for Tolerance' },
  '11-18': { text: 'International Day of Islamic Art' },
  '11-21': {
    title: 'World Television Day',
    text: 'Early TV tests starred a wooden Felix the Cat.',
    icon: 'cube',
  },
  '11-26': { text: 'World Olive Tree Day', icon: 'tree' },
  '12-1': { text: 'World AIDS Day', icon: 'candle' },
  '12-2': { text: 'World Futures Day' },
  '12-3': { text: 'International Day of Persons with Disabilities' },
  '12-5': {
    title: 'World Soil Day',
    text: "Soil sets the bounce on Wimbledon's grass courts.",
    icon: 'leaf',
  },
  '12-10': { text: 'Human Rights Day' },
  '12-18': {
    title: 'World Arabic Language Day',
    text: 'Algebra takes its name from the Arabic al-jabr.',
    icon: 'mirror',
  },
  '12-26': { text: 'Boxing Day' },
  '12-30': { text: 'Thank someone who made your year.', icon: 'heart' },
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
      const anniversary = history[key]
      if (anniversary && year >= anniversary[0]) {
        const [anniversaryYear, text, icon] = anniversary
        return { text, anniversaryYear, icon }
      }
      if (dates[key]) return dates[key]
      return discoveries[next++ % discoveries.length]
    })
    cachedYear = year
  }
  return slots[day - 1]
}
