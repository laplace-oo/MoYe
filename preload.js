const {contextBridge,ipcRenderer,webUtils}=require('electron')
function onMarkdownDrop(open){
  window.addEventListener('dragover',event=>{
    if(!event.dataTransfer.types.includes('Files'))return
    event.preventDefault()
    event.dataTransfer.dropEffect='copy'
  },true)
  window.addEventListener('drop',event=>{
    const file=Array.from(event.dataTransfer.files).find(item=>/\.(md|markdown)$/i.test(item.name))
    if(!file)return
    event.preventDefault()
    event.stopImmediatePropagation()
    const path=webUtils.getPathForFile(file)
    if(path)open(path)
  },true)
}
contextBridge.exposeInMainWorld('desk',{setChrome:(bg,fg)=>ipcRenderer.send('theme-chrome',bg,fg),onMarkdownDrop,formatMenu:()=>ipcRenderer.send("format-menu"),onFormat:fn=>ipcRenderer.on("format-command",(_,command)=>fn(command)),changed:v=>ipcRenderer.send('changed',v),action:(action,text,value)=>ipcRenderer.sendSync('action',{action,text,value}),onQuit:fn=>ipcRenderer.on('quit',fn)})




