import type { CategoryKey } from '@/types/game'

// Every secret word comes with a "clue": a related hint that is vague enough
// that the imposter still has to guess the exact word. Used only in Clue Mode.
export interface WordEntry {
  word: string
  clue: string
}

interface WordCategory {
  label: string
  blurb: string
  words: WordEntry[]
}

const WORD_CATEGORIES: Record<Exclude<CategoryKey, 'mixed'>, WordCategory> = {
  bollywood: {
    label: 'Bollywood',
    blurb: 'Dialogues, drama and dance numbers',
    words: [
      { word: 'Sholay', clue: 'Classic 70s action drama' },
      { word: 'DDLJ', clue: 'Train romance' },
      { word: 'Gabbar Singh', clue: 'Iconic movie villain' },
      { word: 'Shah Rukh Khan', clue: 'King of romance on screen' },
      { word: 'Karan Johar', clue: 'Filmmaker with big family dramas' },
      { word: 'Lagaan', clue: 'Village cricket match' },
      { word: '3 Idiots', clue: 'Engineering college comedy' },
      { word: 'Devdas', clue: 'Tragic love story' },
    ],
  },
  food: {
    label: 'Food & Drinks',
    blurb: 'Snacks, meals and midnight cravings',
    words: [
      { word: 'Pizza', clue: 'Italian favourite' },
      { word: 'Burger', clue: 'Stacked fast food' },
      { word: 'Biryani', clue: 'Aromatic rice dish' },
      { word: 'Dosa', clue: 'South Indian breakfast' },
      { word: 'Ice cream', clue: 'Cold dessert' },
      { word: 'Samosa', clue: 'Crispy tea-time snack' },
      { word: 'Coffee', clue: 'Morning caffeine' },
      { word: 'Mango', clue: 'King of fruits' },
      { word: 'Chocolate', clue: 'Sweet cocoa treat' },
    ],
  },
  technology: {
    label: 'Technology',
    blurb: 'Gadgets, apps and office Wi-Fi',
    words: [
      { word: 'Laptop', clue: 'Work machine on your desk' },
      { word: 'Wi-Fi', clue: 'Invisible connection' },
      { word: 'Bluetooth', clue: 'Short-range wireless' },
      { word: 'Smartphone', clue: 'Screen in your pocket' },
      { word: 'Artificial Intelligence', clue: 'Machines that learn' },
      { word: 'Headphones', clue: 'Personal audio' },
      { word: 'Password', clue: 'Secret set of characters' },
      { word: 'Printer', clue: 'Paper and ink machine' },
      { word: 'Selfie', clue: 'Front-camera moment' },
    ],
  },
  animals: {
    label: 'Animals',
    blurb: 'Feathers, fins and fur',
    words: [
      { word: 'Penguin', clue: 'Tuxedo bird' },
      { word: 'Elephant', clue: 'Gentle giant' },
      { word: 'Kangaroo', clue: 'Jumping marsupial' },
      { word: 'Dolphin', clue: 'Clever swimmer' },
      { word: 'Peacock', clue: 'Feather show-off' },
      { word: 'Octopus', clue: 'Eight-armed sea creature' },
      { word: 'Camel', clue: 'Desert traveller' },
      { word: 'Monkey', clue: 'Mischievous primate' },
      { word: 'Owl', clue: 'Night bird with big eyes' },
    ],
  },
  places: {
    label: 'Places & Landmarks',
    blurb: 'Landmarks worth a selfie',
    words: [
      { word: 'Eiffel Tower', clue: 'Paris landmark' },
      { word: 'Taj Mahal', clue: 'Marble monument' },
      { word: 'Gateway of India', clue: 'Mumbai waterfront arch' },
      { word: 'Statue of Liberty', clue: "New York's gift" },
      { word: 'Great Wall', clue: 'Ancient brick barrier' },
      { word: 'Goa', clue: 'Beach holiday state' },
      { word: 'Disneyland', clue: 'Theme park with a castle' },
      { word: 'Big Ben', clue: 'London clock tower' },
      { word: 'Red Fort', clue: "Delhi's historic fort" },
    ],
  },
  workplace: {
    label: 'Workplace',
    blurb: 'Meetings, deadlines and chai breaks',
    words: [
      { word: 'Deadline', clue: 'Last-minute pressure' },
      { word: 'Meeting', clue: 'Calendar invite' },
      { word: 'Intern', clue: 'New kid at the office' },
      { word: 'Presentation', clue: 'Slideshow moment' },
      { word: 'Coffee break', clue: 'Short recharge' },
      { word: 'Email', clue: 'Inbox filler' },
      { word: 'Appraisal', clue: 'Yearly review chat' },
      { word: 'Printer jam', clue: 'Office paper nightmare' },
      { word: 'Team lunch', clue: 'Midday group outing' },
    ],
  },
  sports: {
    label: 'Sports',
    blurb: 'Bats, balls and finish lines',
    words: [
      { word: 'Cricket', clue: 'Bat and ball' },
      { word: 'Football', clue: 'Pitch and goals' },
      { word: 'Tennis', clue: 'Racket and net' },
      { word: 'Chess', clue: 'Battle on 64 squares' },
      { word: 'Marathon', clue: '42 kilometres' },
      { word: 'Olympics', clue: 'Every four years' },
      { word: 'Kabaddi', clue: 'Holding-breath tag game' },
      { word: 'Golf', clue: 'Hole in one' },
      { word: 'Badminton', clue: 'Shuttlecock sport' },
    ],
  },
  objects: {
    label: 'Everyday Objects',
    blurb: 'Things on your desk and bedside table',
    words: [
      { word: 'Umbrella', clue: 'Rain companion' },
      { word: 'Toothbrush', clue: 'Morning essential' },
      { word: 'Mirror', clue: 'Reflection check' },
      { word: 'Charger', clue: "Battery's best friend" },
      { word: 'Keys', clue: 'Lock openers' },
      { word: 'Slippers', clue: 'Home footwear' },
      { word: 'Alarm clock', clue: 'Wake-up call' },
      { word: 'Remote', clue: 'Couch controller' },
      { word: 'Candle', clue: 'Wax and a wick' },
    ],
  },
  people: {
    label: 'Famous Faces',
    blurb: 'Icons everyone recognises',
    words: [
      { word: 'Sachin Tendulkar', clue: 'Master Blaster' },
      { word: 'Amitabh Bachchan', clue: 'Shahenshah of Indian cinema' },
      { word: 'Virat Kohli', clue: 'Run machine' },
      { word: 'Sundar Pichai', clue: "Google's CEO" },
      { word: 'Elon Musk', clue: 'Serial entrepreneur' },
      { word: 'Priyanka Chopra', clue: 'Global actress' },
      { word: 'A.R. Rahman', clue: 'Mozart of Madras' },
      { word: 'Mary Kom', clue: 'Boxing champion from Manipur' },
      { word: 'A.P.J. Abdul Kalam', clue: 'Missile Man' },
    ],
  },
  popculture: {
    label: 'Pop Culture',
    blurb: 'Movies, shows and heroes',
    words: [
      { word: 'Harry Potter', clue: 'Wizard with a scar' },
      { word: 'Iron Man', clue: 'Armoured billionaire' },
      { word: 'Avengers', clue: "Earth's mightiest team" },
      { word: 'Game of Thrones', clue: 'Thrones and dragons' },
      { word: 'Friends', clue: 'Coffee shop sitcom' },
      { word: 'Star Wars', clue: 'Galaxy far, far away' },
      { word: 'Spider-Man', clue: 'Wall-crawling hero' },
      { word: 'Bahubali', clue: 'Epic Telugu blockbuster' },
      { word: 'Stranger Things', clue: '80s sci-fi series' },
    ],
  },
}

export const CATEGORY_KEYS: CategoryKey[] = ['mixed', ...(Object.keys(WORD_CATEGORIES) as Exclude<CategoryKey, 'mixed'>[])]

export function getCategoryLabel(category: CategoryKey): string {
  if (category === 'mixed') return 'Mixed bag'
  return WORD_CATEGORIES[category].label
}

// "mixed" pulls words from every category into one big list.
export function getWordsForCategory(category: CategoryKey): WordEntry[] {
  if (category === 'mixed') {
    return Object.values(WORD_CATEGORIES).flatMap((entry) => entry.words)
  }
  return WORD_CATEGORIES[category].words
}
