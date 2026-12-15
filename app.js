(() => {
 const key='daily-checklist-v1';
 const date=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 let items=[];
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved&&Array.isArray(saved.items)){
   items=saved.items.map(item=>({...item,done:saved.date===date()&&item.done===true}));
  }
 }catch(_){}
 const save=()=>localStorage.setItem(key,JSON.stringify({date:date(),items}));
 const list=document.querySelector('#items');
 const eodTasks=document.querySelector('#eod-tasks');
 let eodSelected=new Set();
 function renderEodTasks(){
  eodTasks.replaceChildren();
  if(!items.length){const empty=document.createElement('li');empty.className='eod-empty';empty.textContent='Add routine tasks above, then check off the ones you completed.';eodTasks.append(empty);return}
  items.forEach(item=>{const row=document.createElement('li');const box=document.createElement('input');box.type='checkbox';box.checked=eodSelected.has(item.id);box.setAttribute('aria-label','Include '+item.text+' in EOD');box.onchange=()=>{if(box.checked)eodSelected.add(item.id);else eodSelected.delete(item.id)};const text=document.createElement('span');text.textContent=item.text;row.append(box,text);eodTasks.append(row)});
 }
 function render(){
  list.replaceChildren();
  const done=items.filter(x=>x.done).length,pct=items.length?Math.round(done/items.length*100):0;
  document.querySelector('#progress').textContent=done+' of '+items.length+' complete';
  document.querySelector('#percent').textContent=pct+'%';
  document.querySelector('#bar').style.width=pct+'%';
  if(!items.length){const empty=document.createElement('li');empty.textContent='Add your first item to get started.';list.append(empty)}
  items.forEach(item=>{
   const row=document.createElement('li');if(item.done)row.className='done';
   const box=document.createElement('input');box.type='checkbox';box.checked=item.done;box.setAttribute('aria-label','Mark '+item.text+' complete');box.onchange=()=>{item.done=box.checked;save();render();renderEodTasks()};
   const label=document.createElement('span');label.textContent=item.text;
   const edit=document.createElement('button');edit.type='button';edit.className='task-action';edit.textContent='Edit';edit.setAttribute('aria-label','Edit '+item.text);
   edit.onclick=()=>{
    const editor=document.createElement('form');editor.className='edit-form';
    const field=document.createElement('input');field.type='text';field.maxLength=160;field.value=item.text;field.setAttribute('aria-label','Edit task');
    const saveEdit=document.createElement('button');saveEdit.type='submit';saveEdit.textContent='Save';
    const cancel=document.createElement('button');cancel.type='button';cancel.className='cancel-edit';cancel.textContent='Cancel';cancel.onclick=render;
    editor.append(field,saveEdit,cancel);
    editor.onsubmit=event=>{event.preventDefault();const text=field.value.trim();if(!text){field.focus();return}item.text=text;save();render();renderEodTasks()};
    row.replaceChildren(box,editor);field.focus();field.select();
   };
   const del=document.createElement('button');del.type='button';del.className='task-action delete-task';del.textContent='Delete';del.setAttribute('aria-label','Delete '+item.text);del.onclick=()=>{items=items.filter(x=>x.id!==item.id);eodSelected.delete(item.id);save();render();renderEodTasks()};
   row.append(box,label,edit,del);list.append(row)
  });
  renderEodTasks();
 }
 document.querySelector('#today').textContent=new Intl.DateTimeFormat(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'}).format(new Date());
 document.querySelector('#form').onsubmit=e=>{e.preventDefault();const input=document.querySelector('#new-item'),text=input.value.trim();if(!text)return;items.push({id:Date.now()+'-'+Math.random(),text,done:false});save();render();input.value='';input.focus()};
 document.querySelector('#reset').onclick=()=>{items=items.map(x=>({...x,done:false}));save();render()};
 const panel=document.querySelector('#eod-panel');
 document.querySelector('#open-eod').onclick=()=>{eodSelected=new Set(items.filter(item=>item.done).map(item=>item.id));panel.hidden=false;renderEodTasks();panel.scrollIntoView({behavior:'smooth',block:'start'})};
 document.querySelector('#close-eod').onclick=()=>{panel.hidden=true};
 const meetingToggle=document.querySelector('#include-meeting');
 meetingToggle.onchange=()=>{document.querySelector('#meeting-fields').hidden=!meetingToggle.checked;if(meetingToggle.checked&&!meetingsList.children.length)addMeeting()};
 const meetingsList=document.querySelector('#meetings-list');
 let meetingCount=0;
 function addMeeting(){
  meetingCount++;
  const card=document.createElement('div');card.className='meeting-card';
  const heading=document.createElement('div');heading.className='meeting-heading';
  const titleLabel=document.createElement('strong');titleLabel.textContent='Meeting '+meetingCount;
  const remove=document.createElement('button');remove.type='button';remove.className='task-action delete-task';remove.textContent='Remove';remove.onclick=()=>{card.remove();renumberMeetings()};
  heading.append(titleLabel,remove);
  const fields=document.createElement('div');fields.className='field-grid';
  const names=[['title','Meeting title','e.g. WebDev Onboarding'],['when','Date and time','e.g. December 15, 2026 (1:00 PM)'],['who','Organizer','Who organized it?'],['where','Platform','e.g. Google Meet']];
  names.forEach(([name,labelText,placeholder])=>{const label=document.createElement('label');label.textContent=labelText;const input=document.createElement('input');input.type='text';input.dataset.meetingField=name;input.placeholder=placeholder;label.append(input);fields.append(label)});
  card.append(heading,fields);meetingsList.append(card);
 }
 function renumberMeetings(){[...meetingsList.querySelectorAll('.meeting-heading strong')].forEach((label,index)=>label.textContent='Meeting '+(index+1));meetingCount=meetingsList.children.length}
 document.querySelector('#add-meeting').onclick=addMeeting;
 const formattedDate=()=>{const d=new Date();return String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getDate()).padStart(2,'0')+'/'+d.getFullYear()};
 document.querySelector('#generate-eod').onclick=()=>{
  const bullets=items.filter(item=>eodSelected.has(item.id)).map(item=>'-'+item.text);
  const lines=['Subject: EOD REPORT_'+formattedDate(),'','Good Day!','','For today\'s task here is what I accomplished:','',...(bullets.length?bullets:['-']),'' ];
  if(meetingToggle.checked){
   [...meetingsList.children].forEach(card=>{
    const value=name=>card.querySelector('[data-meeting-field="'+name+'"]').value.trim();
    lines.push('What: '+(value('title')||'(Meeting title)'),'When: '+(value('when')||'(Date and Time)'),'Who: '+(value('who')||'(Who organized the meeting)'),'Where: '+(value('where')||'(Platform used)'),'');
   });
  }
  lines.push('Thank you and Godbless','','Stay Safe and Healthy','','Best Regards,',document.querySelector('#signature-name').value.trim()||'Name',document.querySelector('#signature-department').value.trim()||'Department',document.querySelector('#signature-email').value.trim()||'HSI Gmail');
  document.querySelector('#eod-output').value=lines.join('\n');
  document.querySelector('#eod-result').hidden=false;
 };
 document.querySelector('#copy-eod').onclick=async()=>{
  const output=document.querySelector('#eod-output');
  try{await navigator.clipboard.writeText(output.value)}catch(_){output.select();document.execCommand('copy')}
  document.querySelector('#copy-status').textContent='Copied to clipboard.';
 };
 render();
})();
