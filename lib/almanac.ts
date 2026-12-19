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

const dates: Record<string, Note> = {
  '1-2': { title: 'Science Fiction Day', text: 'Pick a time machine.' },
  '1-3': { title: 'Festival of Sleep', text: 'Five more minutes.' },
  '1-4': { title: 'Trivia Day', text: 'Seven factorial is 5,040.' },
  '1-5': { title: 'National Bird Day', text: 'Learn a local call.' },
  '1-9': { title: 'Static Electricity Day', text: 'Beware of socks.' },
  '1-13': { text: 'Rubber Ducky Day', icon: 'duck' },
  '1-14': { text: 'World Logic Day' },
  '1-19': { title: 'Popcorn Day', text: 'Salt or sugar?' },
  '1-20': { text: 'Penguin Awareness Day' },
  '1-22': { text: "Answer Your Cat's Questions Day" },
  '1-24': { text: 'International Day of Education' },
  '1-25': { title: 'Opposite Day', text: 'Definitely ignore this.' },
  '1-27': { text: 'Holocaust Remembrance Day', icon: 'candle' },
  '1-29': { title: 'Puzzle Day', text: 'What comes after 1, 4, 9, 16?' },
  '2-4': { text: 'Thank a Mail Carrier Day' },
  '2-9': { title: 'Pizza Day', text: 'Save the last slice.' },
  '2-10': { title: 'World Pulses Day', text: 'Lentils count.' },
  '2-11': { text: 'Women and Girls in Science Day' },
  '2-13': { title: 'World Radio Day', text: 'Try a new station.' },
  '2-17': { text: 'Random Acts of Kindness Day', icon: 'heart' },
  '2-19': { text: 'Chocolate Mint Day' },
  '2-21': { text: 'International Mother Language Day' },
  '3-3': { text: 'World Wildlife Day', icon: 'leaf' },
  '3-4': { title: 'March forth', text: 'Best date for a parade.' },
  '3-10': { text: 'MAR 10 looks a lot like MARIO.' },
  '3-15': { text: 'Beware the Ides of March.' },
  '3-20': { title: 'International Francophonie Day', text: 'Salut!' },
  '3-21': { title: 'World Poetry Day', text: 'Write a terrible poem.' },
  '3-22': { text: 'World Water Day' },
  '3-25': { text: 'Tolkien Reading Day' },
  '3-30': { text: 'Take a Walk in the Park Day', icon: 'tree' },
  '4-11': { text: 'Submarine Day' },
  '4-15': { title: 'World Art Day', text: 'Draw without looking.' },
  '4-17': { title: 'Haiku Day', text: 'Five beats in this line.' },
  '4-23': { text: 'World Book and Copyright Day' },
  '4-30': { title: 'International Jazz Day', text: 'Improvise.', icon: 'note' },
  '5-2': { text: 'World Tuna Day' },
  '5-3': { text: 'World Press Freedom Day' },
  '5-5': { text: 'Cinco de Mayo' },
  '5-16': { text: 'International Day of Light', icon: 'sun' },
  '5-20': { title: 'World Bee Day', text: 'Find a flower in bloom.', icon: 'flower' },
  '5-22': { text: 'International Day for Biological Diversity', icon: 'leaf' },
  '5-25': { title: 'Towel Day', text: "Don't panic." },
  '6-3': { title: 'World Bicycle Day', text: 'Take the long way.' },
  '6-5': { text: 'World Environment Day', icon: 'tree' },
  '6-8': { text: 'World Oceans Day' },
  '6-28': { text: 'Tau = 2 times pi = 6.283185 and so on' },
  '6-30': { text: 'International Asteroid Day', icon: 'rocket' },
  '7-7': { text: 'Kiswahili Language Day' },
  '7-18': { text: 'Nelson Mandela International Day' },
  '7-26': { text: 'A day for the mangrove forests', icon: 'tree' },
  '7-30': { title: 'Friendship Day', text: 'Call an old friend.', icon: 'heart' },
  '8-9': { text: "International Day of the World's Indigenous Peoples" },
  '8-12': { text: 'International Youth Day' },
  '8-19': { text: 'National Aviation Day' },
  '8-26': { title: 'Dog Appreciation Day', text: 'Extra walk?' },
  '9-7': { text: 'International Day of Clean Air for Blue Skies', icon: 'sun' },
  '9-8': { text: 'International Literacy Day' },
  '9-15': { text: 'International Day of Democracy' },
  '9-21': { text: 'International Day of Peace', icon: 'leaf' },
  '9-23': { text: 'International Day of Sign Languages' },
  '10-5': { title: "World Teachers' Day", text: 'Thank a teacher.' },
  '10-6': { text: 'International Geodiversity Day' },
  '10-10': { text: 'Last day of World Space Week', icon: 'rocket' },
  '10-11': { text: 'International Day of the Girl' },
  '10-29': { title: 'World Coding Day', text: 'Hello, world!', icon: 'alien' },
  '11-3': { text: 'International Day for Biosphere Reserves' },
  '11-10': { text: 'World Science Day for Peace and Development' },
  '11-16': { text: 'International Day for Tolerance' },
  '11-18': { text: 'International Day of Islamic Art' },
  '11-21': { text: 'World Television Day' },
  '11-26': { text: 'World Olive Tree Day', icon: 'tree' },
  '12-1': { text: 'World AIDS Day', icon: 'candle' },
  '12-2': { text: 'World Futures Day' },
  '12-3': { text: 'International Day of Persons with Disabilities' },
  '12-5': { text: 'World Soil Day' },
  '12-10': { text: 'Human Rights Day' },
  '12-18': { text: 'World Arabic Language Day' },
  '12-26': { text: 'Boxing Day' },
  '12-30': { text: 'Thank someone who made your year.', icon: 'heart' },
}

