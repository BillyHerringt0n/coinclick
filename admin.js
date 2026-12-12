// Mounted only after /api/me. Authorization is enforced on every API call.
window.openControlPanel = function (api) {
  const button = document.createElement('button');
  button.id = 'ccAdmin';
  button.textContent = 'Управление AvenorClick   ↗';
  document.querySelector('#screen-profile .profile-hero').after(button);
  const dlg = document.createElement('dialog');
  dlg.id='ccDesk';
  dlg.setAttribute('translate','no');
  dlg.setAttribute('aria-label','Управление AvenorClick');
  dlg.innerHTML = `
    <header><div><small>AVENORCLICK   /   ADMIN</small><h2>Управление игрой</h2></div><button id="ccClose" aria-label="Закрыть">×</button></header>
    <div class="ccTotals"></div>
    <nav><button id="ccUsers" aria-pressed="true">Игроки</button><button id="ccMail" aria-pressed="false">Рассылки</button><button id="ccRefresh" aria-label="Обновить">↻</button></nav>
    <div id="ccError" role="alert"></div>
    <section id="ccList">
      <input id="ccQuery" type="search" placeholder="Имя, @username или Telegram ID" aria-label="Поиск игроков">
      <p>Баланс в игровых монетах с устройства игрока. Нажмите на строку для подробностей.</p>
      <div id="ccRows"></div>
      <footer><button id="ccPrev">Назад</button><span id="ccPage"></span><button id="ccNext">Далее</button></footer>
    </section>
    <section id="ccCompose" hidden>
      <p>Личные сообщения подписчикам /notify. Отписка в боте через /stop.</p>
      <div id="ccTemplates"><button>Ежедневный бонус</button><button>Приглашение</button></div>
      <textarea maxlength="3500" rows="5" aria-label="Текст рассылки" placeholder="Напишите новость или напоминание…"></textarea>
      <div id="ccPreview" hidden><small>ПРЕДПРОСМОТР</small><blockquote></blockquote></div>
      <footer><button id="ccEdit" hidden>Изменить</button><span id="ccCount">0 / 3500</span><button class="ccPrimary" id="ccGo">Предпросмотр</button></footer>
      <h3>Последние рассылки</h3><div id="ccHistory"></div>
    </section>`;
  document.body.append(dlg);
  const q = s=>dlg.querySelector(s);
  const input=q('textarea'), search=q('#ccQuery'), go=q('#ccGo'), error=q('#ccError');
  let page=0, seq=0, draft=null, timer, refresh;
  const number=n=>n==null?'—':n.toLocaleString('ru-RU',{maximumFractionDigits:2});
  const date=n=>n?new Date(n*1000).toLocaleString('ru-RU',{dateStyle:'short',timeStyle:'short'}):'—';
  function tag(name,text){
    const el=document.createElement(name);
    if(text!=null)el.textContent=text;
    return el;
  }
  function row(u){
    const details=tag('details'), head=tag('summary'), name=tag('div');
    name.append(tag('strong',u.name||'Игрок'),tag('small',(u.handle?'@'+u.handle+' · ':'')+u.id));
    head.append(tag('i',Array.from(u.name||'?')[0].toUpperCase()),name,tag('b',u.coins==null?'—':number(u.coins)+' ¢'));
    head.firstChild.style.setProperty('--tone',String((u.id%6)*34+145));
    const info=tag('dl');
    for(const [label,value] of [['В базе с',date(u.joined)],['Синхронизация',date(u.seen)],['Уровень',number(u.level)],['Нажатия',number(u.taps)],['Друзья',number(u.ref_count)],['За приглашения',number(u.ref_earned)],['К получению',number(u.pending)],['Рассылка',u.subscribed?'Включена':'Отключена']]){
      info.append(tag('dt',label),tag('dd',value));
    }
    details.append(head,info);
    return details;
  }
  async function load(){
    const token=++seq;
    try{
      const data=await api('/api/admin/users',{search:search.value,page});
      if(seq!==token)return;
      const {players,subscribers,synced}=data.summary;
      q('.ccTotals').replaceChildren(...[['Игроки',players],['С балансом',synced],['Подписки',subscribers]].map(([label,n])=>{
        const el=tag('div'); el.append(tag('small',label),tag('strong',number(n)));return el;
      }));
      page=data.page;
      q('#ccPage').textContent=data.total?(page*20+1)+'–'+(page*20+data.users.length)+' из '+data.total:'0';
      q('#ccPrev').disabled=!page;
      q('#ccNext').disabled=(page+1)*20>=data.total;
      q('#ccRows').replaceChildren(...(data.users.length?data.users.map(row):[tag('p','Игроки не найдены')]));
      q('#ccHistory').replaceChildren(...(data.history.length?data.history.map(h=>{
        const item=tag('article');
        item.append(tag('small',date(h.started)),tag('div',h.message),tag('p','Отправлено '+h.sent+' из '+h.total+' · Не подтверждено '+h.missed));
        return item;
      }):[tag('p','Здесь появятся отправленные сообщения')]));
      if(error.dataset.load)error.textContent='';
      delete error.dataset.load;
    }catch{
      if(seq===token){error.dataset.load='1';error.textContent='Ошибка обновления. Проверьте соединение или откройте игру заново.'}
    }
  }
  function tab(mail){
    q('#ccList').hidden=mail;
    q('#ccCompose').hidden=!mail;
    q('#ccUsers').setAttribute('aria-pressed',String(!mail));
    q('#ccMail').setAttribute('aria-pressed',String(mail));
    load();
  }
  button.onclick=()=>{dlg.showModal();tab(false);refresh=setInterval(()=>{if(!q('#ccCompose').hidden)load()},5000)};
  q('#ccClose').onclick=()=>dlg.close();
  dlg.onclose=()=>{clearInterval(refresh);clearTimeout(timer);seq++};
  q('#ccUsers').onclick=()=>tab(false);
  q('#ccMail').onclick=()=>tab(true);
  q('#ccRefresh').onclick=load;
  search.oninput=()=>{seq++;page=0;clearTimeout(timer);timer=setTimeout(load,250)};
  q('#ccPrev').onclick=()=>{page--;load()};
  q('#ccNext').onclick=()=>{page++;load()};
  input.oninput=()=>{q('#ccTemplates').hidden=!!input.value;q('#ccCount').textContent=input.value.length+' / 3500';go.disabled=!input.value.trim()};
  const templates=['Пора за ежедневным бонусом! Открой AvenorClick и загляни в раздел «Бонусы».','Загляни в AvenorClick — проверь свои улучшения и продолжи игру!'];
  [...q('#ccTemplates').children].forEach((item,i)=>item.onclick=()=>{
    input.value=templates[i]; input.oninput(); input.focus();
  });

  input.oninput();
  function edit(){
    draft=null;
    input.hidden=false;
    q('#ccPreview').hidden=q('#ccEdit').hidden=true;
    go.textContent='Предпросмотр';
    input.oninput();
  }
  q('#ccEdit').onclick=edit;
  go.onclick=async()=>{
    go.disabled=input.readOnly=q('#ccEdit').disabled=true;
    error.textContent='';
    delete error.dataset.load;
    try{
      if(!draft){
        const result=await api('/api/admin/preview',{message:input.value});
        if(!result.count){error.textContent='Нет подписчиков. Подписка в боте через /notify.';return}
        draft=result;
        q('blockquote').textContent=draft.message;
        input.hidden=true;
        q('#ccPreview').hidden=q('#ccEdit').hidden=false;
        q('#ccCount').textContent='';
        go.textContent='Отправить · '+draft.count;
      }else{
        const result=await api('/api/admin/send',{id:draft.id});
        if(result.ok)input.value='';
        else error.textContent='Предпросмотр истёк или отправка уже началась. Проверьте историю.';
        edit();load();
      }
    }catch{error.textContent='Нет ответа сервера. Проверьте историю перед повтором.'}
    finally{input.readOnly=q('#ccEdit').disabled=false;go.disabled=!input.value.trim()}
  };
};
