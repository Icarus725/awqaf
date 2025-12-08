'use client'

import { useState } from 'react'
import { FileText, Download, Filter, CheckCircle2, XCircle, Clock } from 'lucide-react'

export default function ReportsClient({ reportData, totalTasks, acceptedTasks, editsRequired, acceptanceRate, userName }: any) {
    const [period, setPeriod] = useState('weekly')

    const getPeriodText = () => {
        const end = new Date()
        const start = new Date()
        if (period === 'weekly') start.setDate(end.getDate() - 7)
        else start.setMonth(end.getMonth() - 1)

        return `From ${start.toLocaleDateString()} to ${end.toLocaleDateString()}`
    }

    const handleExport = () => {
        window.print()
    }

    return (
        <div className="p-6 lg:p-10 max-w-5xl mx-auto space-y-8 print:p-0 print:max-w-none">
            <style jsx global>{`
                @media print {
                    @page { margin: 20px; }
                    body { -webkit-print-color-adjust: exact; }
                    nav, aside, button { display: none !important; }
                    main { width: 100% !important; margin: 0 !important; padding: 0 !important; }
                }
            `}</style>
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Performance Report</h1>
                    <p className="text-slate-600 font-medium mt-1">{userName}</p>
                    <p className="text-slate-500 text-sm">{getPeriodText()}</p>
                </div>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors text-sm font-medium"
                >
                    <Download className="w-4 h-4" />
                    Export PDF
                </button>
            </div>

            {/* Controls - Hidden in print */}
            <div className="flex items-center gap-4 bg-white p-2 rounded-lg border border-slate-200 w-fit">
                <button
                    onClick={() => setPeriod('weekly')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${period === 'weekly' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Weekly
                </button>
                <button
                    onClick={() => setPeriod('monthly')}
                    className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${period === 'monthly' ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                >
                    Monthly
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm print:border-slate-300">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <FileText className="w-4 h-4" />
                        <span className="text-sm font-medium">Total Finished</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">{totalTasks}</p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm print:border-slate-300">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-green-500" />
                        <span className="text-sm font-medium">Accepted (First Time)</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">{acceptedTasks}</p>
                    <p className="text-xs text-green-600 mt-1 font-medium">{acceptanceRate}% Acceptance Rate</p>
                </div>

                <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm print:border-slate-300">
                    <div className="flex items-center gap-2 text-slate-500 mb-2">
                        <XCircle className="w-4 h-4 text-amber-500" />
                        <span className="text-sm font-medium">Edits Needed</span>
                    </div>
                    <p className="text-3xl font-bold text-slate-900">{editsRequired}</p>
                </div>
            </div>

            {/* Detailed Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden print:border-slate-300">
                <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between print:bg-white print:border-b-2">
                    <h3 className="font-semibold text-slate-900">Task Log</h3>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        <Filter className="w-4 h-4" />
                        <span>Filter</span>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200 print:bg-white print:border-b-2">
                            <tr>
                                <th className="px-6 py-3">Task Title</th>
                                <th className="px-6 py-3">Date</th>
                                <th className="px-6 py-3">Status</th>
                                <th className="px-6 py-3">Duration</th>
                                <th className="px-6 py-3">Link</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 print:divide-slate-200">
                            {reportData.map((task: any) => (
                                <tr key={task.id} className="hover:bg-slate-50/50 transition-colors print:break-inside-avoid">
                                    <td className="px-6 py-4 font-medium text-slate-900">{task.title}</td>
                                    <td className="px-6 py-4 text-slate-500">{new Date(task.endTime || task.updatedAt).toLocaleDateString()}</td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${task.status === 'COMPLETED'
                                            ? 'bg-green-50 text-green-700 border-green-200 print:border-slate-300'
                                            : 'bg-amber-50 text-amber-700 border-amber-200 print:border-slate-300'
                                            }`}>
                                            {task.status === 'COMPLETED' ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                                            {task.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600 truncate max-w-xs">{task.duration ? `${Math.floor(task.duration / 60)}h ${task.duration % 60}m` : '-'}</td>
                                    <td className="px-6 py-4 text-blue-600 truncate max-w-[150px]">
                                        {task.submissionLink ? (
                                            <a href={task.submissionLink} target="_blank" rel="noopener noreferrer" className="hover:underline">View Work</a>
                                        ) : '-'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
