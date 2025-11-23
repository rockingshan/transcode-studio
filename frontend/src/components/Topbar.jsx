import { Activity, Search, Bell } from 'lucide-react';

export default function Topbar() {
    return (
        <header className="h-16 bg-gray-800 border-b border-gray-700 flex items-center justify-between px-6">
            <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-green-400 bg-green-400/10 px-3 py-1 rounded-full text-sm font-medium">
                    <Activity size={16} />
                    <span>System Online</span>
                </div>
            </div>

            <div className="flex items-center space-x-6">
                <div className="relative">
                    <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                    <input
                        type="text"
                        placeholder="Search jobs..."
                        className="bg-gray-900 border border-gray-700 text-gray-300 rounded-full pl-10 pr-4 py-1.5 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 w-64 transition-all"
                    />
                </div>

                <button className="text-gray-400 hover:text-white transition-colors relative">
                    <Bell size={20} />
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                <div className="flex items-center space-x-3 pl-6 border-l border-gray-700">
                    <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-sm font-bold text-gray-300">
                        A
                    </div>
                    <span className="text-sm font-medium text-gray-300">Admin</span>
                </div>
            </div>
        </header>
    );
}
