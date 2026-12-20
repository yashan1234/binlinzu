const SAMPLE = [
  {
    _id: 'l1',
    title: '缤纷北苑 朝南主卧 带阳台',
    community: '缤纷北苑',
    type: '合租',
    rent: 1600,
    payType: '押一付一',
    layout: '3室1厅',
    area: 22,
    floor: '5/6',
    orientation: '南',
    metro: { line: '1号线', station: '江陵路', distance: 700 },
    tags: ['近地铁', '拎包入住'],
    phone: '',
    wechat: 'wang-ayi-01',
    landlordName: '王阿姨',
    verified: true,
    authorized: true,
    images: [],
    desc: '拆迁安置小区，房东自住装修，家电齐全。室友为附近上班白领，作息规律。步行到江陵路地铁站约10分钟。',
    updatedAt: '2026-12-10T09:00:00.000Z'
  },
  {
    _id: 'l2',
    title: '滨兴东苑 整租两室 家电全',
    community: '滨兴东苑',
    type: '整租',
    rent: 3600,
    payType: '押一付三',
    layout: '2室1厅',
    area: 68,
    floor: '3/6',
    orientation: '南北',
    metro: { line: '1号线', station: '滨和路', distance: 500 },
    tags: ['近地铁', '南北通透', '可养猫'],
    phone: '',
    wechat: 'lai-shifu-02',
    landlordName: '来师傅',
    verified: true,
    authorized: true,
    images: [],
    desc: '房东自家拆迁房，首次出租，家具家电齐全。小区门口有菜场和公交，生活方便。',
    updatedAt: '2026-12-12T09:00:00.000Z'
  },
  {
    _id: 'l3',
    title: '联庄一区 单间 独立厨卫',
    community: '联庄一区',
    type: '合租',
    rent: 1300,
    payType: '押一付一',
    layout: '4室1厅',
    area: 18,
    floor: '2/6',
    orientation: '南',
    metro: { line: '4号线', station: '联庄', distance: 400 },
    tags: ['独立厨卫', '近地铁', '月付'],
    phone: '',
    wechat: 'chen-ayi-03',
    landlordName: '陈阿姨',
    verified: true,
    authorized: true,
    images: [],
    desc: '单间带独立卫生间和小厨房，适合一个人住。房东住同小区，维修响应快。',
    updatedAt: '2026-12-14T09:00:00.000Z'
  },
  {
    _id: 'l4',
    title: '西兴佳苑 整租一室 近地铁',
    community: '西兴佳苑',
    type: '整租',
    rent: 2600,
    payType: '押一付一',
    layout: '1室1厅',
    area: 45,
    floor: '8/11',
    orientation: '南',
    metro: { line: '1号线', station: '西兴', distance: 300 },
    tags: ['近地铁', '电梯房', '拎包入住'],
    phone: '',
    wechat: 'zhou-shifu-04',
    landlordName: '周师傅',
    verified: true,
    authorized: true,
    images: [],
    desc: '电梯小户型，采光好，楼下即地铁站。适合在物联网街、滨江园区上班的白领。',
    updatedAt: '2026-12-15T09:00:00.000Z'
  },
  {
    _id: 'l5',
    title: '天官社区 两室整租 老街旁',
    community: '天官社区',
    type: '整租',
    rent: 3200,
    payType: '押一付三',
    layout: '2室2厅',
    area: 75,
    floor: '4/6',
    orientation: '南北',
    metro: { line: '6号线', station: '长河', distance: 800 },
    tags: ['南北通透', '老街生活区'],
    phone: '',
    wechat: 'lai-ayi-05',
    landlordName: '来阿姨',
    verified: true,
    authorized: true,
    images: [],
    desc: '长河老街旁安置小区，生活气息浓，菜场超市齐全。房东诚心出租，价格可小谈。',
    updatedAt: '2026-12-16T09:00:00.000Z'
  },
  {
    _id: 'l6',
    title: '江陵路小区 合租次卧 女生优先',
    community: '江陵路小区',
    type: '合租',
    rent: 1200,
    payType: '押一付一',
    layout: '3室1厅',
    area: 15,
    floor: '6/6',
    orientation: '北',
    metro: { line: '1号线', station: '江陵路', distance: 200 },
    tags: ['近地铁', '月付', '女生优先'],
    phone: '',
    wechat: 'sun-ayi-06',
    landlordName: '孙阿姨',
    verified: true,
    authorized: true,
    images: [],
    desc: '次卧出租，公共区域干净，现有室友均为女生。地铁口步行3分钟。',
    updatedAt: '2026-12-17T09:00:00.000Z'
  },
  {
    _id: 'l7',
    title: '缤纷南苑 三室整租 适合合租',
    community: '缤纷南苑',
    type: '整租',
    rent: 4500,
    payType: '押一付三',
    layout: '3室1厅',
    area: 89,
    floor: '10/18',
    orientation: '南',
    metro: { line: '6号线', station: '星民', distance: 600 },
    tags: ['电梯房', '适合朋友合租', '家电全'],
    phone: '',
    wechat: 'wang-shifu-07',
    landlordName: '王师傅',
    verified: true,
    authorized: true,
    images: [],
    desc: '三室电梯房，适合两三位朋友合租分摊。小区安静，物业负责。',
    updatedAt: '2026-12-18T09:00:00.000Z'
  },
  {
    _id: 'l8',
    title: '联庄二区 主卧独卫 近网易',
    community: '联庄二区',
    type: '合租',
    rent: 1900,
    payType: '押一付一',
    layout: '4室2厅',
    area: 25,
    floor: '7/11',
    orientation: '南',
    metro: { line: '4号线', station: '联庄', distance: 500 },
    tags: ['独立卫生间', '近园区', '电梯房'],
    phone: '',
    wechat: 'chen-shifu-08',
    landlordName: '陈师傅',
    verified: true,
    authorized: true,
    images: [],
    desc: '主卧带独立卫生间，离网易、阿里滨江园区通勤方便。房东好说话，事少。',
    updatedAt: '2026-12-18T12:00:00.000Z'
  }
]

