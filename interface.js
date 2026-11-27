const page=$('menuPage')
const aside=document.querySelector('aside')
function outlineVisible(){return !aside.hidden&&!$('outline').hidden}
function closeSidebar(){aside.hidden=true;editor.focus()}
$('sidebarClose').onclick=closeSidebar
$('menuButton').onclick=()=>{
 page.querySelector('[data-cmd="outline"]').textContent=outlineVisible()?'收起文档大纲':'文档大纲'
 page.showModal()
}
$('menuBack').onclick=()=>page.close()
page.addEventListener('close',()=>{if(ready&&!box.open)editor.focus()})
page.querySelector('nav').onclick=event=>{
 const target=event.target.closest('button')
 if(!target)return
 page.close()
 if(target.dataset.a)act(target.dataset.a)
 else if(target.hasAttribute('data-keys'))showKeys()
 else if(target.dataset.cmd==='theme')showThemes()
 else if(target.dataset.cmd==='prefs')preferences()
 else if(outlineVisible())closeSidebar()
 else sidebar('大纲')
}
function switchMode(){
 if(!ready)return
 const source=editor.getCurrentMode()!=='sv'
 press('[data-mode="'+(source?'sv':'ir')+'"]')
 const active=editor.getCurrentMode()==='sv'
 if(active)editor.setPreviewMode('editor')
 syncSourceView()
 $('modeButton').title=active?'返回普通模式 (Ctrl+/)':'进入源码模式 (Ctrl+/)'
 $('modeButton').setAttribute('aria-pressed',String(active))
 editor.focus()
}
$('modeButton').onmousedown=e=>e.preventDefault()
$('modeButton').onclick=switchMode
$('editor').addEventListener('contextmenu',event=>{
 event.preventDefault()
 desk.formatMenu()
})
desk.onFormat(command=>{
 if(command==='mode')switchMode()
 else if(command==='full')native('fullscreen')
 else if(/^h[0-6]$/.test(command))heading(Number(command[1]))
 else tool(command)
})




