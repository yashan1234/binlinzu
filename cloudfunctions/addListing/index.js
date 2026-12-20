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

  const data = event.listing
  if (!data || !data.title || !data.community) {
    return { ok: false, error: 'listing 字段不完整' }
  }
  const res = await db.collection('listings').add({ data })
  return { ok: true, id: res._id }
}
