// Treat everything from the server as text, including code and event details.
function element(tag, value) {
  const node = document.createElement(tag);
  if (value !== undefined) node.textContent = value;
  return node;
}

function renderMarkdown(text) {
    const node = document.createElement('div');
    node.className = 'markdown';

    node.innerHTML = DOMPurify.sanitize(
        marked.parse(text)
    );

    return node;
}

function codeBlock(language, source) {
  const pre = element('pre'), bar = element('div'), copy = element('button','Copy');
  const code = element('code',source);
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(source);
      copy.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'Press Ctrl+C';
    }
    setTimeout(() => copy.textContent='Copy',1800);
  };
  bar.append(element('span',language || 'Code'),copy);
  pre.append(bar,code);
  return pre;
}

export function conversationView(box) {
  // Keep the beginning of a long reply readable. Only disengage automatic
  // scrolling on user interaction, not on layout-driven scroll events.
  let follow = true;
  function showLatest() {
    if (follow && box.lastElementChild) {
      box.scrollTop = box.lastElementChild.offsetTop;
    }
  }
  for (const event of ['wheel','touchstart','pointerdown','keydown']) {
    box.addEventListener(event, () => { follow = false; }, {passive:true});
  }
  box.addEventListener('scroll', () => {
    if (box.scrollHeight - box.clientHeight - box.scrollTop < 16) follow = true;
  });
  new ResizeObserver(showLatest).observe(box);
  return function append(role, text, restore) {
    const entry = element('article');
    entry.className = role;
    entry.append(element('b',{user:'You',assistant:'A-TRAIN',error:'Request failed'}[role]));
    if (role==='assistant') {
      const blocks = /^```([^\n`]*)\r?\n([\s\S]*?)^```[ \t]*\r?$/gm;
      let start = 0;
      for (const match of text.matchAll(blocks)) {
        entry.append(renderMarkdown(text.slice(start, match.index)),codeBlock(match[1].trim(), match[2]));
        start = match.index + match[0].length;
      }
      entry.append(renderMarkdown(text.slice(start)));
    } else {
      entry.append(renderMarkdown(text));
    }
    if (restore) {
      const edit = element('button','Edit message');
      edit.onclick = restore;
      entry.append(edit);
    }
    box.append(entry);
    if (role==='user') follow = true;
    showLatest();
  };
}

export function activityView(list) {
  return function addActivityLog({message, type='info', time=new Date()}) {
    if (typeof message!=='string' || !message.trim()) return;
    const event = element('li');
    event.dataset.type = type;
    const stamp = element('time');
    stamp.dateTime = new Date(time).toISOString();
    stamp.textContent = new Date(time).toTimeString().slice(0,8);
    event.append(stamp,element('span',message));
    const atEnd = list.scrollHeight - list.scrollTop - list.clientHeight < 16;
    list.append(event);
    if (list.childElementCount>300) list.firstChild.remove();
    if (atEnd) list.scrollTop = list.scrollHeight;
  };
}

export function systemView(root, inventory, note) {
  const fields = { cpu:'CPU', gpu:'GPU', ram:'Memory', net:'Network' };
  const meters = Object.entries(fields).map(([key,title]) => {
    const row = element('div'), value = element('output'), bar = element('div');
    row.className = 'meter';
    const ns = 'http://www.w3.org/2000/svg';
    const icon = document.createElementNS(ns,'svg'), use = document.createElementNS(ns,'use');
    use.setAttribute('href','#'+key);
    icon.append(use);
    const track = element('div');
    track.className = 'track';
    track.append(bar);
    row.append(icon,element('span',title),value,track);
    root.append(row);
    return stats => {
      const n = stats[key], valid = Number.isFinite(n) && n>=0;
      const percent = key==='net' ? n/stats.netCapacity*100 : n;
      bar.style.width = (valid && Number.isFinite(percent) ? Math.min(100,Math.max(0,percent)) : 0)+'%';
      value.textContent = valid ? key==='net' ? n.toFixed(1)+' Mb/s' : Math.round(n)+'%' : '—';
      return valid;
    };
  });
  return function updateSystemStats(stats={}) {
    note.hidden = meters.map(render => render(stats)).some(Boolean);
    inventory.replaceChildren();
    for (const [title,items] of [['Modules',stats.modules],['Applications',stats.apps]]) {
      if (!Array.isArray(items) || !items.length) continue;
      inventory.append(element('h3',title),element('p',items.join(' · ')));
    }
    inventory.hidden = !inventory.childElementCount;
  };
}
