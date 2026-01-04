// @ts-nocheck
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Area, ComposedChart, BarChart, Bar, Cell, LabelList
} from 'recharts';
import { 
  Briefcase, DollarSign, Activity, 
  Menu, X, Upload, FileText, Plus, Trash2, CheckCircle, 
  LayoutDashboard, LogOut, Info, Lock, RefreshCw, PieChart as PieChartIcon, Building2, Save, Wallet, Scale, Calculator, ArrowLeft, Users, FileWarning, TrendingDown, Settings, Edit3, CheckSquare, Square
} from 'lucide-react';

// =================================================================================
// 🔐 CONFIGURACIÓN DE SEGURIDAD (FIREBASE)
// =================================================================================
// REEMPLAZA ESTO CON TUS CLAVES REALES PARA GUARDAR EN LA NUBE
const firebaseConfig = {
    apiKey: "AIzaSyDleejd5FCvIjDRM9mqF7U0mJlYXF9zRLg",
    authDomain: "dashboard-hospital-isaia-df99d.firebaseapp.com",
    projectId: "dashboard-hospital-isaia-df99d",
    storageBucket: "dashboard-hospital-isaia-df99d.firebasestorage.app",
    messagingSenderId: "687104534240",
    appId: "1:687104534240:web:376002034ee0ebadc89285",
    measurementId: "G-WBW3TS72VH"
  };

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';

let db = null;
let auth = null;
let isConfigured = false;

try {
    if (firebaseConfig.apiKey !== "DEMO_MODE" && !firebaseConfig.apiKey.includes("TU_CLAVE")) {
        const app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        auth = getAuth(app);
        isConfigured = true;
        console.log("✅ Conectado a Firebase (Modo Online)");
    } else {
        console.log("⚠️ Modo Offline activo (Sin claves reales)");
    }
} catch (e) {
    console.log("Error inicializando Firebase");
}

// =================================================================================
// 🏗️ DATOS MAESTROS Y MOCK DATA
// =================================================================================

const INITIAL_MODIFICATIONS = [
    { id: 'CM-1', name: 'Contrato Modificatorio N°1', type: 'CM', date: 'N/A', days: 0, amount: 0, desc: 'Mantiene monto y plazo', active: true },
    { id: 'CM-2', name: 'Contrato Modificatorio N°2', type: 'CM', date: 'N/A', days: 0, amount: 0, desc: 'Mantiene monto y plazo', active: true },
    { id: 'CM-3', name: 'Contrato Modificatorio N°3', type: 'CM', date: 'N/A', days: 57, amount: 0, desc: 'Ampliación 57 días (Fin: 08-Oct-2026)', active: true },
    { id: 'ODC-1', name: 'Orden de Cambio N°1', type: 'OC', date: 'N/A', days: 163, amount: 0, desc: 'Ampliación 163 días (Fin: 20-Mar-2027)', active: true },
    { id: 'ODC-2', name: 'Orden de Cambio N°2', type: 'OC', date: 'N/A', days: 0, amount: 2718957.93, desc: 'Incremento Presupuesto (Monto Corregido)', active: true },
];

const MASTER_PROJECT_DATA = {
    name: "CONSTRUCCIÓN HOSPITAL DE SEGUNDO NIVEL ISAIAS - ORURO",
    contractNumber: "CCTO-JUJ-088/2023",
    entity: "Unidad de Proyectos Especiales (UPRE)",
    contractor: "EROBO",
    contractorRep: "Ing. Lino Medina Sullca",
    supervisor: "Asociación Accidental PROES - MARCONI SOUTO",
    supervisorRep: "Ing. Zacarias Ortega Rodriguez",
    fiscal: "MACBOR GROUP S.R.L.",
    fiscalRep: "Arq. Alex Colque Gutierrez",
    surfaceArea: "7.026,72",
    signingDate: "2023-07-04",
    startDate: "2023-09-18",
    originalDuration: 1060,
    originalEndDate: "2026-08-12",
    originalAmount: 54379263.62,
    advanceAmount: 9952800.00,
    advancePercent: 18.30,
};

