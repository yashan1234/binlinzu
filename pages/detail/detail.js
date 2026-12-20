const data = require('../../utils/data.js')
const fav = require('../../utils/favorites.js')

Page({
  data: {
    item: null,
    isFav: false,
    loadFailed: false,
    maskedPhone: ''
  },

  onLoad(options) {
    this.id = options.id || decodeURIComponent(options.scene || '')
    this.load()
  },

  async load() {
    if (!this.id) {
      this.setData({ loadFailed: true })
      return
    }
    const res = await data.fetchListing(this.id)
    if (!res.ok) {
      this.setData({ loadFailed: true })
      wx.showToast({ title: res.error || '房源不存在或已下架', icon: 'none' })
      return
    }
    const item = res.data
    this.setData({
      item,
      isFav: fav.has(this.id),
      maskedPhone: (item.phone || '').replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
    })
  },

  onPreview(e) {
    wx.previewImage({
      current: e.currentTarget.dataset.src,
      urls: this.data.item.images
    })
  },

  ensureContactConsent(key, callback) {
    if (wx.getStorageSync(key)) {
      callback()
      return
    }
    wx.showModal({
      title: '使用提示',
      content: '请仅将联系方式用于租房联系，不得用于其他用途。继续即表示你已知悉。',
      confirmText: '继续',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          wx.setStorageSync(key, 1)
          callback()
        }
      }
    })
  },

  onCall() {
    if (!this.data.item.phone) return
    this.ensureContactConsent('contact_hint_call', () => {
      wx.makePhoneCall({ phoneNumber: this.data.item.phone })
    })
  },

  onCopyWechat() {
    this.ensureContactConsent('contact_hint_copy', () => {
      wx.setClipboardData({
        data: this.data.item.wechat,
        success: () => wx.showToast({ title: '微信号已复制', icon: 'none' })
      })
    })
  },

  onFav() {
    const added = fav.toggle(this.id)
    this.setData({ isFav: added })
    wx.showToast({ title: added ? '已收藏' : '已取消收藏', icon: 'none' })
  },

  goIndex() {
    wx.switchTab({ url: '/pages/index/index' })
  }
})
