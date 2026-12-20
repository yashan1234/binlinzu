const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

function isAdmin(openid) {
  const allow = (process.env.ADMIN_OPENIDS || '').split(',').map(s => s.trim())
  return !!openid && allow.indexOf(openid) !== -1
}

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  if (!isAdmin(OPENID)) return { ok: false, error: '仅管理端可用' }

  const id = event.id
  const data = event.listing
  if (!id || !data) return { ok: false, error: '缺少 id 或 listing' }
  await db.collection('listings').doc(id).update({ data })
  return { ok: true }
}
