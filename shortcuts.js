const bindings=new Map()
function bind(key,label,run){bindings.set(key,{label,run})}
const selectionElement=()=>{const n=getSelection().anchorNode;return n?.nodeType===1?n:n?.parentElement}
function selectNode(el){if(!el)return;const r=new Range();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r)}
function press(selector){document.querySelector('.vditor-toolbar '+selector)?.click()}
function tool(name){press('[data-type="'+name+'"]')}
function word(){const s=getSelection();if(s.isCollapsed){s.modify('move','backward','word');s.modify('extend','forward','word')}}
function insert(markdown){editor.insertValue(markdown,true)}
function wrap(before,after){const t=editor.getSelection();insert(before+t+after);if(!t){const s=getSelection();for(const ch of after)s.modify('move','backward','character')}}
function headingLevel(){const el=selectionElement()?.closest('h1,h2,h3,h4,h5,h6');if(el)return Number(el.tagName[1]);return (selectionElement()?.closest('[data-block]')?.textContent.match(/^#{1,6}(?= )/)||[''])[0].length}
function heading(n){
 if(n>0){press('[data-tag="h'+n+'"]');return}
 const toggle=document.querySelector('[data-type=headings].vditor-menu--current');if(toggle && editor.getCurrentMode()!=='sv'){toggle.click();return}
 const el=selectionElement()?.closest('h1,h2,h3,h4,h5,h6,[data-block]')
 if(el&&headingLevel()){const t=el.textContent.replace(/^#{1,6}\s*/,'');selectNode(el);document.execCommand('insertText',false,t);if(editor.getCurrentMode()==='wysiwyg')document.execCommand('formatBlock',false,'p')}
}
function row(deleteIt=false){
 const el=selectionElement()?.closest('tr')
 if(!el)return
 if(!deleteIt){selectNode(el);return}
 if(el.closest('thead'))return editor.tip('表头需要保留')
 const target=el.previousElementSibling||el.nextElementSibling||el.closest('table').querySelector('th')
 el.remove();selectNode(target);getSelection().collapseToStart();editor.vditor[editor.getCurrentMode()].element.dispatchEvent(new InputEvent('input',{bubbles:true}))
}
function copyMarkdown(){
 const s=getSelection();if(!s.rangeCount||s.isCollapsed)return
 const div=document.createElement('div');div.append(s.getRangeAt(0).cloneContents())
 native('copy',editor.getCurrentMode()==='sv'?s.toString():editor.html2md(div.innerHTML))
}
function showKeys(){startPanel('Windows 快捷键');const dl=document.createElement('dl');box.append(dl)
 for(const [key,{label}] of bindings){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=key.replace('Backquote',String.fromCharCode(96));dl.append(dt,dd)}
 button(box,'关闭',leavePanel)}
for(const [key,label,a] of [['Ctrl+N','新建','new'],['Ctrl+O','打开','open'],['Ctrl+S','保存','save'],['Ctrl+Shift+S','另存为','as'],['Ctrl+W','关闭窗口','quit']])bind(key,label,()=>act(a))
bind('Ctrl+Shift+N','新窗口',()=>native('window'))
bind('Ctrl+P','快速打开',quick)
bind('Ctrl+Shift+T','重新打开关闭的文件',()=>{const p=native('closed');if(p)act('pick',p);else editor.tip('没有已关闭的文件')})
bind('Ctrl+,','偏好设置',preferences)
bind('Ctrl+Tab','切换文档窗口',()=>native('cycle'))
for(const [key,label,t] of [
 ['Ctrl+B','粗体','bold'],['Ctrl+I','斜体','italic'],['Alt+Shift+5','删除线','strike'],['Ctrl+K','链接','link'],['Ctrl+T','表格','table'],
 ['Ctrl+Shift+K','代码块','code'],['Ctrl+Shift+Q','引用','quote'],['Ctrl+Shift+[','有序列表','ordered-list'],['Ctrl+Shift+]','无序列表','list'],
 ['Ctrl+Shift+Backquote','行内代码','inline-code'],['Ctrl+[','缩进','indent'],['Ctrl+]','减少缩进','outdent'],['Ctrl+Z','撤销','undo'],['Ctrl+Y','重做','redo'],['Ctrl+Shift+Z','重做','redo']])bind(key,label,()=>tool(t))
for(let n=0;n<=6;n++)bind('Ctrl+'+n,n?n+' 级标题':'正文',()=>heading(n))
bind('Ctrl+=','提升标题级别',()=>heading(Math.max(1,headingLevel()-1)))
bind('Ctrl+-','降低标题级别',()=>heading(Math.min(6,headingLevel()+1)))
bind('Ctrl+U','下划线',()=>wrap('<u>','</u>'))
bind('Ctrl+Shift+M','公式块',()=>wrap('\n$$\n','\n$$\n'))
bind('Ctrl+Shift+I','插入图片',()=>{
 const alt=editor.getSelection();startPanel('插入图片')
 const address=field('图片地址或相对路径'),caption=field('替代文字');caption.value=alt
 const confirm=()=>{if(!address.value.trim())return;const src=address.value.trim().replace(/\\/g,'/').replace(/ /g,'%20').replace(/\)/g,'%29');leavePanel();insert('!['+caption.value.replace(/\]/g,'\\]')+']('+src+')')}
 button(box,'插入',confirm);button(box,'取消',leavePanel);address.onkeydown=e=>{if(e.key==='Enter')confirm()};address.focus()
})
bind('Ctrl+\\','清除格式',()=>{const s=getSelection();if(s.isCollapsed)selectNode(selectionElement()?.closest('strong,em,del,code,u'));const t=s.toString().replace(/^(\*\*|__|~~|\x60|\*)([\s\S]*)\1$/,'$2');if(t){document.execCommand('removeFormat');document.execCommand('insertText',false,t)}})
bind('Ctrl+L','选择当前行或表格行',()=>{const el=selectionElement();selectNode(el?.closest('tr,p,li,h1,h2,h3,h4,h5,h6,[data-block]'))})
bind('Ctrl+E','选择格式范围或单元格',()=>selectNode(selectionElement()?.closest('td,th,strong,em,code,u,del,a,p,[data-block]')))
bind('Ctrl+D','选择单词',word)
bind('Ctrl+Shift+D','删除单词',()=>{word();document.execCommand('delete')})
bind('Ctrl+Shift+Backspace','删除表格行',()=>row(true))
bind('Ctrl+J','跳至选区',()=>selectionElement()?.scrollIntoView({block:'center'}))
bind('Ctrl+Shift+C','复制为 Markdown',copyMarkdown)
bind('Ctrl+Shift+V','粘贴纯文本',()=>document.execCommand('insertText',false,native('paste')))
bind('Ctrl+F','查找',()=>searchPanel(false));bind('Ctrl+H','替换',()=>searchPanel(true))
bind('F3','下一个匹配项',()=>findText());bind('Shift+F3','上一个匹配项',()=>findText(true))
bind('Ctrl+Shift+L','显示或隐藏侧栏',()=>{const a=document.querySelector('aside');a.hidden=!a.hidden})
for(const [n,mode] of ['大纲','文章','文件树'].entries())bind('Ctrl+Shift+'+(n+1),mode,()=>sidebar(mode))
bind('Ctrl+/','源码模式',()=>switchMode())
bind('F8','专注模式',()=>toggleWriting('focus'));bind('F9','打字机模式',()=>toggleWriting('typewriter'))
bind('F11','全屏',()=>native('fullscreen'));bind('Shift+F12','开发者工具',()=>native('tools'))
for(const [key,v] of [['0',0],['=',1],['-',-1]])bind('Ctrl+Shift+'+key,['缩小','实际大小','放大'][v+1],()=>native('zoom',v))
for(const [key,label] of Object.entries({'Enter':'新段落','Shift+Enter':'换行','Ctrl+X':'剪切','Ctrl+C':'复制','Ctrl+V':'粘贴','Ctrl+A':'全选','Ctrl+Home':'文首','Ctrl+End':'文末','Tab':'缩进或下一单元格','Shift+Tab':'减少缩进或上一单元格'}))bind(key,label,null)
bind('Ctrl+Enter','在表格下方插入行',()=>{
 const cell=selectionElement()?.closest('td,th')
 if(!cell){editor.insertEmptyBlock('afterend');return}
 const table=cell.closest('table'),current=cell.parentElement
 const body=table.tBodies[0]||table.createTBody()
 const next=body.insertRow(current.parentElement===body?current.sectionRowIndex+1:0)
 for(const col of current.cells){const added=next.insertCell();added.style.textAlign=col.style.textAlign;added.append(document.createElement('br'))}
 selectNode(next.cells[cell.cellIndex]);getSelection().collapseToStart()
 editor.vditor[editor.getCurrentMode()].element.dispatchEvent(new InputEvent('input',{bubbles:true}))
})
bind('Ctrl+Alt+Shift+L','删除当前行',()=>{
 const el=selectionElement()
 if(el?.closest('tr'))return row(true)
 const block=el?.closest('[data-block]')
 if(block){selectNode(block);document.execCommand('delete')}
})
const punctuation={BracketLeft:'[',BracketRight:']',Backslash:'\\',Slash:'/',Backquote:'Backquote',Equal:'=',Minus:'-',Comma:','}
document.addEventListener('keydown',e=>{
 if(!ready||e.isComposing||e.keyCode===229||e.getModifierState('AltGraph')||box.open||document.querySelector('#menuPage').open)return
 const base=punctuation[e.code]||(e.code.startsWith('Digit')?e.code.slice(5):e.key.length===1?e.key.toUpperCase():e.key)
 const k=[e.ctrlKey&&'Ctrl',e.altKey&&'Alt',e.shiftKey&&'Shift',base].filter(Boolean).join('+')
 const cmd=bindings.get(k)
 if(!cmd?.run)return
 e.preventDefault();e.stopImmediatePropagation();cmd.run()
},true)





