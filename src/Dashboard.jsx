import React, { useState, useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import '@fortawesome/fontawesome-free/css/all.min.css';

export default function Dashboard() {
    const [master, setMaster] = useState({
        owners: ["สมชาย", "วิชัย", "กนกพรรณ"],
        projects: ["CP-Line", "PP-Main", "NN-Export"],
        machines: ["CNC Machine", "Laser Cut", "Auto Assembly"],
        ops: ["Setup", "QC Check", "Maintenance"]
    });

    const [logs, setLogs] = useState([
        { id: 1, owner: "สมชาย", project: "CP-Line", machine: "CNC Machine", op: "Setup", hrs: 8 }
    ]);

    const [formData, setFormData] = useState({
        owner: '',
        project: '',
        machine: '',
        op: '',
        hrs: ''
    });

    const [modalOpen, setModalOpen] = useState(false);
    const [addInputs, setAddInputs] = useState({
        owners: '',
        projects: '',
        machines: '',
        ops: ''
    });

    const chartRef = useRef(null);
    const chartInstance = useRef(null);

    // Initialize Chart
    useEffect(() => {
        if (chartRef.current) {
            const ctx = chartRef.current.getContext('2d');
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
            chartInstance.current = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: [],
                    datasets: [{
                        data: [],
                        backgroundColor: ['#4f46e5', '#06b6d4', '#f43f5e', '#fbbf24', '#10b981'],
                        borderWidth: 0
                    }]
                },
                options: {
                    cutout: '80%',
                    plugins: {
                        legend: { display: false }
                    }
                }
            });
        }
        return () => {
            if (chartInstance.current) {
                chartInstance.current.destroy();
            }
        };
    }, []);

    // Update Chart
    useEffect(() => {
        const summary = {};
        logs.forEach(l => {
            summary[l.owner] = (summary[l.owner] || 0) + l.hrs;
        });

        if (chartInstance.current) {
            chartInstance.current.data.labels = Object.keys(summary);
            chartInstance.current.data.datasets[0].data = Object.values(summary);
            chartInstance.current.update();
        }
    }, [logs]);

    // Handle Form Input
    const handleFormChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [id.replace('input', '').toLowerCase()]: value
        }));
    };

    // Handle Form Submit
    const handleFormSubmit = (e) => {
        e.preventDefault();
        const newLog = {
            id: Date.now(),
            owner: formData.owner,
            project: formData.project,
            machine: formData.machine,
            op: formData.op,
            hrs: parseFloat(formData.hrs)
        };
        setLogs([...logs, newLog]);
        setFormData({ owner: '', project: '', machine: '', op: '', hrs: '' });
    };

    // Handle Master Data
    const handleMasterData = (type, action, targetVal = null) => {
        if (action === 'add') {
            const val = addInputs[type].trim();
            if (val && !master[type].includes(val)) {
                setMaster(prev => ({
                    ...prev,
                    [type]: [...prev[type], val]
                }));
                setAddInputs(prev => ({ ...prev, [type]: '' }));
            }
        } else if (action === 'delete') {
            setMaster(prev => ({
                ...prev,
                [type]: prev[type].filter(i => i !== targetVal)
            }));
        } else if (action === 'edit') {
            const newVal = prompt(`แก้ไขข้อมูล (${targetVal}) เป็น:`, targetVal);
            if (newVal && newVal.trim() !== "" && newVal !== targetVal) {
                setMaster(prev => ({
                    ...prev,
                    [type]: prev[type].map(i => i === targetVal ? newVal.trim() : i)
                }));
                // Update logs
                setLogs(prev => prev.map(log => ({
                    ...log,
                    [type.slice(0, -1)]: log[type.slice(0, -1)] === targetVal ? newVal.trim() : log[type.slice(0, -1)]
                })));
            }
        }
    };

    // Delete Log
    const deleteLog = (id) => {
        setLogs(logs.filter(l => l.id !== id));
    };

    // Calculate Totals
    const totalHrs = logs.reduce((s, l) => s + l.hrs, 0);
    const summary = {};
    logs.forEach(l => {
        summary[l.owner] = (summary[l.owner] || 0) + l.hrs;
    });

    const masterDataConfigs = [
        { key: 'owners', label: 'รายชื่อทีมงาน', color: 'indigo', icon: 'user' },
        { key: 'projects', label: 'รายชื่อโปรเจกต์', color: 'blue', icon: 'diagram-project' },
        { key: 'machines', label: 'ชนิดเครื่องจักร', color: 'cyan', icon: 'gears' },
        { key: 'ops', label: 'การปฏิบัติงาน', color: 'rose', icon: 'screwdriver-wrench' }
    ];

    return (
        <div className="p-4 md:p-8" style={{ backgroundColor: '#f8fafc', fontFamily: "'Sarabun', sans-serif" }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@300;400;600;700&display=swap');
                body { font-family: 'Sarabun', sans-serif; background-color: #f8fafc; }
                .card { background-color: white; border-radius: 1rem; box-shadow: 0 1px 2px rgba(0,0,0,0.05); border: 1px solid #e2e8f0; padding: 1.5rem; }
                .input-style { margin-top: 0.25rem; display: block; width: 100%; border-radius: 0.5rem; border: 1px solid #cbd5e1; box-shadow: 0 1px 2px rgba(0,0,0,0.05); font-size: 0.875rem; padding: 0.625rem; }
                .input-style:focus { border-color: #3b82f6; outline: none; ring: 1px #3b82f6; }
                .modal { position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.7); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 50; }
                .modal.hidden { display: none; }
                .maint-item { display: flex; justify-content: space-between; align-items: center; font-size: 0.75rem; padding: 0.5rem; background-color: white; border-radius: 0.5rem; border: 1px solid #f1f5f9; }
                .maint-item:hover { border-color: #bfdbfe; }
                .btn-icon { padding: 0.25rem; border-radius: 0.25rem; transition: all 0.3s; color: #cbd5e1; }
                .btn-icon:hover { color: #ef4444; }
            `}</style>

            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <header className="mb-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                        <div className="bg-indigo-600 p-3 rounded-2xl text-white" style={{ boxShadow: '0 10px 25px rgba(79, 70, 229, 0.2)' }}>
                            <i className="fa-solid fa-microchip text-2xl"></i>
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-slate-800" style={{ letterSpacing: '-0.05em' }}>นักบริหารเวลาทีมงาน</h1>
                            <p className="text-slate-500 font-medium">ระบบวิเคราะห์ชนิดเครื่องจักรและการปฏิบัติงานรายบุคคล</p>
                        </div>
                    </div>
                    <button 
                        onClick={() => setModalOpen(true)} 
                        className="bg-white border-2 border-slate-800 text-slate-800 px-6 py-3 rounded-2xl hover:bg-slate-800 hover:text-white transition-all shadow-md flex items-center gap-3 font-bold text-sm"
                    >
                        <i className="fa-solid fa-sliders-h"></i>
                        จัดการ Master Data (เพิ่ม/ลบ/แก้ไข)
                    </button>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Form */}
                    <div className="lg:col-span-4">
                        <div className="card border-t-4" style={{ borderTopColor: '#4f46e5' }}>
                            <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                                <i className="fa-solid fa-file-pen text-indigo-600"></i> บันทึก Log งาน
                            </h2>
                            <form onSubmit={handleFormSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-slate-700">ทีมงาน (Owner)</label>
                                    <input 
                                        list="ownerList" 
                                        id="inputOwner"
                                        value={formData.owner}
                                        onChange={handleFormChange}
                                        className="input-style" 
                                        placeholder="เลือกทีมงาน" 
                                        required 
                                    />
                                    <datalist id="ownerList">
                                        {master.owners.map(o => <option key={o} value={o} />)}
                                    </datalist>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700">โปรเจกต์</label>
                                        <input 
                                            list="projectList" 
                                            id="inputProject"
                                            value={formData.project}
                                            onChange={handleFormChange}
                                            className="input-style" 
                                            placeholder="ชื่อโปรเจกต์" 
                                            required 
                                        />
                                        <datalist id="projectList">
                                            {master.projects.map(p => <option key={p} value={p} />)}
                                        </datalist>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-bold text-slate-700">ชนิดเครื่องจักร</label>
                                        <input 
                                            list="machineList" 
                                            id="inputMachine"
                                            value={formData.machine}
                                            onChange={handleFormChange}
                                            className="input-style" 
                                            placeholder="เช่น CNC, Auto" 
                                            required 
                                        />
                                        <datalist id="machineList">
                                            {master.machines.map(m => <option key={m} value={m} />)}
                                        </datalist>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700">การปฏิบัติงาน</label>
                                    <input 
                                        list="opList" 
                                        id="inputOp"
                                        value={formData.op}
                                        onChange={handleFormChange}
                                        className="input-style" 
                                        placeholder="ระบุงานที่ทำ" 
                                        required 
                                    />
                                    <datalist id="opList">
                                        {master.ops.map(op => <option key={op} value={op} />)}
                                    </datalist>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-slate-700">จำนวนชั่วโมง</label>
                                    <input 
                                        type="number" 
                                        id="inputHrs"
                                        value={formData.hrs}
                                        onChange={handleFormChange}
                                        min="0.1" 
                                        step="0.1" 
                                        className="input-style" 
                                        placeholder="0.0" 
                                        required 
                                    />
                                </div>
                                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-xl transition-all" style={{ boxShadow: '0 10px 25px rgba(79, 70, 229, 0.2)' }}>
                                    บันทึกข้อมูล
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right Content */}
                    <div className="lg:col-span-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="card flex flex-col items-center">
                                <h3 className="text-[10px] font-black text-slate-400 uppercase" style={{ letterSpacing: '0.1em' }}>Workload Summary (Team)</h3>
                                <div className="w-full max-w-[200px] mt-6">
                                    <canvas ref={chartRef}></canvas>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <div className="card bg-slate-800 border-none text-white p-6">
                                    <p className="text-indigo-300 text-[10px] font-black uppercase">Grand Total Hours</p>
                                    <h3 className="text-5xl font-black mt-1">{totalHrs}</h3>
                                </div>
                                <div className="grid grid-cols-1 gap-2 overflow-y-auto max-h-[140px]">
                                    {Object.entries(summary).map(([name, hours]) => (
                                        <div key={name} className="bg-white p-3 rounded-xl border border-slate-100 flex justify-between items-center" style={{ boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
                                            <span className="text-xs font-black text-slate-500 uppercase">{name}</span>
                                            <span className="text-sm font-black text-indigo-600">{hours} ชม.</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Table Log */}
                        <div className="card p-0 overflow-hidden border-none" style={{ boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
                            <table className="w-full text-left text-sm">
                                <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px]" style={{ letterSpacing: '0.05em' }}>
                                    <tr>
                                        <th className="px-6 py-4">ทีมงาน</th>
                                        <th className="px-6 py-4">ชนิดเครื่องจักร / งาน</th>
                                        <th className="px-6 py-4 text-center">ชม.</th>
                                        <th className="px-6 py-4"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {logs.slice().reverse().map(l => (
                                        <tr key={l.id} className="hover:bg-slate-50 transition-colors">
                                            <td className="px-6 py-4 font-bold text-slate-700">{l.owner}</td>
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-indigo-600 text-xs">{l.machine}</div>
                                                <div className="text-[10px] text-slate-400 font-bold uppercase" style={{ letterSpacing: '-0.02em' }}>{l.project} | {l.op}</div>
                                            </td>
                                            <td className="px-6 py-4 text-center font-black text-slate-800 text-lg">{l.hrs}</td>
                                            <td className="px-6 py-4 text-right">
                                                <button onClick={() => deleteLog(l.id)} className="text-slate-200 hover:text-rose-500">
                                                    <i className="fa-solid fa-trash-can"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Master Data Management Modal */}
            <div className={`modal ${modalOpen ? '' : 'hidden'}`}>
                <div className="bg-white rounded-3xl w-full max-w-5xl p-8" style={{ boxShadow: '0 20px 25px rgba(0,0,0,0.1)' }}>
                    <div className="flex justify-between items-start mb-8">
                        <div>
                            <h3 className="text-2xl font-black text-slate-800 uppercase" style={{ fontStyle: 'italic' }}>Master Data Management</h3>
                            <p className="text-slate-400 text-xs mt-1">เพิ่ม แก้ไข และลบข้อมูลพื้นฐานของระบบ</p>
                        </div>
                        <button onClick={() => setModalOpen(false)} className="text-slate-300 hover:text-red-500 transition-colors">
                            <i className="fa-solid fa-times-circle text-2xl"></i>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 overflow-y-auto pr-2 pb-4 max-h-[60vh]">
                        {masterDataConfigs.map(cfg => (
                            <div key={cfg.key} className="space-y-4">
                                <h4 className={`font-bold text-${cfg.color}-600 text-[10px] uppercase`} style={{ letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <i className={`fa-solid fa-${cfg.icon}`}></i> {cfg.label}
                                </h4>
                                <div className="flex gap-1">
                                    <input 
                                        type="text" 
                                        value={addInputs[cfg.key]}
                                        onChange={(e) => setAddInputs(prev => ({ ...prev, [cfg.key]: e.target.value }))}
                                        className="input-style mt-0 text-xs p-2" 
                                        placeholder="เพิ่มข้อมูล..." 
                                    />
                                    <button 
                                        onClick={() => handleMasterData(cfg.key, 'add')}
                                        className={`bg-${cfg.color}-600 text-white px-3 rounded-lg`}
                                    >
                                        <i className="fa-solid fa-plus text-xs"></i>
                                    </button>
                                </div>
                                <ul className="space-y-1 overflow-y-auto max-h-[300px]">
                                    {master[cfg.key].map(item => (
                                        <li key={item} className="maint-item group">
                                            <span className="font-bold text-slate-600 truncate">{item}</span>
                                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button 
                                                    onClick={() => handleMasterData(cfg.key, 'edit', item)} 
                                                    className="btn-icon hover:text-blue-500"
                                                >
                                                    <i className="fa-solid fa-edit"></i>
                                                </button>
                                                <button 
                                                    onClick={() => handleMasterData(cfg.key, 'delete', item)} 
                                                    className="btn-icon hover:text-red-500"
                                                >
                                                    <i className="fa-solid fa-trash"></i>
                                                </button>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 pt-6 border-t border-slate-100 text-right">
                        <button 
                            onClick={() => setModalOpen(false)} 
                            className="bg-slate-800 text-white px-8 py-3 rounded-xl font-bold text-sm"
                        >
                            ปิดหน้าต่าง
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
