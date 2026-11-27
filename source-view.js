const mirror=document.createElement('pre')
mirror.id='sourceInk'
mirror.setAttribute('aria-hidden','true')
let sourceField, lastSource, documentCount=0
function updateCount(value){
 if(typeof value==='string')documentCount=Array.from(value.replace(/\n$/,'')).length
 let selected=''
 if(sourceField&&editor.getCurrentMode()==='sv'){
   selected=sourceField.value.slice(sourceField.selectionStart,sourceField.selectionEnd)
 }else{
   const selection=getSelection()
   if(selection.rangeCount && $('editor').contains(selection.anchorNode)&&$('editor').contains(selection.focusNode))selected=selection.toString()
 }
 $('count').textContent=(selected?Array.from(selected).length+' / ':'')+documentCount+' 字符'
}
document.addEventListener('selectionchange',()=>{if(ready)updateCount()})
function syncSourceView(){
 if(!ready)return
 if(!sourceField){
   sourceField=editor.vditor.sv.element
   sourceField.after(mirror)
   sourceField.addEventListener('input',syncSourceView)
   sourceField.addEventListener('select',()=>updateCount())
   sourceField.addEventListener('scroll',()=>{mirror.scrollTop=sourceField.scrollTop;mirror.scrollLeft=sourceField.scrollLeft})
   sourceField.addEventListener('compositionstart',()=>sourceField.classList.add('composing'))
   sourceField.addEventListener('compositionend',()=>{sourceField.classList.remove('composing');syncSourceView()})
   new ResizeObserver(syncSourceView).observe(sourceField)
 }
 const active=editor.getCurrentMode()==='sv'
 mirror.hidden=!active
 if(!active)return
 const field=sourceField
 if(field.value!==lastSource){
   lastSource=field.value
   mirror.innerHTML=hljs.highlight(lastSource,{language:'markdown',ignoreIllegals:true}).value+'\n'
 }
 mirror.style.width=field.clientWidth+'px'
 mirror.style.height=field.clientHeight+'px'
 mirror.style.left=field.offsetLeft+'px'
 mirror.style.top=field.offsetTop+'px'
 mirror.scrollTop=field.scrollTop
 mirror.scrollLeft=field.scrollLeft
}
