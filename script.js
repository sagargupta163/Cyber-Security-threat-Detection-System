const threats = [
  {id:1,type:'Malware',severity:'High',status:'Contained',source:'Endpoint-24',time:'2 min ago'},
  {id:2,type:'Phishing',severity:'Medium',status:'Under Review',source:'Email Gateway',time:'8 min ago'},
  {id:3,type:'Port Scan',severity:'Low',status:'Monitored',source:'Firewall',time:'15 min ago'},
  {id:4,type:'Brute Force',severity:'High',status:'Blocked',source:'VPN Gateway',time:'21 min ago'},
  {id:5,type:'Data Exfiltration',severity:'Critical',status:'Investigating',source:'Cloud Storage',time:'33 min ago'},
  {id:6,type:'Suspicious Login',severity:'Medium',status:'Flagged',source:'IAM',time:'42 min ago'}
];

const incidents = [
  {id:'INC-1042',title:'Malware detected on workstation',priority:'High',owner:'SOC Team',updated:'10 min ago'},
  {id:'INC-1038',title:'Multiple failed logins from one IP',priority:'Medium',owner:'NOC',updated:'28 min ago'},
  {id:'INC-1032',title:'Outbound traffic anomaly',priority:'Critical',owner:'Threat Intel',updated:'1 hour ago'}
];

const assets = [
  {name:'Finance Server',status:'Protected',risk:'Low'},
  {name:'VPN Gateway',status:'Protected',risk:'Medium'},
  {name:'HR Database',status:'Protected',risk:'Low'},
  {name:'Email Gateway',status:'Monitored',risk:'Medium'},
  {name:'Cloud Storage',status:'At Risk',risk:'High'},
  {name:'Admin Workstation',status:'Protected',risk:'Low'}
];

let alerts = JSON.parse(localStorage.getItem('alerts') || '[]');
if(alerts.length === 0){
  alerts = [...threats];
  localStorage.setItem('alerts', JSON.stringify(alerts));
}

function saveAlerts(){localStorage.setItem('alerts', JSON.stringify(alerts))}
function countBy(arr, key, val){return arr.filter(x=>x[key]===val).length}
function totalAlerts(){return alerts.length}
function highAlerts(){return alerts.filter(a=>['High','Critical'].includes(a.severity)).length}

function mountShell(){
  const cartBtn = document.getElementById('alertBtn');
  const panel = document.getElementById('alertPanel');
  const overlay = document.getElementById('overlay');
  if(cartBtn && panel && overlay){
    cartBtn.onclick = ()=>{panel.classList.add('open'); overlay.classList.add('show'); renderAlertsPanel()};
    overlay.onclick = ()=>{panel.classList.remove('open'); overlay.classList.remove('show')};
  }
  updateKpis();
}

function updateKpis(){
  const a = document.getElementById('kpiAlerts');
  const h = document.getElementById('kpiHigh');
  const i = document.getElementById('kpiIncidents');
  const p = document.getElementById('kpiProtected');
  if(a) a.textContent = totalAlerts();
  if(h) h.textContent = highAlerts();
  if(i) i.textContent = incidents.length;
  if(p) p.textContent = assets.filter(x=>x.status==='Protected').length;
}

function renderThreatTable(){
  const body = document.getElementById('threatTableBody');
  if(!body) return;
  body.innerHTML = alerts.map(x=>`
    <tr>
      <td>${x.type}</td>
      <td><span class="pill ${x.severity.toLowerCase()}">${x.severity}</span></td>
      <td>${x.status}</td>
      <td>${x.source}</td>
      <td>${x.time}</td>
    </tr>
  `).join('');
}

function renderIncidents(){
  const body = document.getElementById('incidentBody');
  if(!body) return;
  body.innerHTML = incidents.map(x=>`
    <tr>
      <td>${x.id}</td>
      <td>${x.title}</td>
      <td><span class="pill ${x.priority==='Critical'?'danger':x.priority==='High'?'warn':'ok'}">${x.priority}</span></td>
      <td>${x.owner}</td>
      <td>${x.updated}</td>
    </tr>
  `).join('');
}

