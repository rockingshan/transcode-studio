import { useEffect, useState } from 'react';
import { fetchPresets, deletePreset } from '../api';
import { Trash2, Sliders } from 'lucide-react';

export default function Presets() {
    const [presets, setPresets] = useState([]);

    useEffect(() => {
        fetchPresets().then(setPresets).catch(console.error);
    }, []);

    const handleDelete = async (id) => {
        if (confirm('Delete this preset?')) {
            await deletePreset(id);
            setPresets(prev => prev.filter(p => p.id !== id));
        }
    };

    return (
        <div>
            <h1 className="text-2xl font-bold text-white mb-6">Presets</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {presets.map(preset => (
                    <div key={preset.id} className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex flex-col justify-between">
                        <div>
                            <div className="flex items-center space-x-3 mb-4">
                                <div className="p-2 bg-blue-600/20 text-blue-400 rounded-lg">
                                    <Sliders size={20} />
                                </div>
                                <h3 className="font-semibold text-white">{preset.name}</h3>
                            </div>
                            <p className="text-gray-400 text-sm mb-4">{preset.description || 'No description'}</p>
                        </div>
                        <div className="flex justify-end pt-4 border-t border-gray-700">
                            <button
                                onClick={() => handleDelete(preset.id)}
                                className="text-gray-400 hover:text-red-400 transition-colors"
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
                {presets.length === 0 && (
                    <div className="col-span-full text-center text-gray-500 py-12">
                        No presets found. Save a job configuration as a preset to see it here.
                    </div>
                )}
            </div>
        </div>
    );
}
