const $=id=>document.getElementById(id)
let name='未命名',baseline='',dirty=false,ready=false
const editor=new Vditor('editor',{
  cdn:new URL('vendor/package',location.href).href,lang:'zh_CN',mode:'ir',height:'100%',cache:{enable:false},
  placeholder:'',toolbar:['headings','bold','italic','strike','|','list','ordered-list','check','quote','code','table','link','|','undo','redo','|','edit-mode','fullscreen','inline-code','indent','outdent'],
  preview:{mode:"editor",maxWidth:820,markdown:{toc:true}},counter:{enable:false},
  after(){ready=true;baseline=editor.getValue();refresh();editor.focus()},input:refresh
})
function refresh(){
  if(!ready)return
  const text=editor.getValue();dirty=text!==baseline;desk.changed(dirty)
  document.title=name+(dirty?' ●':'')+' · 墨页'

  updateCount(text);syncSourceView()
  const heads=Array.from(document.querySelectorAll('.vditor-ir h1,.vditor-ir h2,.vditor-ir h3,.vditor-wysiwyg h1,.vditor-wysiwyg h2,.vditor-wysiwyg h3')).filter(h=>h.offsetHeight)
  $('outline').replaceChildren(...heads.map(h=>{const b=document.createElement('button');b.textContent=h.textContent.replace(/^#+\s*/,'');b.style.paddingLeft=(10+8*(Number(h.tagName[1])-1))+'px';b.onclick=()=>h.scrollIntoView({block:'center'});return b}))
}
function act(a,value){
  if(!ready)return
  const result=desk.action(a,editor.getValue(),value)
  if(!result)return
  name=result.name
  if('content' in result){editor.setValue(result.content,true);editor.focus()}
  baseline=editor.getValue();refresh()
}

desk.onQuit(()=>act('quit'))



desk.onMarkdownDrop(path=>{
  if(!ready)return
  refresh()
  act('drop',path)
})

