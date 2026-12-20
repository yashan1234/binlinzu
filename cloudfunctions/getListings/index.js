const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

const CFG = {
  PAGE_SIZE: 10,
  MAX_PAGE: 50,
  PER_MIN: 60,
  PER_DAY: 3000,
  BUDGETS: [
    { min: 0, max: Infinity },
    { min: 0, max: 1500 },
    { min: 1500, max: 2500 },
    { min: 2500, max: 3500 },
    { min: 3500, max: 5000 },
    { min: 5000, max: Infinity }
  ]
}

function windows() {
  const iso = new Date().toISOString()
  return { min: iso.slice(0, 16), day: iso.slice(0, 10) }
}

async function isBanned(openid) {
  try {
    const res = await db.collection('bans').doc(openid).get()
    return !!(res.data && res.data.until > Date.now())
  } catch (e) {
    return false
  }
}

async function hitLimit(openid, api, win, cap) {
  const id = openid + ':' + api + ':' + win
  try {
    const res = await db.collection('rate_limit').doc(id).get()
    if (res.data && res.data.count >= cap) return true
    if (res.data) {
      await db.collection('rate_limit').doc(id).update({ data: { count: _.inc(1) } })
    } else {
      await db.collection('rate_limit').add({
        data: { _id: id, openid, api, count: 1, ts: Date.now() }
      })
    }
  } catch (e) {}
  return false
}

async function registerStrike(openid) {
  const { min } = windows()
  const id = openid + ':strike:' + min
  try {
    const res = await db.collection('rate_limit').doc(id).get()
    if (res.data) {
      await db.collection('rate_limit').doc(id).update({ data: { count: _.inc(1) } })
      return res.data.count + 1
    }
    await db.collection('rate_limit').add({
      data: { _id: id, openid, api: 'strike', count: 1, ts: Date.now() }
    })
  } catch (e) {}
  return 1
}

async function applyBan(openid, reason) {
  const since = Date.now() - 24 * 60 * 60 * 1000
  let minutes = 10
  try {
    const res = await db.collection('ban_log').where({ openid, ts: _.gte(since) }).count()
    if (res.total >= 3) minutes = 1440
  } catch (e) {}
  await db.collection('bans').doc(openid).set({
    data: { openid, until: Date.now() + minutes * 60 * 1000, reason, ts: Date.now() }
  })
  await db.collection('ban_log').add({ data: { openid, ts: Date.now(), minutes, reason } })
  await db.collection('alerts').add({
    data: { openid, reason, minutes, needReview: minutes >= 1440, ts: Date.now() }
  })
}

async function rejectLimited(openid, api) {
  const strikes = await registerStrike(openid)
  if (strikes >= 3) await applyBan(openid, api + ' 触发限流')
  return { ok: false, error: '访问过于频繁，请稍后再试' }
}

function summary(doc) {
  return {
    _id: doc._id,
    title: doc.title,
    community: doc.community,
    type: doc.type,
    rent: doc.rent,
    layout: doc.layout,
    area: doc.area,
    metro: doc.metro,
    tags: doc.tags,
    verified: !!doc.verified,
    authorized: !!doc.authorized,
    updatedAt: doc.updatedAt,
    thumb: (doc.images && doc.images[0]) || ''
  }
}

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  if (!OPENID) return { ok: false, error: 'unauthorized' }
  if (await isBanned(OPENID)) return { ok: false, error: '访问异常，请稍后再试' }

  const { min, day } = windows()
  if (await hitLimit(OPENID, 'list', min, CFG.PER_MIN)) return rejectLimited(OPENID, 'list')
  if (await hitLimit(OPENID, 'list', day, CFG.PER_DAY)) return rejectLimited(OPENID, 'list')

  const page = Math.max(1, Math.min(CFG.MAX_PAGE, parseInt(event.page, 10) || 1))
  const type = event.type === '整租' || event.type === '合租' ? event.type : ''
  const station = typeof event.station === 'string' ? event.station.slice(0, 20) : ''
  const budgetIndex = Math.max(0, Math.min(CFG.BUDGETS.length - 1, parseInt(event.budgetIndex, 10) || 0))
  const budget = CFG.BUDGETS[budgetIndex]

  const cond = {}
  if (type) cond.type = type
  if (station) cond['metro.station'] = station
  if (budget.min > 0 || budget.max !== Infinity) {
    cond.rent = _.gte(budget.min)
    if (budget.max !== Infinity) cond.rent = cond.rent.and(_.lte(budget.max))
  }

  const res = await db.collection('listings')
    .where(cond)
    .orderBy('updatedAt', 'desc')
    .skip((page - 1) * CFG.PAGE_SIZE)
    .limit(CFG.PAGE_SIZE)
    .get()

  try {
    await db.collection('access_log').add({
      data: { openid: OPENID, api: 'list', param: { type, station, budgetIndex, page }, ts: Date.now() }
    })
  } catch (e) {}

  const list = res.data.map(summary)
  return { ok: true, list, page, hasMore: list.length === CFG.PAGE_SIZE }
}
