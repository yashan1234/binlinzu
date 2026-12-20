const data = require('../../utils/data.js')

const PLATFORM = {
  phone: '',
  wechat: 'Bin-Lin-zu'
}

const stationOptions = [{ label: '不限地铁站', station: '' }]
data.METRO_LINES.forEach(line => {
  line.stations.forEach(station => {
    stationOptions.push({ label: line.line + '·' + station, station })
  })
})

Page({
  data: {
    type: '',
    stationIndex: 0,
    stationShort: '',
    budgetIndex: 0,
    stationLabels: stationOptions.map(o => o.label),
    budgetLabels: data.BUDGETS.map(b => b.label),
    filtered: [],
    page: 1,
    hasMore: false,
    loading: true,
    loadingMore: false,
    showModal: false,
    platform: PLATFORM,
    platformPhoneMasked: PLATFORM.phone
      ? PLATFORM.phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2')
      : ''
  },

  onLoad() {
    this.load()
  },

  onPullDownRefresh() {
    this.load().then(() => wx.stopPullDownRefresh())
  },

  onReachBottom() {
    if (!data.cloudReady() || !this.data.hasMore || this.data.loadingMore) return
    this.loadMore()
  },

  queryParams(page) {
    return {
      type: this.data.type,
      station: stationOptions[this.data.stationIndex].station,
      budgetIndex: this.data.budgetIndex,
      page
    }
  },

  async load() {
    this.setData({ loading: true })
    if (!data.cloudReady()) {
      const station = stationOptions[this.data.stationIndex].station
      this.setData({
        filtered: data.applyFilters(data.SAMPLE, {
          type: this.data.type,
          station,
          budgetIndex: this.data.budgetIndex
        }),
        page: 1,
        hasMore: false,
        loading: false
      })
      return
    }
    const res = await data.fetchListingsPage(this.queryParams(1))
    if (!res.ok) {
      this.setData({ filtered: [], loading: false })
      wx.showToast({ title: res.error || '加载失败', icon: 'none' })
      return
    }
    this.setData({ filtered: res.list, page: 1, hasMore: res.hasMore, loading: false })
  },

  async loadMore() {
    this.setData({ loadingMore: true })
    const page = this.data.page + 1
    const res = await data.fetchListingsPage(this.queryParams(page))
    this.setData({ loadingMore: false })
    if (res.ok && res.list.length) {
      this.setData({
        filtered: this.data.filtered.concat(res.list),
        page,
        hasMore: res.hasMore
      })
    }
  },

  onType(e) {
    const t = e.currentTarget.dataset.type
    this.setData({ type: this.data.type === t ? '' : t })
    this.load()
  },

  onStation(e) {
    const i = Number(e.detail.value)
    this.setData({ stationIndex: i, stationShort: stationOptions[i].station })
    this.load()
  },

  onBudget(e) {
    this.setData({ budgetIndex: Number(e.detail.value) })
    this.load()
  },

  openDetail(e) {
    wx.navigateTo({ url: '/pages/detail/detail?id=' + e.currentTarget.dataset.id })
  },

  openModal() {
    this.setData({ showModal: true })
  },

  closeModal() {
    this.setData({ showModal: false })
  },

  noop() {},

  callPlatform() {
    wx.makePhoneCall({ phoneNumber: PLATFORM.phone })
  },

  copyPlatform() {
    wx.setClipboardData({
      data: PLATFORM.wechat,
      success: () => wx.showToast({ title: '微信号已复制', icon: 'none' })
    })
  }
})
