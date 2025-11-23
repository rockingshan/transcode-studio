const API_BASE = '/api';

export async function fetchJobs() {
    const res = await fetch(`${API_BASE}/jobs`);
    return res.json();
}

export async function createJob(job) {
    const res = await fetch(`${API_BASE}/jobs/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(job),
    });
    return res.json();
}

export async function startJob(id) {
    const res = await fetch(`${API_BASE}/jobs/start/${id}`, { method: 'POST' });
    return res.json();
}

export async function stopJob(id) {
    const res = await fetch(`${API_BASE}/jobs/stop/${id}`, { method: 'POST' });
    return res.json();
}

export async function deleteJob(id) {
    const res = await fetch(`${API_BASE}/jobs/delete/${id}`, { method: 'DELETE' });
    return res.json();
}

export async function probeInput(path) {
    const res = await fetch(`${API_BASE}/probe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input_path: path }),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

export async function fetchPresets() {
    const res = await fetch(`${API_BASE}/presets`);
    return res.json();
}

export async function createPreset(preset) {
    const res = await fetch(`${API_BASE}/presets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(preset),
    });
    return res.json();
}

export async function deletePreset(id) {
    const res = await fetch(`${API_BASE}/presets/${id}`, { method: 'DELETE' });
    return res.json();
}

export async function fetchSettings() {
    const res = await fetch(`${API_BASE}/settings`);
    return res.json();
}

export async function updateSettings(settings) {
    const res = await fetch(`${API_BASE}/settings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
    });
    return res.json();
}

export async function fetchAdvancedParams() {
    const res = await fetch(`${API_BASE}/advanced_params`);
    return res.json();
}

export async function createAdvancedParam(param) {
    const res = await fetch(`${API_BASE}/advanced_params`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(param),
    });
    if (!res.ok) throw new Error(await res.text());
    return res.json();
}

export async function deleteAdvancedParam(key) {
    const res = await fetch(`${API_BASE}/advanced_params/${key}`, { method: 'DELETE' });
    return res.json();
}
