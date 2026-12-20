const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

const CFG = {
  PER_MIN: 30,
  PER_DAY: 1000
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

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  if (!OPENID) return { ok: false, error: 'unauthorized' }
  if (await isBanned(OPENID)) return { ok: false, error: '访问异常，请稍后再试' }

  const id = typeof event.id === 'string' ? event.id.slice(0, 32) : ''
  if (!id) return { ok: false, error: '房源不存在或已下架' }

  const { min, day } = windows()
  if (await hitLimit(OPENID, 'detail', min, CFG.PER_MIN)) return rejectLimited(OPENID, 'detail')
  if (await hitLimit(OPENID, 'detail', day, CFG.PER_DAY)) return rejectLimited(OPENID, 'detail')

  let data = null
  try {
    const res = await db.collection('listings').doc(id).get()
    data = res.data
  } catch (e) {}

  try {
    await db.collection('access_log').add({
      data: { openid: OPENID, api: 'detail', param: { id }, ts: Date.now(), found: !!data }
    })
  } catch (e) {}

  if (!data) return { ok: false, error: '房源不存在或已下架' }
  return { ok: true, data }
}
