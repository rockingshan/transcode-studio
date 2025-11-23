# TranscodeStudio Agent Prompt Package


# 📄 AGENT PROMPT SPECIFICATION — TranscodeStudio Transcoding System
## Build a complete Windows-compatible media transcoding & routing application with FastAPI backend, React UI, and PowerShell-based orchestration.

### Objective
Build a fully functional professional media processing application named **TranscodeStudio**, capable of:
- Creating, managing, and monitoring live media routing pipelines
- Supporting:
  - **UDP → UDP**
  - **UDP → HLS**
  - **HLS → UDP**
  - **HLS → HLS**
- Running a web-based dashboard with modern UI
- Using a backend engine (invoked via subprocess)
- Allowing presets, custom parameters, job monitoring, and local configuration
- Running smoothly on **Windows** (PowerShell access allowed)
- Without *any* UI mention of the underlying processing engine

This prompt describes the full spec, file layout, behaviors, components, and constraints.

### Prohibited
- **Do not display or mention the name of the media engine** (ffmpeg or similar) anywhere in the UI.
- No placeholder UI text referencing codecs libraries or internal binaries.
- Do not hallucinate additional features not defined here.
- Do not change the product name (*TranscodeStudio*).

---

## High-Level Architecture

### Backend
- Framework: **FastAPI**
- Runs on Windows or Linux
- Uses **subprocess execution** for media operations
- Provides:
  - Job creation
  - Job start/stop/restart
  - Stream probing
  - WebSocket log streaming
  - Preset storage (JSON)
  - System settings (paths, network interfaces)
  - Persistent job database (JSON or SQLite)
- Serves static frontend files

### Frontend
- Framework: **React + TailwindCSS**
- SPA served from `/static/`
- No mention of ffmpeg
- Components:
  - Sidebar Navigation
  - Top Status Bar
  - New Job Builder
  - Job Monitor
  - Preset Management
  - Settings Page
  - Logs View

### Media Engine
- Not mentioned in UI.
- Backend must call a configurable binary, defaulting to searching PATH.
- Must allow override via Settings UI.
- Supports Windows paths.

---

## Required Folder Structure
```
TranscodeStudio/
│
├── app/
│   ├── main.py
│   ├── api/
│   │   ├── jobs.py
│   │   ├── probe.py
│   │   ├── presets.py
│   │   └── settings.py
│   ├── core/
│   │   ├── engine_runner.py     # subprocess media engine wrapper
│   │   ├── command_builder.py   # safe argument builder
│   │   └── config.py
│   ├── services/
│   │   ├── job_manager.py
│   │   └── websocket_streamer.py
│   ├── db/
│   │   ├── jobs.json or jobs.sqlite
│   │   └── presets/
│   └── static/                  # React build served here
│
├── frontend/                    # React project source
│
└── scripts/
    └── windows/
        ├── install.ps1
        ├── run_server.ps1
        └── update.ps1
```

---

## Frontend UI Requirements

### Sidebar Menu
- Dashboard
- Create Job
- Presets
- Settings
- Logs / History
- About

### Top Bar
- Server status indicator
- Quick controls (Start All / Stop All)
- Search box
- User/Instance menu

### Create Job Page
Step-based interface:

#### Step 1 — Input Type
Types:
- UDP
- HLS (URL)
- HLS (Directory)
- File (optional)

Fields change dynamically:
- UDP: interface, address, port, TTL, packet size, buffer size
- HLS URL: path field
- HLS Directory: chooser
- + “Probe Input” button that calls backend probe API

#### Step 2 — Output Type
Types:
- UDP
- HLS
- File (optional)

Dynamic fields:
- UDP: address, port, interface, packet size
- HLS: segment time, list size, output directory, segment naming pattern
- HLS default output path auto-filled

#### Step 3 — Processing Mode
- **Direct Mode (Copy / No Transcoding)**
- **Processing Mode (Transcoding)**

If Processing Mode selected → Show video + audio settings

#### Step 4 — Video Settings
- Codec (list, but UI does **not** mention specific library names)
- CRF or bitrate
- Preset
- FPS
- Resolution
- GOP
- Profile
- Tune

#### Step 5 — Audio Settings
- Codec
- Bitrate
- Channels
- Sample rate

#### Step 6 — Advanced Parameters
- “Add Parameter” button → opens modal with scrollable searchable list
- Parameters include:
  - probesize
  - analyzeduration
  - fflags
  - buffer_size
  - pkt_size
  - max_delay
  - reorder_queue_size
  - stimeout
  - muxrate
  - segment flags
- Each row: Label | Input box | Remove button

#### Command Preview
- Show compiled command (engine abstraction, no ffmpeg mention)
- Copy button
- “Start Job” button

---

## Dashboard Requirements
- List of active jobs
- Health metrics:
  - CPU usage of process
  - Memory
  - Bitrate (parsed from logs)
  - Incoming/outgoing traffic estimate
- Job cards with:
  - Name
  - Running status
  - Start/Stop/Delete
  - Log view

---

## Preset Management
- JSON-based storage in `app/db/presets/`
- UI to:
  - Save preset
  - Load preset
  - Edit preset
  - Delete preset
- A preset stores:
  - Input template
  - Output template
  - Video settings
  - Audio settings
  - Advanced parameters

---

## Settings Page
- Media engine binary path (optional)
- Default output directory
- Default interface
- NIC list (queried via backend)
- Auto-clean HLS older than X hours
- UI theme toggle (light/dark)

Backend must validate binary path.

---

## Backend Features

### Required Endpoints
- `/api/jobs/create`
- `/api/jobs/start/{id}`
- `/api/jobs/stop/{id}`
- `/api/jobs/delete/{id}`
- `/api/jobs/{id}`
- `/api/jobs`
- `/api/probe`
- `/api/presets/*`
- `/api/settings/*`
- `/ws/jobs/{id}/logs` (WebSocket)
- `/ws/events` (global events)

### Job State Machine
- queued
- running
- stopped
- completed
- failed

### Logging
- Store both process logs and UI logs
- Provide WebSocket streaming

### Safety
- No shell=True
- Whitelisted parameters only
- Validate numeric inputs

---

## Media Engine Integration
Backend should call a binary named `engine.exe` internally.
**UI must never leak that name.**
Path can be configured by user.

Arguments are constructed via safe list → array form.

---

## Agent Tasks
The agent system must:

1. Create the backend FastAPI project structure
2. Implement all endpoints
3. Build React frontend with Tailwind
4. Generate PowerShell scripts for:
   - Installing dependencies
   - Starting server
   - Updating version
   - Packaging backend
   - Packaging frontend
5. Package final Windows distribution:
   - Backend executable (optional)
   - Frontend build in `static/`
   - Config folder
   - Logs folder
   - Presets folder
   - README
   - Version file
6. Test pipelines using PowerShell commands
7. Validate the engine binary exists or fallback to PATH

---

## Testing Requirements
Agents must execute tests via:
- PowerShell subprocess execution
- HTTP calls to local server
- Mock/simulate engine behavior if needed

---

## Final Deliverables
The agent must output:
- Full project folder structure
- All backend Python files
- All frontend React files
- Build commands
- PowerShell installation & run scripts
- Example presets
- Example configs
- Documentation (README.md)

Everything must be runnable on a clean Windows machine.

---

# End of Prompt Specification