const MOCK_ITEMS = [
    { modulo: 'M1 - INSTALACIÓN DE FAENAS', item: '1', actividad: 'INSTALACIÓN DE FAENAS GENERAL', unidad: 'GLB', precio_unitario: 150000.00, cantidad_vigente: 1, p1_cant: 0.5, p2_cant: 0.3, p3_cant: 0.2 },
    { modulo: 'M2 - OBRA GRUESA', item: '2', actividad: 'EXCAVACIÓN CON MAQUINARIA', unidad: 'M3', precio_unitario: 45.50, cantidad_vigente: 5000, p1_cant: 2000, p2_cant: 1500, p3_cant: 1000, p4_cant: 500 },
    { modulo: 'M2 - OBRA GRUESA', item: '3', actividad: 'ZAPATAS DE HORMIGÓN ARMADO H25', unidad: 'M3', precio_unitario: 2800.00, cantidad_vigente: 1200, p2_cant: 300, p3_cant: 400, p4_cant: 300, p5_cant: 100 },
    { modulo: 'M2 - OBRA GRUESA', item: '4', actividad: 'COLUMNAS DE HORMIGÓN ARMADO', unidad: 'M3', precio_unitario: 3100.00, cantidad_vigente: 800, p3_cant: 100, p4_cant: 200, p5_cant: 200, p6_cant: 200 },
    { modulo: 'M2 - OBRA GRUESA', item: '5', actividad: 'LOSA ALIVIANADA', unidad: 'M2', precio_unitario: 450.00, cantidad_vigente: 3500, p4_cant: 500, p5_cant: 1000, p6_cant: 1000, p7_cant: 500 },
    { modulo: 'M3 - OBRA FINA', item: '6', actividad: 'MURO DE LADRILLO 6H', unidad: 'M2', precio_unitario: 180.00, cantidad_vigente: 4000, p6_cant: 500, p7_cant: 1000, p8_cant: 1500 },
    { modulo: 'M3 - OBRA FINA', item: '7', actividad: 'REVOQUE INTERIOR YESO', unidad: 'M2', precio_unitario: 120.00, cantidad_vigente: 3800, p7_cant: 200, p8_cant: 800, p9_cant: 1200 },
    { modulo: 'M4 - INSTALACIONES', item: '8', actividad: 'PUNTOS DE ILUMINACIÓN', unidad: 'PTO', precio_unitario: 250.00, cantidad_vigente: 800, p8_cant: 100, p9_cant: 200, p10_cant: 300 },
    { modulo: 'M4 - INSTALACIONES', item: '9', actividad: 'TUBERÍA PVC DESAGÜE', unidad: 'ML', precio_unitario: 85.00, cantidad_vigente: 1500, p5_cant: 300, p6_cant: 400, p7_cant: 400 },
    { modulo: 'M5 - MEDICINALES', item: '10', actividad: 'RED DE OXÍGENO', unidad: 'GLB', precio_unitario: 450000.00, cantidad_vigente: 1, p10_cant: 0.1 },
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#6366f1', '#ec4899', '#8b5cf6', '#14b8a6', '#f43f5e'];

// --- UTILIDADES ---
const parseNumberBO = (val) => {
    if (!val) return 0;
    if (typeof val === 'number') return val;
    let str = val.toString().trim();
    str = str.replace(/[Bs\s$]/g, '');
    if (str.indexOf(',') > -1 && str.indexOf('.') > -1) {
        if (str.lastIndexOf(',') > str.lastIndexOf('.')) {
            str = str.replace(/\./g, '').replace(',', '.');
        } else {
             str = str.replace(/,/g, ''); 
        }
    } else if (str.indexOf(',') > -1) {
        str = str.replace(',', '.');
    }
    const num = parseFloat(str);
    return isNaN(num) ? 0 : num;
};

const parseCSV = (text) => {
  let delimiter = '\t'; 
  if (text.indexOf('\t') === -1) {
      if (text.indexOf(';') > -1) delimiter = ';';
      else delimiter = ',';
  }
  const lines = text.trim().split('\n');
  if (lines.length < 1) return [];
  const headers = lines[0].split(delimiter).map(h => h.trim().toLowerCase());
  const data = [];
  for (let i = 1; i < lines.length; i++) {
    const row = lines[i].split(delimiter);
    if (row.length < 2) continue; 
    const item = {};
    const firstVal = row[0] ? row[0].trim() : "GENERAL";
    item['modulo'] = firstVal;
    headers.forEach((header, index) => {
      if (index === 0) return;
      let val = row[index];
      if (val) val = val.trim();
      if (header.includes('item') || header === 'n°') item['item'] = val;
      else if (header.includes('descrip') || header.includes('actividad')) item['actividad'] = val;
      else if (header.includes('unid')) item['unidad'] = val;
      else if (header.includes('fecha')) item[header] = val;
      else { item[header] = parseNumberBO(val); }
    });
    data.push(item);
  }
  return data;
};

const formatCurrency = (val) => new Intl.NumberFormat('es-BO', { style: 'currency', currency: 'BOB', minimumFractionDigits: 2 }).format(Number(val) || 0);
const formatDateShort = (date) => date.toLocaleDateString('es-BO', { month: 'short', year: '2-digit' });

// --- COMPONENTES UI (THEME: DARK MODE REFINADO) ---
const KPICard = ({ label, value, subtext, icon: Icon, color, isPercentage }) => {
    const colorStyles = {
        blue: "bg-slate-800 border-slate-700 text-blue-400",
        emerald: "bg-slate-800 border-slate-700 text-emerald-400",
        amber: "bg-slate-800 border-slate-700 text-amber-400",
        rose: "bg-slate-800 border-slate-700 text-rose-400",
        indigo: "bg-slate-800 border-slate-700 text-indigo-400",
        slate: "bg-slate-800 border-slate-700 text-slate-400",
        violet: "bg-slate-800 border-slate-700 text-violet-400",
        cyan: "bg-slate-800 border-slate-700 text-cyan-400",
        orange: "bg-slate-800 border-slate-700 text-orange-400"
    };
    
    const barColorClass = colorStyles[color]?.split(' ').find(c => c.startsWith('text-'))?.replace('text-', 'bg-') || 'bg-slate-500';

    const valStr = String(value);
    const numVal = parseFloat(valStr.replace(/[^0-9.-]+/g,""));
    return (
        <div className={`p-4 md:p-5 rounded-xl border shadow-md flex flex-col justify-between h-full transition-transform hover:scale-[1.01] duration-200 ${colorStyles[color] || colorStyles.slate}`}>
            <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider opacity-80 text-slate-300">{label}</span>
                <Icon size={18} className="opacity-80"/>
            </div>
            <div className="text-xl md:text-2xl font-bold tracking-tight whitespace-pre-wrap text-slate-100">{value}</div>
            {isPercentage && (
                <div className="w-full bg-slate-700/50 rounded-full h-1.5 mt-3">
                    <div className={`h-1.5 rounded-full ${barColorClass}`} style={{width: `${Math.min(numVal || 0, 100)}%`}}></div>
                </div>
            )}
            {subtext && <div className="text-[10px] md:text-xs mt-2 font-medium opacity-70 text-slate-300 whitespace-pre-line">{subtext}</div>}
        </div>
    );
};

// --- MODAL CONFIGURACIÓN (DARK) ---
const SettingsModal = ({ onClose, currentMods, onSaveMods }) => {
    const [newMod, setNewMod] = useState({ type: 'OC', name: '', days: 0, amount: 0, desc: '', active: true });
    const [modsList, setModsList] = useState(currentMods);

    const handleAddMod = () => {
        if (!newMod.name) return alert("Ingrese un nombre.");
        const id = `${newMod.type}-${modsList.filter(m => m.type === newMod.type).length + 1}`;
        const modToAdd = { ...newMod, id, amount: parseFloat(String(newMod.amount)) || 0, days: parseInt(String(newMod.days)) || 0 };
        setModsList([...modsList, modToAdd]);
        setNewMod({ type: 'OC', name: '', days: 0, amount: 0, desc: '', active: true });
    };

    const toggleMod = (idx) => {
        const newList = [...modsList];
        newList[idx].active = !newList[idx].active;
        setModsList(newList);
    };

    const handleDeleteMod = (idx) => {
        const newList = [...modsList];
        newList.splice(idx, 1);
        setModsList(newList);
    };

    const handleSave = () => { onSaveMods(modsList); onClose(); };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-slate-900 rounded-xl shadow-2xl w-full max-w-4xl p-0 overflow-hidden flex flex-col max-h-[90vh] border border-slate-800">
                <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-950">
                    <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2"><Settings size={20}/> Configuración del Proyecto</h2>
                    <button onClick={onClose}><X size={20} className="text-slate-400 hover:text-slate-200"/></button>
                </div>
                <div className="p-6 overflow-y-auto flex-1 space-y-8">
                    <div className="bg-blue-900/20 p-5 rounded-lg border border-blue-800/50">
                        <h3 className="font-bold text-blue-400 text-sm mb-1">Gestión de Modificaciones (Contrato y Plazo)</h3>
                        <p className="text-xs text-blue-300/80">Utilice los interruptores para habilitar/deshabilitar Órdenes de Cambio o Contratos Modificatorios.</p>
                    </div>
                    <div>
                        <h3 className="font-bold text-slate-300 text-sm mb-3 flex items-center gap-2"><Edit3 size={16}/> Registro de Modificaciones</h3>
                        <div className="border border-slate-700 rounded-lg overflow-hidden mb-4">
                            <table className="w-full text-xs text-left text-slate-300">
                                <thead className="bg-slate-950 font-bold text-slate-400 border-b border-slate-800">
                                    <tr><th className="px-4 py-2 text-center w-16">Estado</th><th className="px-4 py-2">Código</th><th className="px-4 py-2">Descripción</th><th className="px-4 py-2 text-right">Días (+)</th><th className="px-4 py-2 text-right">Monto (+)</th><th className="px-4 py-2 text-center">Acción</th></tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {modsList.map((m, i) => (
                                        <tr key={i} className={m.active ? "bg-slate-800/50" : "bg-slate-900 opacity-50"}>
                                            <td className="px-4 py-2 text-center"><button onClick={() => toggleMod(i)} type="button" className={`p-1 rounded transition-colors ${m.active ? 'text-emerald-400 hover:bg-emerald-900/30' : 'text-slate-600 hover:text-slate-500'}`}>{m.active ? <CheckSquare size={18}/> : <Square size={18}/>}</button></td>
                                            <td className="px-4 py-2 font-mono text-slate-400">{m.id}</td>
                                            <td className="px-4 py-2"><div className="font-bold text-slate-200">{m.name}</div><div className="text-slate-500 truncate max-w-xs">{m.desc}</div></td>
                                            <td className="px-4 py-2 text-right">{m.days}</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(m.amount)}</td>
                                            <td className="px-4 py-2 text-center"><button onClick={() => handleDeleteMod(i)} type="button" className="text-rose-400 hover:text-rose-300 p-1" title="Eliminar"><Trash2 size={16}/></button></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                            <p className="text-xs font-bold text-slate-400 uppercase mb-3">Agregar Nueva Modificación Futura</p>
                            <div className="grid grid-cols-6 gap-3 mb-3">
                                <select className="col-span-1 p-2 border border-slate-600 rounded text-xs bg-slate-900 text-white" value={newMod.type} onChange={e => setNewMod({...newMod, type: e.target.value})}><option value="OC">Orden de Cambio</option><option value="CM">Contrato Modif.</option></select>
                                <input className="col-span-2 p-2 border border-slate-600 rounded text-xs bg-slate-900 text-white" placeholder="Nombre" value={newMod.name} onChange={e => setNewMod({...newMod, name: e.target.value})}/>
                                <input className="col-span-1 p-2 border border-slate-600 rounded text-xs bg-slate-900 text-white" placeholder="Días" type="number" value={newMod.days} onChange={e => setNewMod({...newMod, days: Number(e.target.value)})}/>
                                <input className="col-span-2 p-2 border border-slate-600 rounded text-xs bg-slate-900 text-white" placeholder="Monto (Bs)" type="number" value={newMod.amount} onChange={e => setNewMod({...newMod, amount: Number(e.target.value)})}/>
                                <input className="col-span-6 p-2 border border-slate-600 rounded text-xs bg-slate-900 text-white" placeholder="Descripción" value={newMod.desc} onChange={e => setNewMod({...newMod, desc: e.target.value})}/>
                            </div>
                            <div className="flex justify-end"><button onClick={handleAddMod} type="button" className="bg-slate-700 text-white px-3 py-1.5 rounded text-xs font-bold hover:bg-slate-600 flex items-center gap-1 border border-slate-600"><Plus size={12}/> Agregar</button></div>
                        </div>
                    </div>
                </div>
                <div className="p-4 border-t border-slate-800 bg-slate-950 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-slate-400 hover:text-white text-sm font-medium">Cancelar</button>
                    <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-500 flex items-center gap-2 shadow-lg"><Save size={16}/> Guardar Cambios</button>
                </div>
            </div>
        </div>
    );
};

const LoginModal = ({ onClose, onLoginSuccess }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        if (!isConfigured) {
            if (email === 'admin@obra.com' && password === '123456') { 
                onLoginSuccess({ email: 'admin@local' }); 
                onClose(); 
            } else { 
                setError("Modo Offline: admin@obra.com / 123456"); 
                setLoading(false); 
            }
            return;
        }

        try { 
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            onLoginSuccess(userCredential.user);
            onClose(); 
        } 
        catch (err) { 
            if(err.code === 'auth/invalid-credential') setError("Contraseña o usuario incorrecto.");
            else if(err.code === 'auth/network-request-failed') setError("Error de red. Verifique su conexión.");
            else setError("Error de acceso: " + err.code);
            setLoading(false); 
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-slate-900 rounded-xl shadow-2xl w-full max-w-sm p-6 relative border border-slate-800">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-slate-300"><X size={20}/></button>
                <h2 className="text-lg font-bold text-slate-100 mb-4">Acceso Supervisión</h2>
                <div className="mb-4 text-xs text-blue-300 bg-blue-900/30 p-2 rounded border border-blue-900">
                    {isConfigured ? "Ingrese sus credenciales seguras" : "Offline: admin@obra.com / 123456"}
                </div>
                <form onSubmit={handleLogin} className="space-y-4">
                    <input type="text" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 border border-slate-700 rounded-lg text-sm bg-slate-950 text-white placeholder-slate-500 focus:border-blue-500 outline-none" placeholder="Usuario"/>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 border border-slate-700 rounded-lg text-sm bg-slate-950 text-white placeholder-slate-500 focus:border-blue-500 outline-none" placeholder="Contraseña"/>
                    {error && <p className="text-xs text-rose-500 font-bold">{error}</p>}
                    <button type="submit" disabled={loading} className="w-full bg-slate-100 text-slate-900 py-3 rounded-lg font-bold hover:bg-white transition-colors">
                        {loading ? 'Verificando...' : 'Entrar'}
                    </button>
                </form>
            </div>
        </div>
    );
};

const DataInputScreen = ({ onDataLoaded, onCancel }) => {
  const [inputText, setInputText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleProcessAndSave = async () => {
    if (inputText.length < 10) { alert("Pegar datos Excel."); return; }
    let parsedItems = [];
    try { parsedItems = parseCSV(inputText); if(parsedItems.length === 0) throw new Error("0 items"); } 
    catch (e) { alert("Error: " + e.message); return; }

    setIsSaving(true);
    const projectPayload = { items: parsedItems, lastUpdated: new Date().toISOString() };
    onDataLoaded(projectPayload);
    
    if (isConfigured && db) {
        try { await setDoc(doc(db, "projects", "main_project_items"), projectPayload); alert("Guardado en nube exitoso."); } 
        catch (e) { console.error(e); alert("Datos visualizados (Error guardando en nube)"); }
    }
    setIsSaving(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 animate-fade-in bg-slate-950 min-h-screen flex items-center justify-center">
      <div className="bg-slate-900 p-4 md:p-6 rounded-xl shadow-xl border border-slate-800 w-full">
        <div className="flex justify-between items-center mb-4 border-b border-slate-800 pb-4"><h1 className="text-lg font-bold text-slate-100">Cargar Planillas</h1><button onClick={onCancel} className="text-slate-400 hover:text-white"><X/></button></div>
        <textarea className="w-full h-48 p-4 border border-slate-700 rounded-lg font-mono text-xs outline-none bg-slate-950 text-slate-300 focus:border-blue-500" placeholder="Pegar Excel..." value={inputText} onChange={(e) => setInputText(e.target.value)}></textarea>
        <button onClick={handleProcessAndSave} disabled={isSaving} className="w-full mt-4 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-500 flex justify-center items-center gap-2">{isSaving ? <RefreshCw className="animate-spin" size={18}/> : <Save size={18}/>} Procesar</button>
      </div>
    </div>
  );
};

// --- COMPONENTE FICHA TÉCNICA (DARK) ---
const ProjectSheet = ({ onLoginRequest, onEnterData, onBack, user, data }: any) => {
    const projectData = data || MASTER_PROJECT_DATA;
    const displayDate = projectData.calculatedEndDate || projectData.originalEndDate;
    const displayDays = projectData.totalDays || projectData.originalDuration;
    const displayAmount = projectData.totalAmount || projectData.originalAmount;
    const modsToShow = projectData.modifications || [];

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col animate-fade-in text-slate-200">
            <div className="bg-slate-900 p-4 md:p-6 shadow-md border-b border-slate-800">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <div className="bg-blue-600/20 p-3 rounded-lg flex-shrink-0 text-blue-400"><Building2 size={24}/></div>
                        <div><h1 className="text-lg md:text-2xl font-black uppercase tracking-tight text-white">Ficha Técnica</h1><p className="text-xs md:text-sm text-slate-400">Hospital Isaias - Oruro</p></div>
                    </div>
                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                        <button onClick={onBack} className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg font-bold text-xs md:text-sm border border-slate-700 flex items-center gap-2 transition-colors"><ArrowLeft size={16}/> Dashboard</button>
                        {!user && <button onClick={onLoginRequest} className="text-xs md:text-sm text-slate-400 hover:text-white flex items-center gap-2 border border-slate-700 px-4 py-2 rounded-lg hover:bg-slate-800"><Lock size={16}/> Admin</button>}
                        {user && <button onClick={onEnterData} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg font-bold text-xs md:text-sm shadow-lg flex items-center gap-2"><Upload size={16}/> Cargar</button>}
                    </div>
                </div>
            </div>

            <div className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-8 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm">
                            <p className="text-xs font-bold text-slate-500 uppercase">Monto Vigente</p>
                            <p className="text-xl md:text-2xl font-black text-white mt-1">{formatCurrency(displayAmount)}</p>
                            <p className="text-[10px] bg-slate-800 text-slate-300 inline-block px-2 py-0.5 rounded mt-2 font-bold">{projectData.hasActiveMods ? 'Con Modificaciones' : 'Original'}</p>
                        </div>
                        <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm">
                            <p className="text-xs font-bold text-slate-500 uppercase">Plazo Vigente</p>
                            <p className="text-xl md:text-2xl font-black text-white mt-1">{displayDate}</p>
                            <p className="text-[10px] text-blue-400 bg-blue-900/20 inline-block px-2 py-0.5 rounded mt-2 font-bold">{displayDays} días</p>
                        </div>
                        <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-sm">
                            <p className="text-xs font-bold text-slate-500 uppercase">Superficie</p>
                            <p className="text-xl md:text-2xl font-black text-white mt-1">{projectData.surfaceArea} m²</p>
                        </div>
                    </div>

                    <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm overflow-hidden">
                        <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-800"><h3 className="font-bold text-white flex items-center gap-2"><Briefcase size={18} className="text-slate-400"/> Datos Contractuales</h3></div>
                        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 text-sm">
                            <div className="space-y-4">
                                <div className="flex justify-between border-b border-slate-800 pb-2"><span className="text-slate-400">Monto Original</span><span className="font-bold text-slate-200">{formatCurrency(projectData.originalAmount)}</span></div>
                                <div className="flex justify-between border-b border-slate-800 pb-2"><span className="text-slate-400">Plazo Original</span><span className="font-bold text-slate-200">{projectData.originalDuration} días</span></div>
                                <div className="flex justify-between border-b border-slate-800 pb-2"><span className="text-slate-400">Orden de Proceder</span><span className="font-bold text-slate-200">{projectData.startDate}</span></div>
                            </div>
                            <div className="space-y-4">
                                <div className="flex justify-between border-b border-slate-800 pb-2"><span className="text-slate-400">Monto Vigente</span><span className="font-bold text-emerald-400">{formatCurrency(displayAmount)}</span></div>
                                <div className="flex justify-between border-b border-slate-800 pb-2"><span className="text-slate-400">Fecha Fin Vigente</span><span className="font-bold text-blue-400">{displayDate}</span></div>
                                <div className="flex justify-between border-b border-slate-800 pb-2"><span className="text-slate-400">Duración Total</span><span className="font-bold text-slate-200">{displayDays} días</span></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm overflow-hidden">
                        <div className="bg-slate-800/50 px-6 py-4 border-b border-slate-800"><h3 className="font-bold text-white flex items-center gap-2"><Users size={18} className="text-slate-400"/> Actores</h3></div>
                        <div className="p-6 grid grid-cols-1 gap-6 text-sm">
                            <div className="border-b border-slate-800 pb-3">
                                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Entidad Contratante</p>
                                <p className="font-bold text-white text-base">{projectData.entity}</p>
                            </div>
                            <div className="border-b border-slate-800 pb-3">
                                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Empresa Contratista</p>
                                <p className="font-bold text-white text-base mb-1">{projectData.contractor}</p>
                                <p className="text-xs text-slate-400"><span className="text-slate-500">Representante Legal:</span> {projectData.contractorRep}</p>
                            </div>
                            <div className="border-b border-slate-800 pb-3">
                                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Supervisión de Obra</p>
                                <p className="font-bold text-white text-base mb-1">{projectData.supervisor}</p>
                                <p className="text-xs text-slate-400"><span className="text-slate-500">Gerente de Supervisión:</span> {projectData.supervisorRep}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase mb-1">Fiscal de Obra</p>
                                <p className="font-bold text-white text-base mb-1">{projectData.fiscal}</p>
                                <p className="text-xs text-slate-400"><span className="text-slate-500">Jefe de Fiscalización:</span> {projectData.fiscalRep}</p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div className="md:col-span-4 space-y-6">
                    <div className="bg-slate-800/50 rounded-xl border border-slate-800 shadow-sm flex flex-col h-full"> 
                        <div className="bg-slate-800 px-6 py-4 border-b border-slate-700"><h3 className="font-bold text-white flex items-center gap-2"><Scale size={18} className="text-slate-400"/> Historial Legal</h3></div>
                        <div className="p-6 flex-1 overflow-y-auto max-h-[600px]">
                            <div className="relative border-l-2 border-slate-700 ml-3 space-y-8">
                                {modsToShow.map((mod: any, idx: any) => (
                                    <div key={idx} className="relative pl-6">
                                        <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 border-slate-900 shadow-sm ${mod.amount > 0 ? 'bg-emerald-500' : mod.days > 0 ? 'bg-blue-500' : 'bg-slate-600'}`}></div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-[10px] font-bold text-slate-900 bg-slate-400 px-1.5 rounded">{mod.id}</span>
                                            {mod.active ? <span className="text-[8px] bg-emerald-900/30 text-emerald-400 px-1 rounded border border-emerald-900">ACTIVO</span> : <span className="text-[8px] bg-slate-800 text-slate-500 px-1 rounded">INACTIVO</span>}
                                        </div>
                                        <h4 className="text-sm font-bold text-slate-200">{mod.name}</h4>
                                        <p className="text-xs text-slate-500 italic">{mod.desc}</p>
                                        {mod.amount > 0 && <p className="text-xs font-bold mt-1 text-emerald-400">+{formatCurrency(mod.amount)}</p>}
                                        {mod.days > 0 && <p className="text-xs font-bold mt-0.5 text-blue-400">+{mod.days} días</p>}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const calculatePlannedCurve = (totalPeriods: any) => {
    const plannedData = [];
    for(let i=0; i<totalPeriods; i++) {
        const x = (i+1) / totalPeriods;
        plannedFactors.push(x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    }
    return plannedData;
};

export default function DashboardObra() {
  const [appState, setAppState] = useState('loading'); 
  const [projectItems, setProjectItems] = useState(MOCK_ITEMS);
  const [modifications, setModifications] = useState(INITIAL_MODIFICATIONS);
  const [showSettings, setShowSettings] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const [selectedPeriod, setSelectedPeriod] = useState(8); 
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [certificateView, setCertificateView] = useState(true); 
  const [user, setUser] = useState<any>(null);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
      if(isConfigured && auth) {
          onAuthStateChanged(auth, (u: any) => setUser(u));
      }
      
      const handleResize = () => { if (window.innerWidth < 768) setSidebarOpen(false); else setSidebarOpen(true); };
      window.addEventListener('resize', handleResize);
      handleResize(); 
      setTimeout(() => { setAppState('dashboard'); }, 1000);
      return () => window.removeEventListener('resize', handleResize);
  }, []);

  const dynamicConfig = useMemo(() => {
      let totalAmount = MASTER_PROJECT_DATA.originalAmount;
      let totalDays = MASTER_PROJECT_DATA.originalDuration;
      let hasActiveMods = false;
      modifications.forEach((mod: any) => {
          if (mod.active) {
              totalDays += (mod.days || 0);
              totalAmount += (mod.amount || 0);
              hasActiveMods = true;
          }
      });
      const endDate = new Date(MASTER_PROJECT_DATA.startDate);
      endDate.setDate(endDate.getDate() + totalDays);
      return { ...MASTER_PROJECT_DATA, totalAmount, totalDays, calculatedEndDate: formatDateShort(endDate), modifications, hasActiveMods };
  }, [modifications]);

  const saveSettings = async (newMods: any) => { setModifications(newMods); };

  const processDataInternal = () => {
    const items = projectItems;
    if (!items || items.length === 0) return null;
    const sampleItem: any = items[0] || {};
    const periodKeys = Object.keys(sampleItem).filter(k => k.toLowerCase().startsWith('p') && k.toLowerCase().endsWith('_cant'));
    periodKeys.sort((a, b) => parseInt(a.replace(/\D/g, '')) - parseInt(b.replace(/\D/g, '')));
    const totalPeriods = periodKeys.length || 1;
    const advanceAmount = MASTER_PROJECT_DATA.advanceAmount;
    
    const plannedFactors = [];
    for(let i=0; i<totalPeriods; i++) {
        const x = (i+1) / totalPeriods;
        plannedFactors.push(x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    }

    const monthlyData: any[] = [];
    let accumExecutedPhysical = 0;
    let accumLiquidPaid = 0;
    const modulesMap: any = {};

    const getPeriodLabel = (pIndex: any) => {
        const i = pIndex + 1;
        if (i === 1) return "Sep 23";
        if (i === 2) return "Oct 23";
        if (i === 3) return "Nov 23";
        if (i === 4) return "Dic 23 - Mar 24";
        const baseDate = new Date(2024, 3, 1);
        baseDate.setMonth(baseDate.getMonth() + (i - 5));
        return formatDateShort(baseDate);
    };

    let accumPlanned = 0;
    let accumAmortization = 0; 

    for (let i = 1; i <= totalPeriods; i++) {
      const periodKey = periodKeys[i-1];
      let periodPhysicalAmount = 0;
      items.forEach((item: any) => { 
          const precio = item['precio_unitario'] || item['precio'] || 0;
          const cantidadPeriodo = item[periodKey] || 0;
          periodPhysicalAmount += (cantidadPeriodo * precio); 
          let modName = (item['modulo'] || 'GENERAL').toString().toUpperCase().trim();
          if (modName === '') modName = 'GENERAL';
          if (!modulesMap[modName]) modulesMap[modName] = { name: modName, totalBudget: 0, executedAccum: 0 };
          if (i === 1) { 
             const cantVigente = item['cantidad_vigente'] || 0;
             modulesMap[modName].totalBudget += (cantVigente * precio);
          }
      });

      const amortization = periodPhysicalAmount * (MASTER_PROJECT_DATA.advancePercent / 100);
      accumAmortization += amortization; 
      
      const penalty = (i === 8) ? 21757.71 : 0; 
      const liquidPayable = periodPhysicalAmount - amortization - penalty;
      
      accumExecutedPhysical += periodPhysicalAmount;
      accumLiquidPaid += liquidPayable;
      const totalCashReceived = advanceAmount + accumLiquidPaid;
      
      const plannedValAccum = dynamicConfig.totalAmount * (plannedFactors[i-1] || (i/totalPeriods)); 
      const earnedValAccum = accumExecutedPhysical; 
      const actualCostAccum = totalCashReceived; 

      const plannedValPeriod = plannedValAccum - accumPlanned; 
      accumPlanned = plannedValAccum;
      
      const earnedValPeriod = periodPhysicalAmount; 
      const actualCostPeriod = liquidPayable; 
      
      const percentCollectedPeriod = dynamicConfig.totalAmount > 0 ? (liquidPayable / dynamicConfig.totalAmount) * 100 : 0;

      monthlyData.push({
        period: `P${i}`,
        label: getPeriodLabel(i-1),
        fullLabel: `Planilla ${i} (${getPeriodLabel(i-1)})`,
        month: i,
        physicalPartial: periodPhysicalAmount, 
        amortization, 
        amortizationAccum: accumAmortization, 
        penalty, 
        liquidPartial: liquidPayable, 
        physicalAccum: accumExecutedPhysical, 
        financialAccum: totalCashReceived,
        financialAccumNoAdv: accumLiquidPaid,
        plannedAccum: plannedValAccum,
        percentCollectedPeriod, 
        progressPhysical: (accumExecutedPhysical / dynamicConfig.totalAmount) * 100,
        progressFinancial: (totalCashReceived / dynamicConfig.totalAmount) * 100, 
        progressFinancialNoAdv: (accumLiquidPaid / dynamicConfig.totalAmount) * 100, 
        spi: plannedValAccum > 0 ? (earnedValAccum / plannedValAccum) : 1,
        cpi: actualCostAccum > 0 ? (earnedValAccum / actualCostAccum) : 1,
        sv: earnedValAccum - plannedValAccum,
        cv: earnedValAccum - actualCostAccum,
        spiPeriod: plannedValPeriod > 0 ? (earnedValPeriod / plannedValPeriod) : 1,
        cpiPeriod: actualCostPeriod > 0 ? (earnedValPeriod / actualCostPeriod) : 1
      });
    }

    const processedItems = items.map((item: any) => {
       const newItem = { ...item };
       const precio = item['precio_unitario'] || item['precio'] || 0;
       newItem.historial = {};
       let modName = (item['modulo'] || 'GENERAL').toString().toUpperCase().trim();
       if (modName === '') modName = 'GENERAL';
       newItem.modulo = modName;
       let itemAccumAmount = 0;
       let accumQty = 0;
       for(let i=1; i<=totalPeriods; i++) {
           const qty = item[periodKeys[i-1]] || 0;
           accumQty += qty;
           newItem.historial[i] = { qtyPartial: qty, qtyAccum: accumQty, amtPartial: qty * precio, amtAccum: accumQty * precio };
           itemAccumAmount += (qty * precio);
       }
       if (modulesMap[modName]) modulesMap[modName].executedAccum += itemAccumAmount;
       return newItem;
    });

    const moduleStats = Object.values(modulesMap).map((m: any) => ({
        ...m,
        incidence: (m.totalBudget / dynamicConfig.totalAmount) * 100,
        progress: m.totalBudget > 0 ? (m.executedAccum / m.totalBudget) * 100 : 0
    }));

    return { monthlyData, processedItems, totalPeriods, advanceAmount, moduleStats };
  };

  const projectData = useMemo(() => processDataInternal(), [projectItems, dynamicConfig]);

  if (appState === 'loading') return <div className="h-screen flex items-center justify-center bg-slate-950 text-slate-400 gap-2"><RefreshCw className="animate-spin"/> Cargando...</div>;
  if (appState === 'input') return <DataInputScreen onDataLoaded={(data: any) => { setProjectItems(data.items); setAppState('dashboard'); }} onCancel={() => setAppState('dashboard')} user={user} />;
  
  if (appState === 'sheet') return (
    <>
        <ProjectSheet user={user} onLoginRequest={() => setShowLogin(true)} onBack={() => setAppState('dashboard')} onEnterData={() => setAppState('input')} data={dynamicConfig} />
        {showLogin && <LoginModal onClose={() => setShowLogin(false)} onLoginSuccess={(u: any) => setUser(u)} />}
    </>
  );

  const { monthlyData, processedItems, moduleStats, advanceAmount } = projectData || {};
  if (!projectData) return null; 

  const currentPeriodData = monthlyData[selectedPeriod - 1] || {};
  const totalPagadoCorte = currentPeriodData.financialAccum || 0; 
  const totalPagadoLiquido = currentPeriodData.financialAccumNoAdv || 0;
  const saldoPorCancelar = dynamicConfig.totalAmount - totalPagadoCorte;

  return (
    <div className="flex h-screen bg-slate-950 font-sans text-slate-200 overflow-hidden flex-col">
      <div className="flex flex-1 overflow-hidden">
        {/* SIDEBAR RESPONSIVE */}
        <aside className={`fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 text-slate-300 transform transition-transform duration-300 ease-in-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 flex flex-col shadow-2xl border-r border-slate-800`}>
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1.5 rounded-md"><Activity size={18} className="text-white"/></div>
                    <div><span className="font-bold text-white tracking-tight block text-sm">Supervisión</span><span className="text-[10px] text-blue-400 font-medium">HOSPITAL ISAIAS</span></div>
                </div>
                <button onClick={() => setSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white"><X size={18}/></button>
            </div>
            <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Principal</p>
                <button onClick={() => { setActiveTab('general'); if(window.innerWidth < 768) setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all hover:translate-x-1 ${activeTab === 'general' ? 'bg-blue-600/20 text-blue-400 font-bold border-l-2 border-blue-500' : 'hover:bg-slate-800 hover:text-white'}`}><LayoutDashboard size={18}/> Tablero de Control</button>
                <button onClick={() => { setActiveTab('items'); if(window.innerWidth < 768) setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all hover:translate-x-1 ${activeTab === 'items' ? 'bg-blue-600/20 text-blue-400 font-bold border-l-2 border-blue-500' : 'hover:bg-slate-800 hover:text-white'}`}><FileText size={18}/> Planillas / Items</button>
                <button onClick={() => setAppState('sheet')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-slate-800 hover:text-white transition-all hover:translate-x-1"><Info size={18}/> Ficha Técnica</button>
                <div className="mt-6">
                    <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Admin</p>
                    {user ? (
                        <>
                            <button onClick={() => setAppState('input')} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-slate-800 text-emerald-400 transition-colors"><Upload size={18}/> Actualizar Datos</button>
                            <button onClick={() => setShowSettings(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-slate-800 text-blue-400 transition-colors"><Settings size={18}/> Configuración</button>
                            <button onClick={() => setUser(null)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-red-900/30 text-red-400 transition-colors mt-2"><LogOut size={18}/> Salir</button>
                        </>
                    ) : (
                        <button onClick={() => setShowLogin(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm hover:bg-slate-800 text-slate-400 transition-colors"><Lock size={18}/> Acceso Admin</button>
                    )}
                </div>
            </nav>
        </aside>

        <div className="flex-1 flex flex-col h-full overflow-hidden relative">
            {/* Overlay Móvil */}
            {sidebarOpen && <div className="absolute inset-0 bg-black/50 z-20 md:hidden" onClick={() => setSidebarOpen(false)}/>}

            <header className="bg-slate-900 border-b border-slate-800 h-16 flex items-center justify-between px-4 md:px-6 shrink-0 z-10">
                <div className="flex items-center gap-4">
                    <button onClick={() => setSidebarOpen(true)} className="md:hidden text-slate-400 hover:text-white"><Menu size={24}/></button>
                    <div>
                        <h2 className="text-xs md:text-sm font-bold text-slate-100 uppercase tracking-wide hidden sm:block">CONSTRUCCIÓN HOSPITAL DE SEGUNDO NIVEL ISAIAS - ORURO</h2>
                        <h2 className="text-sm font-bold text-slate-100 uppercase tracking-wide sm:hidden">HOSPITAL ISAIAS</h2>
                        <div className="flex gap-4 text-[10px] md:text-xs text-slate-400">
                             <span>Contrato: <span className="font-semibold text-slate-300">{MASTER_PROJECT_DATA.contractNumber}</span></span>
                             {dynamicConfig.hasActiveMods && <span className="bg-emerald-900/30 text-emerald-400 px-1.5 rounded font-bold hidden sm:inline-block border border-emerald-900">Modificaciones Activas</span>}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-2 bg-slate-800 px-2 md:px-3 py-1.5 rounded-md border border-slate-700 shadow-inner max-w-[140px] md:max-w-none">
                    <span className="text-[10px] md:text-xs font-bold text-slate-400 uppercase">Corte:</span>
                    <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(Number(e.target.value))} className="bg-transparent border-none text-xs md:text-sm font-bold text-blue-400 focus:ring-0 cursor-pointer pr-4 outline-none w-full">
                        {monthlyData.map(m => <option key={m.month} value={m.month}>{m.fullLabel}</option>)}
                    </select>
                </div>
            </header>

            <main className="flex-1 overflow-auto p-4 md:p-6 bg-slate-950">
            {activeTab === 'general' ? (
                <div className="space-y-6 animate-fade-in pb-4">
                    {/* RESUMEN EJECUTIVO KPI */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                         <KPICard label="Avance Físico" value={`${currentPeriodData.progressPhysical?.toFixed(2)}%`} subtext="Ejecutado Acumulado" icon={Activity} color="indigo" isPercentage={true}/>
                         <KPICard label="Avance Financiero" value={`${currentPeriodData.progressFinancial?.toFixed(2)}% (C/Ant)`} subtext={`${currentPeriodData.progressFinancialNoAdv?.toFixed(2)}% (Sin Anticipo)`} icon={DollarSign} color="emerald" isPercentage={true}/>
                         <KPICard label="Total Cancelado" value={formatCurrency(totalPagadoCorte)} subtext={`C/Anticipo\n${formatCurrency(totalPagadoLiquido)} (Solo Líquido)`} icon={CheckCircle} color="blue" isPercentage={false}/>
                         <KPICard label="Saldo por Cancelar" value={formatCurrency(saldoPorCancelar)} subtext="Vs. Monto Vigente" icon={Wallet} color="amber" isPercentage={false}/>
                    </div>

                    {/* CONTROL DE ANTICIPO */}
                    <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm p-5">
                        <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2">
                            <PieChartIcon className="text-cyan-400" size={20}/>
                            <div>
                                <h3 className="font-bold text-slate-100 text-sm">Control de Anticipo Financiero</h3>
                                <p className="text-[10px] text-slate-400">Amortización del 18.30% otorgado</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <KPICard label="Anticipo Otorgado" value={formatCurrency(advanceAmount)} subtext={`Monto Fijo (${MASTER_PROJECT_DATA.advancePercent}%)`} icon={Briefcase} color="cyan" isPercentage={false}/>
                            <KPICard label="Amortizado en Planilla" value={formatCurrency(currentPeriodData.amortization)} subtext={`Descuento en ${currentPeriodData.label}`} icon={TrendingDown} color="orange" isPercentage={false}/>
                            <KPICard label="Saldo por Amortizar" value={formatCurrency(advanceAmount - currentPeriodData.amortizationAccum)} subtext="Restante de Devolución" icon={PieChartIcon} color="rose" isPercentage={false}/>
                        </div>
                    </div>

                    {/* SECCIÓN EVM & GRÁFICA */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm p-5">
                            <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2"><Calculator className="text-violet-400" size={20}/><div><h3 className="font-bold text-slate-100 text-sm">Valor Ganado Acumulado</h3><p className="text-[10px] text-slate-400">Indicadores globales</p></div></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-violet-900/20 rounded-lg border border-violet-800 text-center"><span className="text-[10px] font-bold text-violet-400 uppercase block mb-1">SPI (Cronograma)</span><span className={`text-xl font-black ${currentPeriodData.spi >= 1 ? 'text-emerald-400' : 'text-rose-400'}`}>{currentPeriodData.spi?.toFixed(2)}</span></div>
                                <div className="p-3 bg-violet-900/20 rounded-lg border border-violet-800 text-center"><span className="text-[10px] font-bold text-violet-400 uppercase block mb-1">CPI (Costo)</span><span className={`text-xl font-black ${currentPeriodData.cpi >= 1 ? 'text-emerald-400' : 'text-amber-400'}`}>{currentPeriodData.cpi?.toFixed(2)}</span></div>
                            </div>
                        </div>
                        <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm p-5">
                            <div className="flex items-center gap-2 mb-4 border-b border-slate-800 pb-2"><Activity className="text-blue-400" size={20}/><div><h3 className="font-bold text-slate-100 text-sm">Desempeño del Periodo</h3><p className="text-[10px] text-slate-400">Eficiencia mes: {currentPeriodData.label}</p></div></div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-blue-900/20 rounded-lg border border-blue-800 text-center"><span className="text-[10px] font-bold text-blue-400 uppercase block mb-1">SPI (Mes)</span><span className={`text-xl font-black ${currentPeriodData.spiPeriod >= 1 ? 'text-emerald-400' : 'text-rose-400'}`}>{currentPeriodData.spiPeriod?.toFixed(2)}</span></div>
                                <div className="p-3 bg-blue-900/20 rounded-lg border border-blue-800 text-center"><span className="text-[10px] font-bold text-blue-400 uppercase block mb-1">CPI (Mes)</span><span className={`text-xl font-black ${currentPeriodData.cpiPeriod >= 1 ? 'text-emerald-400' : 'text-amber-400'}`}>{currentPeriodData.cpiPeriod?.toFixed(2)}</span></div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-slate-900 p-5 rounded-lg border border-slate-800 shadow-sm h-72">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-base font-bold text-slate-100">Curva S de Inversión</h3>
                            <div className="flex gap-3 text-[10px] font-semibold uppercase"><span className="text-slate-400">● Plan</span><span className="text-blue-400">● Físico</span><span className="text-emerald-400">● Pagado</span></div>
                        </div>
                        <div className="h-56 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={monthlyData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155"/>
                                    <XAxis dataKey="label" tick={{fontSize: 10, fill: '#94a3b8'}} axisLine={false} tickLine={false}/>
                                    <YAxis tickFormatter={(val: any) => `${(val/1000000).toFixed(0)}M`} tick={{fontSize: 10, fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                                    <RechartsTooltip contentStyle={{borderRadius: '8px', border: '1px solid #475569', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.5)', backgroundColor: '#1e293b', color: '#fff'}} formatter={(value: any) => formatCurrency(value)} />
                                    <Line type="monotone" dataKey="plannedAccum" stroke="#64748b" strokeWidth={2} strokeDasharray="4 4" dot={false} />
                                    <Area type="monotone" dataKey="physicalAccum" fill="rgba(59, 130, 246, 0.1)" stroke="#3b82f6" strokeWidth={3} />
                                    <Line type="monotone" dataKey="financialAccum" stroke="#10b981" strokeWidth={2} dot={{r: 4, strokeWidth: 0, fill: '#10b981'}} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* SECCIÓN NUEVA: GRÁFICO DE BARRAS HORIZONTALES POR MÓDULO + TABLA */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* CHART BARRAS */}
                        <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm p-5 flex flex-col">
                            <h3 className="font-bold text-slate-100 text-sm mb-4">Incidencia por Módulos</h3>
                            <div className="h-[400px] w-full"> 
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        layout="vertical"
                                        data={moduleStats}
                                        margin={{ top: 5, right: 60, left: 40, bottom: 5 }} 
                                    >
                                        <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155"/>
                                        <XAxis type="number" hide />
                                        <YAxis 
                                            dataKey="name" 
                                            type="category" 
                                            width={80} 
                                            tick={{fontSize: 9, fill: '#94a3b8'}} 
                                            interval={0}
                                            tickFormatter={(val) => val.length > 15 ? val.substring(0, 15) + '...' : val}
                                        />
                                        <RechartsTooltip 
                                            cursor={{fill: '#334155'}}
                                            formatter={(value: any, name: any) => {
                                                if (name === 'incidence') return [`${value.toFixed(2)}%`, 'Incidencia'];
                                                return [formatCurrency(value), 'Presupuesto'];
                                            }}
                                            contentStyle={{borderRadius: '8px', border: '1px solid #475569', backgroundColor: '#1e293b', color: '#fff', fontSize: '12px'}}
                                        />
                                        <Bar dataKey="totalBudget" radius={[0, 4, 4, 0]} barSize={20}>
                                            <LabelList dataKey="incidence" position="right" formatter={(val: any) => `${val.toFixed(2)}%`} style={{ fontSize: '10px', fill: '#94a3b8', fontWeight: 'bold' }} />
                                            {moduleStats.map((entry: any, index: any) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        <div className="lg:col-span-2 bg-slate-900 rounded-lg border border-slate-800 shadow-sm overflow-hidden flex flex-col">
                            <div className="p-4 border-b border-slate-800 bg-slate-900"><h3 className="text-sm font-bold text-slate-100">Estado de Avance por Módulos</h3></div>
                            <div className="overflow-x-auto flex-1">
                                <table className="w-full text-xs text-left min-w-[600px] text-slate-300">
                                    <thead className="bg-slate-950 text-slate-400 font-semibold border-b border-slate-800">
                                        <tr><th className="px-4 py-3">Módulo</th><th className="px-4 py-3 text-right">Presupuesto</th><th className="px-4 py-3 text-right">Ejecutado</th><th className="px-4 py-3 text-center">Avance</th></tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-800">
                                        {moduleStats.map((mod: any, idx: any) => (
                                            <tr key={idx} className="hover:bg-slate-800 transition-colors">
                                                <td className="px-4 py-3 font-medium text-slate-200 flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[idx % COLORS.length]}}></div>
                                                    {mod.name}
                                                </td>
                                                <td className="px-4 py-3 text-right text-slate-400">{formatCurrency(mod.totalBudget)}</td>
                                                <td className="px-4 py-3 text-right font-medium text-blue-400">{formatCurrency(mod.executedAccum)}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-full bg-slate-800 rounded-full h-1.5 flex-1 border border-slate-700">
                                                            <div className="bg-emerald-500 h-1.5 rounded-full" style={{width: `${Math.min(mod.progress, 100)}%`}}></div>
                                                        </div>
                                                        <span className="text-[10px] font-bold w-8 text-right">{mod.progress.toFixed(1)}%</span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* NUEVA SECCIÓN: HISTÓRICO DE COBROS */}
                    <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm overflow-hidden mt-6">
                        <div className="p-4 border-b border-slate-800 bg-slate-900">
                            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2"><DollarSign size={16} className="text-emerald-400"/> Histórico de Cobros por Planilla</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs text-left min-w-[700px] text-slate-300">
                                <thead className="bg-slate-950 font-bold text-slate-400 border-b border-slate-800">
                                    <tr><th className="px-4 py-3">Periodo</th><th className="px-4 py-3 text-right">Monto Bruto</th><th className="px-4 py-3 text-right">Amort. Anticipo</th><th className="px-4 py-3 text-right">Penalización</th><th className="px-4 py-3 text-right text-emerald-400">Líquido Pagable</th><th className="px-4 py-3 text-right">% Cobrado (Mes)</th><th className="px-4 py-3 text-right">% Cobrado (Acum)</th></tr>
                                </thead>
                                <tbody className="divide-y divide-slate-800">
                                    {monthlyData.map((row) => (
                                        <tr key={row.month} className={`hover:bg-slate-800 transition-colors ${row.month === selectedPeriod ? "bg-blue-900/20" : ""}`}>
                                            <td className="px-4 py-2 font-medium text-slate-200">{row.label} ({row.period})</td>
                                            <td className="px-4 py-2 text-right">{formatCurrency(row.physicalPartial)}</td>
                                            <td className="px-4 py-2 text-right text-amber-500">-{formatCurrency(row.amortization)}</td>
                                            <td className="px-4 py-2 text-right text-rose-500">{row.penalty > 0 ? `-${formatCurrency(row.penalty)}` : '-'}</td>
                                            <td className="px-4 py-2 text-right font-bold text-emerald-400">{formatCurrency(row.liquidPartial)}</td>
                                            <td className="px-4 py-2 text-right"><span className="bg-emerald-900/30 text-emerald-400 px-2 py-0.5 rounded text-[10px] font-bold border border-emerald-900">{row.percentCollectedPeriod?.toFixed(2)}%</span></td>
                                             <td className="px-4 py-2 text-right font-medium text-slate-500">{row.progressFinancialNoAdv?.toFixed(2)}%</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            ) : (
                /* VISTA DETALLE ITEMS (Pestaña 2) */
                <div className="bg-slate-900 rounded-lg border border-slate-800 shadow-sm flex flex-col h-full animate-fade-in overflow-hidden">
                    <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900">
                        <div className="flex items-center gap-4">
                            <h3 className="font-bold text-slate-100 text-sm">Planilla {currentPeriodData.fullLabel}</h3>
                            <span className="text-[10px] bg-emerald-900/30 text-emerald-400 px-2 py-0.5 rounded-full font-bold hidden sm:inline-block border border-emerald-900">Actividades Ejecutadas</span>
                        </div>
                        <button onClick={() => setCertificateView(!certificateView)} className="text-xs px-3 py-1.5 rounded-md border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700">{certificateView ? 'Ver Completo' : 'Solo Movimiento'}</button>
                    </div>
                    <div className="flex-1 overflow-auto">
                        <table className="w-full text-xs text-left text-slate-300 min-w-[800px]">
                            <thead className="bg-slate-950 sticky top-0 z-10 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800">
                                <tr>
                                    <th className="px-4 py-2 border-b border-slate-800">Item</th>
                                    <th className="px-4 py-2 border-b border-slate-800">Descripción</th>
                                    <th className="px-4 py-2 border-b border-slate-800 text-right">Cant. {currentPeriodData.period}</th>
                                    <th className="px-4 py-2 border-b border-slate-800 text-right">Bs. {currentPeriodData.period}</th>
                                    {!certificateView && <th className="px-4 py-2 border-b border-slate-800 text-right">% Acum</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800">
                                {processedItems.filter(i => (i.historial[selectedPeriod]?.qtyPartial > 0 || !certificateView)).map((item, idx) => {
                                    const hist = item.historial[selectedPeriod];
                                    return (
                                        <tr key={idx} className="hover:bg-slate-800">
                                            <td className="px-4 py-2 font-mono text-slate-500">{item.item}</td>
                                            <td className="px-4 py-2 truncate max-w-xs">{item.actividad}</td>
                                            <td className="px-4 py-2 text-right font-bold text-blue-400 bg-blue-900/10">{hist.qtyPartial}</td>
                                            <td className="px-4 py-2 text-right font-medium text-slate-200">{formatCurrency(hist.amtPartial)}</td>
                                            {!certificateView && <td className="px-4 py-2 text-right text-slate-500">{((hist.qtyAccum/item.cantidad_vigente)*100).toFixed(0)}%</td>}
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>

                    <div className="p-4 border-t border-slate-800 bg-slate-900 space-y-2">
                        <div className="flex justify-end gap-8 text-xs text-slate-400">
                            <div className="text-right">
                                <span className="block uppercase font-bold tracking-wider mb-0.5">Monto Certificado (Bruto)</span>
                                <span className="font-bold text-sm text-slate-200">{formatCurrency(currentPeriodData.physicalPartial)}</span>
                            </div>
                            <div className="text-right">
                                <span className="block uppercase font-bold tracking-wider mb-0.5">Amort. Anticipo (18.30%)</span>
                                <span className="font-bold text-sm text-amber-500">-{formatCurrency(currentPeriodData.amortization)}</span>
                            </div>
                        </div>
                        {currentPeriodData.penalty > 0 && (
                            <div className="flex justify-end gap-8 text-xs border-t border-slate-800 pt-2 border-dashed">
                                <div className="text-right">
                                    <span className="block uppercase font-bold tracking-wider mb-0.5 text-rose-500 flex items-center justify-end gap-1"><FileWarning size={12}/> Multas / Penalizaciones</span>
                                    <span className="font-bold text-sm text-rose-500">-{formatCurrency(currentPeriodData.penalty)}</span>
                                </div>
                            </div>
                        )}
                        <div className="flex justify-end pt-3 border-t border-slate-800">
                            <div className="text-right">
                                <span className="block uppercase font-black tracking-wider mb-0.5 text-blue-500">Líquido Pagable</span>
                                <span className="font-black text-xl text-blue-400">{formatCurrency(currentPeriodData.liquidPartial)}</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            </main>
        </div>
      </div>
      
      {/* Footer Fijo y Prominente */}
      <div className="bg-black text-slate-400 text-[10px] md:text-xs py-2 px-6 text-center shrink-0 border-t border-slate-800 w-full z-50">
          Desarrollado por <strong className="text-emerald-400">Zacarias Ortega</strong> para el Proyecto Construcción Hospital de Segundo Nivel Isaias - Oruro
      </div>

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} onLoginSuccess={(u: any) => setUser(u)} />}
      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} currentMods={modifications} onSaveMods={saveSettings}/>}
    </div>
  );
}