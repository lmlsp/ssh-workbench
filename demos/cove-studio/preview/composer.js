/* Editor enhancements. Keep the catalog, save, and execution controllers authoritative. */
(() => {
  'use strict';
  const editor = $('#editor'), flow = $('#flow-fields'), commands = $('#command-fields');
  if (!editor || !flow || !commands) return;
  const form = $('#editor-form'), list = $('#step-list'), choice = $('#step-choice');
  const connection = $('#edit-connection'), user = $('#edit-user'), save = $('#save');
  const maxSteps = 24, minSteps = 2, maxGroupLength = 32;
  const isEnglish = () => (window.wbLocale?.language || document.documentElement.lang).startsWith('en');
  const t = (zh, en) => isEnglish() ? en : zh;
  const node = (tag, className = '', text = '') => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  };
  const act = (className, label, handler) => {
    const element = node('button',className,label);
    element.type = 'button';
    element.addEventListener('click',handler);
    return element;
  };
  const content = (element, zh, en) => { element.textContent = t(zh,en); };
  const sharedName = () => t('公共步骤', 'Shared steps');
  const stepLabel = number => t(`第 ${number} 步`, `Step ${number}`);
  const countText = count => t(`${count} 步`, `${count} ${count === 1 ? 'step' : 'steps'}`);
  const newView = () => ({query:'', groups:new Set(), waitOpen:new Set(), ready:null});
  let key = null, view = newView(), suspended = null, copyName = '';
  let renamedFrom = null, groupingEntry = null, groupingEditor = null;
  let picker, plan, impact, returning;

  function firstCommand() {
    return byId('commands',state.editor?.steps[0]?.id);
  }
  // Exactly the same eligibility as showContext(): connection + effective execution user,
  // with commands that switch users excluded. Filtering does not broaden that set.
  function eligible() {
    const first = firstCommand();
    return state.model.commands.filter(item =>
      item.connection === connection.value && !item.switchTo && (!first || item.user === first.user));
  }

  function setup() {
    if (picker) return;
    editor.classList.add('wb-composer');
    const search = node('input','composer-search');
    search.id = 'composer-search';
    search.type = 'search';
    search.autocomplete = 'off';
    search.setAttribute('aria-controls',choice.id);
    const heading = node('h3','composer-heading'); heading.id = 'composer-picker-title';
    const create = act('composer-create','',suspendForCommand);
    create.id = 'composer-create-command';
    const section = node('section','composer-section composer-picker');
    section.setAttribute('aria-labelledby',heading.id);
    const top = node('div','composer-section-head');
    top.append(heading,create);
    const scope = node('p','composer-muted');
    const searchLabel = node('label','composer-sr'); searchLabel.htmlFor = search.id;
    const result = node('p','composer-muted composer-result'); result.id = 'composer-results'; result.setAttribute('role','status');
    const pickLabel = flow.querySelector('label[for="step-choice"]');
    pickLabel.classList.add('composer-sr');
    const row = choice.parentElement; row.classList.add('composer-picker-row');
    const ready = node('div','composer-ready'); ready.hidden = true;
    section.append(top,scope,searchLabel,search,pickLabel,row,result,ready);
    const obsolete = flow.querySelector(':scope > .field-hint');
    if (obsolete) obsolete.hidden = true;
    const legend = flow.querySelector('.step-legend'); if (legend) legend.hidden = true;
    flow.prepend(section);
    picker = {search,searchLabel,heading,create,scope,result,pickLabel,ready,add:$('#add-step')};

    search.addEventListener('input', () => { view.query=search.value; updateChoices(); });
    search.addEventListener('keydown', event => {
      if (event.key !== 'Enter') return;
      event.preventDefault();
      if (!picker.add.disabled) appendStep(choice.value,'search');
    });
    picker.add.onclick = () => appendStep(choice.value,'add');

    const preview = node('section','composer-section composer-plan');
    const title = node('h3','composer-heading'); title.id = 'composer-preview-title';
    preview.setAttribute('aria-labelledby',title.id);
    const tip = node('p','composer-muted'), summary = node('p','composer-plan-summary');
    summary.id = 'composer-preview-summary'; summary.setAttribute('role','status');
    const groups = node('ul','composer-groups');
    groups.id = 'composer-preview-groups';
    const groupEdit = node('div','composer-inline'); groupEdit.hidden = true;
    preview.append(title,tip,groups,groupEdit,summary);
    section.after(preview);

    const stepHead = node('div','composer-section-head composer-sequence-head');
    const stepTitle = node('h3','composer-heading'); stepTitle.id = 'composer-sequence-title';
    list.setAttribute('aria-labelledby',stepTitle.id);
    const stepCount = node('span','composer-count'); stepCount.id = 'composer-step-count';
    const stepHelp = node('p','composer-muted'); stepHelp.id = 'composer-step-help';
    stepHead.append(stepTitle,stepCount);
    list.before(stepHead,stepHelp);
    const empty = node('p','composer-empty'); empty.id = 'composer-no-steps'; list.after(empty);

    const waitToolbar = flow.querySelector('.wait-bulk');
    const waitDetails = node('details','composer-bulk');
    const waitSummary = node('summary','composer-bulk-title');
    const waitHint = node('p','composer-muted');
    waitToolbar.before(waitDetails); waitDetails.append(waitSummary,waitHint,waitToolbar);
    list.after(empty,waitDetails);
    plan = {title,tip,summary,groups,groupEdit,stepTitle,stepCount,stepHelp,empty,waitDetails,waitSummary,waitHint};

    impact = node('section','composer-section composer-impact'); impact.id = 'composer-impact';
    impact.hidden = true; commands.prepend(impact);
    returning = node('p','composer-return composer-muted'); returning.hidden = true;
    returning.id = 'composer-return-notice'; commands.prepend(returning);
    connection.addEventListener('change',() => {
      if (state.editor?.collection !== 'flows') return;
      view = newView();
      plan.waitDetails.open = false;
      drawStepsEnhanced();
    });
    const blockCloseWhileSaving = event => {
      if (state.editor?.collection==='commands' && save.disabled) {
        event.preventDefault();
        event.stopImmediatePropagation();
      }
    };
    editor.addEventListener('cancel',blockCloseWhileSaving);
    for (const control of [$('#editor-close'),$('#cancel-edit')]) control.addEventListener('click',blockCloseWhileSaving,true);
    form.addEventListener('submit',event => {
      if (state.editor?.collection !== 'flows' || state.editor.steps.length >= minSteps && state.editor.steps.length <= maxSteps) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      message('#editor-error',t('请添加 2–24 个步骤。','Add between 2 and 24 steps.'));
    },true);
  }

  function localize() {
    content(picker.heading,'添加指令','Add commands');
    content(picker.create,'＋ 新建指令','+ New command');
    content(picker.searchLabel,'搜索可添加的指令','Search eligible commands');
    picker.search.placeholder = t('按指令名、类型或目录搜索','Search by name, type, or directory');
    content(picker.pickLabel,'选择已有指令','Choose an existing command');
    content(picker.add,'添加步骤','Add step');
    content(plan.title,'选择分组，预览执行范围','Preview by group');
    content(plan.tip,'公共步骤始终包含；命名分组仅在选中时包含。这里的勾选只用于预览，不会保存或执行。',
      'Shared steps are always included. Named groups are included only when selected. Preview choices are never saved or run.');
    content(plan.stepTitle,'执行顺序','Step order');
    content(plan.empty,'还没有步骤。从上方添加第一条指令。','No steps yet. Add a command above to get started.');
    content(plan.waitSummary,'批量等待时间（选填）','Bulk wait time (optional)');
    content(plan.waitHint,'等待只发生在两个实际执行的步骤之间，最后执行的一步不等待。',
      'Waits apply between included steps. The last included step never waits.');
    const wait = $('#edit-wait-all');
    if (wait.previousSibling?.nodeType === Node.TEXT_NODE)
      wait.previousSibling.textContent = t('等待（秒）','Wait (seconds)');
    content($('#apply-edit-wait'),'应用到全部步骤','Apply to all steps');
  }

  function syncView() {
    if (key === state.editor) return;
    key = state.editor;
    view = newView();
    renamedFrom = null; groupingEntry = null; groupingEditor = null;
    plan.waitDetails.open = false;
  }

  function updateChoices(prefer) {
    const items = eligible(), query = view.query.trim().toLocaleLowerCase();
    const found = items.filter(item => [item.name,item.type,item.directory,item.user]
      .filter(Boolean).join(' ').toLocaleLowerCase().includes(query));
    const old = prefer || choice.value;
    select(choice,found.length ? found.map(item => [item.id,[item.name,item.user].filter(Boolean).join(' · ')]) :
      [['',t('无可选指令','No commands available')]],old);
    const full = state.editor.steps.length >= maxSteps;
    choice.disabled = !found.length || full;
    picker.add.disabled = choice.disabled;
    picker.create.disabled = !connection.value || full;
    picker.search.disabled = full;
    const current = byId('connections',connection.value) || state.editor.nested;
    const login = firstCommand()?.user;
    picker.scope.textContent = (current?.name || t('未选择连接','No SSH connection')) + ' · ' +
      (login ? t(`仅执行用户 ${login}`,`Execution user: ${login}`) :
        t('第一步决定执行用户','The first step sets the execution user'));
    picker.result.textContent = full ? t('已达到 24 步上限。','24-step limit reached.') :
      !items.length ? t('没有符合此连接和执行用户的指令。','No commands match this connection and execution user.') :
      !found.length ? t('没有匹配的指令。','No matching commands.') :
      t(`${found.length} 条可选指令`,`${found.length} eligible ${found.length === 1 ? 'command' : 'commands'}`);
    updateReady();
  }

  function updateReady() {
    const entry = view.ready && eligible().find(item => item.id === view.ready);
    picker.ready.hidden = !entry;
    picker.ready.replaceChildren();
    if (!entry) return;
    const ready = node('span','',t(`已新建「${entry.name}」，尚未加入流程。`,`“${entry.name}” was saved. It is not in the flow yet.`));
    const add = act('','',() => appendStep(entry.id,'search'));
    add.id = 'composer-add-created';
    content(add,'加入流程','Add to flow');
    add.disabled = state.editor.steps.length >= maxSteps;
    picker.ready.append(ready,add);
  }

  function appendStep(id, focus) {
    const steps = state.editor?.steps;
    if (state.editor?.collection !== 'flows' || steps.length >= maxSteps || !eligible().some(item => item.id === id)) return;
    steps.push({id,group:'',wait:0});
    if (view.ready === id) view.ready = null;
    drawStepsEnhanced();
    const control = focus === 'search' ? picker.search : picker.add;
    (control.disabled ? list.lastElementChild?.querySelector('.step-grip') : control)?.focus();
  }

  function buckets() {
    const names = new Map([['',[]]]);
    state.editor.steps.forEach((step,index) => {
      if (!names.has(step.group)) names.set(step.group,[]);
      names.get(step.group).push(index+1);
    });
    return names;
  }

  function refreshPlan() {
    const names = buckets();
    for (const group of view.groups) if (!names.has(group)) view.groups.delete(group);
    if (renamedFrom && !names.has(renamedFrom)) cancelRename();
    const shared = names.get('').length;
    const included = shared + Array.from(view.groups, name=>names.get(name).length).reduce((a,b)=>a+b,0);
    const stepCount = state.editor.steps.length;
    plan.summary.textContent = t(`包含 ${included} 步 · 跳过 ${stepCount-included} 步`,
      `${included} included · ${stepCount-included} skipped`);
    if (names.size > 1 && !view.groups.size)
      plan.summary.textContent += t(' · 实际运行需选择至少一个命名分组',' · Select at least one named group when running');
    plan.groups.replaceChildren(...Array.from(names, ([name,numbers]) => {
      const row = node('li','composer-group-preview');
      const active = !name || view.groups.has(name);
      row.dataset.included = String(active);
      const label = node(name ? 'label' : 'span','composer-group-label');
      if (name) {
        const checkbox = node('input'); checkbox.type='checkbox'; checkbox.checked=active;
        checkbox.dataset.group = name;
        checkbox.setAttribute('aria-label',t(`预览分组 ${name}`,`Preview group ${name}`));
        checkbox.addEventListener('change',() => {
          if (checkbox.checked) view.groups.add(name); else view.groups.delete(name);
          refreshPlan();
          [...plan.groups.querySelectorAll('input')].find(input=>input.dataset.group===name)?.focus();
        });
        label.append(checkbox);
      }
      label.append(node('strong','',name || sharedName()),node('span','composer-muted',countText(numbers.length)));
      row.append(label,node('span','composer-group-state',name ?
        (active ? t('包含','Included') : t('跳过','Skipped')) : t('始终包含','Always included')));
      if (name) {
        const edit = act('composer-rename','',()=>renameGroup(name));
        content(edit,'重命名','Rename');
        edit.setAttribute('aria-label',t(`重命名分组 ${name}`,`Rename group ${name}`));
        row.append(edit);
      }
      return row;
    }));
    state.editor.steps.forEach((step,index) => {
      const row = list.children[index];
      if (!row) return;
      const active = !step.group || view.groups.has(step.group);
      row.dataset.included = String(active);
      content(row.querySelector('.composer-step-state'),
        active ? '包含' : '跳过', active ? 'Included' : 'Skipped');
    });
  }

  function inlineGroup(element, {value='', label, action, commit, cancel}) {
    const input = node('input');
    input.value = value; input.maxLength=maxGroupLength; input.autocomplete = 'off';
    input.placeholder = t('例如 Portal','For example, Portal');
    input.setAttribute('aria-label',label);
    const error = node('p','composer-inline-error'); error.hidden = true; error.setAttribute('role','alert');
    const apply = () => {
      const name = input.value.trim();
      if (!name) {
        error.hidden = false; content(error,'请输入分组名称。','Enter a group name.');
        input.focus(); return;
      }
      const problem = commit(name);
      if (problem) { error.hidden = false; error.textContent = problem; input.focus(); }
    };
    const done = act('composer-inline-apply',action,apply);
    const close = act('',t('取消','Cancel'),cancel);
    input.addEventListener('keydown',event => {
      if (event.key==='Enter' || event.key==='Escape') {
        event.preventDefault(); event.stopPropagation();
        if (event.key==='Enter') apply(); else cancel();
      }
    });
    element.replaceChildren(input,done,close,error);
    element.hidden = false;
    input.focus();
    if (value) input.select();
    return input;
  }

  function cancelRename() {
    const name = renamedFrom;
    renamedFrom = null;
    plan.groupEdit.hidden = true;
    plan.groupEdit.replaceChildren();
    return name;
  }

  function renameGroup(name) {
    renamedFrom = name;
    inlineGroup(plan.groupEdit,{
      value:name,
      label:t(`分组 ${name} 的新名称`,`New name for group ${name}`),
      action:t('保存名称','Save name'),
      cancel:() => {
        cancelRename();
        const target = [...plan.groups.querySelectorAll('input')].find(input=>input.dataset.group===name);
        target?.closest('li').querySelector('.composer-rename')?.focus();
      },
      commit:next => {
        if (name!==next && buckets().has(next)) return t('此分组名称已存在。','A group already uses this name.');
        for (const step of state.editor.steps) if (step.group===name) step.group=next;
        if (view.groups.delete(name)) view.groups.add(next);
        cancelRename(); drawStepsEnhanced();
        const target = [...plan.groups.querySelectorAll('input')].find(input=>input.dataset.group===next);
        target?.closest('li').querySelector('.composer-rename')?.focus();
      },
    });
  }

  function drawStepsEnhanced() {
    if (state.editor?.collection !== 'flows') return false;
    setup(); syncView(); localize();
    if (groupingEditor) { groupingEditor = null; groupingEntry = null; }
    picker.search.value = view.query;
    const steps = state.editor.steps, names = [...buckets().keys()].filter(Boolean);
    updateChoices();
    plan.stepCount.textContent = t(`${steps.length} / 24 步`,`${steps.length} / 24 steps`);
    plan.stepHelp.textContent = steps.length < minSteps ?
      t('保存前至少添加 2 步。','Add at least 2 steps before saving.') :
      t('拖动手柄或按 ↑ / ↓ 排序。每步可独立设置等待。','Drag a handle or use ↑ / ↓ to reorder. Set waits only where needed.');
    plan.empty.hidden = Boolean(steps.length);
    list.hidden = !steps.length;
    plan.waitDetails.hidden = !steps.length;
    $('#apply-edit-wait').disabled = !steps.length;
    save.disabled = steps.length < minSteps || steps.length > maxSteps;

    list.replaceChildren(...steps.map((entry,index) => {
      const command = byId('commands',entry.id);
      const name = command?.name || t('未知指令','Unknown command');
      const row = node('li','flow-step composer-step');
      const label = stepLabel(index+1);
      const grip = act('step-grip','',()=>{});
      grip.title=t('拖动或用上下方向键排序','Drag or press Up / Down to reorder');
      grip.setAttribute('aria-label',t(`调整第 ${index+1} 步：${name}`,`Move step ${index+1}: ${name}`));
      bindStepDrag(grip,row,index);
      const number = node('span','step-order',String(index+1).padStart(2,'0'));
      number.setAttribute('aria-hidden','true');
      const identity = node('div','composer-step-identity');
      const title = node('strong','step-name',name);
      const status = node('span','composer-step-state');
      identity.append(title,status);

      const group = node('select','step-group');
      group.setAttribute('aria-label',t(`第 ${index+1} 步分组`,`Group for step ${index+1}`));
      const groupAdd = node('div','composer-inline composer-add-group'); groupAdd.hidden = true;
      const options = [new Option(sharedName(),''),...names.map(value=>new Option(value,value))];
      const addOption = new Option(t('＋ 新分组','+ New group'),'');
      addOption.dataset.newGroup='true'; options.push(addOption);
      group.append(...options);
      group.value=entry.group;
      group.addEventListener('change',() => {
        if (group.selectedOptions[0]?.dataset.newGroup) {
          if (groupingEditor && groupingEditor!==groupAdd) {
            const previousSelect = groupingEditor.parentElement.querySelector('.step-group');
            previousSelect.value=groupingEntry.group;
            groupingEditor.hidden=true; groupingEditor.replaceChildren();
          }
          groupingEntry=entry; groupingEditor=groupAdd;
          group.value=entry.group;
          inlineGroup(groupAdd,{
            label:t(`${label}的新分组名称`,`New group name for step ${index+1}`),
            action:t('设置分组','Set group'),
            cancel:() => {
              groupAdd.hidden = true; groupAdd.replaceChildren();
              groupingEntry=null; groupingEditor=null; group.focus();
            },
            commit:name => {
              entry.group=name;
              drawStepsEnhanced();
              list.children[index]?.querySelector('.step-group')?.focus();
            },
          });
        } else {
          entry.group=group.value;
          drawStepsEnhanced();
          list.children[index]?.querySelector('.step-group')?.focus();
        }
      });

      const waitBox = node('div','composer-wait');
      if (entry.wait || view.waitOpen.has(entry)) {
        const wait = waitInput(entry,t(`第 ${index+1} 步执行后等待（秒）`,`Wait after step ${index+1} (seconds)`));
        wait.lastChild.textContent=t('秒','s');
        const clear=act('composer-wait-clear','×',()=>{
          entry.wait=0; view.waitOpen.delete(entry); drawStepsEnhanced();
          list.children[index]?.querySelector('.composer-wait-add')?.focus();
        });
        clear.setAttribute('aria-label',t(`清除第 ${index+1} 步等待`,`Clear wait for step ${index+1}`));
        waitBox.append(wait,clear);
      } else {
        const add=act('composer-wait-add',t('＋ 等待','+ Wait'),()=>{
          view.waitOpen.add(entry); drawStepsEnhanced();
          const input=list.children[index]?.querySelector('.step-wait input');
          input?.focus(); input?.select();
        });
        add.setAttribute('aria-label',t(`为第 ${index+1} 步设置等待`,`Set a wait for step ${index+1}`));
        waitBox.append(add);
      }
      const remove = act('composer-step-remove',t('移除','Remove'),() => {
        steps.splice(index,1); view.waitOpen.delete(entry); drawStepsEnhanced();
        (list.children[Math.min(index,list.children.length-1)]?.querySelector('.step-grip') || picker.search)?.focus();
      });
      remove.setAttribute('aria-label',t(`移除第 ${index+1} 步：${name}`,`Remove step ${index+1}: ${name}`));
      row.append(grip,number,identity,group,waitBox,remove,groupAdd);
      return row;
    }));
    refreshPlan();
    return true;
  }

  function suspendForCommand() {
    if (state.editor?.collection !== 'flows' || suspended || !connection.value) return;
    const activeUser = firstCommand()?.user;
    suspended = {stage:'next', edit:state.editor, view, scroll:editor.scrollTop, bulkOpen:plan.waitDetails.open,
      bulkValue:$('#edit-wait-all').value, name:$('#edit-name').value, type:$('#edit-type').value,
      connection:connection.value, user:activeUser, error:$('#editor-error').textContent, saved:null};
    editor.close();
  }

  editor.addEventListener('close',() => {
    connection.disabled=false; user.readOnly=false; copyName='';
    if (!suspended) return;
    if (suspended.stage==='next') {
      const data = suspended;
      data.stage='command';
      openEditor('commands', {connection:data.connection,user:data.user,
        nested:data.edit.nested,terminal:data.edit.terminal});
      if ($('#editor').open) $('#edit-name').focus();
    } else if (suspended.stage==='command') {
      const data = suspended;
      suspended = null;
      const edit = data.edit;
      openEditor('flows',{id:edit.id,connection:edit.connection,app:edit.app,
        nested:edit.nested,terminal:edit.terminal,name:data.name,type:data.type});
      connection.value=data.connection;
      state.editor=edit; key=edit; view=data.view;
      if (data.saved?.id) view.ready=data.saved.id;
      drawStepsEnhanced();
      plan.waitDetails.open=data.bulkOpen;
      $('#edit-wait-all').value=data.bulkValue;
      message('#editor-error',data.error);
      const focus = view.ready && $('#composer-add-created') || picker.create;
      focus?.focus({preventScroll:true}); editor.scrollTop=data.scroll;
      if (view.ready) focus?.scrollIntoView({block:'nearest'});
    }
  });

  function flowReferences(id) {
    return !id ? [] : state.model.flows.flatMap(flow => {
      const matches = flow.steps.flatMap((command,index)=>command===id?[index+1]:[]);
      return matches.length ? [{name:flow.name,matches}] : [];
    });
  }

  function beginCopy() {
    if (!state.editor?.id || state.editor.collection!=='commands' || save.disabled) return;
    const original = byId('commands',state.editor.id);
    copyName = original?.name || $('#edit-name').value.trim() || t('原指令','Original command');
    const names = new Set(state.model.commands.map(item=>item.name));
    const stem = $('#edit-name').value.trim() || copyName;
    let name;
    for (let n=1;;n++) {
      const suffix = t(n===1?'（副本）':`（副本 ${n}）`,n===1?' (copy)':` (copy ${n})`);
      name = Array.from(stem).slice(0,60-suffix.length).join('')+suffix;
      if (!names.has(name)) break;
    }
    // Drop the previous editor object as well as the field, so an in-flight
    // reveal from the original command cannot populate the new command.
    state.editor = {...state.editor,id:undefined,passwordSet:false,secretTouched:false,
      params:{...state.editor.params}};
    const secret = $('#edit-secret');
    secret.value=''; secret.type='password';
    secret.placeholder = secret.disabled ? t('演示不收集密码','The demo does not collect passwords') :
      t('可留空，或为新指令单独输入','Leave blank or enter a new value for this command');
    $('#clear-secret').hidden=true;
    content($('#toggle-secret'),'显示','Show');
    $('#edit-name').value=name;
    message('#editor-error');
    commandContext();
    $('#edit-name').select();
  }

  function commandContext() {
    impact.hidden=true; impact.replaceChildren();
    returning.hidden=!(suspended?.stage==='command');
    connection.disabled=!returning.hidden;
    user.readOnly=!returning.hidden && Boolean(suspended.user);
    if (!returning.hidden) {
      returning.textContent = t('此指令保存或取消后会返回流程草稿，现有步骤不会丢失。',
        'Save or cancel to return to the flow draft without losing any steps.');
      content($('#editor-title'),'新建流程指令','New command for flow');
    }
    if (copyName) {
      impact.hidden=false;
      content($('#editor-title'),'新建指令副本','New command copy');
      impact.append(node('strong','',t(`从「${copyName}」另存`,`Copy of “${copyName}”`)),
        node('p','composer-muted',t('保存会创建新指令。原指令、已有流程和密码不会被复制或修改。',
          'Saving creates a new command. The original command and workflows stay unchanged. No password is copied.')));
      return;
    }
    const refs=flowReferences(state.editor.id);
    if (!refs.length) return;
    impact.hidden=false;
    const header = node('div','composer-section-head');
    const heading = node('h3','composer-heading',
      t(`已在 ${refs.length} 个流程中使用`,`Used by ${refs.length} ${refs.length===1?'flow':'flows'}`));
    const copy = act('composer-copy',t('另存为新指令','Save as a new command'),beginCopy);
    copy.id='composer-copy-command';
    header.append(heading,copy);
    const warning=node('p','composer-muted',t('保存修改会影响下列步骤。另存不会修改引用，也不会复制密码。',
      'Saving changes affects the steps below. A copy leaves references unchanged and does not copy passwords.'));
    const links=node('ul','composer-references');
    for (const {name,matches} of refs) {
      const row=node('li');
      row.append(node('strong','',name),node('span','composer-muted',matches.map(stepLabel).join(t('、',', '))));
      links.append(row);
    }
    impact.append(header,warning,links);
  }

  window.wbComposer = {
    drawSteps:drawStepsEnhanced,
    opened() {
      setup();
      const type=state.editor?.collection;
      editor.dataset.composer=type||'';
      if (type==='commands') {
        save.disabled=false;
        commandContext();
      } else if (type!=='flows') {
        save.disabled=false;
      }
    },
    saved(entity) {
      if (suspended?.stage==='command' && state.editor?.collection==='commands' && entity?.id) suspended.saved=entity;
    },
  };
  window.addEventListener('wb:language',() => {
    if (!editor.open || !picker) return;
    if (state.editor?.collection==='flows') {
      const focused=document.activeElement;
      const choiceName=focused?.getAttribute('aria-label') || '';
      if (renamedFrom) cancelRename();
      drawStepsEnhanced();
      if (!focused?.isConnected && choiceName)
        Array.from(editor.querySelectorAll('[aria-label]')).find(item=>item.getAttribute('aria-label')===choiceName)?.focus();
    } else if (state.editor?.collection==='commands') commandContext();
  });
})();
