export const activities = {
  snow: 'Χιόνι & σκι',
  hiking: 'Ορεινή πεζοπορία',
  travel: 'Χειμερινό ταξίδι',
  everyday: 'Καθημερινές εξορμήσεις',
} as const

export const preferences = {
  light: 'Ελαφρύς ρουχισμός',
  layers: 'Ντύσιμο σε στρώσεις',
  winter: 'Χειμερινός ρουχισμός',
  general: 'Ρουχισμός για υπαίθριες δραστηριότητες',
} as const

export const categories = ['Μπουφάν', 'Παντελόνια', 'Μπλούζες', 'Αξεσουάρ', 'Υποδήματα'] as const
export type Activity = keyof typeof activities
export type Preference = keyof typeof preferences
const clothing = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
const one = ['Ενιαίο']
const colors = {
  rust: ['Σκουριά', '#9e4227'], pine: ['Πράσινο πεύκου', '#34493b'],
  ice: ['Μπλε παγετώνα', '#6b8c9c'], coal: ['Ανθρακί', '#363a38'],
  olive: ['Λαδί', '#666b47'], cream: ['Κρεμ', '#e3d8bd'],
  brown: ['Καφέ', '#74523b'], gray: ['Γκρι', '#8a8b86'],
} as const
type Color = keyof typeof colors

export interface Product {
  id: string
  name: string
  price: number
  type: string
  category: typeof categories[number]
  description: string
  sizes: string[]
  colors: { name: string; hex: string }[]
  activities: Activity[]
  preferences: Preference[]
  audience: 'men' | 'women' | 'unisex'
}

function product(id: string, name: string, price: number, type: string, category: number,
  description: string, sizes: string[], palette: Color[], activities: Activity[],
  preferences: Preference[], audience: Product['audience'] = 'unisex'): Product {
  return { id, name, price, type, category: categories[category], description, sizes,
    colors: palette.map(key => ({ name: colors[key][0], hex: colors[key][1] })), activities, preferences, audience }
}

