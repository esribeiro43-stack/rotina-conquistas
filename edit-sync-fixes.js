(function(){
  const markLocalEdit=()=>{window.localEditPendingUntil=Date.now()+10000;if(typeof queueRemoteSync==='function')queueRemoteSync()};
  window.markLocalEdit=markLocalEdit;
  const originalSaveAll=window.saveAll;
  if(originalSaveAll)window.saveAll=function(){document.querySelectorAll('#tasks .task-edit').forEach((field,index)=>{if(!draftTasks[current]?.[index])return;draftTasks[current][index][field.classList.contains('time-edit')?0:1]=field.value});const result=originalSaveAll();markLocalEdit();return result};
  document.addEventListener('input',event=>{if(event.target.matches('#tasks .task-edit,#screen .screen-app-field,#screen .protected-field,#financialConfig input,#settings input'))markLocalEdit()});
  document.addEventListener('change',event=>{if(event.target.matches('#screen .screen-app-field,#screen .protected-field,#financialConfig input,#settings input'))markLocalEdit()});
  data.familySettings=data.familySettings||{homeworkTime:'17:00',monthlyMax:30};
  const homework=document.getElementById('homeworkTime'),monthly=document.getElementById('monthlyMax');
  if(homework){homework.value=data.familySettings.homeworkTime||'17:00';homework.addEventListener('input',()=>{data.familySettings.homeworkTime=homework.value;saveData(false);markLocalEdit()})}
  if(monthly){monthly.value=data.familySettings.monthlyMax??30;monthly.addEventListener('input',()=>{data.familySettings.monthlyMax=Number(monthly.value)||0;saveData(false);markLocalEdit()})}
  const originalRefresh=window.refreshSharedFamilyState;
  if(originalRefresh)window.refreshSharedFamilyState=async function(){if(Date.now()<(window.localEditPendingUntil||0))return;return originalRefresh()};
  const originalSync=window.syncCurrentState;
  if(originalSync)window.syncCurrentState=async function(){const result=await originalSync();if(remoteReady&&isAdmin){for(const key of ['younger','older']){const child=remoteChildren[key],rows=await supabaseClient.from('task_templates').select('id,sort_order').eq('child_id',child.id).eq('active',true).order('sort_order');for(const row of rows.data||[])if(Number(row.sort_order)>=data.tasks[key].length)await supabaseClient.from('task_templates').update({active:false}).eq('id',row.id)}}return result};
})();
