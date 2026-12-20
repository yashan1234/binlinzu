const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

exports.main = async (event) => {
  const id = event.id
  if (!id || String(id).length > 32) {
    return { ok: false, error: 'id 缺失或超过 32 字符' }
  }
  const code = await cloud.openapi.wxacode.getUnlimited({
    scene: String(id),
    page: 'pages/detail/detail',
    checkPath: false,
    envVersion: event.envVersion || 'trial',
    width: 430
  })
  const upload = await cloud.uploadFile({
    cloudPath: `qrcode/${id}.png`,
    fileContent: code.buffer
  })
  await cloud.database().collection('listings').doc(id).update({
    data: { qrCode: upload.fileID }
  })
  return { ok: true, fileID: upload.fileID }
}
