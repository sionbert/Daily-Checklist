(() => {
 const key='daily-checklist-v1';
 const date=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 let items=[];
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved&&Array.isArray(saved.items))items=saved.items.map(item=>({...item,done:saved.date===date()&&item.done===true}));
 }catch(_){}
 let activeDate=date();
 const save=()=>localStorage.setItem(key,JSON.stringify({date:date(),items}));
 const list=document.querySelector('#items');
 function render(){
  list.replaceChildren();
  const done=items.filter(x=>x.done).length,pct=items.length?Math.round(done/items.length*100):0;
  document.querySelector('#progress').textContent=done+' of '+items.length+' complete';
  document.querySelector('#percent').textContent=pct+'%';
  document.querySelector('#bar').style.width=pct+'%';
  if(!items.length){const empty=document.createElement('li');empty.textContent='Add your first item to get started.';list.append(empty)}
  items.forEach(item=>{
   const row=document.createElement('li');if(item.done)row.className='done';
   const box=document.createElement('input');box.type='checkbox';box.checked=item.done;box.setAttribute('aria-label','Mark '+item.text+' complete');box.onchange=()=>{item.done=box.checked;save();render()};
   const label=document.createElement('span');label.textContent=item.text;
   const edit=document.createElement('button');edit.type='button';edit.className='task-action';edit.textContent='Edit';edit.setAttribute('aria-label','Edit '+item.text);
   edit.onclick=()=>{
    const editor=document.createElement('form');editor.className='edit-form';
    const field=document.createElement('input');field.type='text';field.maxLength=160;field.value=item.text;field.setAttribute('aria-label','Edit task');
    const saveEdit=document.createElement('button');saveEdit.type='submit';saveEdit.textContent='Save';
    const cancel=document.createElement('button');cancel.type='button';cancel.className='cancel-edit';cancel.textContent='Cancel';cancel.onclick=render;
    editor.append(field,saveEdit,cancel);
    editor.onsubmit=event=>{event.preventDefault();const text=field.value.trim();if(!text){field.focus();return}item.text=text;save();render()};
    row.replaceChildren(box,editor);field.focus();field.select();
   };
   const del=document.createElement('button');del.type='button';del.className='task-action delete-task';del.textContent='Delete';del.setAttribute('aria-label','Delete '+item.text);del.onclick=()=>{items=items.filter(x=>x.id!==item.id);save();render()};
   row.append(box,label,edit,del);list.append(row);
  });
 }
 function refreshNewDay(){
  const current=date();
  if(current===activeDate)return;
  activeDate=current;items=items.map(item=>({...item,done:false}));save();render();
 }
 document.querySelector('#today').textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(new Date());
 document.querySelector('#form').onsubmit=e=>{e.preventDefault();const input=document.querySelector('#new-item'),text=input.value.trim();if(!text)return;items.push({id:Date.now()+'-'+Math.random(),text,done:false});save();render();input.value='';input.focus()};
 document.querySelector('#reset').onclick=()=>{items=items.map(x=>({...x,done:false}));save();render()};
 document.querySelector('#open-eod').onclick=()=>{refreshNewDay();location.href='eod.html?tasks='+encodeURIComponent(JSON.stringify(items))};
 window.addEventListener('focus',refreshNewDay);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshNewDay()});
 window.setInterval(refreshNewDay,60000);
 render();
})();
