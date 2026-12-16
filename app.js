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
 function moveItem(item,index){
  const from=items.indexOf(item);
  if(from<0||index<0||index>=items.length||from===index)return;
  items.splice(from,1);items.splice(index,0,item);save();render();
 }
 function render(){
  list.replaceChildren();
  const done=items.filter(x=>x.done).length,pct=items.length?Math.round(done/items.length*100):0;
  document.querySelector('#progress').textContent=done+' of '+items.length+' complete';
  document.querySelector('#percent').textContent=pct+'%';
  document.querySelector('#bar').style.width=pct+'%';
  if(!items.length){const empty=document.createElement('li');empty.textContent='Add your first item to get started.';list.append(empty)}
  items.forEach((item,index)=>{
   const row=document.createElement('li');
   if(item.done)row.classList.add('done');
   if(item.team==='WebDev')row.classList.add('team-webdev');
   if(item.team==='SysAd')row.classList.add('team-sysad');
   row.dataset.taskId=item.id;
   const drag=document.createElement('button');drag.type='button';drag.className='drag-handle';drag.textContent='⋮⋮';drag.draggable=true;drag.title='Drag to rearrange';drag.setAttribute('aria-label','Drag to rearrange '+item.text);
   drag.addEventListener('dragstart',event=>{event.dataTransfer.setData('text/plain',item.id);event.dataTransfer.effectAllowed='move';row.classList.add('is-dragging')});
   drag.addEventListener('dragend',()=>{row.classList.remove('is-dragging');list.querySelectorAll('.drag-over').forEach(el=>el.classList.remove('drag-over'))});
   row.addEventListener('dragover',event=>{event.preventDefault();event.dataTransfer.dropEffect='move';row.classList.add('drag-over')});
   row.addEventListener('dragleave',event=>{if(!row.contains(event.relatedTarget))row.classList.remove('drag-over')});
   row.addEventListener('drop',event=>{
    event.preventDefault();row.classList.remove('drag-over');
    const draggedId=event.dataTransfer.getData('text/plain');
    const draggedItem=items.find(candidate=>candidate.id===draggedId);
    let targetIndex=items.indexOf(item),fromIndex=items.indexOf(draggedItem);
    if(!draggedItem||fromIndex===targetIndex)return;
    if(fromIndex<targetIndex)targetIndex--;
    moveItem(draggedItem,targetIndex);
   });
   const order=document.createElement('div');order.className='order-controls';
   const up=document.createElement('button');up.type='button';up.className='move-button';up.textContent='↑';up.title='Move up';up.setAttribute('aria-label','Move '+item.text+' up');up.disabled=index===0;up.onclick=()=>moveItem(item,index-1);
   const down=document.createElement('button');down.type='button';down.className='move-button';down.textContent='↓';down.title='Move down';down.setAttribute('aria-label','Move '+item.text+' down');down.disabled=index===items.length-1;down.onclick=()=>moveItem(item,index+1);
   order.append(up,down);
   const box=document.createElement('input');box.type='checkbox';box.checked=item.done;box.setAttribute('aria-label','Mark '+item.text+' complete');box.onchange=()=>{item.done=box.checked;save();render()};
   const label=document.createElement('span');label.textContent=item.text;
   const team=document.createElement('select');team.className='task-team';team.setAttribute('aria-label','Team for '+item.text);
   [['','No team'],['WebDev','WebDev'],['SysAd','SysAd']].forEach(([value,title])=>{const option=document.createElement('option');option.value=value;option.textContent=title;team.append(option)});
   team.value=item.team||'';
   team.onchange=()=>{item.team=team.value;save();render()};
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
   row.append(drag,box,label,team,order,edit,del);list.append(row);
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
