export const rad = Math.PI / 180
export const year = 365
export const months = [0,31,59,90,120,151,181,212,243,273,304,334,365]
export const month = (day:number) => months.findIndex(next => next > day)
export const wrap = (day:number) => ((day % year) + year) % year
// A circular orbit, viewed from above the northern hemisphere. Day 171 is June 21.
export const phase = (day:number) => (day - 171) * Math.PI * 2 / year
export const dateAt = (angle:number) => wrap(171 + angle * year / (Math.PI * 2))
export const declination = (day:number, tilt:number) => Math.asin(Math.sin(tilt*rad) * Math.cos(phase(day))) / rad

export function sunlight(latitude:number, day:number, tilt:number) {
  const lat = latitude*rad
  const dec = declination(day,tilt)*rad
  const x = -Math.tan(lat)*Math.tan(dec)
  const hours = Math.acos(Math.min(1,Math.max(-1,x)))*24/Math.PI
  const noon = Math.max(0,90 - Math.abs(latitude - dec/rad))
  return {hours, noon}
}

export function duration(hours:number) {
  const minutes = Math.round(hours * 60)
  return Math.floor(minutes/60)+' 小時 '+(minutes%60)+' 分'
}
