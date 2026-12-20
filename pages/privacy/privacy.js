const FULL = '我们收集的信息：房东信息（经授权）包括姓氏、手机号（选填）、微信号、房产照片、身份证号（仅用于授权核实，不公开展示）；租客信息包括微信 openid（微信 SDK 自动获取）与小程序访问日志（接口调用记录）。租客无需登录、注册或填写任何表单；本地收藏仅存储在您的设备上，不会上传。使用目的：房东信息用于展示房源；openid 与访问日志仅用于安全风控（防爬虫、异常访问检测与处置），不用于其他目的。保存期限：房源下架后删除或匿名化房东信息；访问日志保存不超过 180 天。共享与公开：房东姓氏、微信、电话（如提供）、房产照片在小程序内公开展示，除此之外不向第三方提供。您的权利：可随时联系平台微信 Bin-Lin-zu 撤回授权或要求删除访问日志记录。'

Page({
  showFull() {
    wx.showModal({
      title: '隐私保护指引',
      content: FULL,
      showCancel: false,
      confirmText: '我知道了'
    })
  },

  agree() {
    wx.setStorageSync('privacy_agreed', 1)
    const app = getApp()
    wx.reLaunch({ url: (app.globalData && app.globalData.entryPath) || '/pages/role/role' })
  },

  exit() {
    wx.exitMiniProgram()
  }
})
