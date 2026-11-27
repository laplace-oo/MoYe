const themeNames={paper:'纸墨',mist:'青雾',night:'夜读'}
function applyTheme(name){
 const root=document.documentElement
 root.dataset.theme=Object.hasOwn(themeNames,name)?name:'paper'
 const css=getComputedStyle(root)
 desk.setChrome(css.getPropertyValue('--paper').trim(),css.getPropertyValue('--ink').trim())
}
function showThemes(){
 startPanel('主题')
 const options=document.createElement('div')
 options.className='themes'
 for(const [id,label] of Object.entries(themeNames)){
   const option=button(options,label,()=>{
     localStorage.setItem('moye-theme',id)
     applyTheme(id);leavePanel()
   })
   option.dataset.theme=id
   option.setAttribute('aria-pressed',String(document.documentElement.dataset.theme===id))
 }
 box.append(options)
}
applyTheme(localStorage.getItem('moye-theme'))
window.addEventListener('storage',event=>{if(event.key==='moye-theme')applyTheme(event.newValue)})
function syncCaption(){document.getElementById('caption').textContent=document.title}
new MutationObserver(syncCaption).observe(document.querySelector('title'),{childList:true,subtree:true,characterData:true})
syncCaption()
