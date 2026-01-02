// ==== Data Arrays ====
let equipmentData = [
  {name:"X-Ray Scanner #1", type:"Medical", location:"Terminal A", status:"Operational", technician:"Ahmed Al-Majali", notes:"Routine check", fileURL:""},
  {name:"Baggage Conveyor #1", type:"Mechanical", location:"Terminal A", status:"Operational", technician:"Ali Mahmoud", notes:"Normal operation", fileURL:""}
];

let preventiveData = [
  {eq:"X-Ray Scanner #1", type:"Routine Check", date:"2025-12-01", next:"2026-01-01", tech:"Ahmed Al-Majali", notes:"All ok", fileURL:""}
];

let correctiveData = [
  {eq:"X-Ray Scanner #1", fault:"Minor fault", severity:"Low", reported:"2025-12-05", resolved:"Yes", notes:"Auto entry", fileURL:""}
];

let inspectionData = [
  {eq:"X-Ray Scanner #1", type:"Safety Inspection", result:"Pass", value:"Normal", inspector:"Ahmed Al-Majali", notes:"Auto entry", fileURL:""}
];

// ==== Charts ====
let equipmentChart = new Chart(document.getElementById("equipmentChart"), {
  type:"doughnut",
  data:{labels:["Operational","Maintenance Required","Out of Service"], datasets:[{data:[1,0,0], backgroundColor:['#28a745','#ffc107','#dc3545']}]},
  options:{responsive:true}
});

let preventiveChart = new Chart(document.getElementById("preventiveChart"), {
  type:"bar",
  data:{labels:preventiveData.map(d=>d.eq), datasets:[{label:'Preventive Maintenance', data:preventiveData.map(()=>1), backgroundColor:'#0077b6'}]},
  options:{responsive:true}
});

let correctiveChart = new Chart(document.getElementById("correctiveChart"), {
  type:"bar",
  data:{labels:['Low','Medium','High'], datasets:[{label:'Corrective Maintenance', data:[0,0,0], backgroundColor:'#ff4d6d'}]},
  options:{responsive:true}
});

let inspectionChart = new Chart(document.getElementById("inspectionChart"), {
  type:"bar",
  data:{labels:inspectionData.map(d=>d.eq), datasets:[{label:'Inspection', data:inspectionData.map(()=>1), backgroundColor:'#38b000'}]},
  options:{responsive:true}
});

// ==== Overlay & Form Handling ====
let currentType="", selectedRow=-1;

function openOverlay(type){
  currentType=type;
  selectedRow=-1;
  let dataArray = getDataArray(type);

  let formHtml = generateForm(type);

  let html = `<span class="close" onclick="closeOverlay()">✖</span>
    <h2>${type.charAt(0).toUpperCase()+type.slice(1)}</h2>
    <form id="addDataForm" onsubmit="addData(event)">
      ${formHtml}
      <button type="submit" class="add-btn">➕ Add New</button>
    </form>
    <button class="pdf-btn" onclick="generatePDFRow(currentType, selectedRow)">📄 Print Selected Row</button>
    <table><thead><tr>`;

  Object.keys(dataArray[0]).forEach(k=>{ html+=`<th>${k.charAt(0).toUpperCase()+k.slice(1)}</th>` });
  html+=`</tr></thead><tbody>`;

  dataArray.forEach((d,i)=>{
    html+=`<tr onclick="selectRow(this,${i})">`;
    Object.keys(d).forEach(k=>{
      if(k==="fileURL"){ html+=`<td>${d[k]? `<img src="${d[k]}" class="preview" onclick="window.open('${d[k]}')">` : ''}</td>`; }
      else html+=`<td>${d[k]}</td>`;
    });
    html+=`</tr>`;
  });

  html+=`</tbody></table>`;
  overlayContent.innerHTML = html;
  overlay.classList.add("active");
}

function getDataArray(type){
  return type==="equipment"? equipmentData : type==="preventive"? preventiveData : type==="corrective"? correctiveData : inspectionData;
}

