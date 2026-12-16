var SS_ID='1YcuqW8K94TZG1uL5_PmxMCPvcivsN0DcXhpwZBRjJyU';
var TAB={C:'法會',I:'項目',F:'家庭',M:'成員',R:'報名',RI:'報名項目',P:'付款',RC:'收據',U:'後台帳號',H:'首頁內容',L:'系統記錄',S:'設定',D:'書文模板'};
var HEAD={
 C:['法會ID','名稱','年度','開放','法會日期','報名期間','聯絡電話','說明','開始日','結束日'],
 I:['法會ID','項目ID','名稱','單價','單位','名額','說明','欄位','線下','分組'],
 F:['家庭編號','聯絡人','電話','地址','建立日','備註'],
 M:['成員編號','家庭編號','姓名','性別','曆別','民國年','月','日','閏月','時辰','地址'],
 R:['報名編號','年度','法會ID','家庭編號','聯絡人','電話','地址','報名狀態','付款狀態','應繳','隨喜','已收金額','建立時間','Token','備註'],
 RI:['報名編號','序號','項目ID','項目名稱','數量','單價','小計','內容'],
 P:['付款編號','報名編號','匯款人','匯款日期','末5碼','備註','實收金額','狀態','確認人','確認時間'],
 RC:['收據編號','付款編號','報名編號','抬頭','金額','開立人','開立時間','明細'],
 U:['姓名','登入碼','角色','啟用'],
 H:['區塊','內容'],
 L:['時間','人員','動作','內容'],
 S:['項目','值'],
 D:['模板ID','名稱','適用項目','內容','啟用']};
