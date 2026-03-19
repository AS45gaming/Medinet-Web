import { Skeleton } from "../../../ui/skeleton";

const ProfileSkeleton = () => (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50/30">
        {/* Sidebar Skeleton - Glassmorphism */}
        <div className="hidden md:flex w-64 flex-col p-6 gap-6 backdrop-blur-lg bg-white/70 border-r border-white/50 shadow-sm">
            <div className="flex items-center gap-3 px-2 mb-8">
                <Skeleton className="h-12 w-12 rounded-full bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-28 bg-gradient-to-r from-gray-300 to-gray-400" />
                    <Skeleton className="h-3 w-20 bg-gradient-to-r from-gray-200 to-gray-300" />
                </div>
            </div>
            <div className="space-y-2">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <Skeleton 
                        key={i} 
                        className="h-12 w-full rounded-xl bg-gradient-to-r from-gray-100/80 to-gray-200/80 border border-white/50 shadow-sm"
                    />
                ))}
            </div>
            <div className="mt-auto pt-6 border-t border-white/50">
                <Skeleton className="h-12 w-full rounded-xl bg-gradient-to-r from-gray-100/80 to-gray-200/80" />
            </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-4 md:p-8 space-y-8 overflow-hidden">
            {/* Header Card - Glassmorphism with gradient */}
            <div className="relative h-56 rounded-3xl overflow-hidden backdrop-blur-xl bg-gradient-to-br from-white/40 via-indigo-50/20 to-purple-50/30 border border-white/50 shadow-lg">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer bg-[length:200%_100%]" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-500/5 via-transparent to-purple-500/5" />
                
                <div className="relative z-10 h-full p-8 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-4">
                            <Skeleton className="h-9 w-72 bg-gradient-to-r from-gray-400/30 to-gray-500/30 rounded-xl" />
                            <Skeleton className="h-4 w-48 bg-gradient-to-r from-gray-300/30 to-gray-400/30 rounded-lg" />
                        </div>
                        <div className="flex gap-3">
                            <Skeleton className="h-12 w-12 rounded-xl backdrop-blur-sm bg-white/40 border border-white/50 shadow-sm" />
                            <Skeleton className="h-12 w-12 rounded-xl backdrop-blur-sm bg-white/40 border border-white/50 shadow-sm" />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((i) => (
                            <Skeleton 
                                key={i} 
                                className="h-6 w-full bg-gradient-to-r from-gray-300/40 to-gray-400/40 rounded-lg"
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-8">
                {/* Profile Card Skeleton - Glassmorphism */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="rounded-3xl backdrop-blur-xl bg-white/50 border border-white/60 shadow-xl p-8 space-y-8">
                        <div className="flex flex-col items-center">
                            <div className="relative">
                                <Skeleton className="h-40 w-40 rounded-full bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200" />
                                <div className="absolute -bottom-2 right-6">
                                    <Skeleton className="h-8 w-8 rounded-full bg-gradient-to-r from-blue-400/40 to-blue-500/40 border-2 border-white/70" />
                                </div>
                            </div>
                            <Skeleton className="h-7 w-48 bg-gradient-to-r from-gray-400 to-gray-500 rounded-xl mt-6" />
                            <Skeleton className="h-4 w-32 bg-gradient-to-r from-gray-300 to-gray-400 rounded-lg mt-3" />
                            <div className="flex gap-3 mt-6">
                                <Skeleton className="h-7 w-24 rounded-full bg-gradient-to-r from-blue-100/60 to-blue-200/60 border border-blue-200/50" />
                                <Skeleton className="h-7 w-24 rounded-full bg-gradient-to-r from-purple-100/60 to-purple-200/60 border border-purple-200/50" />
                            </div>
                        </div>
                        
                        <div className="space-y-6 pt-8 border-t border-white/50">
                            <div className="grid grid-cols-2 gap-6">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="space-y-2">
                                        <Skeleton className="h-3 w-16 bg-gradient-to-r from-gray-300/60 to-gray-400/60 rounded-full" />
                                        <Skeleton className="h-5 w-full bg-gradient-to-r from-gray-200/60 to-gray-300/60 rounded-lg" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Mini Stats Card */}
                    <div className="rounded-2xl backdrop-blur-lg bg-gradient-to-br from-blue-50/40 to-indigo-50/30 border border-white/50 p-6 space-y-4">
                        <Skeleton className="h-5 w-32 bg-gradient-to-r from-gray-400/40 to-gray-500/40 rounded-lg" />
                        <div className="grid grid-cols-3 gap-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="text-center">
                                    <Skeleton className="h-8 w-full bg-gradient-to-r from-blue-200/40 to-blue-300/40 rounded-lg mb-2" />
                                    <Skeleton className="h-3 w-12 mx-auto bg-gradient-to-r from-gray-300/40 to-gray-400/40 rounded-full" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Content Area */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Stats Cards - Modern Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[1, 2, 3].map((i) => (
                            <div 
                                key={i} 
                                className="rounded-2xl backdrop-blur-lg bg-gradient-to-br from-white/50 to-gray-50/30 border border-white/60 shadow-lg p-6"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <Skeleton className="h-5 w-20 bg-gradient-to-r from-gray-300/60 to-gray-400/60 rounded-lg" />
                                    <Skeleton className="h-6 w-6 rounded-lg bg-gradient-to-r from-gray-200/60 to-gray-300/60" />
                                </div>
                                <Skeleton className="h-9 w-24 bg-gradient-to-r from-gray-400/60 to-gray-500/60 rounded-xl mb-3" />
                                <Skeleton className="h-2 w-full bg-gradient-to-r from-gray-200/60 to-gray-300/60 rounded-full" />
                            </div>
                        ))}
                    </div>

                    {/* Tabs and Content Area */}
                    <div className="space-y-6">
                        {/* Tabs Navigation - Glassmorphism */}
                        <div className="flex gap-2 p-2 backdrop-blur-lg bg-white/50 rounded-2xl border border-white/60 shadow-sm max-w-lg">
                            {[1, 2, 3].map((i) => (
                                <Skeleton 
                                    key={i} 
                                    className="h-10 flex-1 rounded-xl bg-gradient-to-r from-gray-100/80 to-gray-200/80"
                                />
                            ))}
                        </div>

                        {/* Main Content Card */}
                        <div className="rounded-3xl backdrop-blur-xl bg-gradient-to-br from-white/50 to-gray-50/20 border border-white/60 shadow-xl p-8">
                            <div className="flex justify-between items-center mb-8">
                                <Skeleton className="h-7 w-48 bg-gradient-to-r from-gray-400/60 to-gray-500/60 rounded-xl" />
                                <Skeleton className="h-10 w-32 rounded-xl bg-gradient-to-r from-gray-100/80 to-gray-200/80" />
                            </div>
                            <div className="space-y-6">
                                {[1, 2, 3].map((i) => (
                                    <div key={i} className="flex items-center gap-4 p-4 rounded-xl backdrop-blur-sm bg-white/30 border border-white/50">
                                        <Skeleton className="h-12 w-12 rounded-xl bg-gradient-to-r from-gray-200/60 to-gray-300/60" />
                                        <div className="flex-1 space-y-2">
                                            <Skeleton className="h-4 w-3/4 bg-gradient-to-r from-gray-300/60 to-gray-400/60 rounded-lg" />
                                            <Skeleton className="h-3 w-1/2 bg-gradient-to-r from-gray-200/60 to-gray-300/60 rounded-lg" />
                                        </div>
                                        <Skeleton className="h-8 w-20 rounded-lg bg-gradient-to-r from-gray-100/80 to-gray-200/80" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

export default ProfileSkeleton;