import {screen} from './lib/screen.ts'
import sample from './data/savitri.json' with {type:'json'}
export const family = sample
if (import.meta.main) console.log(JSON.stringify(screen(family), null, 2))
