const native=(command,value)=>desk.action(command,'',value)
const box=document.createElement('dialog')
document.body.append(box)
let priorRange=null
function startPanel(title){
  const sel=getSelection()
  if(sel.rangeCount && $('editor').contains(sel.anchorNode))priorRange=sel.getRangeAt(0).cloneRange()
  box.replaceChildren()
  const heading=document.createElement('h3');heading.textContent=title;box.append(heading)
  if(!box.open)box.showModal()
}
function leavePanel(){
  box.close();editor.focus()
  if(priorRange?.startContainer.isConnected){const s=getSelection();s.removeAllRanges();s.addRange(priorRange)}
}
function button(parent,label,run){const b=document.createElement('button');b.textContent=label;b.onclick=run;parent.append(b);return b}
function field(label){const f=document.createElement('input');f.placeholder=label;f.setAttribute('aria-label',label);box.append(f);return f}
function quick(){
 startPanel('快速打开');const q=field('文件名或路径'),list=document.createElement('div');box.append(list)
 const files=native('recent')||[]
 function render(){list.replaceChildren();for(const p of files.filter(p=>p.toLowerCase().includes(q.value.toLowerCase())))button(list,p,()=>{box.close();act('pick',p)})
 button(list,'浏览文件…',()=>{box.close();act('open')})}
 q.oninput=render;q.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button').click()};render();q.focus()
}
let query='',lastRange=null
function findText(back=false){
 if(!query)return searchPanel(false)
 const root=editor.vditor[editor.getCurrentMode()].element
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 const hits=[]
 while(walker.nextNode()){const node=walker.currentNode
 if(!node.parentElement.getClientRects().length)continue
 let pos=0
 while((pos=node.data.toLowerCase().indexOf(query.toLowerCase(),pos))>=0){const r=new Range();r.setStart(node,pos);r.setEnd(node,pos+query.length);hits.push(r);pos+=query.length}}
 if(!hits.length){editor.tip('未找到匹配内容');return false}
 const index=hits.findIndex(r=>lastRange&&r.startContainer===lastRange.startContainer&&r.startOffset===lastRange.startOffset)
 lastRange=hits[index<0?(back?hits.length-1:0):(index+(back?-1:1)+hits.length)%hits.length]
 const s=getSelection();s.removeAllRanges();s.addRange(lastRange);lastRange.startContainer.parentElement.scrollIntoView({block:'nearest'});return true
}
function searchPanel(replace){
 startPanel(replace?'查找与替换':'查找');const q=field('查找内容');q.value=editor.getSelection()||query
 const repl=replace?field('替换为'):null
 function run(back,change){if(!q.value)return;leavePanel();if(query!==q.value)lastRange=null;query=q.value;if(findText(back)&&change)document.execCommand('insertText',false,repl.value)}
 button(box,'上一个',()=>run(true));button(box,'下一个',()=>run(false));if(replace)button(box,'替换',()=>run(false,true))
 q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run(e.shiftKey)}};q.focus();q.select()
}
function sidebar(mode){
 const aside=document.querySelector('aside');aside.hidden=false
 $('outline').hidden=mode!=='大纲';let files=$('documents')
 if(!files){files=document.createElement('div');files.id='documents';aside.append(files)}
 files.replaceChildren();aside.querySelector('h2').textContent=mode==='大纲'?'文档大纲':mode
 if(mode==='文章'){for(const p of native('recent')||[])button(files,p.split(/[\\/]/).pop(),()=>act('pick',p));return}
 function tree(parent,dir){for(const entry of native('directory',dir)||[]){
 if(!entry.dir){button(parent,entry.name,()=>act('pick',entry.path));continue}
 const node=document.createElement('details'),label=document.createElement('summary');label.textContent=entry.name;node.append(label);parent.append(node);node.ontoggle=()=>{if(node.open&&node.children.length===1)tree(node,entry.path)} }}
 if(mode==='文件树')tree(files,'')
}
function preferences(){
 startPanel('偏好设置');for(const [key,label] of [['focus','专注模式'],['typewriter','打字机模式']])button(box,label,()=>toggleWriting(key))
 button(box,'快捷键',()=>{box.close();showKeys()});button(box,'完成',leavePanel)
}
function toggleWriting(key){
 const on=document.body.classList.toggle(key);localStorage.setItem(key,String(on));trackBlock();editor.tip(key==='focus'?(on?'已开启专注模式':'已关闭专注模式'):(on?'已开启打字机模式':'已关闭打字机模式'))
}
function trackBlock(){
 const el=selectionElement()?.closest('[data-block="0"]')
 if(!el)return
 document.querySelector('.writing-current')?.classList.remove('writing-current');el.classList.add('writing-current')
 if(document.body.classList.contains('typewriter'))el.scrollIntoView({block:'center'})
}
document.addEventListener('selectionchange',()=>{if(document.body.matches('.focus,.typewriter'))trackBlock()})
for(const key of ['focus','typewriter'])document.body.classList.toggle(key,localStorage.getItem(key)==='true')


