import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ChevronLeft, Save, Activity, Plus, Trash2, X, Download } from 'lucide-react';
import { createJob, probeInput, createPreset, fetchAdvancedParams } from '../api';
import clsx from 'clsx';

const STEPS = [
    'Input', 'Output', 'Mode', 'Video', 'Audio', 'Advanced', 'Review'
];

export default function CreateJob() {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [probeResult, setProbeResult] = useState(null);
    const [config, setConfig] = useState({
        name: '',
        input_type: 'udp',
        input_path: '',
        output_type: 'udp',
        output_path: '',
        mode: 'transcode',
        video: { codec: 'libx264', bitrate: '2500k', preset: 'medium', fps: 30 },
        audio: { codec: 'aac', bitrate: '128k', channels: 2 },
        advanced_params: {}
    });
    const [showPresetModal, setShowPresetModal] = useState(false);
    const [presetName, setPresetName] = useState('');
    const [newParam, setNewParam] = useState({ key: '', value: '' });
    const [globalParams, setGlobalParams] = useState([]);

    useEffect(() => {
        fetchAdvancedParams().then(setGlobalParams).catch(console.error);
    }, []);

    const updateConfig = (key, value) => {
        setConfig(prev => ({ ...prev, [key]: value }));
    };

    const updateNestedConfig = (parent, key, value) => {
        setConfig(prev => ({
            ...prev,
            [parent]: { ...prev[parent], [key]: value }
        }));
    };

    const handleProbe = async () => {
        if (!config.input_path) return;
        setLoading(true);
        try {
            const res = await probeInput(config.input_path);
            setProbeResult(res);
        } catch (err) {
            alert('Probe failed: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            await createJob({
                name: config.name || `Job ${new Date().toISOString()}`,
                config: config
            });
            navigate('/dashboard');
        } catch (err) {
            alert('Failed to create job: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSavePreset = async () => {
        if (!presetName) return;
        try {
            await createPreset({
                name: presetName,
                description: `Created from job: ${config.name}`,
                config: config
            });
            setShowPresetModal(false);
            setPresetName('');
            alert('Preset saved successfully!');
        } catch (err) {
            alert('Failed to save preset: ' + err.message);
        }
    };

    const addAdvancedParam = () => {
        if (!newParam.key || !newParam.value) return;
        setConfig(prev => ({
            ...prev,
            advanced_params: { ...prev.advanced_params, [newParam.key]: newParam.value }
        }));
        setNewParam({ key: '', value: '' });
    };

    const removeAdvancedParam = (key) => {
        const newParams = { ...config.advanced_params };
        delete newParams[key];
        setConfig(prev => ({ ...prev, advanced_params: newParams }));
    };

    const renderStep1 = () => (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Input Source</h2>

            <div className="grid grid-cols-3 gap-4">
                {['udp', 'hls', 'file'].map(type => (
                    <button
                        key={type}
                        onClick={() => updateConfig('input_type', type)}
                        className={clsx(
                            "p-4 rounded-lg border text-center transition-all",
                            config.input_type === type
                                ? "bg-blue-600 border-blue-500 text-white"
                                : "bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700"
                        )}
                    >
                        {type.toUpperCase()}
                    </button>
                ))}
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-400">Input Path / URL</label>
                <div className="flex space-x-2">
                    <input
                        type="text"
                        value={config.input_path}
                        onChange={(e) => updateConfig('input_path', e.target.value)}
                        placeholder={config.input_type === 'udp' ? 'udp://239.0.0.1:1234' : 'http://example.com/stream.m3u8'}
                        className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <button
                        onClick={handleProbe}
                        disabled={loading || !config.input_path}
                        className="bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 disabled:opacity-50"
                    >
                        <Activity size={18} />
                        <span>Probe</span>
                    </button>
                </div>
            </div>

            {probeResult && (
                <div className="bg-gray-900 p-4 rounded-lg border border-gray-700 text-sm font-mono text-green-400 overflow-auto max-h-48">
                    <pre>{JSON.stringify(probeResult, null, 2)}</pre>
                </div>
            )}
        </div>
    );

    const renderStep2 = () => (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Output Destination</h2>

            <div className="grid grid-cols-3 gap-4">
                {['udp', 'hls', 'file'].map(type => (
                    <button
                        key={type}
                        onClick={() => updateConfig('output_type', type)}
                        className={clsx(
                            "p-4 rounded-lg border text-center transition-all",
                            config.output_type === type
                                ? "bg-blue-600 border-blue-500 text-white"
                                : "bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700"
                        )}
                    >
                        {type.toUpperCase()}
                    </button>
                ))}
            </div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-400">Output Path / URL</label>
                <input
                    type="text"
                    value={config.output_path}
                    onChange={(e) => updateConfig('output_path', e.target.value)}
                    placeholder={config.output_type === 'udp' ? 'udp://239.0.0.2:1234' : 'C:/output/stream.m3u8'}
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
            </div>
        </div>
    );

    const renderStep3 = () => (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Processing Mode</h2>

            <div className="grid grid-cols-2 gap-4">
                <button
                    onClick={() => updateConfig('mode', 'copy')}
                    className={clsx(
                        "p-6 rounded-lg border text-left transition-all",
                        config.mode === 'copy'
                            ? "bg-blue-600 border-blue-500 text-white"
                            : "bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700"
                    )}
                >
                    <div className="font-bold text-lg mb-1">Direct Copy</div>
                    <div className="text-sm opacity-80">No transcoding. Fastest, preserves original quality.</div>
                </button>
                <button
                    onClick={() => updateConfig('mode', 'transcode')}
                    className={clsx(
                        "p-6 rounded-lg border text-left transition-all",
                        config.mode === 'transcode'
                            ? "bg-blue-600 border-blue-500 text-white"
                            : "bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700"
                    )}
                >
                    <div className="font-bold text-lg mb-1">Transcode</div>
                    <div className="text-sm opacity-80">Re-encode video and audio. Allows format conversion and bitrate control.</div>
                </button>
            </div>
        </div>
    );

    const renderStep4 = () => (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Video Settings</h2>
            {config.mode === 'copy' ? (
                <div className="text-gray-400 italic">Skipped (Direct Copy mode selected)</div>
            ) : (
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-400">Codec</label>
                        <select
                            value={config.video.codec}
                            onChange={(e) => updateNestedConfig('video', 'codec', e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        >
                            <option value="libx264">H.264 (x264)</option>
                            <option value="libx265">H.265 (x265)</option>
                            <option value="mpeg2video">MPEG-2</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-400">Bitrate</label>
                        <input
                            type="text"
                            value={config.video.bitrate}
                            onChange={(e) => updateNestedConfig('video', 'bitrate', e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-400">Preset</label>
                        <select
                            value={config.video.preset}
                            onChange={(e) => updateNestedConfig('video', 'preset', e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        >
                            <option value="ultrafast">Ultrafast</option>
                            <option value="superfast">Superfast</option>
                            <option value="veryfast">Veryfast</option>
                            <option value="faster">Faster</option>
                            <option value="fast">Fast</option>
                            <option value="medium">Medium</option>
                            <option value="slow">Slow</option>
                            <option value="slower">Slower</option>
                            <option value="veryslow">Veryslow</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-400">FPS</label>
                        <input
                            type="number"
                            value={config.video.fps}
                            onChange={(e) => updateNestedConfig('video', 'fps', parseInt(e.target.value))}
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>
                </div>
            )}
        </div>
    );

    const renderStep5 = () => (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Audio Settings</h2>
            {config.mode === 'copy' ? (
                <div className="text-gray-400 italic">Skipped (Direct Copy mode selected)</div>
            ) : (
                <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-400">Codec</label>
                        <select
                            value={config.audio.codec}
                            onChange={(e) => updateNestedConfig('audio', 'codec', e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        >
                            <option value="aac">AAC</option>
                            <option value="mp3">MP3</option>
                            <option value="ac3">AC3</option>
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-400">Bitrate</label>
                        <input
                            type="text"
                            value={config.audio.bitrate}
                            onChange={(e) => updateNestedConfig('audio', 'bitrate', e.target.value)}
                            className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                    </div>
                </div>
            )}
        </div>
    );

    const renderStep6 = () => (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Advanced Parameters</h2>
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 space-y-4">
                <p className="text-gray-400 text-sm">Add custom parameters here (e.g., probesize, analyzeduration).</p>

                {/* Global Params Dropdown */}
                {globalParams.length > 0 && (
                    <div className="mb-4 p-3 bg-gray-900 rounded-lg border border-gray-700">
                        <label className="block text-xs font-medium text-gray-500 mb-2 uppercase">Load Global Parameter</label>
                        <div className="flex space-x-2">
                            <select
                                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                onChange={(e) => {
                                    const param = globalParams.find(p => p.key === e.target.value);
                                    if (param) setNewParam({ key: param.key, value: param.value });
                                }}
                                defaultValue=""
                            >
                                <option value="" disabled>Select a parameter...</option>
                                {globalParams.map(p => (
                                    <option key={p.key} value={p.key}>{p.key} ({p.value})</option>
                                ))}
                            </select>
                            <button
                                onClick={() => {
                                    if (newParam.key && newParam.value) addAdvancedParam();
                                }}
                                className="bg-gray-700 hover:bg-gray-600 text-white px-3 py-2 rounded-lg"
                                title="Load"
                            >
                                <Download size={18} />
                            </button>
                        </div>
                    </div>
                )}

                <div className="flex space-x-2">
                    <input
                        type="text"
                        placeholder="Key (e.g. probesize)"
                        value={newParam.key}
                        onChange={(e) => setNewParam(prev => ({ ...prev, key: e.target.value }))}
                        className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <input
                        type="text"
                        placeholder="Value (e.g. 5000000)"
                        value={newParam.value}
                        onChange={(e) => setNewParam(prev => ({ ...prev, value: e.target.value }))}
                        className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <button
                        onClick={addAdvancedParam}
                        disabled={!newParam.key || !newParam.value}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                    >
                        <Plus size={20} />
                    </button>
                </div>

                <div className="space-y-2">
                    {Object.entries(config.advanced_params).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between bg-gray-900 p-3 rounded-lg border border-gray-700">
                            <div className="text-sm">
                                <span className="text-blue-400 font-mono">{key}</span>
                                <span className="text-gray-500 mx-2">=</span>
                                <span className="text-green-400 font-mono">{value}</span>
                            </div>
                            <button
                                onClick={() => removeAdvancedParam(key)}
                                className="text-gray-500 hover:text-red-400"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    ))}
                    {Object.keys(config.advanced_params).length === 0 && (
                        <div className="text-gray-500 italic text-center py-4">No advanced parameters configured.</div>
                    )}
                </div>
            </div>
        </div>
    );

    const renderStep7 = () => (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold text-white">Review & Create</h2>
            <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-400">Job Name</label>
                <input
                    type="text"
                    value={config.name}
                    onChange={(e) => updateConfig('name', e.target.value)}
                    placeholder="My Transcode Job"
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
            </div>
            <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 font-mono text-sm text-gray-300 whitespace-pre-wrap relative">
                <button
                    onClick={() => setShowPresetModal(true)}
                    className="absolute top-4 right-4 bg-gray-700 hover:bg-gray-600 text-white px-3 py-1 rounded text-xs flex items-center space-x-1"
                >
                    <Save size={14} />
                    <span>Save as Preset</span>
                </button>
                {JSON.stringify(config, null, 2)}
            </div>

            {showPresetModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 w-96 shadow-xl">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-white">Save Preset</h3>
                            <button onClick={() => setShowPresetModal(false)} className="text-gray-400 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Preset Name</label>
                                <input
                                    type="text"
                                    value={presetName}
                                    onChange={(e) => setPresetName(e.target.value)}
                                    className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                    placeholder="My Custom Preset"
                                />
                            </div>
                            <button
                                onClick={handleSavePreset}
                                disabled={!presetName}
                                className="w-full bg-green-600 hover:bg-green-500 text-white py-2 rounded-lg disabled:opacity-50"
                            >
                                Save Preset
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto">
            {/* Stepper */}
            <div className="flex items-center justify-between mb-8">
                {STEPS.map((s, i) => (
                    <div key={s} className="flex flex-col items-center relative z-10">
                        <div className={clsx(
                            "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors",
                            step > i + 1 ? "bg-green-500 text-white" :
                                step === i + 1 ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-400"
                        )}>
                            {i + 1}
                        </div>
                        <span className="text-xs mt-2 text-gray-400">{s}</span>
                    </div>
                ))}
                {/* Progress Bar Background - simplified */}
                <div className="absolute top-24 left-0 w-full h-0.5 bg-gray-700 -z-0 hidden md:block"></div>
            </div>

            <div className="bg-gray-800 rounded-xl border border-gray-700 p-8 min-h-[400px]">
                {step === 1 && renderStep1()}
                {step === 2 && renderStep2()}
                {step === 3 && renderStep3()}
                {step === 4 && renderStep4()}
                {step === 5 && renderStep5()}
                {step === 6 && renderStep6()}
                {step === 7 && renderStep7()}
            </div>

            <div className="flex justify-between mt-6">
                <button
                    onClick={() => setStep(s => Math.max(1, s - 1))}
                    disabled={step === 1}
                    className="px-6 py-2 rounded-lg bg-gray-700 text-white hover:bg-gray-600 disabled:opacity-50 flex items-center"
                >
                    <ChevronLeft size={20} className="mr-2" /> Back
                </button>

                {step < 7 ? (
                    <button
                        onClick={() => setStep(s => Math.min(7, s + 1))}
                        className="px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-500 flex items-center"
                    >
                        Next <ChevronRight size={20} className="ml-2" />
                    </button>
                ) : (
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-6 py-2 rounded-lg bg-green-600 text-white hover:bg-green-500 flex items-center disabled:opacity-50"
                    >
                        <Save size={20} className="mr-2" /> Create Job
                    </button>
                )}
            </div>
        </div>
    );
}
