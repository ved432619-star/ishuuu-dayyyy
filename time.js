// Shift the instant to the Indian calendar and use UTC getters throughout.
function clock(now, config) {
  const {year,month,day,time,firstBirthday} = config
  const [hour,minute] = (time || "00:00").split(":").map(Number)
  const date = new Date(now + 330 * 60000)
  const y = date.getUTCFullYear()
  const thisDay = Date.UTC(y,month-1,day)
  const today = y >= firstBirthday && date >= thisDay && date < thisDay + 86400000
  const target = Math.max(firstBirthday, y + Number(date >= thisDay + 86400000))
  const remaining = Math.max(0,Math.ceil((Date.UTC(target,month-1,day)-date)/1000))
  const anniversary = n => Date.UTC(year,month-1+n,day,hour,minute)
  let months = (y-year)*12 + date.getUTCMonth()-month+1
  if (date < anniversary(months)) months--
  const split = s => [Math.floor(s/86400),Math.floor(s/3600)%24,Math.floor(s/60)%60,s%60]
  return {
    target, today, left:split(remaining),
    age:[Math.floor(months/12),months%12,...split(Math.floor((date-anniversary(months))/1000))],
    seconds:Math.floor((date-anniversary(0))/1000)
  }
}
if (typeof module !== "undefined") module.exports = clock
