const CLOUD_ENV = 'your-env-id'

App({
  globalData: {
    cloudReady: false
  },

  onLaunch() {
    if (CLOUD_ENV !== 'your-env-id' && wx.cloud) {
      try {
        wx.cloud.init({ env: CLOUD_ENV, traceUser: true })
        this.globalData.cloudReady = true
      } catch (e) {
        this.globalData.cloudReady = false
      }
    }
    this.rememberEntry()
    this.checkPrivacy()
  },

  rememberEntry() {
    try {
      const launch = wx.getLaunchOptionsSync()
      const query = launch.query || {}
      const pairs = Object.keys(query).map(k => k + '=' + encodeURIComponent(query[k]))
      this.globalData.entryPath = '/' + (launch.path || 'pages/role/role') +
        (pairs.length ? '?' + pairs.join('&') : '')
    } catch (e) {
      this.globalData.entryPath = '/pages/role/role'
    }
  },

  checkPrivacy() {
    if (wx.getStorageSync('privacy_agreed')) return
    if (wx.getPrivacySetting) {
      wx.getPrivacySetting({
        success: (res) => {
          if (!res.needAuthorization) {
            wx.setStorageSync('privacy_agreed', 1)
            return
          }
          this.requestPrivacy()
        },
        fail: () => this.requestPrivacy()
      })
    } else {
      this.requestPrivacy()
    }
  },

  requestPrivacy() {
    if (wx.requirePrivacyAuthorize) {
      wx.requirePrivacyAuthorize({
        success: () => wx.setStorageSync('privacy_agreed', 1),
        fail: () => wx.reLaunch({ url: '/pages/privacy/privacy' })
      })
    } else {
      this.customPrivacy()
    }
  },

  customPrivacy() {
    wx.showModal({
      title: '隐私保护提示',
      content: '滨邻租将获取你的微信 openid 与访问日志，仅用于安全风控（防爬与异常访问处置）；房源信息由平台人工整理并经房东授权展示。完整内容见「关于-隐私保护指引」。',
      confirmText: '同意',
      cancelText: '拒绝',
      success: (res) => {
        if (res.confirm) {
          wx.setStorageSync('privacy_agreed', 1)
        } else {
          wx.reLaunch({ url: '/pages/privacy/privacy' })
        }
      }
    })
  }
})