var TEXTCOL={F:[3],R:[6],P:[5],M:[],C:[7]};
var ROLES=['超級管理員','櫃台','會計','書文組','工作人員'];
var PAYST=['待確認','已付款','金額不符','需人工聯絡','已開立收據'];
function ss_(){return SpreadsheetApp.openById(SS_ID)}
function sh_(k){return ss_().getSheetByName(TAB[k])}
function json_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)}
function rows_(k){var sh=sh_(k),v=sh.getDataRange().getValues(),h=v.shift();return v.map(function(r,i){var o={_row:i+2};h.forEach(function(x,j){o[x]=r[j]});return o}).filter(function(o){return HEAD[k].some(function(x){return o[x]!==''&&o[x]!=null})})}
function tz_(d,f){return Utilities.formatDate(new Date(d),'Asia/Taipei',f)}
function now_(){return new Date()}
function setting_(){var o={};rows_('S').forEach(function(r){o[r['項目']]=String(r['值']==null?'':r['值'])});return o}
function safe_(v,n){v=String(v==null?'':v).slice(0,n||300);return /^[=+\-@]/.test(v)?"'"+v:v}
function log_(who,act,txt){try{sh_('L').appendRow([now_(),who,act,String(txt||'').slice(0,500)])}catch(e){}}
function doGet(e){var p=(e&&e.parameter)||{};if(p.api==='config')return json_(config_());return json_({ok:true,service:'jingxin-master',v:2})}
function doPost(e){
  var d;try{d=JSON.parse(e.postData.contents)}catch(x){return json_({ok:false,msg:'格式錯誤'})}
  try{
    if(d.fn==='submit')return json_(submit_(d.d));
    if(String(d.fn).indexOf('admin_')===0)return json_(admin_(d));
  }catch(x){return json_({ok:false,msg:String(x.message||x)})}
  return json_({ok:false,msg:'未知功能'});
}
function dateOk_(v,end){if(v===''||v==null)return true;var d=v instanceof Date?v:new Date(String(v).replace(/\//g,'-'));if(isNaN(d))return true;var t=now_();d=new Date(d.getFullYear(),d.getMonth(),d.getDate()+(end?1:0));return end?t<d:t>=d}
function isOpen_(c){return c['開放']==='是'&&dateOk_(c['開始日'],false)&&dateOk_(c['結束日'],true)}
function used_(){
  var reg={};rows_('R').forEach(function(r){if(r['報名狀態']==='有效')reg[r['報名編號']]=r['法會ID']});
  var m={};rows_('RI').forEach(function(r){if(reg[r['報名編號']])m[r['項目ID']]=(m[r['項目ID']]||0)+(Number(r['數量'])||0)});return m}
function config_(){
  var S=setting_(),items=rows_('I'),u=used_(),H={};
  rows_('H').forEach(function(r){if(String(r['內容']).trim())H[r['區塊']]=String(r['內容'])});
  var cs=rows_('C').map(function(c){var open=isOpen_(c);
    var o={id:c['法會ID'],name:c['名稱'],year:c['年度'],date:c['法會日期'],period:c['報名期間'],contact:String(c['聯絡電話']||''),sub:c['說明'],open:open,items:[]};
    if(open)o.items=items.filter(function(i){return i['法會ID']===c['法會ID']}).map(function(i){var lim=i['名額']===''||i['名額']==null?null:Number(i['名額']);
      return {id:i['項目ID'],name:i['名稱'],price:Number(i['單價'])||0,unit:i['單位'],desc:i['說明'],offline:i['線下']==='是',group:String(i['分組']||''),na:String(i['單價']).trim()==='',limit:lim,left:lim===null?null:Math.max(0,lim-(u[i['項目ID']]||0)),fields:JSON.parse(i['欄位']||'[]')}});
    return o});
  var live=S['匯款資訊已確認']==='是'&&S['帳號'];
  return {ok:true,live:!!live,ceremonies:cs,home:H,bank:live?{bank:S['銀行'],branch:S['分行'],acct:S['帳號'],name:S['戶名']}:null};
}
function seq_(prefix,k,col){var n=0;rows_(k).forEach(function(r){var v=String(r[col]);if(v.indexOf(prefix)===0){var x=parseInt(v.slice(prefix.length),10);if(x>n)n=x}});return n+1}
function pad_(n,w){var s=String(n);while(s.length<w)s='0'+s;return s}
function submit_(d){
  var lock=LockService.getScriptLock();lock.waitLock(25000);
  try{
    var tok=String(d.token||'');if(!tok)return {ok:false,msg:'缺少識別碼'};
    if(rows_('R').some(function(r){return r['Token']===tok}))return {ok:true,dup:true};
    var C=rows_('C').filter(function(x){return x['法會ID']===d.cid})[0];
    if(!C||!isOpen_(C))return {ok:false,msg:'此法會目前未開放報名'};
    var b=d.basic||{},name=safe_(b.name,40),phone=String(b.phone||'').replace(/[^0-9+]/g,'').slice(0,20);
    if(!name||phone.length<8)return {ok:false,msg:'請填寫姓名與正確的聯絡電話'};
    var items=rows_('I').filter(function(i){return i['法會ID']===C['法會ID']}),u=used_(),total=0,lines=[];
    (d.items||[]).forEach(function(q){
      var it=items.filter(function(i){return i['項目ID']===q.id})[0];if(!it||it['線下']==='是')return;
      var fields=JSON.parse(it['欄位']||'[]'),tf=fields.some(function(f){return f.k==='tables'}),price=Number(it['單價'])||0;
      if(String(it['分組']||'')&&String(it['單價']).trim()==='')return;
      (q.recs||[]).slice(0,60).forEach(function(r){var o={};fields.forEach(function(f){o[f.k]=safe_(r[f.k]);if(f.opts&&o[f.k]&&f.opts.indexOf(o[f.k])<0)o[f.k]=''});
        var n=tf?Math.max(0,Math.min(999,Math.floor(Number(r.tables)||0))):1;if(!n)return;lines.push({it:it,n:n,price:price,o:o})});
    });
    var need={};lines.forEach(function(l){need[l.it['項目ID']]=(need[l.it['項目ID']]||0)+l.n});
    Object.keys(need).forEach(function(id){var it=items.filter(function(i){return i['項目ID']===id})[0];
      if(it['名額']!==''&&it['名額']!=null&&(u[id]||0)+need[id]>Number(it['名額']))throw new Error(it['名稱']+'名額不足')});
    lines.forEach(function(l){total+=l.n*l.price});
    var don=Math.max(0,Math.min(10000000,Math.floor(Number(d.donation)||0)));
    if(!lines.length&&!don)return {ok:false,msg:'尚未選擇項目'};
    var addr=safe_(b.addr,200),fam=rows_('F').filter(function(f){return String(f['電話'])===phone&&f['聯絡人']===name})[0],fid;
    if(fam)fid=fam['家庭編號'];else{fid='F'+pad_(seq_('F','F','家庭編號'),6);sh_('F').appendRow([fid,name,"'"+phone,addr,now_(),'']);}
    var rno='M'+tz_(now_(),'yyMMddHHmmss')+Math.floor(Math.random()*900+100),p=d.pay||{};
    sh_('R').appendRow([rno,String(C['年度']),C['法會ID'],fid,name,"'"+phone,addr,'有效','待確認',total,don,0,now_(),tok,'']);
    lines.forEach(function(l,i){sh_('RI').appendRow([rno,i+1,l.it['項目ID'],l.it['名稱'],l.n,l.price,l.n*l.price,JSON.stringify(l.o)])});
    lines.forEach(function(l){var o=l.o;if(o.name&&o.cal&&o.y){var ex=rows_('M').some(function(m){return m['家庭編號']===fid&&m['姓名']===o.name&&String(m['民國年'])===String(o.y)&&String(m['月'])===String(o.m)&&String(m['日'])===String(o.d)});if(!ex)sh_('M').appendRow(['M'+pad_(seq_('M','M','成員編號'),6),fid,o.name,'',o.cal,o.y,o.m,o.d,'',o.time||'',o.addr||addr])}});
    sh_('P').appendRow(['P'+rno.slice(1),rno,safe_(p.payer,40),safe_(p.date,30),"'"+safe_(p.last5,10),safe_(p.memo),'','待確認','','']);
    log_('信眾','報名',rno+' '+fid);
    return {ok:true,total:total+don};
  }finally{lock.releaseLock()}
}
function role_(r){return r==='管理員'?'超級管理員':r}
var CAN={view:ROLES,pay:['超級管理員','會計','櫃台'],receipt:['超級管理員','會計'],cancel:['超級管理員'],admin:['超級管理員'],exp:['超級管理員','會計','書文組','櫃台'],doc:['超級管理員','書文組']};
function admin_(d){
  var who=rows_('U').filter(function(a){return a['啟用']==='是'&&String(a['登入碼'])!==''&&String(a['登入碼'])===String(d.code)})[0];
  if(!who)return {ok:false,msg:'登入碼錯誤',auth:false};
  var role=role_(who['角色']);if(ROLES.indexOf(role)<0)return {ok:false,msg:'角色設定錯誤'};
  return adminDo_({name:who['姓名'],role:role},d);
}
function can_(w,k){return CAN[k].indexOf(w.role)>=0}
function lines_(rno,map){return (map[rno]||[]).map(function(x){var c={};try{c=JSON.parse(x['內容'])}catch(e){}return {id:x['項目ID'],name:x['項目名稱'],n:x['數量'],price:x['單價'],sub:x['小計'],c:c}})}

function esc_(v){return String(v==null?'':v).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function docVars_(rec,ctx){
  var b=rec.cal?(rec.cal+' 民國'+(rec.y||'')+'年'+(rec.m||'')+'月'+(rec.d||'')+'日'):(rec.birth||'');
  return {'姓名':rec.name||rec.who||'','姓氏':rec.surname||'','陽上':rec.yangshang||'','地址':rec.addr||ctx.addr||'','出生年月日':b,'時辰':rec.time||'','舊名':rec.old||'',
    '家庭編號':ctx.fid,'法會名稱':ctx.cname,'斗位名稱':ctx.item,'項目名稱':ctx.item,'年度':ctx.year,'報名編號':ctx.no,'聯絡人':ctx.contact,'電話':ctx.phone,'日期':tz_(now_(),'yyyy/MM/dd')};
}
function docRecs_(d){
  var R={},C={};rows_('R').forEach(function(r){R[r['報名編號']]=r});rows_('C').forEach(function(c){C[c['法會ID']]=c});
  var want=d.keys?d.keys.reduce(function(o,k){o[k]=1;return o},{}):null,okp=d.all?null:['已付款','已開立收據'],out=[];
  rows_('RI').forEach(function(x){var r=R[x['報名編號']];if(!r||r['報名狀態']!=='有效')return;
    if(d.cid&&r['法會ID']!==d.cid)return;if(d.item&&x['項目ID']!==d.item)return;if(okp&&okp.indexOf(r['付款狀態'])<0)return;
    var key=x['報名編號']+'|'+x['序號'];if(want&&!want[key])return;
    var rec={};try{rec=JSON.parse(x['內容'])}catch(e){}
    var n=Number(x['數量'])||1,tables=rec.tables!==undefined;
    out.push({key:key,no:x['報名編號'],itemId:x['項目ID'],cid:r['法會ID'],pst:r['付款狀態'],
      vars:docVars_(rec,{addr:r['地址'],fid:r['家庭編號'],cname:(C[r['法會ID']]||{})['名稱']||'',item:x['項目名稱'],year:r['年度'],no:r['報名編號'],contact:r['聯絡人'],phone:String(r['電話'])})});
  });
  return out.slice(0,1000);
}
function docRender_(tpl,recs,word){
  var pages=recs.map(function(r){var t=esc_(tpl['內容']).replace(/\{\{([^}]+)\}\}/g,function(m,k){return esc_(r.vars[k.trim()]||'')}).replace(/\n/g,'<br>');
    return '<div style="page-break-after:always;padding:60px 50px;font-family:serif;font-size:22px;line-height:2;text-align:center">'+t+'</div>'}).join('');
  return '<html><head><meta charset="utf-8"></head><body>'+pages+'</body></html>';
}
function syncReports(){
  var s=SpreadsheetApp.openById(SS_ID),R={};rows_('R').forEach(function(r){R[r['報名編號']]=r});
  rows_('C').forEach(function(c){
    var name='報表_'+String(c['名稱']).slice(0,40),sh=s.getSheetByName(name)||s.insertSheet(name),keys={},rows=[];
    rows_('RI').forEach(function(x){var r=R[x['報名編號']];if(!r||r['法會ID']!==c['法會ID']||r['報名狀態']!=='有效')return;
      var rec={};try{rec=JSON.parse(x['內容'])}catch(e){}keys[Object.keys(rec).join()]=1;
      rows.push([x['報名編號'],r['家庭編號'],r['聯絡人'],"'"+r['電話'],r['付款狀態'],x['項目名稱'],x['數量'],x['小計'],Object.keys(rec).map(function(k){return rec[k]}).filter(String).join(' / ')])});
    var head=['報名編號','家庭編號','聯絡人','電話','付款狀態','項目','數量','小計','內容'];
    sh.clear();sh.getRange(1,1,1,head.length).setValues([head]).setFontWeight('bold').setBackground('#f3e6c0');sh.setFrozenRows(1);
    if(rows.length)sh.getRange(2,1,rows.length,head.length).setValues(rows);
    sh.getRange(1,11).setValue('最後同步：'+tz_(now_(),'yyyy/MM/dd HH:mm'));
  });
}
function installTrigger(){
  ScriptApp.getProjectTriggers().forEach(function(t){if(t.getHandlerFunction()==='syncReports')ScriptApp.deleteTrigger(t)});
  ScriptApp.newTrigger('syncReports').timeBased().everyMinutes(10).create();
}
function adminDo_(w,d){
  var f=d.fn;
  if(f==='admin_login')return {ok:true,name:w.name,role:w.role,perms:Object.keys(CAN).filter(function(k){return can_(w,k)})};
  if(f==='admin_list'){
    var RI={};rows_('RI').forEach(function(x){(RI[x['報名編號']]=RI[x['報名編號']]||[]).push(x)});
    var P={};rows_('P').forEach(function(x){P[x['報名編號']]=x});
    var q=String(d.q||'').trim().toLowerCase(),FAM={};rows_('R').forEach(function(r){FAM[r['家庭編號']]=(FAM[r['家庭編號']]||0)+1});
    var L=rows_('R').filter(function(r){
      if(d.cid&&r['法會ID']!==d.cid)return false;if(d.pst&&r['付款狀態']!==d.pst)return false;
      if(!q)return true;var p=P[r['報名編號']]||{};
      return [r['報名編號'],r['家庭編號'],r['聯絡人'],r['電話'],r['地址'],p['匯款人'],p['末5碼']].some(function(v){return String(v).toLowerCase().indexOf(q)>=0})
    }).sort(function(a,b){return new Date(b['建立時間'])-new Date(a['建立時間'])}).slice(0,300).map(function(r){var p=P[r['報名編號']]||{};
      return {no:r['報名編號'],cid:r['法會ID'],fid:r['家庭編號'],fn:FAM[r['家庭編號']],t:tz_(r['建立時間'],'MM/dd HH:mm'),st:r['報名狀態'],pst:r['付款狀態'],name:r['聯絡人'],phone:String(r['電話']),addr:r['地址'],due:Number(r['應繳'])+Number(r['隨喜']),don:r['隨喜'],got:r['已收金額'],lines:lines_(r['報名編號'],RI),payer:p['匯款人'],pdate:p['匯款日期'],last5:String(p['末5碼']),memo:p['備註'],by:p['確認人']}});
    return {ok:true,list:L,ceremonies:rows_('C').map(function(c){return {id:c['法會ID'],name:c['名稱'],open:c['開放'],date:c['法會日期'],period:c['報名期間'],contact:String(c['聯絡電話']),start:c['開始日']instanceof Date?tz_(c['開始日'],'yyyy/MM/dd'):c['開始日'],end:c['結束日']instanceof Date?tz_(c['結束日'],'yyyy/MM/dd'):c['結束日']}})};
  }
  if(f==='admin_dashboard'){
    var today=tz_(now_(),'yyyy-MM-dd'),R=rows_('R'),Pm=rows_('P'),C=rows_('C'),u=used_(),it=rows_('I');
    var o={today:0,pending:0,todayPaid:0,per:[],left:[],recent:[],recentPay:[]};
    R.forEach(function(r){if(r['報名狀態']!=='有效')return;if(tz_(r['建立時間'],'yyyy-MM-dd')===today)o.today++;if(r['付款狀態']==='待確認')o.pending++});
    Pm.forEach(function(p){if(p['確認時間']&&tz_(p['確認時間'],'yyyy-MM-dd')===today)o.todayPaid+=Number(p['實收金額'])||0});
    C.forEach(function(c){var rs=R.filter(function(r){return r['法會ID']===c['法會ID']&&r['報名狀態']==='有效'});o.per.push({name:c['名稱'],n:rs.length,due:rs.reduce(function(a,r){return a+Number(r['應繳'])+Number(r['隨喜'])},0),got:rs.reduce(function(a,r){return a+Number(r['已收金額'])},0)})});
    it.forEach(function(i){if(i['名額']!==''&&i['名額']!=null)o.left.push({name:i['名稱'],left:Number(i['名額'])-(u[i['項目ID']]||0),total:Number(i['名額'])})});
    o.recent=R.sort(function(a,b){return new Date(b['建立時間'])-new Date(a['建立時間'])}).slice(0,8).map(function(r){return {t:tz_(r['建立時間'],'MM/dd HH:mm'),name:r['聯絡人'],due:Number(r['應繳'])+Number(r['隨喜']),pst:r['付款狀態']}});
    o.recentPay=Pm.filter(function(p){return p['確認時間']}).sort(function(a,b){return new Date(b['確認時間'])-new Date(a['確認時間'])}).slice(0,8).map(function(p){return {t:tz_(p['確認時間'],'MM/dd HH:mm'),no:p['報名編號'],amt:p['實收金額'],st:p['狀態'],by:p['確認人']}});
    return {ok:true,d:o};
  }
  if(f==='admin_family'){
    var R2=rows_('R').filter(function(r){return r['家庭編號']===d.fid}).map(function(r){return {no:r['報名編號'],year:r['年度'],cid:r['法會ID'],st:r['報名狀態'],pst:r['付款狀態'],due:Number(r['應繳'])+Number(r['隨喜'])}});
    var fam=rows_('F').filter(function(x){return x['家庭編號']===d.fid})[0];return {ok:true,family:fam?{id:fam['家庭編號'],name:fam['聯絡人'],phone:String(fam['電話']),addr:fam['地址']}:null,regs:R2};
  }
  if(f==='admin_pay'){
    if(!can_(w,'pay'))return {ok:false,msg:'沒有權限'};
    var st=d.st;if(PAYST.indexOf(st)<0||st==='已開立收據')return {ok:false,msg:'狀態不正確'};
    if(w.role==='櫃台'&&['待確認','需人工聯絡'].indexOf(st)<0)return {ok:false,msg:'櫃台只能設為待確認或需人工聯絡'};
    var lock=LockService.getScriptLock();lock.waitLock(20000);try{
      var r=rows_('R').filter(function(x){return x['報名編號']===d.no})[0],p=rows_('P').filter(function(x){return x['報名編號']===d.no})[0];
      if(!r||!p)return {ok:false,msg:'找不到'};if(r['付款狀態']==='已開立收據')return {ok:false,msg:'已開立收據，不能更改付款狀態'};
      var due=Number(r['應繳'])+Number(r['隨喜']),amt=d.amt===''||d.amt==null?null:Number(d.amt),warn='';
      if(st==='已付款'){if(amt===null||isNaN(amt))amt=due;if(amt!==due){st='金額不符';warn='實收金額與應繳（'+due+'）不符，已標為「金額不符」'}}
      var sp=sh_('P'),sr=sh_('R');
      if(amt!==null&&!isNaN(amt))sp.getRange(p._row,7).setValue(amt);
      sp.getRange(p._row,8).setValue(st);sp.getRange(p._row,9).setValue(w.name);sp.getRange(p._row,10).setValue(now_());
      sr.getRange(r._row,9).setValue(st);if(amt!==null&&!isNaN(amt))sr.getRange(r._row,12).setValue(amt);
      log_(w.name,'付款狀態',d.no+' → '+st+(amt!=null?' '+amt:''));return {ok:true,st:st,warn:warn};
    }finally{lock.releaseLock()}
  }
  if(f==='admin_cancel'){
    if(!can_(w,'cancel'))return {ok:false,msg:'需要超級管理員'};
    var r2=rows_('R').filter(function(x){return x['報名編號']===d.no})[0];if(!r2)return {ok:false,msg:'找不到'};
    sh_('R').getRange(r2._row,8).setValue(d.undo?'有效':'已取消');log_(w.name,d.undo?'恢復報名':'取消報名',d.no);return {ok:true};
  }
  if(f==='admin_receipt'){
    if(!can_(w,'receipt'))return {ok:false,msg:'沒有權限'};
    var lock2=LockService.getScriptLock();lock2.waitLock(20000);try{
      var r3=rows_('R').filter(function(x){return x['報名編號']===d.no})[0];if(!r3)return {ok:false,msg:'找不到'};
      var ex=rows_('RC').filter(function(x){return x['報名編號']===d.no})[0];if(ex)return {ok:true,rno:ex['收據編號'],existed:true};
      if(r3['付款狀態']!=='已付款')return {ok:false,msg:'需先確認「已付款」才能開立收據'};
      var p3=rows_('P').filter(function(x){return x['報名編號']===d.no})[0],yr=String(new Date().getFullYear()),rno='R'+yr+pad_(seq_('R'+yr,'RC','收據編號'),5);
      var RIs=rows_('RI').filter(function(x){return x['報名編號']===d.no}).map(function(x){return x['項目名稱']+' ×'+x['數量']+' $'+x['小計']}).join('；')+(Number(r3['隨喜'])?'；隨喜功德款 $'+r3['隨喜']:'');
      sh_('RC').appendRow([rno,p3['付款編號'],d.no,safe_(d.title||r3['聯絡人'],60),Number(p3['實收金額']),w.name,now_(),RIs]);
      sh_('P').getRange(p3._row,8).setValue('已開立收據');sh_('R').getRange(r3._row,9).setValue('已開立收據');
      log_(w.name,'開立收據',rno+' '+d.no);return {ok:true,rno:rno};
    }finally{lock2.releaseLock()}
  }
  if(f==='admin_receipt_pdf'){
    if(!can_(w,'receipt'))return {ok:false,msg:'沒有權限'};
    var rc=rows_('RC').filter(function(x){return x['收據編號']===d.rno||x['報名編號']===d.no})[0];if(!rc)return {ok:false,msg:'找不到收據'};
    var html='<html><body style="font-family:sans-serif;padding:40px"><h2 style="text-align:center">境心殿無極道院　收據</h2><p>收據編號：'+rc['收據編號']+'</p><p>開立日期：'+tz_(rc['開立時間'],'yyyy/MM/dd')+'</p><p>茲收到：'+rc['抬頭']+'</p><p>金額：新台幣 '+Number(rc['金額']).toLocaleString()+' 元</p><p>項目：'+rc['明細']+'</p><p style="margin-top:60px">經辦：'+rc['開立人']+'</p></body></html>';
    var pdf=Utilities.newBlob(html,'text/html','r.html').getAs('application/pdf');
    return {ok:true,name:rc['收據編號']+'.pdf',b64:Utilities.base64Encode(pdf.getBytes())};
  }
  if(f==='admin_sync'){if(!can_(w,'admin'))return {ok:false,msg:'需要超級管理員'};syncReports();log_(w.name,'同步報表','');return {ok:true}}
  if(f==='admin_doc_tpl'){if(!can_(w,'doc'))return {ok:false,msg:'沒有權限'};
    return {ok:true,tpls:rows_('D').map(function(t){return {id:t['模板ID'],name:t['名稱'],items:t['適用項目'],content:t['內容'],on:t['啟用']}}),items:rows_('I').filter(function(i){return i['線下']!=='是'}).map(function(i){return {cid:i['法會ID'],id:i['項目ID'],name:i['名稱']}})}}
  if(f==='admin_doc_tpl_save'){if(!can_(w,'doc'))return {ok:false,msg:'沒有權限'};
    var id=String(d.id||'').replace(/[^A-Za-z0-9_]/g,'').slice(0,30)||('T'+Date.now()),ex=rows_('D').filter(function(t){return t['模板ID']===id})[0],row=[id,safe_(d.name,60),safe_(d.items,200),safe_(d.content,3000),d.on===false?'否':'是'];
    if(ex)sh_('D').getRange(ex._row,1,1,5).setValues([row]);else sh_('D').appendRow(row);log_(w.name,'書文模板',id);return {ok:true,id:id}}
  if(f==='admin_doc_list'){if(!can_(w,'doc'))return {ok:false,msg:'沒有權限'};return {ok:true,recs:docRecs_(d)}}
  if(f==='admin_doc_gen'){if(!can_(w,'doc'))return {ok:false,msg:'沒有權限'};
    var tpl=rows_('D').filter(function(t){return t['模板ID']===d.tid})[0];if(!tpl)return {ok:false,msg:'找不到模板'};
    var recs=docRecs_(d);if(!recs.length)return {ok:false,msg:'沒有符合的資料'};if(recs.length>300)return {ok:false,msg:'一次最多 300 筆，請縮小範圍'};
    var html=docRender_(tpl,recs),nm='書文_'+tpl['名稱']+'_'+tz_(now_(),'MMdd_HHmm');log_(w.name,'產生書文',tpl['模板ID']+' ×'+recs.length+' '+(d.fmt||'pdf'));
    if(d.fmt==='doc')return {ok:true,n:recs.length,name:nm+'.doc',b64:Utilities.base64Encode(Utilities.newBlob(html,'application/msword').getBytes()),mime:'application/msword'};
    return {ok:true,n:recs.length,name:nm+'.pdf',b64:Utilities.base64Encode(Utilities.newBlob(html,'text/html','b.html').getAs('application/pdf').getBytes()),mime:'application/pdf'}}
  if(f==='admin_ceremony'){
    if(!can_(w,'admin'))return {ok:false,msg:'需要超級管理員'};
    var c=rows_('C').filter(function(x){return x['法會ID']===d.cid})[0];if(!c)return {ok:false,msg:'找不到'};
    var col={open:4,date:5,period:6,contact:7,sub:8,start:9,end:10},sh=sh_('C');
    Object.keys(d.set||{}).forEach(function(k){if(col[k])sh.getRange(c._row,col[k]).setValue(k==='contact'?"'"+safe_(d.set[k]):safe_(d.set[k]))});
    log_(w.name,'法會設定',d.cid+' '+JSON.stringify(d.set));return {ok:true};
  }
  if(f==='admin_home_get'){return {ok:true,rows:rows_('H').map(function(r){return {k:r['區塊'],v:String(r['內容'])}})}}
  if(f==='admin_home_set'){
    if(!can_(w,'admin'))return {ok:false,msg:'需要超級管理員'};
    var h=rows_('H').filter(function(x){return x['區塊']===d.k})[0];if(!h)return {ok:false,msg:'找不到區塊'};
    sh_('H').getRange(h._row,2).setValue(safe_(d.v,2000));log_(w.name,'首頁內容',d.k);return {ok:true};
  }
  return {ok:false,msg:'未知功能'};
}
function setupSheets(){
  var s=SpreadsheetApp.openById(SS_ID);
  var o1=s.getSheetByName('報名');if(o1&&String(o1.getRange(1,2).getValue())==='時間'&&o1.getLastRow()<2)s.deleteSheet(o1);
  var o2=s.getSheetByName('信眾');if(o2&&o2.getLastRow()<2)s.deleteSheet(o2);
  Object.keys(TAB).forEach(function(k){
    var sh=s.getSheetByName(TAB[k])||s.insertSheet(TAB[k]),h=HEAD[k];
    sh.getRange(1,1,1,h.length).setValues([h]).setFontWeight('bold').setBackground('#f3e6c0');sh.setFrozenRows(1);
    (TEXTCOL[k]||[]).forEach(function(c){sh.getRange(1,c,sh.getMaxRows(),1).setNumberFormat('@')});
  });
  var H=s.getSheetByName(TAB.H);if(H.getLastRow()<2)[['臉書','https://www.facebook.com/princess033170303/'],['LINE','https://line.me/ti/g/AxpjaMGZaY'],['電話',''],['地址',''],['地圖連結',''],['廟宇沿革',''],['主祀神明',''],['廟宇特色',''],['最新消息','']].forEach(function(r){H.appendRow(r)});

  if(!rows_('C').some(function(c){return c['法會ID']==='lidou'})){
    sh_('C').appendRow(['lidou','禮斗祈安法會',2027,'否','','','','斗位價格與日期公告後開放','','']);
    var F=JSON.stringify([{k:'name',label:'姓名'},{k:'cal',label:'曆別',opts:['國曆','農曆']},{k:'y',label:'民國年',type:'number'},{k:'m',label:'月（農曆閏月請註明，如 閏4）'},{k:'d',label:'日',type:'number'},{k:'time',label:'時辰',opts:['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥','吉時']},{k:'addr',label:'地址'}]);
    [['五福祥運斗',[['玉皇至尊禮斗',1],['大勢至菩薩禮斗',2],['五斗星君禮斗',2],['三官大帝財斗',3],['五路財神財斗',3]]],
     ['十二神尊斗',['西華金母斗','無極老母斗','觀世音菩薩斗','廣澤尊王斗','真武大帝玄天斗','開漳聖王斗','九天玄女斗','地母元君斗','文財神斗','武財神斗','關聖帝君斗','天上聖母斗'].map(function(n){return [n,'']})],
     ['特殊斗',[['玉皇三公主斗首',''],['玉皇三公主副斗首',''],['福祿貴人斗',''],['魁星斗','']]]].forEach(function(g,gi){
      g[1].forEach(function(x,i){sh_('I').appendRow(['lidou','ld'+gi+'_'+i,x[0],'','位',x[1],'',F,'否',g[0]])})});
  }
  var D=s.getSheetByName(TAB.D);if(D.getLastRow()<2){
    D.appendRow(['std','通用名單書文（範本，請依實際格式修改）','','{{法會名稱}}\n\n{{斗位名稱}}\n\n信眾：{{姓名}}\n生辰：{{出生年月日}}　{{時辰}}\n地址：{{地址}}\n\n家庭編號：{{家庭編號}}','是']);
    D.appendRow(['pudu','普渡名單書文（範本，請依實際格式修改）','','{{法會名稱}}\n\n{{項目名稱}}\n\n{{姓氏}}\n{{姓名}}\n{{陽上}}\n地址：{{地址}}','是']);}
  var C=s.getSheetByName(TAB.C);if(C.getRange(1,9).getValue()!=='開始日')C.getRange(1,9,1,2).setValues([['開始日','結束日']]);
}
function selfTest(){
  var out=[],w={name:'測試',role:'超級管理員'},tok='selftest'+Date.now();
  var cfg=config_();out.push('config ok='+cfg.ok+' cer='+cfg.ceremonies.length);
  var r=submit_({cid:'pudu',token:tok,basic:{name:'測試家庭',phone:'0911222333',addr:'測試路1號'},donation:100,pay:{payer:'測試',date:'1/1',last5:'12345'},items:[{id:'zanpu',recs:[{who:'甲',tables:'2'}]},{id:'jianba',recs:[{name:'乙',time:'x',yangshang:'丙'}]}]});
  out.push('submit '+JSON.stringify(r));
  var r2=submit_({cid:'pudu',token:tok,basic:{name:'測試家庭',phone:'0911222333'},items:[]});out.push('dup '+JSON.stringify(r2));
  var L=adminDo_(w,{fn:'admin_list',q:'0911222333'});var reg=L.list[0];out.push('list n='+L.list.length+' due='+reg.due+' fn='+reg.fn);
  out.push('receipt-before-paid '+JSON.stringify(adminDo_(w,{fn:'admin_receipt',no:reg.no})));
  out.push('pay-wrong '+JSON.stringify(adminDo_(w,{fn:'admin_pay',no:reg.no,st:'已付款',amt:1})));
  out.push('pay-ok '+JSON.stringify(adminDo_(w,{fn:'admin_pay',no:reg.no,st:'已付款',amt:reg.due})));
  out.push('counter-role '+JSON.stringify(adminDo_({name:'櫃',role:'櫃台'},{fn:'admin_pay',no:reg.no,st:'已付款'})));
  var rc=adminDo_(w,{fn:'admin_receipt',no:reg.no,title:'測試家庭'});out.push('receipt '+JSON.stringify(rc));
  var pdf=adminDo_(w,{fn:'admin_receipt_pdf',rno:rc.rno});out.push('pdf ok='+pdf.ok+' len='+(pdf.b64||'').length);
  out.push('dash '+JSON.stringify(adminDo_(w,{fn:'admin_dashboard'}).d.per));
  out.push('fam '+JSON.stringify(adminDo_(w,{fn:'admin_family',fid:reg.fid}).regs.length));
  var dl=adminDo_(w,{fn:'admin_doc_list',cid:'pudu'});out.push('doclist n='+dl.recs.length+' '+JSON.stringify(dl.recs[0]&&dl.recs[0].vars));
  var g1=adminDo_(w,{fn:'admin_doc_gen',tid:'pudu',cid:'pudu',fmt:'pdf'});out.push('docpdf ok='+g1.ok+' len='+(g1.b64||'').length+(g1.msg||''));
  var g2=adminDo_(w,{fn:'admin_doc_gen',tid:'std',cid:'pudu',fmt:'doc'});out.push('docword ok='+g2.ok+' '+(g2.name||g2.msg));
  out.push('role-no-doc '+JSON.stringify(adminDo_({name:'櫃',role:'櫃台'},{fn:'admin_doc_list'})));
  syncReports();out.push('sync sheets='+SpreadsheetApp.openById(SS_ID).getSheets().filter(function(x){return x.getName().indexOf('報表_')===0}).map(function(x){return x.getName()+':'+x.getLastRow()}).join(','));
  // cleanup
  ['RC','P','RI','R','F'].forEach(function(k){var sh=sh_(k),v=sh.getDataRange().getValues();for(var i=v.length-1;i>=1;i--){var row=v[i].join('|');if(row.indexOf(reg.no)>=0||row.indexOf('0911222333')>=0||row.indexOf(reg.fid)>=0)sh.deleteRow(i+1)}});
  out.push('cleanup done');
  Logger.log(out.join('\n'));return out;
}
