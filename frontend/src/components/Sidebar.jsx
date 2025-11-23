import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PlusCircle, Sliders, Settings, FileText, Info } from 'lucide-react';
import clsx from 'clsx';

const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/create-job', icon: PlusCircle, label: 'Create Job' },
    { to: '/presets', icon: Sliders, label: 'Presets' },
    { to: '/settings', icon: Settings, label: 'Settings' },
    { to: '/logs', icon: FileText, label: 'Logs' },
];

export default function Sidebar() {
    return (
        <aside className="w-64 bg-gray-800 border-r border-gray-700 flex flex-col">
            <div className="p-6 flex items-center space-x-3 border-b border-gray-700">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-lg">T</span>
                </div>
                <span className="text-xl font-bold text-white tracking-tight">TranscodeStudio</span>
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {navItems.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive }) =>
                            clsx(
                                'flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors',
                                isActive
                                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/50'
                                    : 'text-gray-400 hover:bg-gray-700 hover:text-white'
                            )
                        }
                    >
                        <item.icon size={20} />
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-gray-700">
                <div className="flex items-center space-x-3 text-gray-500 text-sm px-4">
                    <Info size={16} />
                    <span>v1.0.0</span>
                </div>
            </div>
        </aside>
    );
}
