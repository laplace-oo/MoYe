const {app}=require('electron')
const assert=require('node:assert/strict')
require('./main')
app.on('browser-window-created',(_,win)=>win.webContents.once('did-finish-load',async()=>{
 const js=s=>win.webContents.executeJavaScript(s)
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 const key=async(keyCode,modifiers=[])=>{win.webContents.sendInputEvent({type:'keyDown',keyCode,modifiers});win.webContents.sendInputEvent({type:'keyUp',keyCode,modifiers});await wait(150)}
 try{
 for(let i=0;i<60&&!await js('typeof ready!=="undefined" && ready');i++)await wait(100)
 win.focus()
 await js("editor.setValue('墨页');editor.focus();selectNode(editor.vditor.ir.element.firstElementChild);getSelection().collapseToEnd()")
 await key('2',['control']);console.log('heading',await js('editor.getValue()'));assert.match(await js('editor.getValue()'),/^## /)
 await key('0',['control']);assert.doesNotMatch(await js('editor.getValue()'),/^#/)
 await key('/',['control']);assert.equal(await js('editor.getCurrentMode()'),'sv')
 await key('/',['control']);assert.equal(await js('editor.getCurrentMode()'),'ir')
 await key('F8');assert.equal(await js("document.body.classList.contains('focus')"),true);await key('F8')
 await key('f',['control']);assert.equal(await js('box.open'),true)
 await js("box.close();editor.focus();selectNode(editor.vditor.ir.element.firstElementChild);getSelection().collapseToEnd()")
 await key('t',['control']);assert.ok(await js("editor.vditor.ir.element.querySelector('table')"))
 await js("selectNode(editor.vditor.ir.element.querySelector('td'));getSelection().collapseToStart()")
 const rows=await js("editor.vditor.ir.element.querySelector('table').rows.length")
 await key('Enter',['control']);assert.equal(await js("editor.vditor.ir.element.querySelector('table').rows.length"),rows+1)
 await key('Backspace',['control','shift']);assert.equal(await js("editor.vditor.ir.element.querySelector('table').rows.length"),rows)
 await key('l',['control','shift']);assert.equal(await js("document.querySelector('aside').hidden"),false)
 assert.equal(await js("getComputedStyle(document.querySelector('.vditor-toolbar')).display"),'none')
 await js("$('menuButton').click()");assert.equal(await js('page.open'),true)
 await js("$('menuBack').click();$('modeButton').click()");assert.equal(await js('editor.getCurrentMode()'),'sv')
 await js("$('modeButton').click()");assert.equal(await js('editor.getCurrentMode()'),'ir')
 let menu
 require('electron').Menu.prototype.popup=function(){menu=this}
 await js("editor.setValue('菜单验证');editor.focus();selectNode(editor.vditor.ir.element.firstElementChild);getSelection().collapseToEnd();$('editor').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true}))")
 await wait(120)
 const headingItem=menu.items.find(i=>i.label==='段落').submenu.items.find(i=>i.label==='2 级标题')
 headingItem.click()
 await wait(150)
 assert.match(await js('editor.getValue()'),/^## 菜单验证/)
 await js("editor.setValue('# 标题');refresh();switchMode()")
 assert.equal(await js("document.querySelector('.vditor-preview').getBoundingClientRect().width"),0)
 assert.equal(await js("mirror.querySelector('.hljs-section').textContent"),'# 标题')
 assert.equal(await js("sourceField.clientWidth > $('editor').clientWidth*.95"),true)
 assert.equal(await js("$('modeButton').textContent"),'')
 assert.equal(await js("$('modeButton').getAttribute('aria-pressed')"),'true')
 await js("sourceField.setSelectionRange(2,4);updateCount()")
 assert.match(await js("$('count').textContent"),/^2 \/ 4 字符$/)
 await js("document.querySelector('aside').hidden=true;$('menuButton').click();page.querySelector('[data-cmd=outline]').click()")
 assert.equal(await js('outlineVisible()'),true)
 await js("$('menuButton').click();page.querySelector('[data-cmd=outline]').click()")
 assert.equal(await js('aside.hidden'),true)
 await js("sidebar('大纲');$('sidebarClose').click()")
 assert.equal(await js('aside.hidden'),true)
 for(const id of ['menuButton','modeButton']){
 const valid=await js('(()=>{const b=document.getElementById('+JSON.stringify(id)+');const rect=b.getBoundingClientRect();return rect.left===0&&rect.width===rect.height&&Array.from(b.querySelectorAll("circle")).every(c=>{const r=c.getBoundingClientRect();return Math.abs(r.x+r.width/2-rect.x-rect.width/2)<.01&&Math.abs(r.y+r.height/2-rect.y-rect.height/2)<.01})})()')
 assert.ok(valid,id)
 }
 console.log('Verified commands:',await js('bindings.size'))
 app.exit(0)
 }catch(e){console.error(e);app.exit(1)}
}))






