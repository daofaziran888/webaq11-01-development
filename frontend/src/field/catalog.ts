export interface Site {
  id: string
  name: string
  habitat: string
  route: string
  visit: string
  revision: string
}

export interface Waypoint {
  id: string
  name: string
  east: number
  north: number
  elevation: number
  note: string
}

export interface Dossier {
  site: string
  revision: string
  instructions: string
  tile: string
  checkpoints: Waypoint[]
  notices: { severity: string; text: string }[]
}

export interface TrackSample {
  metres: number
  elevation: number
}

function url(file: string): string {
  return `${import.meta.env.BASE_URL}field-data/${file}`
}

async function read<T>(file: string): Promise<T> {
  const response = await fetch(url(file))
  if (!response.ok) throw new Error(`资料暂不可读（${response.status}）`)
  return response.json() as Promise<T>
}

export const getSites = (): Promise<Site[]> => read('sites.json')
export const getDossier = (id: string): Promise<Dossier> => read(`${id}.json`)
export const getTrack = (id: string): Promise<TrackSample[]> => read(`${id}-track.json`)
export const getTile = (tile: string): string => url(tile)

export function routeSummary(samples: TrackSample[]) {
  const elevations = samples.map((sample) => sample.elevation)
  const gain = samples.reduce((sum, sample, index) => {
    const previous = samples[index - 1]
    return previous ? sum + Math.max(0, sample.elevation - previous.elevation) : sum
  }, 0)
  return {
    distance: samples.at(-1)?.metres ?? 0,
    low: elevations.length ? Math.min(...elevations) : 0,
    high: elevations.length ? Math.max(...elevations) : 0,
    gain: Math.round(gain),
  }
}
