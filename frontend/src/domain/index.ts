import * as plot from './plot'
import * as transect from './transect'
import * as species from './species'
import * as phenology from './phenology'
import * as soil_profile from './soil_profile'
import * as water_sample from './water_sample'
import * as canopy from './canopy'
import * as litter from './litter'
import * as camera_trap from './camera_trap'
import * as sound_rec from './sound_rec'
import * as climate_log from './climate_log'
import * as growth_ring from './growth_ring'
import * as insect_trap from './insect_trap'
import * as pollen from './pollen'
import * as mark_recap from './mark_recap'
import * as habitat from './habitat'
import * as remote_img from './remote_img'
import * as site_visit from './site_visit'

const DOMAINS = {
  plot,
  transect,
  species,
  phenology,
  soil_profile,
  water_sample,
  canopy,
  litter,
  camera_trap,
  sound_rec,
  climate_log,
  growth_ring,
  insect_trap,
  pollen,
  mark_recap,
  habitat,
  remote_img,
  site_visit,
}

export function domainFor(key: string) {
  const domain = DOMAINS[key as keyof typeof DOMAINS]
  if (!domain) throw new Error(`没有登记名为 ${key} 的本地领域模块`)
  return domain
}
