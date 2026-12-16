# 境心殿廟務系統 資料結構 v1.0（自建版，不使用 Firebase）

技術對應：Firestore→Google 試算表（每個 Collection 一個分頁）；Functions→Apps Script；Scheduler→時間觸發器；
Storage→Drive 資料夾；Auth→後台登入碼＋5 種角色；Hosting→GitHub Pages。

## 分頁（Collection）
| 分頁 | 主要欄位 |
|---|---|
| families | 家庭編號(F000001)、聯絡人、電話、地址、建立日、備註（鍵＝聯絡人＋電話） |
| members | 成員編號、家庭編號、姓名、性別、曆別、民國年、月、日、閏月、時辰、地址 |
| registrations | 報名編號、年度、法會ID、家庭編號、狀態、應繳、建立時間、Token |
| reg_items | 報名編號、成員編號/斗位/項目ID、數量、單價、欄位內容(JSON) |
| payments | 付款編號、報名編號、匯款人、日期、末5碼、金額、狀態(待確認/已付款/金額不符/需人工聯絡/已開立收據) |
| receipts | 收據編號(R202600001)、付款編號、金額、開立時間、PDF 連結 |
| ceremonies | 法會ID、名稱、年度、開放、開始日、結束日、說明、圖片 |
| items | 法會ID、項目ID、名稱、單價、名額、不限(Unlimited)、欄位定義、書文模板ID |
| templates | 模板ID、名稱、Drive 檔案ID、變數清單 |
| users | 姓名、登入碼雜湊、角色、啟用 |
| homepage_content | 區塊、內容（沿革、主祀、最新消息、聯絡資訊） |
| settings | 銀行、帳號、戶名、匯款資訊已確認 |
| sync_logs / system_logs | 時間、動作、人員、結果 |

## 角色
超級管理員（全部）／櫃台（報名、查詢）／會計（付款、收據）／書文組（書文輸出）／工作人員（唯讀）。

## 自動化
送出→建立家庭→建立報名→更新名額→（每10分鐘）同步分表→管理員確認付款→開立收據→批次書文。

## 分階段
1. 家庭庫＋首頁＋普渡報名（進行中）　2. 付款/收據/權限/Dashboard/搜尋
3. 禮斗　4. 書文模板與批次 PDF/Word　5. 點燈資料匯入（2027 點燈結束後）
