const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

const CFG = {
  WINDOW_MIN: 5,
  DETAIL_MAX: 100,
  INC_ID_RUN: 10,
  NIGHT_MAX: 50,
  RETENTION_DAYS: 180
}

function shanghaiHour(ts) {
  return new Date(ts + 8 * 60 * 60 * 1000).getUTCHours()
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

function longestIncRun(logs) {
  const ids = logs
    .filter(l => l.api === 'detail' && l.param && l.param.id)
    .sort((a, b) => a.ts - b.ts)
    .map(l => l.param.id)
  let best = 0
  let run = 0
  for (let i = 0; i < ids.length; i++) {
    if (i > 0 && ids[i] > ids[i - 1]) {
      run += 1
    } else {
      run = 1
    }
    if (run > best) best = run
  }
  return best
}

exports.main = async () => {
  const now = Date.now()
  const since = now - CFG.WINDOW_MIN * 60 * 1000
  const res = await db.collection('access_log')
    .where({ ts: _.gte(since) })
    .limit(1000)
    .get()

  const stat = {}
  res.data.forEach(log => {
    if (!stat[log.openid]) stat[log.openid] = { detail: 0, list: 0, logs: [] }
    const s = stat[log.openid]
    s.logs.push(log)
    if (log.api === 'detail') s.detail += 1
    else s.list += 1
  })

  const alerts = []
  for (const openid of Object.keys(stat)) {
    const s = stat[openid]
    const reasons = []
    if (s.detail >= CFG.DETAIL_MAX) reasons.push('5 分钟内详情请求超限')
    if (longestIncRun(s.logs) >= CFG.INC_ID_RUN) reasons.push('连续递增遍历房源 id')
    if (reasons.length) {
      await applyBan(openid, reasons.join('；'))
      alerts.push({ openid, reasons, ts: now })
    }
  }

  const hour = shanghaiHour(now)
  if (hour >= 2 && hour < 5) {
    const dayStart = now - ((hour * 60 + new Date(now + 8 * 3600e3).getUTCMinutes()) * 60 * 1000)
    const nightRes = await db.collection('access_log')
      .where({ ts: _.gte(dayStart) })
      .limit(1000)
      .get()
    const nightStat = {}
    nightRes.data.forEach(l => {
      if (shanghaiHour(l.ts) >= 2 && shanghaiHour(l.ts) < 5) {
        nightStat[l.openid] = (nightStat[l.openid] || 0) + 1
      }
    })
    for (const openid of Object.keys(nightStat)) {
      if (nightStat[openid] > CFG.NIGHT_MAX) {
        const reasons = ['凌晨 2-5 点请求超限']
        await applyBan(openid, reasons.join('；'))
        alerts.push({ openid, reasons, ts: now })
      }
    }
  }

  try {
    await db.collection('access_log')
      .where({ ts: _.lt(now - CFG.RETENTION_DAYS * 864e5) })
      .remove()
  } catch (e) {}

  console.log('[monitor] scanned=%d alerts=%d', res.data.length, alerts.length)
  return { ok: true, scanned: res.data.length, alerts }
}
