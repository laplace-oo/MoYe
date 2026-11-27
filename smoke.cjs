const {app,BrowserWindow,dialog}=require('electron')
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const target=path.join(os.tmpdir(),'moye-'+Date.now()+'.md')
require('./main')
app.on('browser-window-created',(_,win)=>{
 win.webContents.on('console-message',(_,details)=>console.log(details.message))
 win.webContents.once('did-finish-load',async()=>{
 try{
 for(let i=0;i<50;i++){if(await win.webContents.executeJavaScript('typeof ready!=="undefined" && ready'))break;await new Promise(r=>setTimeout(r,100))}
 dialog.showSaveDialogSync=()=>target;dialog.showOpenDialogSync=()=>[target]
 await win.webContents.executeJavaScript("editor.setValue('# 中文标题\\n\\n正文');refresh();act('save');act('new');act('open')")
 console.log('ROUNDTRIP',fs.readFileSync(target,'utf8'),await win.webContents.executeJavaScript('editor.getValue()'))
 app.exit(0)
 }catch(e){console.error(e);app.exit(1)}finally{fs.rmSync(target,{force:true})}
 })
})
