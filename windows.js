const {BrowserWindow, dialog, clipboard, app} = require('electron')
const fs = require('node:fs'), path = require('node:path')
const sessions = new Map()
const historyFile = () => path.join(app.getPath('userData'), 'documents.json')
let history
function remember(key, file) {
  if (!file) return
  history[key] = [file, ...history[key].filter(p => p !== file)].slice(0,100)
  fs.writeFileSync(historyFile(),JSON.stringify(history))
}
function session(win) {
  if (!history) {
    try {history=JSON.parse(fs.readFileSync(historyFile(),'utf8'))} catch {history={recent:[],closed:[]}}
  }
  const state={win,file:'',original:'',dirty:false,allowed:new Set()}
  sessions.set(win.webContents.id,state)
  const id=win.webContents.id
  win.on('closed',()=>{remember('closed',state.file);sessions.delete(id)})
  return state
}
function extra(state,action,value,create) {
  const {win}=state
  switch(action){
  case 'window': create();break
  case 'cycle': {const list=[...sessions.values()];list[(list.indexOf(state)+1)%list.length].win.focus();break}
  case 'fullscreen':win.setFullScreen(!win.isFullScreen());break
  case 'tools':win.webContents.toggleDevTools();break
  case 'zoom':win.webContents.setZoomLevel(value===0?0:Math.min(5,Math.max(-4,win.webContents.getZoomLevel()+value)));break
  case 'copy':clipboard.writeText(value);break
  case 'paste':return clipboard.readText()
  case 'recent':return history.recent.filter(p=>fs.existsSync(p))
  case 'closed':return history.closed.find(p=>p!==state.file&&fs.existsSync(p))
  case 'directory':{
    let dir=value
    if(!dir)dir=state.directory||(state.file&&path.dirname(state.file))||dialog.showOpenDialogSync(win,{properties:['openDirectory']})?.[0]
    if(!dir || (value&&!state.allowed.has(dir)))return []
    if(!value)state.directory=dir
    return fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isDirectory()||e.isFile()&&/\.(md|markdown|txt)$/i.test(e.name)).sort((a,b)=>Number(b.isDirectory())-Number(a.isDirectory())||a.name.localeCompare(b.name)).map(e=>{
      const p=path.join(dir,e.name);state.allowed.add(p);return {path:p,name:e.name,dir:e.isDirectory()}
    })
  }
  }
}
module.exports={session,sessions,remember,extra,known:(s,p)=>s.allowed.has(p)||history.recent.includes(p)||history.closed.includes(p)}
