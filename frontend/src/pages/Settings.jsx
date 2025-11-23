import { useEffect, useState } from 'react';
import { fetchSettings, updateSettings, fetchAdvancedParams, createAdvancedParam, deleteAdvancedParam } from '../api';
import { Save, Plus, Trash2 } from 'lucide-react';

export default function Settings() {
    const [settings, setSettings] = useState({
        engine_binary: '',
        default_interface: '',
        interfaces: []
    });
    const [advancedParams, setAdvancedParams] = useState([]);
    const [newParam, setNewParam] = useState({ key: '', value: '', description: '' });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchSettings().then(setSettings).catch(console.error);
        loadParams();
    }, []);

    const loadParams = () => {
        fetchAdvancedParams().then(setAdvancedParams).catch(console.error);
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            await updateSettings({
                engine_binary: settings.engine_binary,
                default_interface: settings.default_interface
            });
            alert('Settings saved!');
        } catch {
            alert('Failed to save settings');
        } finally {
            setLoading(false);
        }
    };

    const handleAddParam = async () => {
        if (!newParam.key || !newParam.value) return;
        try {
            await createAdvancedParam(newParam);
            setNewParam({ key: '', value: '', description: '' });
            loadParams();
        } catch (err) {
            alert('Failed to add parameter: ' + err.message);
        }
    };

    const handleDeleteParam = async (key) => {
        if (confirm(`Delete parameter ${key}?`)) {
            try {
                await deleteAdvancedParam(key);
                loadParams();
            } catch (err) {
                alert('Failed to delete parameter');
            }
        }
    };

    return (
        <div className="max-w-2xl">
            <h1 className="text-2xl font-bold text-white mb-6">System Settings</h1>

            <div className="bg-gray-800 rounded-xl border border-gray-700 p-8 space-y-6">
                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-400">Media Engine Binary Path</label>
                    <input
                        type="text"
                        value={settings.engine_binary}
                        onChange={(e) => setSettings({ ...settings, engine_binary: e.target.value })}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        placeholder="ffmpeg"
                    />
                    <p className="text-xs text-gray-500">Path to the transcoding engine executable (e.g., /usr/bin/ffmpeg or C:\ffmpeg\bin\ffmpeg.exe)</p>
                </div>

                <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-400">Default Network Interface</label>
                    <select
                        value={settings.default_interface}
                        onChange={(e) => setSettings({ ...settings, default_interface: e.target.value })}
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                        <option value="0.0.0.0">Any (0.0.0.0)</option>
                        {settings.interfaces?.map(iface => (
                            <option key={iface} value={iface}>{iface}</option>
                        ))}
                    </select>
                </div>

                <div className="pt-4 border-t border-gray-700">
                    <button
                        onClick={handleSave}
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-lg flex items-center space-x-2 disabled:opacity-50"
                    >
                        <Save size={20} />
                        <span>Save Changes</span>
                    </button>
                </div>
            </div>

            <h2 className="text-xl font-bold text-white mb-6 mt-12">Global Advanced Parameters</h2>
            <div className="bg-gray-800 rounded-xl border border-gray-700 p-8 space-y-6">
                <div className="grid grid-cols-3 gap-4">
                    <input
                        type="text"
                        placeholder="Key (e.g. probesize)"
                        value={newParam.key}
                        onChange={(e) => setNewParam({ ...newParam, key: e.target.value })}
                        className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <input
                        type="text"
                        placeholder="Value (e.g. 5000000)"
                        value={newParam.value}
                        onChange={(e) => setNewParam({ ...newParam, value: e.target.value })}
                        className="bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            placeholder="Description (optional)"
                            value={newParam.description}
                            onChange={(e) => setNewParam({ ...newParam, description: e.target.value })}
                            className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                        />
                        <button
                            onClick={handleAddParam}
                            disabled={!newParam.key || !newParam.value}
                            className="bg-green-600 hover:bg-green-500 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                        >
                            <Plus size={20} />
                        </button>
                    </div>
                </div>

                <div className="space-y-2">
                    {advancedParams.map((param) => (
                        <div key={param.key} className="flex items-center justify-between bg-gray-900 p-4 rounded-lg border border-gray-700">
                            <div>
                                <div className="flex items-center space-x-2">
                                    <span className="text-blue-400 font-mono font-bold">{param.key}</span>
                                    <span className="text-gray-500">=</span>
                                    <span className="text-green-400 font-mono">{param.value}</span>
                                </div>
                                {param.description && <div className="text-xs text-gray-500 mt-1">{param.description}</div>}
                            </div>
                            <button
                                onClick={() => handleDeleteParam(param.key)}
                                className="text-gray-500 hover:text-red-400"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    ))}
                    {advancedParams.length === 0 && (
                        <div className="text-gray-500 italic text-center py-4">No global parameters configured.</div>
                    )}
                </div>
            </div>
        </div>
    );
}
