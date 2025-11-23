import { useEffect, useState, useRef } from 'react';
import { Terminal } from 'lucide-react';

export default function Logs() {
    const [logs, setLogs] = useState([]);
    const logsEndRef = useRef(null);

    useEffect(() => {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(`${protocol}//${window.location.host}/api/ws/events`);

        ws.onmessage = (event) => {
            const msg = JSON.parse(event.data);
            // Add timestamp
            const logEntry = {
                time: new Date().toLocaleTimeString(),
                type: msg.type,
                data: msg.data
            };
            setLogs(prev => [...prev, logEntry].slice(-100)); // Keep last 100 logs
        };

        return () => ws.close();
    }, []);

    useEffect(() => {
        logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [logs]);

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col">
            <h1 className="text-2xl font-bold text-white mb-6 flex items-center">
                <Terminal className="mr-3" /> System Logs
            </h1>
            <div className="flex-1 bg-gray-900 rounded-xl border border-gray-700 p-4 overflow-y-auto font-mono text-sm">
                {logs.length === 0 ? (
                    <div className="text-gray-500 italic">Waiting for system events...</div>
                ) : (
                    <div className="space-y-2">
                        {logs.map((log, i) => (
                            <div key={i} className="flex space-x-3 border-b border-gray-800 pb-1 last:border-0">
                                <span className="text-gray-500 shrink-0">[{log.time}]</span>
                                <span className={
                                    log.type === 'job_created' ? 'text-green-400' :
                                        log.type === 'job_updated' ? 'text-blue-400' :
                                            log.type === 'job_deleted' ? 'text-red-400' : 'text-gray-300'
                                }>
                                    {log.type.toUpperCase()}
                                </span>
                                <span className="text-gray-300 break-all">
                                    {log.type === 'job_updated'
                                        ? `Job ${log.data.name} (${log.data.id}) status: ${log.data.status}`
                                        : JSON.stringify(log.data)}
                                </span>
                            </div>
                        ))}
                        <div ref={logsEndRef} />
                    </div>
                )}
            </div>
        </div>
    );
}
