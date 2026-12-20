const PLATFORM = {
  phone: '',
  wechat: 'Bin-Lin-zu'
}

Page({
  data: {
    platform: PLATFORM,
    phoneMasked: PLATFORM.phone
      ? PLATFORM.phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
      : ''
  },

  callPlatform() {
    wx.makePhoneCall({ phoneNumber: PLATFORM.phone })
  },

  copyPlatform() {
    wx.setClipboardData({
      data: PLATFORM.wechat,
      success: () => wx.showToast({ title: '微信号已复制', icon: 'none' })
    })
  },

  backToRole() {
    if (getCurrentPages().length > 1) {
      wx.navigateBack()
    } else {
      wx.redirectTo({ url: '/pages/role/role?force=1' })
    }
  }
})
