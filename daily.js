(() => {
  const root = document.getElementById('daily');
  const get = selector => root.querySelector(selector);
  const narrow = matchMedia('(max-width: 700px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pad = n => String(n).padStart(2, '0');
  const imagePath = (item, small = false) => 'assets/daily-' + item.file + (small ? '-sm' : '') + '.webp';
  const ease = 'cubic-bezier(.16,1,.3,1)';

  const scenes = [
    {
      file: 'product', title: '产品与课堂', source: '个人产品 · 课堂分享',
      alt: '秋日树影里的产品与课堂反馈', quote: ['有链接吗', '好想玩！'],
      messages: ['终于在这课上学到东西了', '感觉很有灵性', '就是很棒啊🥹 天才想法➕行动力',
        '我觉得你分享的好棒呀小宝宝', '必须支持啊这波', '好牛啊这个！']
    },
    {
      file: 'bytedance', title: '字节跳动', source: '字节跳动 · 商家培训',
      alt: '拖着行李箱离开时，同事发来的留言', quote: ['感觉是一个商家培训的', '可爱 bot'],
      messages: ['你们ai图片做得很精美啊', '太可爱了宝宝', '你是厉害的宝宝！开心最重要！',
        '我不想你走', '你要回来呀！', '以后顺利，江湖还有机会相见哈哈哈']
    },
    {
      file: 'youdao', title: '网易有道', source: '网易有道 · 设计协作',
      alt: '工位上的花束和设计协作时收到的反馈', quote: ['厉害的 陈京 老师', '想出了好办法'],
      messages: ['很棒', '超快', '这样也很好看', '谢谢摄影师', '太棒了宝', '周一请你喝奶茶']
    },
    {
      file: 'sharing', title: '推免分享', source: '学院推免分享 · 抽题工具',
      alt: '推免分享结束后收到的试用邀请与留言', quote: ['我想试用！！！', '太厉害啦姐！！'],
      messages: ['真的能感受到你好用心！', '你的ppt标题笑死我了', '怎么能这么有梗',
        '讲得太好了', '真的太牛了姐膜拜之！', '（再次震惊姐的实力）']
    }
  ];
  const spreadTitles = ['云上和树梢', '散步有奇遇', '收集沿途的黄昏', '万人合唱的夜晚', '我们的紫色十月', '动起来的日子', '手上的小宇宙', '开学，开工', '北京的 36 小时'];
  const album = [
    ['skyline', '云下的城市', '蓝色天空下，街景和夜灯串在云朵风铃上'],
    ['tree', '树上的秋天', '画在草地上的树，枝头挂着红叶、零食和湖边的背影'],
    ['maple', '路上捡到的秋天', '一只橘猫、两只小狗、长椅上的早餐和一片枫叶'],
    ['walk', '小狗停车位', '石壁下的合照姿势、脚边的小黑狗和一块停车牌'],
    ['winter', '红墙和雪', '红墙白雪、热汤、涂鸦和夕阳下的桥'],
    ['sunset', '在路上', '航站楼的夕阳、街景和朋友们的镜子合影'],
    ['polaroids', '台下的我们', '演唱会灯光下，和朋友们拍的合照'],
    ['gloria', '亮灯以后', '紫红色舞台和演唱会现场的瞬间'],
    ['october', '十月好天气', '大家围坐在一起准备小礼物，拍下合照'],
    ['letter', '紫色信封', '蓝色网点印刷风格的聚会照片和一封手写信'],
    ['stage', '举起手来', '逆光的舞台、环形书架和训练后的自拍'],
    ['swimming', '开学十一天', '游泳记录、攀岩合照和健身房的镜子'],
    ['beads', '一颗一颗拼', '彩色格子里的手作拼豆与蓝色蝴蝶'],
    ['circuits', '美甲和电路板', '微缩街景、美甲、电路板和麻将小贴纸'],
    ['nju', '你好，南大', '开学时的紫色相框、挂绳和迎新礼物'],
    ['campaigns', '长在树上的物料', '挂在手绘树枝上的商家活动和内容设计稿'],
    ['hackathon', '北京的 36 小时', '黑客松现场的选手证、倒计时、工作台和帐篷']
  ].map(([file, title, alt]) => ({ file, title, alt }));

  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const voices = get('#dp-voices');
  const life = get('#dp-life');
  const print = get('.dp-print');
  const quote = get('#dp-quote');
  const play = get('.dp-play');
  const feed = get('.dp-feed');
  const messageWindow = get('.dp-window');
  const zoom = get('.dp-zoom');
  let sceneIndex = 0;
  let cursor = 0;
  let timer;
  let inView = false;
  let paused = false;

  function photo(item, small = false) {
    const img = new Image();
    img.alt = item.alt;
    img.decoding = 'async';
    img.loading = 'lazy';
    img.src = imagePath(item, small);
    return img;
  }

  function enter(element) {
    if (reduced.matches) return;
    element.animate([{opacity: 0, transform: 'translateY(10px)'}, {opacity: 1, transform: 'none'}],
      {duration: 450, easing: ease});
  }

  function receive() {
    const messages = scenes[sceneIndex].messages;
    const bubble = document.createElement('p');
    bubble.className = 'dp-bubble';
    bubble.textContent = messages[cursor++ % messages.length];
    feed.append(bubble);
    if (reduced.matches) return;

    // Measure this message after wrapping so each older one moves exactly one row.
    if (feed.children.length > 5) feed.firstElementChild.remove();
    const distance = bubble.offsetHeight + parseFloat(getComputedStyle(feed).rowGap);
    for (const line of feed.children) {
      if (line === bubble) continue;
      line.animate([{transform: 'translateY(' + distance + 'px)'}, {transform: 'translateY(0)'}],
        {duration: 430, easing: ease});
    }
    bubble.animate([
      {opacity: 0, transform: 'translate(-22px, 9px) scale(.88)'},
      {opacity: 1, transform: 'translate(1px, 0) scale(1.015)', offset: .73},
      {opacity: 1, transform: 'none'}
    ], {duration: 390, easing: 'ease-out'});
  }

  function syncStream() {
    clearTimeout(timer);
    if (!inView || voices.hidden || paused || document.hidden || zoom.open || reduced.matches) return;
    if (!cursor) receive();
    const delay = cursor === 1 ? 880 : cursor === 2 ? 1350 : 2400;
    timer = setTimeout(() => { receive(); syncStream(); }, delay);
  }

  function resetStream() {
    feed.replaceChildren();
    cursor = 0;
    play.hidden = reduced.matches;
    if (reduced.matches) {
      scenes[sceneIndex].messages.forEach(receive);
      messageWindow.scrollTop = 0;
      messageWindow.tabIndex = 0;
    } else {
      messageWindow.removeAttribute('tabindex');
      if (paused) [1, 2, 3].forEach(receive);
    }
    syncStream();
  }

  const sceneButtons = scenes.map((scene, index) => {
    const button = document.createElement('button');
    const number = document.createElement('span');
    number.className = 'caps';
    number.textContent = pad(index + 1);
    button.append(number, scene.title);
    button.onclick = () => selectScene(index);
    get('.dp-scenes').append(button);
    return button;
  });

  function selectScene(index) {
    sceneIndex = index;
    const current = scenes[index];
    sceneButtons.forEach((btn, i) => btn.setAttribute('aria-pressed', i === index));
    get('#dp-number').textContent = pad(index + 1) + ' / ' + pad(scenes.length);
    get('#dp-source').textContent = current.source;
    const emphasis = document.createElement('strong');
    emphasis.textContent = current.quote[1];
    quote.replaceChildren(current.quote[0], emphasis);
    print.replaceChildren(...[2, 1, 0].map(offset => {
      const img = photo(scenes[(index + offset) % scenes.length], true);
      if (offset) img.alt = '';
      return img;
    }));
    print.setAttribute('aria-label', '放大照片，' + current.alt);
    get('.dp-transcript').replaceChildren(...current.messages.map(text => {
      const li = document.createElement('li');
      li.textContent = text;
      return li;
    }));
    enter(quote);
    enter(print.lastElementChild);
    resetStream();
  }

  play.onclick = () => {
    paused = !paused;
    play.classList.toggle('is-paused', paused);
    play.title = paused ? '继续播放消息' : '暂停消息';
    play.setAttribute('aria-label', play.title);
    syncStream();
  };
  selectScene(0);
  new IntersectionObserver(([entry]) => {
    inView = entry.intersectionRatio >= .25;
    syncStream();
  }, {threshold: .25}).observe(messageWindow);
  document.addEventListener('visibilitychange', syncStream);
  reduced.addEventListener('change', resetStream);

  const book = get('.dp-book');
  const spreadCaption = document.createElement('p');
  spreadCaption.className = 'dp-spread-caption';
  spreadCaption.setAttribute('aria-live', 'polite');
  book.parentElement.append(spreadCaption);
  const grid = get('.dp-grid');
  const desk = get('.dp-desk');
  const view = get('#dp-view');
  const previous = get('#dp-prev');
  const next = get('#dp-next');
  let page = 0;
  let turn;
  const stride = () => narrow.matches ? 1 : 2;

  function pageButton(index, small = false) {
    const button = document.createElement('button');
    button.className = 'dp-page';
    const item = album[index];
    if (!item) {
      button.classList.add('dp-end');
      button.textContent = '下一页，留给明天。';
      button.title = '从头翻阅';
      button.setAttribute('aria-label', '下一页，留给明天。点击从头翻阅');
      button.onclick = () => showSpread(0);
      return button;
    }
    const img = photo(item, small);
    button.append(img);
    const zoomLabel = '放大第' + (index + 1) + '张，' + item.alt;
    if (small) {
      const label = document.createElement('span');
      const number = document.createElement('b');
      number.textContent = pad(index + 1);
      label.append(item.title, number);
      button.append(label);
      button.setAttribute('aria-label', zoomLabel);
      button.onclick = () => openZoom(album, index);
      return button;
    }

    // Keep the paper and its zoom control as separate click and keyboard targets.
    img.loading = 'eager';
    const sheet = document.createElement('div');
    sheet.className = 'dp-sheet';
    const enlarge = document.createElement('button');
    enlarge.className = 'dp-enlarge';
    enlarge.title = '放大照片';
    enlarge.setAttribute('aria-label', zoomLabel);
    enlarge.onclick = () => openZoom(album, index);
    sheet.append(button, enlarge);

    const single = narrow.matches;
    const first = index < stride();
    const last = index === album.length - 1;
    const back = last || (!single && !first && index % 2 === 0);
    button.title = single && !first && !last ? '轻点左侧往前翻，右侧往后翻' : back ? '上一页' : '下一页';
    button.setAttribute('aria-label', button.title + '，' + item.title);
    button.onclick = event => {
      const rect = button.getBoundingClientRect();
      const leftHalf = event.detail > 0 && event.clientX < rect.left + rect.width / 2;
      const direction = back || (single && !first && leftHalf) ? -1 : 1;
      const corner = event.detail && event.clientY < rect.top + rect.height / 2 ? -1 : 1;
      book.focus({preventScroll: true});
      beginTurn(direction, corner, false);
    };
    return sheet;
  }

  function updatePaging() {
    const end = Math.min(page + stride(), album.length);
    spreadCaption.textContent = narrow.matches ? album[page].title : spreadTitles[page / 2];
    const range = pad(page + 1) + (end > page + 1 ? ' – ' + pad(end) : '');
    get('#dp-count').textContent = (desk.hidden ? '' : range + ' / ') + pad(album.length);
    previous.hidden = next.hidden = desk.hidden;
    previous.disabled = page === 0;
    next.disabled = end >= album.length;
  }

  function spreadAt(index) {
    const sheets = [pageButton(index)];
    if (!narrow.matches) sheets.push(pageButton(index + 1));
    return sheets;
  }

  function showSpread(target) {
    if (target < 0 || target >= album.length) return;
    stopTurn();
    page = target - target % stride();
    book.replaceChildren(...spreadAt(page));
    updatePaging();
    warmNeighbors();
  }

  // Decode only the neighboring spreads while the reader is looking at the album.
  let neighbors = [];
  function warmNeighbors() {
    neighbors = [-stride(), stride()].flatMap(offset =>
      album.slice(Math.max(0, page + offset), Math.max(0, page + offset + stride()))
    ).map(item => {
      const img = photo(item);
      img.loading = 'eager';
      return img;
    });
  }

  function surface(w, h, scale) {
    const bitmap = document.createElement('canvas');
    bitmap.width = Math.ceil(w * scale);
    bitmap.height = Math.ceil(h * scale);
    return bitmap;
  }

  // Both faces use the same sheet coordinates. Only the back print is mirrored.
  function printFace(img, mirror, w, h, scale, border) {
    const face = surface(w, h, scale);
    const ctx = face.getContext('2d');
    ctx.setTransform(mirror ? -scale : scale, 0, 0, scale, mirror ? w * scale : 0, 0);
    ctx.fillStyle = '#eef4ff';
    ctx.fillRect(0, 0, w, h);
    if (img) {
      const fit = Math.min((w - border * 2) / img.naturalWidth, (h - border * 2) / img.naturalHeight);
      const iw = img.naturalWidth * fit, ih = img.naturalHeight * fit;
      ctx.fillStyle = '#050817';
      ctx.fillRect(border, border, w - border * 2, h - border * 2);
      ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
    } else {
      ctx.strokeStyle = '#bdc9dc';
      ctx.strokeRect(border, border, w - 2 * border, h - 2 * border);
    }
    const spine = ctx.createLinearGradient(mirror ? w : 0, 0, mirror ? .84*w : .16*w, 0);
    spine.addColorStop(0, 'rgba(5,8,23,.22)');
    spine.addColorStop(.28, 'rgba(5,8,23,.045)');
    spine.addColorStop(1, 'rgba(5,8,23,0)');
    ctx.fillStyle = spine;
    ctx.fillRect(0, 0, w, h);
    return face;
  }

  // Project a diagonal cylindrical fold. The flat faces and the arc join tangentially.
  // Arc length, not screen width, determines the texture coordinate around the curl.
  function paperRenderer(state, frontImage, backImage) {
    const {width, height: h} = book.getBoundingClientRect();
    const w = width / state.columns;
    const scale = Math.min(Math.max(devicePixelRatio || 1, 1.35), 2);
    const border = parseFloat(getComputedStyle(book.querySelector('.dp-page')).paddingLeft);
    const front = printFace(frontImage, state.dir < 0, w, h, scale, border);
    const back = printFace(backImage, state.dir > 0, w, h, scale, border);
    const overscan = w * .36;
    const canvas = surface(width + 2 * overscan, h + 2 * overscan, scale);
    canvas.className = 'dp-paper';
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, {
      left: -overscan + 'px', top: -overscan + 'px',
      width: width + 2 * overscan + 'px', height: h + 2 * overscan + 'px'
    });
    const ctx = canvas.getContext('2d');
    const texture = surface(1.55 * w, h + w, scale);
    const tex = texture.getContext('2d');
    if (state.columns === 1) {
      const stock = back.getContext('2d');
      stock.resetTransform();
      stock.globalAlpha = .085;
      stock.drawImage(front, 0, 0);
    }
    const origin = state.columns === 2 ? w : state.dir > 0 ? 0 : w;
    const offX = .25 * w, offY = (h + w) / 2;

    function render(t) {
      const angle = state.corner * .265 * Math.pow(1-t, 1.28);
      const tangent = Math.cos(angle), skew = Math.abs(Math.sin(angle));
      const edge = tangent * w + skew * h / 2;
      const fold = edge * (1-t);
      const radius = Math.max(.01, Math.min(w * .185 * Math.sin(Math.PI*t),
        (fold - skew * h / 2) * .61));
      const halfArc = Math.PI * radius / 2;
      const base = fold - halfArc;
      const lip = base + radius;
      const lift = state.corner * .34 * radius;
      ctx.save();
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(state.dir * scale, 0, 0, scale, (origin + overscan) * scale, (h/2 + overscan) * scale);
      if (state.columns === 1) {
        ctx.beginPath();
        ctx.rect(0, -offY, w + overscan, 2*offY);
        ctx.clip();
      }
      // Soft penumbra on the next photograph, anchored to the moving ridge.
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, -h/2, w, h);
      ctx.clip();
      ctx.rotate(angle);
      const shadow = ctx.createLinearGradient(lip - 2, 0, lip + radius * 1.15 + 1, 0);
      shadow.addColorStop(0, 'rgba(1,4,15,.42)');
      shadow.addColorStop(.33, 'rgba(1,4,15,.19)');
      shadow.addColorStop(1, 'rgba(1,4,15,0)');
      ctx.fillStyle = shadow;
      ctx.fillRect(lip - 1, -offY, radius * 1.15 + 2, 2 * offY);
      ctx.restore();
      ctx.rotate(angle);

      function prepareFace(image, backSide) {
        tex.setTransform(scale, 0, 0, scale, offX * scale, offY * scale);
        tex.clearRect(-offX, -offY, texture.width / scale, texture.height / scale);
        tex.save();
        tex.rotate(-angle);
        tex.drawImage(image, 0, -h/2, w, h);
        tex.restore();
        const light = tex.createLinearGradient(base, 0, fold + halfArc, 0);
        light.addColorStop(0, 'rgba(0,0,0,0)');
        light.addColorStop(.19, 'rgba(255,255,255,.18)');
        light.addColorStop(.43, 'rgba(12,16,38,.25)');
        light.addColorStop(.5, 'rgba(12,16,38,.51)');
        light.addColorStop(.6, 'rgba(14,24,50,.32)');
        light.addColorStop(.82, 'rgba(255,255,255,.16)');
        light.addColorStop(1, 'rgba(255,255,255,0)');
        tex.globalCompositeOperation = 'source-atop';
        tex.fillStyle = light;
        tex.fillRect(base, -offY, halfArc * 2, 2*offY);
        if (backSide) {
          tex.fillStyle = 'rgba(23,35,65,' + .095*Math.sin(t*Math.PI) + ')';
          tex.fillRect(fold, -offY, edge, 2*offY);
        }
        tex.globalCompositeOperation = 'source-over';
      }

      function strip(u0, u1, x0, x1, y0, y1) {
        if (u1-u0 < .001 || Math.abs(x1-x0) < .001) return;
        const sign = x1 > x0 ? 1 : -1;
        ctx.save();
        ctx.translate(x0, y0);
        const span = Math.abs(x1-x0) + .62/scale;
        ctx.transform(sign, (y1-y0)/span, 0, 1, 0, 0);
        ctx.drawImage(texture, (offX+u0)*scale, 0, (u1-u0)*scale, texture.height,
          0, -offY, span, texture.height / scale);
        ctx.restore();
      }
      const bands = Math.max(8, Math.min(44, Math.ceil(radius * scale * .6)));
      function arc(side) {
        for (let i = 0; i < bands; i++) {
          const a = (side + i/bands) * Math.PI/2, b = (side + (i+1)/bands) * Math.PI/2;
          strip(base + radius*a, base + radius*b,
            base + radius*Math.sin(a), base + radius*Math.sin(b),
            lift*(Math.cos(a)-1), lift*(Math.cos(b)-1));
        }
      }
      prepareFace(front, false);
      strip(-offX, base, -offX, base, 0, 0);
      arc(0);
      if (fold < edge) {
        prepareFace(back, true);
        // The outside edge casts a second, softer shadow across the resting pages.
        ctx.save();
        const frameShadow = Math.sin(t*Math.PI);
        ctx.shadowColor = 'rgba(0,3,14,' + (.48 * frameShadow) + ')';
        ctx.shadowBlur = radius * scale * .54;
        ctx.shadowOffsetY = scale * radius * .24;
        strip(fold + halfArc, edge+1, base, 2*fold-edge-1, -2*lift, -2*lift);
        ctx.restore();
        arc(1);
      }
      ctx.restore();
    }
    return {canvas, render};
  }

  let drag;
  let suppressClick = false;

  function finishTurn(state, commit) {
    if (turn !== state) return;
    cancelAnimationFrame(state.raf);
    turn = null;
    if (commit) page = state.target;
    book.replaceChildren(...(commit ? state.pages : state.old));
    book.classList.remove('is-turning');
    updatePaging();
    if (commit) warmNeighbors();
  }

  function stopTurn() {
    drag = null;
    if (turn) finishTurn(turn, false);
  }

  function settle(state, goal) {
    state.goal = goal;
    if (!state.ready) return;
    cancelAnimationFrame(state.raf);
    const from = state.progress;
    const distance = Math.abs(goal - from);
    if (state.instant || distance < .002) return finishTurn(state, !!goal);
    const duration = state.manual ? 180 + distance * (goal ? 490 : 350) : 980;
    let start;
    function frame(time) {
      if (turn !== state) return;
      if (start == null) start = time;
      const t = Math.min(1, (time - start) / duration);
      if (t === 1) return finishTurn(state, !!goal);
      const easeOut = state.manual ? 1 - (1-t)**2 : t*t*(3-2*t);
      state.progress = from + (goal - from) * easeOut;
      state.renderer.render(state.progress);
      state.raf = requestAnimationFrame(frame);
    }
    state.raf = requestAnimationFrame(frame);
  }

  function beginTurn(dir, corner, manual) {
    const columns = stride();
    const target = page + dir * columns;
    if (turn || target < 0 || target >= album.length || life.hidden || desk.hidden) return;
    if (reduced.matches && !manual) return showSpread(target);
    const old = [...book.children];
    const pages = spreadAt(target);
    const state = turn = {old, pages, dir, columns, target, corner, manual, width: book.clientWidth,
      goal: manual ? null : 1, ready: false, progress: 0};
    const face = old[dir > 0 ? columns - 1 : 0].querySelector('img');
    const reverse = columns === 2 ? pages[dir > 0 ? 0 : 1].querySelector('img') : null;
    const resting = columns === 1 ? pages : dir > 0 ? [old[0], pages[1]] : [pages[0], old[1]];
    const images = [face, ...pages.map(el => el.querySelector('img'))].filter(Boolean);
    book.classList.add('is-turning');

    // Keep the original spread visible until all images have decoded.
    async function prepare() {
      try {
        if (reduced.matches) state.instant = true;
        else {
          await Promise.all(images.map(img => img.decode()));
          if (turn !== state) return;
          state.renderer = paperRenderer(state, face, reverse);
          state.renderer.render(state.progress);
          book.replaceChildren(...resting, state.renderer.canvas);
        }
      } catch {
        // A browser without a 2D context can still page through every photograph.
        state.instant = true;
      }
      if (turn !== state) return;
      state.ready = true;
      if (state.goal !== null) settle(state, state.goal);
    }
    prepare();
    return state;
  }

  function flip(direction) {
    beginTurn(direction, 1, false);
  }

  book.tabIndex = -1;
  book.title = '点击书页或左右拖动翻页';
  book.addEventListener('dragstart', e => e.preventDefault());
  book.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    suppressClick = false;
    if (turn || e.target?.closest('.dp-enlarge')) return;
    drag = {id: e.pointerId, x: e.clientX, y: e.clientY, rect: book.getBoundingClientRect()};
  });
  book.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.state) {
      if (Math.abs(dx) < 7 && Math.abs(dy) < 7) return;
      if (Math.abs(dx) <= Math.abs(dy)) { drag = null; return; }
      suppressClick = true;
      const corner = drag.y < drag.rect.top + drag.rect.height / 2 ? -1 : 1;
      drag.state = beginTurn(dx < 0 ? 1 : -1, corner, true);
      if (!drag.state) { drag = null; return; }
      book.setPointerCapture(e.pointerId);
    }
    const state = drag.state;
    state.progress = Math.max(0, Math.min(1, -dx * state.dir / (drag.rect.width * .9)));
    if (state.ready && !state.instant && !state.raf) {
      state.raf = requestAnimationFrame(() => {
        state.raf = 0;
        if (state === turn) state.renderer.render(state.progress);
      });
    }
  });
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const {state} = drag;
    drag = null;
    if (!state || state !== turn) return;
    const threshold = state.columns === 1 ? .19 : .25;
    if (e.type !== 'pointerup' || state.progress < threshold) {
      if (!state.ready) finishTurn(state, false);
      else settle(state, 0);
    } else settle(state, 1);
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => book.addEventListener(type, release));
  book.addEventListener('click', event => {
    if (turn || (suppressClick && event.detail)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  reduced.addEventListener('change', stopTurn);
  window.addEventListener('resize', () => {
    if (!turn) return;
    // Mobile browser chrome and scrollbars may nudge the viewport during a turn.
    // Preserve the destination on a larger resize, and let the layout reflow.
    if (turn.columns !== stride() || Math.abs(turn.width - book.clientWidth) > turn.width * .03) {
      const target = turn.goal === 1 ? turn.target : page;
      showSpread(target);
    }
  });
  previous.onclick = () => flip(-1);
  next.onclick = () => flip(1);
  narrow.addEventListener('change', () => {
    if (!life.hidden && !desk.hidden) showSpread(page);
  });
  view.onclick = () => {
    stopTurn();
    desk.hidden = !desk.hidden;
    grid.hidden = !desk.hidden;
    view.textContent = desk.hidden ? '翻阅相册' : '全部照片';
    view.setAttribute('aria-pressed', desk.hidden);
    if (desk.hidden) {
      if (!grid.children.length) grid.append(...album.map((_, i) => pageButton(i, true)));
      updatePaging();
    } else {
      showSpread(page);
    }
    enter(desk.hidden ? grid : book);
  };

  function chooseTab(index) {
    if (tabs[index].getAttribute('aria-selected') === 'true') return;
    stopTurn();
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', index === i);
      tab.tabIndex = index === i ? 0 : -1;
    });
    voices.hidden = index !== 0;
    life.hidden = !voices.hidden;
    if (voices.hidden) {
      syncStream();
      if (!desk.hidden) showSpread(page);
    } else {
      resetStream();
    }
    enter(voices.hidden ? life : voices);
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => chooseTab(i);
    tab.onkeydown = event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? 1 : 1 - i;
      chooseTab(index);
      tabs[index].focus();
    };
  });

  let collection;
  let position;
  const large = get('.dp-zoom img');
  function displayPhoto(index) {
    position = (index + collection.length) % collection.length;
    const item = collection[position];
    large.alt = item.alt;
    large.src = imagePath(item);
    get('#dp-caption').textContent = pad(position + 1) + ' / ' + pad(collection.length) + '　' + item.title;
  }
  function openZoom(items, index) {
    collection = items;
    displayPhoto(index);
    zoom.showModal();
    syncStream();
  }
  print.onclick = () => openZoom(scenes, sceneIndex);
  get('.dp-close').onclick = () => zoom.close();
  get('#dp-back').onclick = () => displayPhoto(position - 1);
  get('#dp-forward').onclick = () => displayPhoto(position + 1);
  zoom.onclick = event => { if (event.target === zoom) zoom.close(); };
  zoom.onclose = () => {
    if (collection === scenes && position !== sceneIndex) selectScene(position);
    if (collection === album && !desk.hidden && (position < page || position >= page + stride())) {
      showSpread(position);
    }
    syncStream();
  };
  root.addEventListener('keydown', event => {
    if (event.defaultPrevented || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    if (zoom.open) displayPhoto(position + direction);
    else if (!life.hidden && !desk.hidden) flip(direction);
    else if (!voices.hidden) {
      selectScene((sceneIndex + scenes.length + direction) % scenes.length);
      if (sceneButtons.includes(event.target)) sceneButtons[sceneIndex].focus();
    } else return;
    event.preventDefault();
  });

  function onSwipe(element, move) {
    let start;
    element.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive: true});
    element.addEventListener('touchend', event => {
      if (!start || event.touches.length) return;
      const end = event.changedTouches[0];
      const x = end.clientX - start.clientX;
      const y = end.clientY - start.clientY;
      start = null;
      if (Math.abs(x) > 45 && Math.abs(x) > Math.abs(y) * 1.4) move(x < 0 ? 1 : -1);
    }, {passive: true});
  }
  if (window.location.hash === '#album') chooseTab(1);
  onSwipe(large, dir => displayPhoto(position + dir));
  onSwipe(print, dir => selectScene((sceneIndex + scenes.length + dir) % scenes.length));
})();
