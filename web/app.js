import { sendMessage } from './api.js';
import { createInstrument } from './instrument.js';
import { activityView, systemView, conversationView } from './views.js';
import { preferences } from './preferences.js';

const $ = id => document.getElementById(id);
const input = $('messageInput'), button = $('sendButton');
const main = document.querySelector('main');
const instrument = createInstrument($('instrument'), text => $('state').textContent = text);
const addActivityLog = activityView($('events'));
const append = conversationView($('chat-box'));
const updateSystemStats = systemView($('meters'),$('inventory'),$('telemetry'));
const narrow = matchMedia('(max-width:970px)');
const sides = ['left','right'];
const layouts = {assistant:[true,true],conversation:[false,false]};
let pending = false, requests = 0, reset;

function setAssistantState(state) {
  clearTimeout(reset);
  instrument.setState(state);
  document.body.dataset.state = state;
}
function setConnectionStatus(status) {
  const names = { online:'Connected', offline:'Offline', unknown:'Unverified', pending:'Connecting', error:'Server error' };
  if (!Object.hasOwn(names,status)) throw new TypeError('Unknown connection status');
  const link = $('connection');
  link.dataset.link = status;
  link.textContent = names[status];
  link.title = status==='online' ? 'Last request succeeded' : names[status];
}
window.ATrain = Object.freeze({
  setAssistantState, updateSystemStats, addActivityLog, setConnectionStatus,
  setAudioAmplitude:instrument.setAudioAmplitude, updateTaskProgress:instrument.updateTaskProgress
});

function panel(side, visible) {
  $(side).classList.toggle('closed', !visible);
  main.classList.toggle(side+'-off',!visible);
  $(side).querySelector('button').setAttribute('aria-expanded',visible);
  $(side).querySelector('button').title = (visible?'Hide ':'Show ') + (side==='left'?'system':'activity');
  if (!narrow.matches) layouts[document.body.dataset.mode][sides.indexOf(side)] = visible;
  if (side==='right' && visible) $('events').scrollTop=$('events').scrollHeight;
}
function arrange() {
  sides.forEach((side,i)=>panel(side,!narrow.matches && layouts[document.body.dataset.mode][i]));
}
function toggle(side) {
  if (narrow.matches) panel(side==='left'?'right':'left',false);
  panel(side,$(side).classList.contains('closed'));
}
function switchMode(mode) {
  if (document.body.dataset.mode===mode) return;
  document.body.dataset.mode = mode;
  for (const id of Object.keys(layouts)) $(id).setAttribute('aria-pressed',mode===id);
  arrange();
  addActivityLog({message:mode==='assistant'?'Assistant mode':'Conversation mode'});
}
for (const mode of Object.keys(layouts)) $(mode).onclick = () => switchMode(mode);
for (const side of sides) $(side).querySelector('button').onclick = () => toggle(side);
narrow.addEventListener('change',arrange);
main.addEventListener('pointerdown', e => {
  if (narrow.matches && !e.target.closest('aside')) arrange();
});

function syncInput() {
  input.style.height='auto';
  input.style.height=input.scrollHeight+'px';
  button.disabled = pending || !input.value.trim();
  button.querySelector('span').textContent = pending?'Sending…':'Send';
  button.setAttribute('aria-label',pending?'Sending':'Send message');
  $('command').setAttribute('aria-busy',pending);
}
input.oninput = syncInput;
new ResizeObserver(syncInput).observe($('command'));
document.addEventListener('keydown', e => {
  if (e.isComposing || document.querySelector('dialog').open) return;
  if (e.target===input && e.key==='Enter' && !e.shiftKey) {
    e.preventDefault();
    if (!e.repeat) $('command').requestSubmit();
  } else if (e.key==='/' && e.target!==input && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    input.focus();
  } else if (e.altKey && e.code==='KeyM') {
    e.preventDefault();
    switchMode(document.body.dataset.mode==='assistant'?'conversation':'assistant');
  } else if (e.altKey && e.code==='KeyP') {
    e.preventDefault();
    if (narrow.matches) toggle('left');
    else {
      const show = sides.every(s=>$(s).classList.contains('closed'));
      sides.forEach(s=>panel(s,show));
    }
  } else if (e.key==='Escape' && narrow.matches) arrange();
});

$('command').onsubmit = async e => {
  e.preventDefault();
  const message = input.value;
  if (pending || !message.trim()) return;
  pending=true;
  const id = ++requests;
  $('count').textContent=id;
  append('user',message);
  input.value='';
  syncInput();
  input.focus();
  setAssistantState('thinking');
  setConnectionStatus('pending');
  addActivityLog({message:'Request '+id+' sent'});
  const start = performance.now();
  try {
    const answer = await sendMessage(message);
    const latency = Math.round(performance.now()-start);
    $('latency').textContent = latency<1000 ? latency+' ms' : (latency/1000).toFixed(2)+' s';
    setConnectionStatus('online');
    append('assistant',answer);
    addActivityLog({message:'Response '+id+' received',type:'success'});
    setAssistantState('idle');
  } catch (err) {
    append('error',err.message,()=>{
      if (!input.value) input.value=message;
      else if (input.value!==message) input.value+='\n'+message;
      syncInput();
      input.focus();
    });
    setConnectionStatus(err.unreachable?'offline':'error');
    addActivityLog({message:'Request '+id+' failed',type:'error'});
    setAssistantState('error');
    reset=setTimeout(()=>setAssistantState(err.unreachable?'offline':'idle'),2400);
  } finally {
    pending=false;
    syncInput();
  }
};

arrange();
updateSystemStats();
preferences(instrument);
syncInput();
addActivityLog({message:'Session started'});
addActivityLog({message:'Assistant interface ready',type:'success'});
