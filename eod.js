(() => {
 const key='daily-checklist-v1';
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
 let items=[];
 try{
  const passed=new URLSearchParams(location.search).get('tasks');
  if(passed){const parsed=JSON.parse(passed);if(Array.isArray(parsed))items=parsed}
  else{
   const saved=JSON.parse(localStorage.getItem(key));
   if(saved&&Array.isArray(saved.items))items=saved.items.map(item=>({...item,done:saved.date===today()&&item.done===true}));
  }
 }catch(_){}
 const selected=new Set(items.filter(item=>item.done).map(item=>item.id));
 const taskList=document.querySelector('#eod-tasks');
 if(!items.length){const empty=document.createElement('li');empty.className='eod-empty';empty.textContent='Your routine is empty. Add tasks on the checklist page.';taskList.append(empty)}
 items.forEach(item=>{
  const row=document.createElement('li'),box=document.createElement('input'),text=document.createElement('span');
  box.type='checkbox';box.checked=selected.has(item.id);box.setAttribute('aria-label','Include '+item.text+' in EOD');
  box.onchange=()=>{if(box.checked)selected.add(item.id);else selected.delete(item.id)};
  text.textContent=item.text;row.append(box,text);taskList.append(row);
 });
 const extraKey='daily-eod-extras-v1';
 let extraItems=[];
 try{
  const savedExtras=JSON.parse(sessionStorage.getItem(extraKey));
  if(savedExtras&&savedExtras.date===today()&&Array.isArray(savedExtras.items))extraItems=savedExtras.items;
  else sessionStorage.removeItem(extraKey);
 }catch(_){}
 const extraList=document.querySelector('#extra-list');
 const saveExtras=()=>{try{sessionStorage.setItem(extraKey,JSON.stringify({date:today(),items:extraItems}))}catch(_){}};
 function renderExtras(){
  extraList.replaceChildren();
  extraItems.forEach((item,index)=>{
   const row=document.createElement('li');row.className='extra-row';
   const category=document.createElement('select');category.setAttribute('aria-label','Category for accomplishment '+(index+1));
   [['','Choose team'],['WebDev','WebDev'],['SysAd','SysAd']].forEach(([value,label])=>{const option=document.createElement('option');option.value=value;option.textContent=label;category.append(option)});
   category.value=item.category||'';category.onchange=()=>{item.category=category.value;saveExtras()};
   const input=document.createElement('input');input.type='text';input.maxLength=200;input.value=item.text;input.placeholder='What else did you accomplish?';input.setAttribute('aria-label','Additional accomplishment '+(index+1));
   input.oninput=()=>{item.text=input.value;saveExtras()};
   const remove=document.createElement('button');remove.type='button';remove.className='remove-meeting';remove.textContent='Remove';remove.setAttribute('aria-label','Remove accomplishment '+(index+1));remove.onclick=()=>{extraItems=extraItems.filter(candidate=>candidate.id!==item.id);saveExtras();renderExtras()};
   row.append(category,input,remove);extraList.append(row);
  });
 }
 document.querySelector('#add-extra').onclick=()=>{
  extraItems.push({id:Date.now()+'-'+Math.random(),text:''});saveExtras();renderExtras();
  extraList.lastElementChild.querySelector('input').focus();
 };
 renderExtras();
 const meetingToggle=document.querySelector('#include-meeting');
 const meetingFields=document.querySelector('#meeting-fields');
 const meetingsList=document.querySelector('#meetings-list');
 function renumber(){[...meetingsList.querySelectorAll('.meeting-heading strong')].forEach((el,index)=>el.textContent='Meeting '+(index+1))}
 function addMeeting(){
  const card=document.createElement('div');card.className='meeting-card';
  const heading=document.createElement('div');heading.className='meeting-heading';
  const title=document.createElement('strong');title.textContent='Meeting '+(meetingsList.children.length+1);
  const remove=document.createElement('button');remove.type='button';remove.className='remove-meeting';remove.textContent='Remove';remove.onclick=()=>{card.remove();renumber()};
  heading.append(title,remove);
  const grid=document.createElement('div');grid.className='field-grid';
  const teamLabel=document.createElement('label');teamLabel.textContent='Team (optional)';
  const teamSelect=document.createElement('select');teamSelect.dataset.meetingField='team';
  [['','No team'],['WebDev','WebDev'],['SysAd','SysAd']].forEach(([value,labelText])=>{const option=document.createElement('option');option.value=value;option.textContent=labelText;teamSelect.append(option)});
  teamLabel.append(teamSelect);grid.append(teamLabel);
  [['title','Meeting title','e.g. WebDev Onboarding'],['when','Date and time','e.g. December 15, 2026 (1:00 PM)'],['who','Organizer','Who organized it?'],['where','Platform','e.g. Google Meet']].forEach(([name,labelText,placeholder])=>{
   const label=document.createElement('label');label.textContent=labelText;
   const input=document.createElement('input');input.type='text';input.dataset.meetingField=name;input.placeholder=placeholder;
   label.append(input);grid.append(label);
  });
  card.append(heading,grid);meetingsList.append(card);
 }
 meetingToggle.onchange=()=>{meetingFields.hidden=!meetingToggle.checked;if(meetingToggle.checked&&!meetingsList.children.length)addMeeting()};
 document.querySelector('#add-meeting').onclick=addMeeting;
 const reportDate=()=>{const d=new Date();return String(d.getMonth()+1).padStart(2,'0')+'/'+String(d.getDate()).padStart(2,'0')+'/'+d.getFullYear()};
 document.querySelector('#generate-eod').onclick=()=>{
  const meetings=meetingToggle.checked?[...meetingsList.children].map(card=>{
   const value=name=>card.querySelector('[data-meeting-field="'+name+'"]').value.trim();
   return {title:value('title'),when:value('when'),who:value('who'),where:value('where'),team:value('team')};
  }):[];
  const taskBullets=items.filter(item=>selected.has(item.id)).map(item=>item.team?'- '+item.team+' | '+item.text:'- '+item.text);
  const filledExtras=extraItems.filter(item=>item.text.trim());
  const orderedExtras=filledExtras.filter(item=>!item.category).concat(filledExtras.filter(item=>item.category));
  const extraBullets=orderedExtras.map(item=>item.category?'- '+item.category+' | '+item.text.trim():'- '+item.text.trim());
  const meetingBullets=meetings.filter(meeting=>meeting.title).map(meeting=>meeting.team?'- '+meeting.team+' | Attended '+meeting.title:'- Attended '+meeting.title);
  const bullets=taskBullets.concat(extraBullets,meetingBullets);
  const lines=[
   'To: shanellashleychico.hs@gmail.com',
   'Cc: tsingson@highlysucceed.com, mjlemuel@highlysucceed.com, arnz@highlysucceed.com',
   'Bcc: richardyaojr.hs@gmail.com',
   'Subject: EOD REPORT_'+reportDate(),
   '',
   'Good Day!','','For today\'s task here is what I accomplished:','',
   ...(bullets.length?bullets:['-']),''
  ];
  meetings.forEach(meeting=>{
   lines.push('What: '+(meeting.title||'(Meeting title)'),'When: '+(meeting.when||'(Date and Time)'),'Who: '+(meeting.who||'(Who organized the meeting)'),'Where: '+(meeting.where||'(Platform used)'),'');
  });
  lines.push('Thank you and Godbless','','Stay Safe and Healthy','','Best Regards,',document.querySelector('#signature-name').value.trim()||'Name',document.querySelector('#signature-department').value.trim()||'Department',document.querySelector('#signature-email').value.trim()||'HSI Gmail');
  document.querySelector('#eod-output').value=lines.join('\n');
  document.querySelector('#eod-result').hidden=false;
 };
 document.querySelector('#copy-eod').onclick=async()=>{
  const output=document.querySelector('#eod-output');
  try{await navigator.clipboard.writeText(output.value)}catch(_){output.select();document.execCommand('copy')}
  document.querySelector('#copy-status').textContent='Copied to clipboard.';
 };
 const pageDate=today();
 window.setInterval(()=>{
  if(today()!==pageDate){extraItems=[];try{sessionStorage.removeItem(extraKey)}catch(_){}renderExtras()}
 },30000);
})();
