// 總系統設定：所有法會內容都在這裡改，不用動畫面程式。
// 空字串 / null 的欄位不會顯示。2027 年資料確認後再填。
window.TEMPLE = {
  name: '境心殿無極道院',
  api: 'https://script.google.com/macros/s/AKfycbyAp1KnV2z6rtmhQRo0AN8DVGPPyE1CeswboYHRSLDD2uyl7mBGYbkE-da86bTBDedq/exec', // 空白＝預覽模式
  ceremonies: [
    {
      id: 'pudu', name: '中元普渡法會', icon: '🏮', year: '2027',
      sub: '慎終追遠，普施十方',
      period: '',   // 報名期間（待提供）
      date: '',     // 法會日期（待提供）
      open: true,
      items: [
        { id: 'zanpu', name: '贊普', price: 1500, unit: '桌',
          desc: '佈施無主之孤魂，供食供財，助孤魂脫惡獲福，廣積陰德。贊普物資全部捐贈。',
          fields: [{k:'who',label:'姓名／公司行號'},{k:'tables',label:'桌數',type:'number'}] },
        { id: 'jiapu', name: '報恩家普', price: 3000, unit: '桌',
          desc: '普渡歷代祖先，慎終追遠。',
          fields: [{k:'surname',label:'歷代祖先姓氏（例：鄧氏歷代祖先）'},{k:'yangshang',label:'陽上（例：陽上報恩人鄧發財）'},{k:'addr',label:'地址'}] },
        { id: 'jianba', name: '薦拔超渡', price: 3600, unit: '位',
          desc: '為歷代祖先、冤親、嬰靈、往生寵物及指定亡者誦經超薦、禮懺迴向。',
          fields: [{k:'name',label:'過往親人／好友姓名'},{k:'old',label:'改名前舊名（沒改名免填）',opt:1},{k:'time',label:'生時或歿時'},{k:'yangshang',label:'陽上'}] },
        { id: 'shezui', name: '赦罪法懺', price: 0, unit: '位',
          desc: '免費。',
          fields: [{k:'name',label:'姓名'},{k:'old',label:'改名前舊名',opt:1},{k:'birth',label:'生辰（國曆）'},{k:'addr',label:'地址'}] },
        { id: 'enqin', name: '恩親法懺', price: 8800, unit: '', limit: 21, offline: true,
          desc: '限 21 名，請電話聯絡報名。', fields: [] }
      ],
      donation: { label: '隨喜功德款（自由金額）' },
      contact: ''  // 聯絡電話（待提供）
    }
  ],
  // 之後的法會照此格式新增
  comingSoon: [
    { name: '禮斗祈安法會', icon: '🌟' },
    { name: '安太歲法會', icon: '🧧' },
    { name: '祭解點燈法會', icon: '🪔', url: 'https://leo1800527.github.io/jingxin-temple-registration/' }
  ]
};
