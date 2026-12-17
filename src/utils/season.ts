export type SeasonId = 'christmas' | 'default'

export const isChristmasSeason = (date: Date = new Date()): boolean => {

  const month = date.getMonth()
  return month === 10 || month === 11 || month === 0
}

export const getSeason = (date: Date = new Date()): SeasonId => (isChristmasSeason(date) ? 'christmas' : 'default')
