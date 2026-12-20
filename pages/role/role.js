Page({
  chooseRenter() {
    wx.setStorageSync('role', 'renter')
    wx.switchTab({ url: '/pages/index/index' })
  },

  chooseLandlord() {
    wx.setStorageSync('role', 'landlord')
    wx.navigateTo({ url: '/pages/landlord/landlord' })
  }
})
