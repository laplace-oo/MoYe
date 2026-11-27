const {app,dialog}=require('electron')
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'moye-drop-'))
app.setPath('userData',dir)
const file=path.join(dir,'拖入 文档.MD')
fs.writeFileSync(file,'# 拖入成功')
require('./main')
app.on('browser-window-created',(_,win)=>win.webContents.once('did-finish-load',async()=>{
 const wc=win.webContents,js=s=>wc.executeJavaScript(s),wait=ms=>new Promise(r=>setTimeout(r,ms))
 try{
  for(let i=0;i<60&&!await js('typeof ready!=="undefined" && ready');i++)await wait(100)
  wc.debugger.attach()
  const drop=async()=>{for(const type of ['dragEnter','dragOver','drop'])await wc.debugger.sendCommand('Input.dispatchDragEvent',{type,x:320,y:170,data:{items:[],files:[file],dragOperationsMask:1}});await wait(100)}
  await js("editor.setValue('原稿');refresh()")
  let choice=2,prompts=0
  dialog.showMessageBoxSync=()=>{prompts++;return choice}
  await drop();assert.match(await js('editor.getValue()'),/原稿/);assert.equal(prompts,1)
  choice=1;await drop();assert.match(await js('editor.getValue()'),/拖入成功/);assert.equal(prompts,2)
  assert.match(await js('document.title'),/拖入 文档.MD/)
  await js("editor.setValue('写回原文件');act('save')")
  assert.match(fs.readFileSync(file,'utf8'),/写回原文件/)
  console.log('File drop, cancel, discard, save verified');app.exit(0)
 }catch(e){console.error(e);app.exit(1)}
}))