export const products = [
  product('alpineshell-pro', 'AlpineShell Pro', 14990, 'Ορειβατικό μπουφάν', 0,
    'Μπουφάν με ρυθμιζόμενη κουκούλα, ψηλό γιακά και τσέπες με φερμουάρ. Η ίσια γραμμή αφήνει χώρο για ένα φλις από μέσα.', clothing, ['rust', 'coal', 'pine'], ['hiking', 'snow'], ['light', 'layers'], 'men'),
  product('summit-down', 'Summit Down', 12990, 'Χειμερινό μπουφάν', 0,
    'Καπιτονέ μπουφάν με ψηλό γιακά και μαλακή επένδυση. Δύο πλαϊνές τσέπες κρατούν τα μικροαντικείμενα κοντά σου στη βόλτα.', clothing, ['pine', 'coal', 'cream'], ['snow', 'travel', 'everyday'], ['winter', 'layers']),
  product('glacier-peak', 'Glacier Peak', 16990, 'Μπουφάν σκι', 0,
    'Μπουφάν σκι με ρυθμιζόμενες μανσέτες, ενσωματωμένη κουκούλα και τσέπη στο μανίκι για το πάσο.', clothing, ['ice', 'coal'], ['snow'], ['winter'], 'women'),
  product('snowline', 'Snowline', 8990, 'Χειμερινό παντελόνι', 1,
    'Χειμερινό παντελόνι με ρυθμιζόμενη μέση και άνετα γόνατα. Τα ανοίγματα στο τελείωμα φοριούνται εύκολα πάνω από τις μπότες.', clothing, ['coal', 'olive'], ['snow', 'travel'], ['winter']),
  product('terratrail', 'TerraTrail', 7490, 'Παντελόνι πεζοπορίας', 1,
    'Παντελόνι σε ίσια γραμμή με προδιαμορφωμένα γόνατα και πλαϊνή τσέπη με φερμουάρ για τον χάρτη ή το κινητό.', clothing, ['olive', 'coal'], ['hiking', 'everyday'], ['light', 'general'], 'men'),
  product('northfleece', 'NorthFleece', 5990, 'Ζακέτα φλις', 2,
    'Φλις με φερμουάρ σε όλο το μήκος, ψηλό γιακά και τσέπη στο στήθος. Φοριέται μόνο του στη βόλτα ή κάτω από μπουφάν.', clothing, ['cream', 'pine'], ['hiking', 'travel', 'everyday'], ['layers', 'general'], 'women'),
  product('thermal-core', 'Thermal Core', 3990, 'Ισοθερμική μπλούζα', 2,
    'Εφαρμοστή μακρυμάνικη μπλούζα με επίπεδες ραφές. Φοριέται ως πρώτη στρώση κάτω από το φλις ή το μπουφάν.', clothing, ['coal', 'gray'], ['snow', 'hiking', 'travel'], ['light', 'layers', 'winter']),
  product('ridge-motion', 'Ridge Motion', 4990, 'Φούτερ', 2,
    'Βαμβακερό φούτερ με χαλαρούς ώμους και ριμπ τελείωμα. Για τη βόλτα, το ταξίδι και τις στάσεις μετά το μονοπάτι.', clothing, ['rust', 'gray'], ['everyday', 'travel'], ['general', 'layers']),
  product('frostgrip', 'FrostGrip', 2990, 'Χειμερινά γάντια', 3,
    'Γάντια με μαλακή επένδυση και ρυθμιζόμενο καρπό. Ελαφρώς καμπυλωμένα δάχτυλα για φυσική εφαρμογή.', ['S', 'M', 'L', 'XL'], ['coal', 'pine'], ['snow', 'travel'], ['winter']),
  product('snowcap', 'SnowCap', 1990, 'Πλεκτός σκούφος', 3,
    'Πλεκτός σκούφος σε ριμπ ύφανση με διπλωμένο τελείωμα. Διπλώνει εύκολα στην τσέπη όταν ζεστάνει ο καιρός.', one, ['pine', 'rust', 'coal'], ['snow', 'travel', 'everyday'], ['winter', 'general']),
  product('trailstep', 'TrailStep', 11990, 'Μποτάκια πεζοπορίας', 4,
    'Μποτάκια με κορδόνια, μαλακό κολάρο στον αστράγαλο και ανάγλυφη σόλα. Η επένδυση έχει αφαιρούμενο πάτο.', ['36', '37', '38', '39', '40', '41', '42', '43', '44', '45', '46'], ['brown', 'coal'], ['hiking', 'travel'], ['general']),
  product('alpine-merino', 'Alpine Merino', 1690, 'Κάλτσες πεζοπορίας', 3,
    'Κάλτσες με μείγμα μαλλιού μερινό, ριμπ λάστιχο και πιο πυκνή πλέξη στη φτέρνα και στα δάχτυλα.', ['35–38', '39–42', '43–46'], ['gray', 'cream'], ['hiking', 'travel', 'everyday'], ['light', 'layers', 'general']),
]

export interface CartLine { id: string; color: string; size: string; quantity: number }
export const cartKey = (line: CartLine) => JSON.stringify([line.id, line.color, line.size])
export const lookup = (id: string) => products.find(item => item.id === id)
export const photos = (id: string) => import.meta.env.BASE_URL + 'media/' + id + '.webp'
const currency = new Intl.NumberFormat('el-GR', { style: 'currency', currency: 'EUR' })
export const money = (cents: number) => currency.format(cents / 100)
export const cartTotal = (lines: CartLine[]) => lines.reduce((total, line) => total + (lookup(line.id)?.price ?? 0) * line.quantity, 0)
export const disclaimer = 'Εκπαιδευτικό πρωτότυπο - δεν πραγματοποιούνται πραγματικές αγορές'
export const detailLink = (item: Product) => '#/product/' + item.id

export function recommend(activity: Activity, preference: Preference, budget: number) {
  const relevant = products.filter(item => item.activities.includes(activity) && item.price <= budget)
    .sort((a, b) => Number(b.preferences.includes(preference)) - Number(a.preferences.includes(preference)) || b.price - a.price)
  const selection: Product[] = []
  let remainder = budget
  for (const item of relevant) {
    if (item.price <= remainder && selection.length < 3 && !selection.some(match => match.category === item.category)) {
      selection.push(item)
      remainder -= item.price
    }
  }
  return selection
}