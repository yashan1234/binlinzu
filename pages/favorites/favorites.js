const data = require('../../utils/data.js')
const fav = require('../../utils/favorites.js')

Page({
  data: {
    list: [],
    loading: true
  },

  onShow() {
    this.load()
  },

  async load() {
    const ids = fav.getIds()
    if (!ids.length) {
      this.setData({ list: [], loading: false })
      return
    }
    if (!data.cloudReady()) {
      const list = ids.map(id => data.SAMPLE.find(item => item._id === id)).filter(Boolean)
      this.setData({ list, loading: false })
      return
    }
    const results = await Promise.all(ids.map(id => data.fetchListing(id)))
    this.setData({
      list: results.filter(r => r.ok).map(r => r.data),
      loading: false
    })
  },

  openDetail(e) {
    wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id })
  },

  goIndex() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
