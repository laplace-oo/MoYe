const {app,BrowserWindow,ipcMain,dialog,Menu}=require('electron')
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const docs=require('./windows')
function save(s,text,as=false){
  let target=as?'':s.file
  if(!target)target=dialog.showSaveDialogSync(s.win,{defaultPath:s.file||'未命名.md',filters:[{name:'Markdown',extensions:['md','markdown']}]})
  if(!target)return false
  if(target===s.file&&fs.existsSync(target)&&fs.readFileSync(target,'utf8')!==s.original&&dialog.showMessageBoxSync(s.win,{message:'文件已在其他程序中更改，覆盖磁盘版本？',buttons:['取消','覆盖'],cancelId:0})!==1)return false
  const temp=path.join(path.dirname(target),'.moye-'+crypto.randomUUID())
  try{fs.writeFileSync(temp,text,{flag:'wx'});fs.renameSync(temp,target)}finally{fs.rmSync(temp,{force:true})}
  Object.assign(s,{file:target,original:text,dirty:false});docs.remember('recent',target);return true
}
function action(s,{action,text,value}){
  if(action==='save'||action==='as')return save(s,text,action==='as')?{name:path.basename(s.file)}:null
  if(!['new','open','pick','drop','quit'].includes(action))return docs.extra(s,action,value,createWindow)
  let next=''
  if(action==='open')next=dialog.showOpenDialogSync(s.win,{properties:['openFile'],filters:[{name:'Markdown',extensions:['md','markdown','txt']}]})?.[0]
  if(action==='pick')next=docs.known(s,value)?value:null
  if(action==='drop'){
    if(typeof value!=='string'||!path.isAbsolute(value)||! /\.(md|markdown)$/i.test(value)||!fs.statSync(value).isFile())return
    next=value
  }
  if(next==null)return
  if(s.dirty){
    const choice=dialog.showMessageBoxSync(s.win,{message:'保存当前文档的修改？',buttons:['保存','放弃修改','取消'],cancelId:2})
    if(choice===2||(choice===0&&!save(s,text)))return
  }
  if(action==='quit'){s.dirty=false;setImmediate(()=>s.win.close());return}
  const content=next?fs.readFileSync(next,'utf8'):''
  if(s.file!==next)docs.remember('closed',s.file)
  Object.assign(s,{file:next,original:content,dirty:false,directory:''})
  docs.remember('recent',next)
  return {name:path.basename(next)||'未命名',content}
}
ipcMain.on('changed',(event,v)=>{docs.sessions.get(event.sender.id).dirty=!!v})
ipcMain.on('action',(event,args)=>{
  try{event.returnValue=action(docs.sessions.get(event.sender.id),args)??null}
  catch(err){dialog.showErrorBox('操作失败',err.message);event.returnValue=null}
})
function createWindow(){
  const win=new BrowserWindow({icon:path.join(__dirname,'assets','moye.ico'),title:'墨页',width:1150,height:810,minWidth:680,minHeight:460,titleBarStyle:'hidden',titleBarOverlay:{color:'#faf8f2',symbolColor:'#343930',height:30},backgroundColor:'#faf8f2',webPreferences:{preload:path.join(__dirname,'preload.js'),sandbox:true,contextIsolation:true}})
  const s=docs.session(win)
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',e=>e.preventDefault())
  win.on('close',e=>{if(s.dirty){e.preventDefault();win.webContents.send('quit')}})
  win.loadFile(path.join(__dirname,'index.html'))
}
app.whenReady().then(()=>{Menu.setApplicationMenu(null);createWindow()})
app.on('window-all-closed',()=>app.quit())
ipcMain.on('format-menu',event=>{
  const win=BrowserWindow.fromWebContents(event.sender)
  if(!win)return
  const item=(label,id)=>({label,click:()=>win.webContents.send('format-command',id)})
  const group=(label,items)=>({label,submenu:items.map(([name,id])=>item(name,id))})
  Menu.buildFromTemplate([
    {role:'cut',label:'剪切'},{role:'copy',label:'复制'},{role:'paste',label:'粘贴'},{type:'separator'},
    group('文字格式',[['粗体','bold'],['斜体','italic'],['删除线','strike'],['行内代码','inline-code'],['链接','link']]),
    group('段落',[['正文','h0'],...[1,2,3,4,5,6].map(n=>[n+' 级标题','h'+n]),['引用','quote'],['代码块','code']]),
    group('列表',[['无序列表','list'],['有序列表','ordered-list'],['任务列表','check'],['增加缩进','indent'],['减少缩进','outdent']]),
    item('插入表格','table'),{type:'separator'},item('撤销','undo'),item('重做','redo'),
    {type:'separator'},item('切换编辑模式','mode'),item('切换全屏','full')
  ]).popup({window:win})
})


ipcMain.on('theme-chrome',(event,background,foreground)=>{
  const win=BrowserWindow.fromWebContents(event.sender)
  if(!win||![background,foreground].every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)))return
  win.setTitleBarOverlay({color:background,symbolColor:foreground})
  win.setBackgroundColor(background)
})