// Little discoveries in words and numbers, mixed with things to try off-screen.
// These aren't claimed to be official observances.
const discoveries: Note[] = [
  { text: 'STRESSED becomes DESSERTS.', title: 'A word in reverse', icon: 'mirror' },
  { text: 'A cube has 12 edges but only 8 corners.', title: 'A little geometry', icon: 'cube' },
  { text: 'The letters in LISTEN also spell SILENT.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: '1,001 = 7 x 11 x 13', title: 'Number theory', icon: 'cube' },
  { text: 'Bookkeeper has three double letters in a row.', title: 'Look at the letters', icon: 'mirror' },
  { text: 'A million seconds is almost 12 days.', title: 'Against the clock', icon: 'clock' },
  { text: 'Never odd or even.', title: 'Read it backwards', icon: 'mirror' },
  { text: 'Four has as many letters as its value.', title: 'Look at the letters', icon: 'mirror' },
  { text: 'A billion seconds is nearly 32 years.', title: 'Against the clock', icon: 'clock' },
  { text: 'A Venus year is shorter than one spin on its axis.', title: 'The solar system', icon: 'planet' },
  { text: 'A year on Mercury lasts about 88 Earth days.', title: 'The solar system', icon: 'planet' },
  { text: 'Phobos and Deimos are the two moons of Mars.', title: 'The solar system', icon: 'planet' },
  { text: 'The Moon drifts about 3.8 cm farther away each year.', title: 'Lunar drift', icon: 'moon' },
  { text: 'Saturn is the second largest planet around our Sun.', title: 'The solar system', icon: 'planet' },
  { text: 'Uranus takes about 84 Earth years to orbit the Sun.', title: 'The solar system', icon: 'planet' },
  { text: 'One year on Neptune takes about 165 Earth years.', title: 'The solar system', icon: 'planet' },
  { text: 'Jupiter spins once in just under 10 hours.', title: 'The solar system', icon: 'planet' },
  { text: 'Venus is hotter than Mercury.', title: 'The solar system', icon: 'planet' },
  { text: 'There are seasons on Mars.', title: 'The solar system', icon: 'planet' },
  { text: 'Our Sun is about 4.5 billion years old.', title: 'The solar system', icon: 'planet' },
  { text: 'Jellyfish are about 95 percent water.', title: 'Under the surface', icon: 'wave' },
  { text: 'Octopuses have three hearts.', title: 'Under the surface', icon: 'wave' },
  { text: 'Squid have blue blood.', title: 'Under the surface', icon: 'wave' },
  { text: 'Male seahorses give birth.', title: 'Under the surface', icon: 'wave' },
  { text: 'Sea otters use rocks to crack open clams.', title: 'Under the surface', icon: 'wave' },
  { text: 'Mercury is the smallest planet in our solar system.', title: 'The solar system', icon: 'planet' },
  { text: 'Uranus rotates on its side.', title: 'The solar system', icon: 'planet' },
  { text: 'Picture a blue sunset. That happens on Mars.', title: 'The solar system', icon: 'planet' },
  { text: 'Sputnik 1 was about the size of a beach ball.', title: 'The space age', icon: 'rocket' },
  { text: 'Take the long way to a familiar place.', title: 'Take a detour', icon: 'mountain' },
  { text: 'Try to name all eight planets in order.', title: 'Start with Mercury', icon: 'planet' },
  { text: 'Find a word you can type with one hand.', title: 'Try this', icon: 'star' },
  { text: 'Ask a friend for a book they would read twice.', title: 'Your next read', icon: 'heart' },
  { text: 'Make a tiny map of your first neighborhood.', title: 'Try this', icon: 'star' },
  { text: 'Try to draw your favorite mountain from memory.', title: 'No peeking', icon: 'mountain' },
  { text: 'Name a tune from its first two notes.', title: 'Name that tune', icon: 'note' },
  { text: 'Fold a paper plane. Give it a flight number.', title: 'Try this', icon: 'rocket' },
  { text: 'Save one sound you would miss if you moved.', title: 'Try this', icon: 'star' },
  { text: 'Write a postcard to yourself one year from now.', title: 'For your future self', icon: 'clock' },
  { text: 'Look for an animal hiding in a cloud.', title: 'Look up', icon: 'sun' },
  { text: 'Find the oldest coin in your pocket.', title: 'Try this', icon: 'star' },
  { text: 'Recreate a childhood photo with the same pose.', title: 'Try this', icon: 'star' },
  { text: 'Give the nearest hill a new name.', title: 'Try this', icon: 'mountain' },
  { text: 'Photograph something that looks like a face.', title: 'Try this', icon: 'star' },
  { text: 'Find a street named after a tree.', title: 'Try this', icon: 'tree' },
  { text: 'Make a three-song soundtrack for the day.', title: 'Play it back', icon: 'note' },
  { text: 'Try a new route on a familiar walk.', title: 'Try this', icon: 'mountain' },
  { text: 'Learn a word in a language you cannot speak.', title: 'Try this', icon: 'star' },
  { text: 'Find a building older than your grandparents.', title: 'Try this', icon: 'star' },
  { text: 'Tell a friend the first thing you remember of them.', title: 'Try this', icon: 'heart' },
  { text: 'Send someone a photo of a place you shared.', title: 'Try this', icon: 'heart' },
  { text: 'Try to draw a perfect circle in one go.', title: 'Freehand', icon: 'moon' },
  { text: 'See how far you can count in another language.', title: 'Try this', icon: 'star' },
  { text: 'Give today a one-word title.', title: 'Try this', icon: 'star' },
  { text: 'Draw the view from your window in 30 seconds.', title: 'A quick sketch', icon: 'sun' },
  { text: 'A googol is a one followed by 100 zeros.' },
  { text: '11 x 11 = 121. Try 111 x 111.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'The word ALMOST is in alphabetical order.', title: 'Look at the letters', icon: 'mirror' },
  { text: 'The sum of 1 through 100 is 5,050.', title: 'Number theory', icon: 'cube' },
  { text: 'A single chessboard holds 204 squares of all sizes.', title: 'Count the squares', icon: 'cube' },
  { text: 'Three hours hold 10,800 seconds.', title: 'Against the clock', icon: 'clock' },
  { text: 'The letters in NIGHT also spell THING.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'A dozen dozen is a gross.' },
  { text: 'The square of 1111 is 1234321.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'Was it a car or a cat I saw?', title: 'Read it backwards', icon: 'mirror' },
  { text: 'The first three odd numbers add up to 3 squared.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'A triangle has no diagonals.', title: 'A little geometry', icon: 'cube' },
  { text: 'Seven 24-hour days contain 10,080 minutes.', title: 'Against the clock', icon: 'clock' },
  { text: 'The letters in EARTH also spell HEART.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'The only even prime is 2.', title: 'Number theory', icon: 'cube' },
  { text: 'A circle has infinitely many lines of symmetry.', title: 'A little geometry', icon: 'cube' },
  { text: '1 + 3 + 5 + 7 + 9 = 25', title: 'Spot the pattern', icon: 'cube' },
  { text: 'Do geese see God?', title: 'Read it backwards', icon: 'mirror' },
  { text: 'Forty is spelled in alphabetical order.', title: 'Look at the letters', icon: 'mirror' },
  { text: '99 x 99 = 9,801' },
  { text: 'Rearrange ASTRONOMER to get MOON STARER.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'The sum of the angles of a flat pentagon is 540.', title: 'A little geometry', icon: 'cube' },
  { text: 'A deck of 52 cards has about 8 x 10^67 orders.', title: 'The odds', icon: 'star' },
  { text: 'Step on no pets.', title: 'Read it backwards', icon: 'mirror' },
  { text: 'A day of 24 hours has 86,400 seconds.', title: 'Against the clock', icon: 'clock' },
  { text: 'The letters in BELOW also spell ELBOW.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'A hexagon has nine diagonals.', title: 'A little geometry', icon: 'cube' },
  { text: '1/7 = 0.142857 repeating.' },
  { text: 'CHIMP is in alphabetical order.', title: 'Look at the letters', icon: 'mirror' },
  { text: 'A regular octagon has eight lines of symmetry.', title: 'A little geometry', icon: 'cube' },
  { text: '1, 8, 27, 64, 125. The first five positive cubes.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'The letters in SAVE also spell VASE.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'A century has 1,200 months.', title: 'Against the clock', icon: 'clock' },
  { text: 'A nut for a jar of tuna.', title: 'Read it backwards', icon: 'mirror' },
  { text: 'A pyramid with a square base has eight edges.', title: 'A little geometry', icon: 'cube' },
  { text: 'The first ten positive odd numbers sum to 100.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'The letters in BRAIN also spell BRIAN.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'Three weekdays occur 5 times in a 31-day month.', title: 'Calendar math', icon: 'clock' },
  { text: '1, 3, 6, 10, 15. Count the dots in a triangle.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'No lemon, no melon.', title: 'Read it backwards', icon: 'mirror' },
  { text: 'An hour holds 3,600,000 milliseconds.', title: 'Against the clock', icon: 'clock' },
  { text: 'One octet holds 256 possible bit patterns.', title: 'Bits and bytes', icon: 'alien' },
  { text: 'The letters in RESCUE also spell SECURE.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'Multiples of 9 have digit sums divisible by 9.', title: 'Number theory', icon: 'cube' },
  { text: '2, 3, 5, 7. All the single-digit primes.', title: 'Number theory', icon: 'cube' },
  { text: 'A cube has 11 different nets.', title: 'A little geometry', icon: 'cube' },
  { text: 'Borrow or rob?', title: 'Read it backwards', icon: 'mirror' },
  { text: 'One million square millimeters fits in 1 sq m.', title: 'How big is it?', icon: 'cube' },
  { text: '12 x 12 = 144. Reverse it: 21 x 21 = 441.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'The letters in DORMITORY spell DIRTY ROOM.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'A tetrahedron has four triangular faces.', title: 'A little geometry', icon: 'cube' },
  { text: 'One kilometer holds a million millimeters.', title: 'How big is it?', icon: 'cube' },
  { text: 'Live on time, emit no evil.', title: 'Read it backwards', icon: 'mirror' },
  { text: 'A quarter hour is 900 seconds.', title: '1/96 of a day', icon: 'clock' },
  { text: 'The first four positive cubes add up to 100.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'The letters in OCEAN also spell CANOE.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: '1 yard = 3 feet = 36 inches.', title: 'One length, three units', icon: 'cube' },
  { text: 'A 3 x 4 rectangle has a diagonal of 5.', title: 'A little geometry', icon: 'cube' },
  { text: 'Taco cat.', title: 'Read it backwards', icon: 'mirror' },
  { text: 'Every square number ends in 0, 1, 4, 5, 6 or 9.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'A nonagon has 27 diagonals.', title: 'A little geometry', icon: 'cube' },
  { text: 'The letters in ANGEL also spell GLEAN.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'A right angle is a quarter of a turn.', title: 'A little geometry', icon: 'cube' },
  { text: '3 squared + 4 squared = 5 squared.', title: 'A little geometry', icon: 'cube' },
  { text: "Madam, in Eden, I'm Adam.", title: 'Read it backwards', icon: 'mirror' },
  { text: 'A full turn is 2 pi radians.', title: 'A little geometry', icon: 'cube' },
  { text: '8! = 40,320 ways to line up eight friends.' },
  { text: 'A regular dodecahedron has 12 pentagonal faces.', title: 'A little geometry', icon: 'cube' },
  {
    text: 'Rearrange SCHOOL MASTER to get THE CLASSROOM.',
    title: 'Same letters, new meaning',
    icon: 'mirror',
  },
  { text: 'A hectare fits 100 squares of 10 by 10 meters.', title: 'How big is it?', icon: 'cube' },
  { text: 'A man, a plan, a canal, Panama!', title: 'Read it backwards', icon: 'mirror' },
  { text: 'A thousand hours is 41 days and 16 hours.', title: 'Against the clock', icon: 'clock' },
  { text: 'One percent of a 24-hour day is 14m 24s.', title: 'Against the clock', icon: 'clock' },
  { text: 'Find a perfect circle on your way home.', title: 'Try this', icon: 'star' },
  { text: 'A pair of dice can roll 7 six different ways.', title: 'The odds', icon: 'star' },
  { text: 'Add one to 999,999 and six digits change to 0.', title: 'Watch the zeroes', icon: 'cube' },
  { text: 'The word SWIMS still works upside down in caps.', title: 'Look at the letters', icon: 'mirror' },
  { text: 'Write a six-word story about today.', title: 'Flash fiction', icon: 'star' },
  { text: '1 + 2 + 4 + 8 + 16 + 32 + 64 = 127', title: 'Spot the pattern', icon: 'cube' },
  { text: 'Draw, O coward!', title: 'Read it backwards', icon: 'mirror' },
  { text: 'The letters in FRIED also spell FIRED.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'Name five things you can hear right now.', title: 'Listen closely', icon: 'star' },
  { text: 'A regular hexagon fits six equilateral triangles.', title: 'A little geometry', icon: 'cube' },
  { text: 'A 5 x 5 grid contains 55 squares of all sizes.', title: 'Count the squares', icon: 'cube' },
  { text: '1,234,567,890 uses every digit exactly once.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'Send a friend the oldest photo of you two.', title: 'Try this', icon: 'heart' },
  { text: 'The letters in STONE also spell NOTES.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'The first five prime numbers add up to 28.', title: 'Number theory', icon: 'cube' },
  { text: 'We panic in a pew.', title: 'Read it backwards', icon: 'mirror' },
  { text: 'Try drawing a bicycle entirely from memory.', title: 'No peeking', icon: 'star' },
  { text: 'A dozen hours is 43,200 seconds.', title: 'Against the clock', icon: 'clock' },
  { text: 'Twenty questions allow 1,048,576 yes/no paths.', title: 'The odds', icon: 'star' },
  { text: 'Mr. Owl ate my metal worm.', title: 'Read it backwards', icon: 'mirror' },
  { text: 'Walk one block without checking the time.', title: 'Eyes up', icon: 'tree' },
  { text: 'A triangle with sides 5, 12 and 13 is right.', title: 'A little geometry', icon: 'cube' },
  { text: 'The letters in TEACH also spell CHEAT.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'One quarter of an hour is 1/96 of a 24-hour day.', title: 'Against the clock', icon: 'clock' },
  { text: 'Try signing your name with your other hand.', title: 'Switch hands', icon: 'star' },
  { text: 'A 2 x 2 x 2 cube contains eight unit cubes.', title: 'A little geometry', icon: 'cube' },
  { text: '1,729 = 1 cubed + 12 cubed = 9 cubed + 10 cubed.', title: 'Number theory', icon: 'cube' },
  { text: 'The letters in TRAIN also spell IN ART.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'Pick a color. Count it on your next walk.', title: 'Try this', icon: 'flower' },
  { text: '2 x 3 x 5 x 7 x 11 x 13 = 30,030', title: 'Spot the pattern', icon: 'cube' },
  { text: 'The minute hand turns 6 degrees per minute.', title: 'Against the clock', icon: 'clock' },
  { text: 'The letters in FILE also spell LIFE.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'Learn the name of a tree you pass a lot.', title: 'Look up', icon: 'tree' },
  { text: '0.999 repeating equals 1 exactly.' },
  { text: 'A piano octave spans 12 semitones.', title: 'Music theory', icon: 'note' },
  { text: 'Top spot.', title: 'Read it backwards', icon: 'mirror' },
  { text: 'Trade a favorite song with someone today.', title: 'A listening swap', icon: 'note' },
  { text: 'A 3 x 3 grid has 14 squares of all sizes.', title: 'Count the squares', icon: 'cube' },
  { text: 'Eight bits can write every number from 0 to 255.', title: 'Bits and bytes', icon: 'alien' },
  { text: 'The letters in CINEMA also spell ICEMAN.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'Write down one thing you hope to remember.', title: 'Try this', icon: 'star' },
  { text: 'A year with 365 days has 52 weeks plus a day.', title: 'Calendar math', icon: 'clock' },
  { text: 'The sum of 1 through 1,000 is 500,500.' },
  { text: 'The letters in LEMON also spell MELON.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'Take a photo of the sky at lunchtime.', title: 'Look up', icon: 'sun' },
  { text: 'A quarter turn is 90 degrees.', title: 'A little geometry', icon: 'cube' },
  { text: 'Which song sends you straight back to age 15?', title: 'Press rewind', icon: 'heart' },
  { text: 'Give a stranger a compliment today.', title: 'Try this', icon: 'star' },
  { text: 'Find a pair of mismatched socks worth wearing.', title: 'Try this', icon: 'star' },
  { text: 'Can you draw a star without lifting your pen?', title: 'Try this', icon: 'star' },
  { text: 'What was the last new thing you tried?', title: 'Think back', icon: 'heart' },
  { text: 'Leave a note in a book for the next reader.', title: 'Try this', icon: 'star' },
  { text: 'Make a playlist with one song per decade.', title: 'A musical timeline', icon: 'note' },
  { text: 'Read the first sentence of your favorite book.', title: 'Try this', icon: 'star' },
  { text: 'Never a foot too far, even.', title: 'Read it backwards', icon: 'mirror' },
  { text: '3 x 3 x 3 x 3 x 3 = 243' },
  { text: 'A full set of double-six dominoes has 28 tiles.' },
  { text: 'A leap year holds 52 weeks and two extra days.', title: 'Calendar math', icon: 'clock' },
  { text: 'A row of 10 dots has 9 spaces between them.', title: 'Spot the pattern', icon: 'cube' },
  { text: 'Pull up if I pull up.', title: 'Read it backwards', icon: 'mirror' },
  { text: 'Call somebody who remembers you as a kid.', title: 'Try this', icon: 'heart' },
  { text: 'The letters in DIARY also spell DAIRY.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'A right triangle can have two equal sides.', title: 'A little geometry', icon: 'cube' },
  { text: 'A dozen gross is 1,728.' },
  { text: 'Look for the moon before sunset.', title: 'Look up', icon: 'moon' },
  { text: 'A square has two diagonals of the same length.', title: 'A little geometry', icon: 'cube' },
  { text: 'The letters in CIDER also spell CRIED.', title: 'Same letters, new meaning', icon: 'mirror' },
  { text: 'A 30-day month lasts 720 hours at 24 per day.', title: 'Against the clock', icon: 'clock' },
  { text: 'Ask someone what they wanted to be at age 8.', title: 'Try this', icon: 'star' },
]

function dateFact(date: Date, key: string, day: number): Note | undefined {
  const anniversary = history[key]
  if (anniversary && date.getUTCFullYear() >= anniversary[0]) {
    const [year, what, icon] = anniversary
    return { text: what, anniversaryYear: year, icon }
  }
  if (dates[key]) return dates[key]
  const square = Math.sqrt(day)
  if (Number.isInteger(square))
    return { title: 'A square day', text: square + ' x ' + square + ' = ' + day, icon: 'star' }
  const triangle = (Math.sqrt(8 * day + 1) - 1) / 2
  if (Number.isInteger(triangle))
    return {
      title: 'Triangular numbers',
      icon: 'cube',
      text: 'Day ' + day + ' is the sum of 1 through ' + triangle + '.',
    }
  if (day % 30 === 0)
    return { title: 'Base two', text: 'Day ' + day + ' in binary: ' + day.toString(2), icon: 'alien' }
  if (day % 28 === 0) return { text: 'Week ' + day / 7 + ' of the year wraps up today.' }
  if (date.getUTCDate() === 31) {
    const weekday = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][
      date.getUTCDay()
    ]
    return { text: 'A fifth ' + weekday + ' in ' + months[date.getUTCMonth()] + '!' }
  }
  if (date.getUTCDate() === 1) {
    const count = calendarDate(date.getUTCFullYear(), date.getUTCMonth() + 2, 0).getUTCDate()
    return { text: months[date.getUTCMonth()] + ' has ' + count + ' days this year.' }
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
      if (pos < discoveries.length) return discoveries[(pos * stride + year) % discoveries.length]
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
