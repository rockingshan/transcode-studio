import { useEffect, useState } from 'react';
import { Play, Square, Trash2, Activity, Clock, AlertCircle, Info, X } from 'lucide-react';
import { fetchJobs, startJob, stopJob, deleteJob } from '../api';
import clsx from 'clsx';

export default function Dashboard() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedJob, setSelectedJob] = useState(null);

    const loadJobs = async () => {
        try {
            const data = await fetchJobs();
            setJobs(data);
        } catch (error) {
            console.error('Failed to load jobs', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadJobs();

        // WebSocket for real-time updates
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(`${protocol}//${window.location.host}/api/ws/events`);

        ws.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            if (msg.type === 'job_created') {
                setJobs(prev => [...prev, msg.data]);
            } else if (msg.type === 'job_updated') {
                setJobs(prev => prev.map(j => j.id === msg.data.id ? msg.data : j));
            } else if (msg.type === 'job_deleted') {
                setJobs(prev => prev.filter(j => j.id !== msg.data.id));
            }
        };

        return () => ws.close();
    }, []);

    const handleStart = async (id) => {
        await startJob(id);
    };

    const handleStop = async (id) => {
        await stopJob(id);
    };

    const handleDelete = async (id) => {
        if (confirm('Are you sure you want to delete this job?')) {
            await deleteJob(id);
        }
    };

    if (loading) return <div className="text-white">Loading...</div>;

    return (
        <div>
            <h1 className="text-2xl font-bold text-white mb-6">Dashboard</h1>

            {/* Metrics Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                    <div className="text-gray-400 text-sm font-medium mb-2">Active Jobs</div>
                    <div className="text-3xl font-bold text-white">{jobs.filter(j => j.status === 'running').length}</div>
                </div>
                <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
                    <div className="text-gray-400 text-sm font-medium mb-2">Total Jobs</div>
                    <div className="text-3xl font-bold text-white">{jobs.length}</div>
                </div>
            </div>

            <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
                <div className="p-6 border-b border-gray-700">
                    <h2 className="text-lg font-semibold text-white">Job List</h2>
                </div>

                {jobs.length === 0 ? (
                    <div className="p-8 text-center text-gray-400">
                        No jobs found. Create a new job to get started.
                    </div>
                ) : (
                    <div className="divide-y divide-gray-700">
                        {jobs.map((job) => (
                            <div key={job.id} className="p-6 flex items-center justify-between hover:bg-gray-750 transition-colors">
                                <div className="flex items-center space-x-4">
                                    <div className={clsx(
                                        "w-3 h-3 rounded-full",
                                        job.status === 'running' ? "bg-green-500 animate-pulse" :
                                            job.status === 'failed' ? "bg-red-500" :
                                                job.status === 'stopped' ? "bg-gray-500" : "bg-yellow-500"
                                    )}></div>
                                    <div>
                                        <h3 className="text-white font-medium">{job.name}</h3>
                                        <div className="text-sm text-gray-400 flex items-center space-x-2">
                                            <span>{job.config.input_type.toUpperCase()} &rarr; {job.config.output_type.toUpperCase()}</span>
                                            {job.error && <span className="text-red-400 flex items-center"><AlertCircle size={12} className="mr-1" /> {job.error}</span>}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-3">
                                    {job.status === 'running' ? (
                                        <button onClick={() => handleStop(job.id)} className="p-2 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="Stop">
                                            <Square size={20} />
                                        </button>
                                    ) : (
                                        <button onClick={() => handleStart(job.id)} className="p-2 text-green-400 hover:bg-green-400/10 rounded-lg transition-colors" title="Start">
                                            <Play size={20} />
                                        </button>
                                    )}
                                    <button onClick={() => setSelectedJob(job)} className="p-2 text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors" title="Details">
                                        <Info size={20} />
                                    </button>
                                    <button onClick={() => handleDelete(job.id)} className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors" title="Delete">
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Job Details Modal */}
            {selectedJob && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-xl border border-gray-700 w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
                        <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-900">
                            <h3 className="text-xl font-bold text-white">{selectedJob.name}</h3>
                            <button onClick={() => setSelectedJob(null)} className="text-gray-400 hover:text-white">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                                    <h4 className="text-gray-400 text-sm font-bold mb-2 uppercase">Input</h4>
                                    <div className="space-y-1 text-sm">
                                        <div className="flex justify-between"><span className="text-gray-500">Type:</span> <span className="text-white">{selectedJob.config.input_type}</span></div>
                                        <div className="flex justify-between"><span className="text-gray-500">Path:</span> <span className="text-white truncate max-w-[150px]" title={selectedJob.config.input_path}>{selectedJob.config.input_path}</span></div>
                                    </div>
                                </div>
                                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                                    <h4 className="text-gray-400 text-sm font-bold mb-2 uppercase">Output</h4>
                                    <div className="space-y-1 text-sm">
                                        <div className="flex justify-between"><span className="text-gray-500">Type:</span> <span className="text-white">{selectedJob.config.output_type}</span></div>
                                        <div className="flex justify-between"><span className="text-gray-500">Path:</span> <span className="text-white truncate max-w-[150px]" title={selectedJob.config.output_path}>{selectedJob.config.output_path}</span></div>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                                <h4 className="text-gray-400 text-sm font-bold mb-2 uppercase">Transcode Settings</h4>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <div className="text-gray-500 mb-1">Video</div>
                                        {selectedJob.config.mode === 'copy' ? <span className="text-blue-400">Direct Copy</span> : (
                                            <ul className="space-y-1 text-white">
                                                <li>Codec: {selectedJob.config.video.codec}</li>
                                                <li>Bitrate: {selectedJob.config.video.bitrate}</li>
                                                <li>Preset: {selectedJob.config.video.preset}</li>
                                                <li>FPS: {selectedJob.config.video.fps}</li>
                                            </ul>
                                        )}
                                    </div>
                                    <div>
                                        <div className="text-gray-500 mb-1">Audio</div>
                                        {selectedJob.config.mode === 'copy' ? <span className="text-blue-400">Direct Copy</span> : (
                                            <ul className="space-y-1 text-white">
                                                <li>Codec: {selectedJob.config.audio.codec}</li>
                                                <li>Bitrate: {selectedJob.config.audio.bitrate}</li>
                                                <li>Channels: {selectedJob.config.audio.channels}</li>
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {selectedJob.error && (
                                <div className="bg-red-900/20 border border-red-900/50 p-4 rounded-lg">
                                    <h4 className="text-red-400 text-sm font-bold mb-1">Error</h4>
                                    <p className="text-red-300 text-sm">{selectedJob.error}</p>
                                </div>
                            )}

                            <div className="bg-gray-900 p-4 rounded-lg border border-gray-700">
                                <h4 className="text-gray-400 text-sm font-bold mb-2 uppercase">Raw Config</h4>
                                <pre className="text-xs text-gray-500 overflow-x-auto">{JSON.stringify(selectedJob.config, null, 2)}</pre>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
