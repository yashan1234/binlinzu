const KEY = 'fav_ids'

function getIds() {
  return wx.getStorageSync(KEY) || []
}

function has(id) {
  return getIds().indexOf(id) !== -1
}

function toggle(id) {
  const ids = getIds()
  const i = ids.indexOf(id)
  if (i === -1) {
    ids.unshift(id)
  } else {
    ids.splice(i, 1)
  }
  wx.setStorageSync(KEY, ids)
  return i === -1
}

module.exports = { getIds, has, toggle }