const METRO_LINES = [
  { line: '1号线', stations: ['江陵路', '滨和路', '西兴', '滨康路'] },
  { line: '4号线', stations: ['联庄', '水澄桥', '中医药大学'] },
  { line: '6号线', stations: ['江汉路', '长河', '建业路', '诚业路', '伟业路', '杨家墩', '星民', '奥体中心'] }
]

const BUDGETS = [
  { label: '预算不限', min: 0, max: Infinity },
  { label: '1500以下', min: 0, max: 1500 },
  { label: '1500-2500', min: 1500, max: 2500 },
  { label: '2500-3500', min: 2500, max: 3500 },
  { label: '3500-5000', min: 3500, max: 5000 },
  { label: '5000以上', min: 5000, max: Infinity }
]

function cloudReady() {
  const app = getApp()
  return !!(app && app.globalData && app.globalData.cloudReady)
}

async function fetchListingsPage(params) {
  if (!cloudReady()) return { ok: false, error: '云环境未配置' }
  try {
    const res = await wx.cloud.callFunction({ name: 'getListings', data: params })
    return res.result
  } catch (e) {
    return { ok: false, error: '网络异常，请稍后再试' }
  }
}

async function fetchListing(id) {
  if (!cloudReady()) {
    const item = SAMPLE.find(item => item._id === id)
    return item ? { ok: true, data: item } : { ok: false, error: '房源不存在或已下架' }
  }
  try {
    const res = await wx.cloud.callFunction({ name: 'getListing', data: { id } })
    return res.result
  } catch (e) {
    return { ok: false, error: '网络异常，请稍后再试' }
  }
}

function applyFilters(list, filters) {
  const budget = BUDGETS[filters.budgetIndex] || BUDGETS[0]
  return list.filter(item => {
    if (filters.type && item.type !== filters.type) return false
    if (filters.station && item.metro.station !== filters.station) return false
    if (item.rent < budget.min || item.rent > budget.max) return false
    return true
  })
}

module.exports = { SAMPLE, METRO_LINES, BUDGETS, cloudReady, fetchListingsPage, fetchListing, applyFilters }
