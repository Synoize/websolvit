import { Settings as SettingsIcon, User, Lock, Bell, Shield } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Settings = () => {
    const { user } = useAuth();

    const settingsGroups = [
        {
            title: 'Profile Settings',
            icon: User,
            items: [
                { label: 'Edit Profile', description: 'Update your personal information' },
                { label: 'Change Avatar', description: 'Upload a new profile picture' },
            ],
        },
        {
            title: 'Security',
            icon: Lock,
            items: [
                { label: 'Change Password', description: 'Update your account password' },
                { label: 'Two-Factor Auth', description: 'Enable 2FA for extra security' },
            ],
        },
        {
            title: 'Notifications',
            icon: Bell,
            items: [
                { label: 'Email Notifications', description: 'Manage email alert preferences' },
                { label: 'Push Notifications', description: 'Configure push notification settings' },
            ],
        },
        {
            title: 'System',
            icon: Shield,
            items: [
                { label: 'System Logs', description: 'View system activity logs' },
                { label: 'API Keys', description: 'Manage API access keys' },
            ],
        },
    ];

    return (
        <section className="w-full flex-1 p-6 lg:p-8 overflow-y-auto h-[calc(100vh-80px)]">
            <div className="mb-8">
                <h2 className="text-2xl font-semibold text-black-dark mb-1">Settings</h2>
                <p className="text-white-light">Manage your account and system preferences</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {settingsGroups.map((group) => {
                    const Icon = group.icon;
                    return (
                        <div key={group.title} className="bg-white-dark rounded-xl p-6 shadow-sm">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-10 h-10 bg-primary-light/30 rounded-lg flex items-center justify-center">
                                    <Icon className="w-5 h-5 text-primary-dark" />
                                </div>
                                <h3 className="text-lg font-semibold text-black-dark">{group.title}</h3>
                            </div>
                            <div className="space-y-3">
                                {group.items.map((item) => (
                                    <div
                                        key={item.label}
                                        className="flex items-center justify-between p-3 rounded-lg hover:bg-white-light/20 cursor-pointer transition-colors"
                                    >
                                        <div>
                                            <p className="font-medium text-black-dark">{item.label}</p>
                                            <p className="text-sm text-white-light">{item.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export default Settings;