function generateForm(type){
  let html='';
  if(type==='equipment'){
    html += `<input name="name" placeholder="Name" required>
             <input name="type" placeholder="Type" required>
             <input name="location" placeholder="Location" required>
             <input name="status" placeholder="Status" required>
             <input name="technician" placeholder="Technician" required>
             <input name="notes" placeholder="Notes">`;
  } else if(type==='preventive'){
    html += `<input name="eq" placeholder="Equipment" required>
             <input name="type" placeholder="Type" required>
             <input type="date" name="date" required>
             <input type="date" name="next" placeholder="Next Date">
             <input name="tech" placeholder="Technician">
             <input name="notes" placeholder="Notes">`;
  } else if(type==='corrective'){
    html += `<input name="eq" placeholder="Equipment" required>
             <input name="fault" placeholder="Fault" required>
             <select name="severity">
               <option>Low</option><option>Medium</option><option>High</option>
             </select>
             <input type="date" name="reported" required>
             <input name="resolved" placeholder="Resolved">
             <input name="notes" placeholder="Notes">`;
  } else if(type==='inspection'){
    html += `<input name="eq" placeholder="Equipment" required>
             <input name="type" placeholder="Type" required>
             <input name="result" placeholder="Result" required>
             <input name="value" placeholder="Value">
             <input name="inspector" placeholder="Inspector">
             <input name="notes" placeholder="Notes">`;
  }
  return html;
}

function addData(e){
  e.preventDefault();
  const form = document.getElementById('addDataForm');
  const dataArray = getDataArray(currentType);
  const formData = new FormData(form);
  let obj={};
  formData.forEach((v,k)=> obj[k]=v);
  obj.fileURL = "";
  dataArray.push(obj);
  updateOverlayTable();
  updateCharts();
  form.reset();
}

function updateOverlayTable(){ openOverlay(currentType); }

function updateCharts(){
  equipmentChart.data.datasets[0].data = [
    equipmentData.filter(d=>d.status==="Operational").length,
    equipmentData.filter(d=>d.status==="Maintenance Required").length,
    equipmentData.filter(d=>d.status==="Out of Service").length
  ]; equipmentChart.update();

  preventiveChart.data.labels = preventiveData.map(d=>d.eq);
  preventiveChart.data.datasets[0].data = preventiveData.map(()=>1);
  preventiveChart.update();

  correctiveChart.data.datasets[0].data = [
    correctiveData.filter(d=>d.severity==="Low").length,
    correctiveData.filter(d=>d.severity==="Medium").length,
    correctiveData.filter(d=>d.severity==="High").length
  ]; correctiveChart.update();

  inspectionChart.data.labels = inspectionData.map(d=>d.eq);
  inspectionChart.data.datasets[0].data = inspectionData.map(()=>1);
  inspectionChart.update();
}

function closeOverlay(e){ if(!e || e.target.id==="overlay") overlay.classList.remove("active"); }

function selectRow(tr,index){ 
  document.querySelectorAll('tr.selected').forEach(r=>r.classList.remove('selected'));
  tr.classList.add('selected');
  selectedRow=index;
}

// ==== PDF Generator ====
async function generatePDFRow(type,rowIndex){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  let dataArray = getDataArray(type);
  if(rowIndex<0 || rowIndex>=dataArray.length) return alert("Select a row first.");

  const row = dataArray[rowIndex];
  let y=20;
  doc.setFontSize(18); doc.setTextColor(30,30,120);
  doc.text(`Maintenance Report – ${type}`,14,y); y+=10;
  doc.setLineWidth(0.5); doc.line(14,y,196,y); y+=10;

  doc.setFontSize(12); doc.setTextColor(0);
  const padding=6, startX=14, col1X=startX, col2X=80;
  for(let key in row){
    if(key==="fileURL") continue;
    let value=row[key]||"-";
    let label=key.charAt(0).toUpperCase()+key.slice(1);
    doc.setFillColor(30,60,114); doc.setTextColor(255,255,255);
    doc.rect(col1X,y-3,col2X-col1X,8,'F'); doc.text(label,col1X+2,y+2);
    doc.setTextColor(0); doc.text(value.toString(),col2X+2,y+2); y+=padding+6;
  }

  y = doc.internal.pageSize.height-20; doc.setFontSize(10); doc.setTextColor(100);
  doc.text(`Generated on: ${new Date().toLocaleString()}`,14,y);
  doc.save(`${type}_Selected_Row.pdf`);
}