function renderAssets(){
  const body = document.getElementById('assetBody');
  if(!body) return;
  body.innerHTML = assets.map(x=>`
    <tr>
      <td>${x.name}</td>
      <td>${x.status}</td>
      <td><span class="pill ${x.risk==='High'?'danger':x.risk==='Medium'?'warn':'ok'}">${x.risk}</span></td>
    </tr>
  `).join('');
}

function renderAlertsPanel(){
  const body = document.getElementById('alertList');
  if(!body) return;
  body.innerHTML = alerts.map(x=>`
    <div class="event">
      <div class="dot ${x.severity==='Critical'?'danger':x.severity==='High'?'warn':'ok'}"></div>
      <div>
        <strong>${x.type}</strong>
        <div class="small">${x.source} • ${x.status} • ${x.time}</div>
      </div>
    </div>
  `).join('');
}

function renderAlertsPage(){
  const wrap = document.getElementById('alertsGrid');
  if(!wrap) return;
  wrap.innerHTML = alerts.map(x=>`
    <div class="card card-pad">
      <div style="display:flex;justify-content:space-between;align-items:center">
        <strong>${x.type}</strong>
        <span class="pill ${x.severity==='Critical'?'danger':x.severity==='High'?'warn':'ok'}">${x.severity}</span>
      </div>
      <p class="small">${x.source} • ${x.status} • ${x.time}</p>
      <button class="btn ghost" onclick="resolveAlert(${x.id})">Mark Resolved</button>
    </div>
  `).join('');
}

function resolveAlert(id){
  alerts = alerts.filter(x=>x.id!==id);
  saveAlerts();
  renderAlertsPage();
  renderThreatTable();
  updateKpis();
  renderAlertsPanel();
}

function renderDashboardStats(){
  const box = document.getElementById('statusCards');
  if(!box) return;
  box.innerHTML = `
    <div class="card kpi col-3"><div class="label">Active Alerts</div><div class="value">${totalAlerts()}</div><div class="delta danger">↑ 12% today</div></div>
    <div class="card kpi col-3"><div class="label">Critical Threats</div><div class="value">${alerts.filter(a=>a.severity==='Critical').length}</div><div class="delta warn">Needs attention</div></div>
    <div class="card kpi col-3"><div class="label">Protected Assets</div><div class="value">${assets.filter(x=>x.status==='Protected').length}</div><div class="delta ok">Stable</div></div>
    <div class="card kpi col-3"><div class="label">Open Incidents</div><div class="value">${incidents.length}</div><div class="delta warn">Under review</div></div>
  `;
}

function renderThreatMap(){
  const map = document.getElementById('mapNodes');
  if(!map) return;
  const nodes = [
    ['North America',72,24,'warn'],
    ['Europe',58,36,'ok'],
    ['Middle East',68,48,'danger'],
    ['Asia Pacific',82,65,'warn'],
    ['Africa',52,58,'ok'],
    ['South America',34,72,'warn']
  ];
  map.innerHTML = nodes.map(n=>`
    <div style="position:absolute;left:${n[1]}%;top:${n[2]}%">
      <div class="dot ${n[3]}"></div>
      <div class="small" style="margin-top:6px">${n[0]}</div>
    </div>
  `).join('');
}

function initSearch(){
  const input = document.getElementById('searchInput');
  if(!input) return;
  input.oninput = e=>{
    const q = e.target.value.toLowerCase();
    document.querySelectorAll('[data-searchable="true"]').forEach(el=>{
      el.style.display = el.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  };
}

window.resolveAlert = resolveAlert;

document.addEventListener('DOMContentLoaded', ()=>{
  mountShell();
  updateKpis();
  renderThreatTable();
  renderIncidents();
  renderAssets();
  renderAlertsPage();
  renderDashboardStats();
  renderThreatMap();
  renderAlertsPanel();
  initSearch();
});