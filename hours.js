var data = { employees: [], records: [] };

function init(){
	renderEmployees();
	renderRecords();
	renderSummary();
	updateClockStatus();
}

function uid(){
	return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function addEmployee(){
	var input = document.getElementById("newEmpName");
	var name = input.value.trim();
	if (!name) return;
	if (data.employees.indexOf(name) !== -1){
		alert("העובד כבר קיים");
		return;
	}
	data.employees.push(name);
	input.value = "";
	renderEmployees();
	renderSummary();
}

function removeEmployee(name){
	if (!confirm("להסיר את " + name + "? הרשומות שלו יישארו.")) return;
	data.employees = data.employees.filter(function(e){ return e !== name; });
	renderEmployees();
}

function renderEmployees(){
	var list = document.getElementById("employeeList");
	list.innerHTML = "";
	data.employees.forEach(function(name){
		var row = document.createElement("div");
		row.className = "empRow";
		row.innerHTML = "<span>" + name + "</span>";
		var btn = document.createElement("button");
		btn.textContent = "הסר";
		btn.onclick = function(){ removeEmployee(name); };
		row.appendChild(btn);
		list.appendChild(row);
	});

	var select = document.getElementById("empSelect");
	var prev = select.value;
	select.innerHTML = "";
	data.employees.forEach(function(name){
		var opt = document.createElement("option");
		opt.value = name;
		opt.textContent = name;
		select.appendChild(opt);
	});
	if (data.employees.indexOf(prev) !== -1) select.value = prev;
	updateClockStatus();
}

function openRecordFor(name){
	return data.records.find(function(r){ return r.employee === name && !r.timeOut; });
}

function updateClockStatus(){
	var name = document.getElementById("empSelect").value;
	var statusEl = document.getElementById("clockStatus");
	var open = name ? openRecordFor(name) : null;
	document.getElementById("clockInBtn").disabled = !name || !!open;
	document.getElementById("clockOutBtn").disabled = !name || !open;
	statusEl.textContent = open ? "בעבודה מאז " + formatTime(open.timeIn) : "";
}

document.addEventListener("change", function(e){
	if (e.target && e.target.id === "empSelect") updateClockStatus();
});

function clockIn(){
	var name = document.getElementById("empSelect").value;
	if (!name) return;
	if (openRecordFor(name)){
		alert(name + " כבר נמצא/ת בעבודה");
		return;
	}
	data.records.push({ id: uid(), employee: name, timeIn: new Date().toISOString(), timeOut: null });
	renderRecords();
	renderSummary();
	updateClockStatus();
}

function clockOut(){
	var name = document.getElementById("empSelect").value;
	var open = openRecordFor(name);
	if (!open) return;
	open.timeOut = new Date().toISOString();
	renderRecords();
	renderSummary();
	updateClockStatus();
}

function deleteRecord(id){
	if (!confirm("למחוק רשומה זו?")) return;
	data.records = data.records.filter(function(r){ return r.id !== id; });
	renderRecords();
	renderSummary();
	updateClockStatus();
}

function editRecord(id){
	var rec = data.records.find(function(r){ return r.id === id; });
	if (!rec) return;
	var newIn = prompt("שעת כניסה (YYYY-MM-DDTHH:MM)", toLocalInput(rec.timeIn));
	if (newIn === null) return;
	var newOut = prompt("שעת יציאה (YYYY-MM-DDTHH:MM, ריק = עדיין בעבודה)", rec.timeOut ? toLocalInput(rec.timeOut) : "");
	if (newOut === null) return;
	var parsedIn = new Date(newIn);
	if (isNaN(parsedIn.getTime())){
		alert("שעת כניסה לא תקינה");
		return;
	}
	rec.timeIn = parsedIn.toISOString();
	if (newOut.trim() === ""){
		rec.timeOut = null;
	} else {
		var parsedOut = new Date(newOut);
		if (isNaN(parsedOut.getTime())){
			alert("שעת יציאה לא תקינה");
			return;
		}
		rec.timeOut = parsedOut.toISOString();
	}
	renderRecords();
	renderSummary();
	updateClockStatus();
}

function toLocalInput(iso){
	var d = new Date(iso);
	var pad = function(n){ return n < 10 ? "0" + n : "" + n; };
	return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

function formatDate(iso){
	var d = new Date(iso);
	var pad = function(n){ return n < 10 ? "0" + n : "" + n; };
	return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();
}

function formatTime(iso){
	var d = new Date(iso);
	var pad = function(n){ return n < 10 ? "0" + n : "" + n; };
	return pad(d.getHours()) + ":" + pad(d.getMinutes());
}

function durationHours(rec){
	if (!rec.timeOut) return null;
	return (new Date(rec.timeOut) - new Date(rec.timeIn)) / 3600000;
}

function renderRecords(){
	var body = document.getElementById("recordsBody");
	body.innerHTML = "";
	var sorted = data.records.slice().sort(function(a, b){ return new Date(b.timeIn) - new Date(a.timeIn); });
	sorted.forEach(function(rec){
		var tr = document.createElement("tr");
		var hours = durationHours(rec);
		tr.innerHTML =
			"<td>" + rec.employee + "</td>" +
			"<td>" + formatDate(rec.timeIn) + "</td>" +
			"<td>" + formatTime(rec.timeIn) + "</td>" +
			"<td>" + (rec.timeOut ? formatTime(rec.timeOut) : "-") + "</td>" +
			"<td>" + (hours !== null ? hours.toFixed(2) : "-") + "</td>";
		var actionsTd = document.createElement("td");
		var editBtn = document.createElement("button");
		editBtn.textContent = "ערוך";
		editBtn.onclick = function(){ editRecord(rec.id); };
		var delBtn = document.createElement("button");
		delBtn.textContent = "מחק";
		delBtn.onclick = function(){ deleteRecord(rec.id); };
		actionsTd.appendChild(editBtn);
		actionsTd.appendChild(delBtn);
		tr.appendChild(actionsTd);
		body.appendChild(tr);
	});
}

function periodKey(iso, period){
	var d = new Date(iso);
	if (period === "month"){
		return d.getFullYear() + "-" + (d.getMonth() + 1);
	}
	var firstDay = new Date(d);
	firstDay.setDate(d.getDate() - d.getDay());
	return firstDay.getFullYear() + "-W" + Math.ceil((((firstDay - new Date(firstDay.getFullYear(), 0, 1)) / 86400000) + 1) / 7);
}

function renderSummary(){
	var period = document.querySelector('input[name="period"]:checked').value;
	var totals = {};
	data.records.forEach(function(rec){
		var hours = durationHours(rec);
		if (hours === null) return;
		var key = rec.employee + "|" + periodKey(rec.timeIn, period);
		totals[key] = (totals[key] || 0) + hours;
	});

	var summaryEl = document.getElementById("summary");
	var keys = Object.keys(totals).sort();
	if (keys.length === 0){
		summaryEl.innerHTML = "<p>אין נתונים עדיין</p>";
		return;
	}
	var table = document.createElement("table");
	table.innerHTML = "<thead><tr><th>עובד</th><th>תקופה</th><th>סה\"כ שעות</th></tr></thead>";
	var tbody = document.createElement("tbody");
	keys.forEach(function(key){
		var parts = key.split("|");
		var tr = document.createElement("tr");
		tr.innerHTML = "<td>" + parts[0] + "</td><td>" + parts[1] + "</td><td>" + totals[key].toFixed(2) + "</td>";
		tbody.appendChild(tr);
	});
	table.appendChild(tbody);
	summaryEl.innerHTML = "";
	summaryEl.appendChild(table);
}

function exportData(){
	var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
	var url = URL.createObjectURL(blob);
	var a = document.createElement("a");
	a.href = url;
	a.download = "hours-" + new Date().toISOString().slice(0, 10) + ".json";
	document.body.appendChild(a);
	a.click();
	document.body.removeChild(a);
	URL.revokeObjectURL(url);
}

function importData(event){
	var file = event.target.files[0];
	if (!file) return;
	var reader = new FileReader();
	reader.onload = function(){
		try {
			var parsed = JSON.parse(reader.result);
			if (!parsed.employees || !parsed.records) throw new Error("invalid format");
			data = parsed;
			renderEmployees();
			renderRecords();
			renderSummary();
			updateClockStatus();
		} catch (err) {
			alert("קובץ לא תקין: " + err.message);
		}
	};
	reader.readAsText(file);
	event.target.value = "";
}
