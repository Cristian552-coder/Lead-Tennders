
'use client';
import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Checkbox } from '@/components/ui/Checkbox';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';

function classNames(...c:string[]){ return c.filter(Boolean).join(' '); }
function Badge({ children, intent='default'}:{children:React.ReactNode, intent?:'default'|'success'|'warning'|'danger'}){
  const base = 'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium';
  const map:any = { default:'bg-slate-100 text-slate-700', success:'bg-green-100 text-green-700', warning:'bg-amber-100 text-amber-700', danger:'bg-red-100 text-red-700' };
  return <span className={`${base} ${map[intent]}`}>{children}</span>;
}
function Semaforo({ dias }:{ dias:number }){
  const color = dias > 7 ? 'bg-green-500' : dias >=3 ? 'bg-amber-500' : 'bg-red-500';
  return <div className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${color}`} /><span className="text-xs text-slate-600">{dias} días</span></div>;
}

const kpi = [
  { label: 'Clientes activos', value: 18 },
  { label: 'Leads activos', value: 42 },
  { label: 'Entregas (7 días)', value: 6 },
  { label: 'Reuniones (semana)', value: 9 },
];
const chartData = [
  { estado: 'Nuevo', count: 12 },
  { estado: 'Contactado', count: 10 },
  { estado: 'Reunión', count: 8 },
  { estado: 'Propuesta', count: 7 },
  { estado: 'Ganado', count: 3 },
  { estado: 'Perdido', count: 2 },
];
const seedClients = [
  { id: 'C-001', nombre: 'Acme Foods', responsable: 'Ana', estado: 'Producción', fechaObjetivo: '2025-11-04', dias: 11, progreso: 62 },
  { id: 'C-002', nombre: 'LogiCorp', responsable: 'Luis', estado: 'Propuesta', fechaObjetivo: '2025-11-01', dias: 8, progreso: 35 },
  { id: 'C-003', nombre: 'EcoMarket', responsable: 'Sara', estado: 'Entrega', fechaObjetivo: '2025-10-29', dias: 5, progreso: 88 },
];

function Dashboard(){
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpi.map((k,i)=> (
          <Card key={i} className="shadow-sm">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-slate-500">{k.label}</CardTitle></CardHeader>
            <CardContent className="pt-0"><div className="text-3xl font-semibold">{k.value}</div></CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="flex items-center gap-2">Leads por estado (últimos 90 días)</CardTitle></CardHeader>
          <CardContent><div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}><XAxis dataKey="estado"/><YAxis/><Tooltip/><Bar dataKey="count" radius={[6,6,0,0]}/></BarChart>
            </ResponsiveContainer>
          </div></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2">Próximas reuniones</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {[{t:'Reunión PanEuropa', f:'2025-10-28 10:30'},{t:'Demo LogiCorp', f:'2025-10-29 12:00'},{t:'Kick-off Acme', f:'2025-10-31 09:00'}].map((r,i)=>(
              <div key={i} className="flex items-center justify-between rounded-xl border p-3">
                <div><div className="font-medium">{r.t}</div><div className="text-xs text-slate-500">{r.f}</div></div>
                <Badge>Calendario</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Próximas entregas</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr className="text-left text-slate-500"><th className="py-2 pr-4">Cliente</th><th className="py-2 pr-4">Paso</th><th className="py-2 pr-4">Fecha objetivo</th><th className="py-2 pr-4">Días</th><th className="py-2 pr-4">Resp.</th></tr></thead>
              <tbody>{seedClients.map(c=>(
                <tr key={c.id} className="border-t"><td className="py-2 pr-4">{c.nombre}</td><td className="py-2 pr-4">{c.estado}</td><td className="py-2 pr-4">{c.fechaObjetivo}</td><td className="py-2 pr-4"><Semaforo dias={c.dias}/></td><td className="py-2 pr-4">{c.responsable}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

type Step = { id:string; nombre:string; done:boolean; notas:string[]; documentos:string[] };

function Clientes(){
  const [filter, setFilter] = useState('');
  const [clients, setClients] = useState(seedClients);
  const [selectedId, setSelectedId] = useState<string|null>(clients[0]?.id ?? null);
  const selected = clients.find(c=> c.id===selectedId) || null;

  const [processMap, setProcessMap] = useState<Record<string, Step[]>>({});
  const defaultSteps: Step[] = [
    { id:'s1', nombre:'Descubrimiento', done:true, notas:['Brief validado'], documentos:[] },
    { id:'s2', nombre:'Propuesta', done:false, notas:[], documentos:[] },
    { id:'s3', nombre:'Producción', done:false, notas:[], documentos:[] },
    { id:'s4', nombre:'Entrega', done:false, notas:[], documentos:[] },
  ];
  const steps = selected ? (processMap[selected.id] || defaultSteps) : [];

  const [attach, setAttach] = useState<{open:boolean; type:'nota'|'doc'; stepId:string|null}>({open:false, type:'nota', stepId:null});
  const [textValue, setTextValue] = useState('');

  function toggleStep(id:string){
    if(!selected) return;
    const list = steps.map(s => s.id===id ? {...s, done: !s.done}: s);
    setProcessMap(prev=> ({...prev, [selected.id!]: list}));
  }
  function openAttach(stepId:string, type:'nota'|'doc'){ setAttach({ open:true, type, stepId }); setTextValue(''); }
  function confirmAttach(){
    if(!selected || !attach.stepId) return;
    const list = steps.map(s => {
      if(s.id!==attach.stepId) return s;
      return attach.type==='nota' ? {...s, notas:[...s.notas, textValue||'Nota']} : {...s, documentos:[...s.documentos, textValue||'Documento']};
    });
    setProcessMap(prev=> ({...prev, [selected.id!]: list}));
    setAttach({ open:false, type:'nota', stepId:null });
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative w-full max-w-sm">
          <Input placeholder="Buscar clientes..." className="pl-3" value={filter} onChange={e=> setFilter(e.target.value)}/>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle>Clientes</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr className="text-left text-slate-500"><th className="py-2 pr-4">ID</th><th className="py-2 pr-4">Nombre</th><th className="py-2 pr-4">Estado</th><th className="py-2 pr-4">Fecha objetivo</th><th className="py-2 pr-4">Restan</th></tr></thead>
              <tbody>{clients.filter(c=>c.nombre.toLowerCase().includes(filter.toLowerCase())).map(c=>(
                <tr key={c.id} className={classNames('border-t hover:bg-slate-50 cursor-pointer', selectedId===c.id && 'bg-slate-50')} onClick={()=> setSelectedId(c.id)}>
                  <td className="py-2 pr-4">{c.id}</td><td className="py-2 pr-4 font-medium">{c.nombre}</td><td className="py-2 pr-4"><Badge>{c.estado}</Badge></td><td className="py-2 pr-4">{c.fechaObjetivo}</td><td className="py-2 pr-4"><Semaforo dias={c.dias}/></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {selected && (
        <Card>
          <CardHeader className="pb-0">
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="h-12 w-12 rounded-2xl bg-violet-100 flex items-center justify-center">📁</div>
                <div>
                  <div className="text-2xl font-semibold">{selected.nombre}</div>
                  <div className="text-slate-600 max-w-2xl text-sm">Implementación personalizada para optimizar procesos.</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Badge>En curso</Badge><Badge intent="danger">Prioridad: Alta</Badge><Badge>Fase: Implementación</Badge>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6">
              <div className="flex items-center justify-between text-sm text-slate-600 mb-2"><span>Progreso General</span><span>{selected.progreso}%</span></div>
              <div className="h-2 w-full rounded-full bg-slate-200"><div className="h-2 rounded-full bg-violet-500" style={{width:`${selected.progreso}%`}}/></div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
              {steps.map(step => (
                <div key={step.id} className="rounded-2xl border p-4 bg-white">
                  <div className="flex items-center justify-between"><div className="font-medium">{step.nombre}</div><Checkbox checked={step.done} onChange={()=> toggleStep(step.id)} /></div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" className="text-xs" onClick={()=> openAttach(step.id,'nota')}>+ Nota</Button>
                    <Button size="sm" variant="outline" className="text-xs" onClick={()=> openAttach(step.id,'doc')}>+ Documento</Button>
                  </div>
                  <div className="mt-3 text-xs text-slate-500">Adjuntos:</div>
                  <ul className="mt-1 space-y-1 text-sm">
                    {step.notas.map((n,i)=>(<li key={`n${i}`}>📝 {n}</li>))}
                    {step.documentos.map((d,i)=>(<li key={`d${i}`}>📄 {d}</li>))}
                    {step.notas.length===0 && step.documentos.length===0 && (<li className="text-xs text-slate-400">Sin adjuntos</li>)}
                  </ul>
                </div>
              ))}
            </div>

            {/** Simple modal */}
            {attach.open && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                <div className="w-full max-w-lg rounded-2xl bg-white p-4">
                  <div className="text-lg font-semibold mb-2">{attach.type==='nota'?'Añadir nota':'Subir documento (demo)'} </div>
                  <Input placeholder={attach.type==='nota' ? 'Texto de la nota' : 'Nombre del documento o enlace'} value={textValue} onChange={e=> setTextValue(e.target.value)} />
                  <div className="mt-3 text-right"><Button variant="secondary" className="mr-2" onClick={()=> setAttach({open:false, type:'nota', stepId:null})}>Cancelar</Button><Button onClick={confirmAttach}>Guardar</Button></div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

type ColKey = 'Nuevo'|'Contactado'|'Reunión'|'Propuesta'|'Ganado'|'Perdido';
type FlatLead = { id:string; empresa:string; valor:number; estado:ColKey };

async function api<T>(url:string, init?:RequestInit):Promise<T>{
  const res = await fetch(url, { ...init, headers: {'Content-Type':'application/json', ...(init&&init.headers||{}) }});
  if(!res.ok) throw new Error(await res.text());
  return res.json();
}

function Leads(){
  const [map, setMap] = useState<Record<ColKey, {id:string; empresa:string; valor:number}[]>>({Nuevo:[],Contactado:[],Reunión:[],Propuesta:[],Ganado:[],Perdido:[]});
  const [filter, setFilter] = useState('');
  const [selectedId, setSelectedId] = useState<string|null>(null);
  const [editingName, setEditingName] = useState<{id:string|null; value:string}>({id:null, value:''});
  const [editingPrice, setEditingPrice] = useState<{id:string|null; value:string}>({id:null, value:''});

  const flat: FlatLead[] = useMemo(()=> {
    const out: FlatLead[] = [];
    (Object.keys(map) as ColKey[]).forEach((k)=> map[k].forEach(l=> out.push({ ...l, estado:k })));
    return out;
  }, [map]);

  useEffect(()=>{ (async()=>{
    const data = await api<Record<ColKey, any[]>>('/api/leads');
    setMap(data);
  })(); }, []);

  const filtered = flat.filter(l=> l.empresa.toLowerCase().includes(filter.toLowerCase()));

  async function addLead(){
    const lead = await api('/api/leads', { method:'POST', body: JSON.stringify({ empresa:'Nuevo Lead', valor:1000 }) });
    const data = await api<Record<ColKey, any[]>>('/api/leads');
    setMap(data);
    setSelectedId(lead.id);
  }
  async function changeStatus(id:string){
    await api(`/api/leads/${id}/status`, { method:'PATCH' });
    const data = await api<Record<ColKey, any[]>>('/api/leads');
    setMap(data);
  }
  async function updateLead(id:string, patch:any){
    await api(`/api/leads/${id}`, { method:'PATCH', body: JSON.stringify(patch) });
    const data = await api<Record<ColKey, any[]>>('/api/leads');
    setMap(data);
  }
  async function addNote(id:string, text:string){
    await api(`/api/leads/${id}/notes`, { method:'POST', body: JSON.stringify({ text }) });
  }
  async function addDoc(id:string, title:string){
    await api(`/api/leads/${id}/docs`, { method:'POST', body: JSON.stringify({ title }) });
  }
  async function delNote(id:string, idx:number){
    await api(`/api/leads/${id}/notes?idx=${idx}`, { method:'DELETE' });
  }
  async function delDoc(id:string, idx:number){
    await api(`/api/leads/${id}/docs?idx=${idx}`, { method:'DELETE' });
  }
  const [detailNotes, setDetailNotes] = useState<string[]>([]);
  const [detailDocs, setDetailDocs] = useState<string[]>([]);
  useEffect(()=>{ (async()=>{
    if(!selectedId){ setDetailNotes([]); setDetailDocs([]); return; }
    const n = await api<string[]>(`/api/leads/${selectedId}/notes`);
    const d = await api<string[]>(`/api/leads/${selectedId}/docs`);
    setDetailNotes(n); setDetailDocs(d);
  })(); }, [selectedId]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="relative w-full max-w-sm">
          <Input placeholder="Buscar leads..." className="pl-3" value={filter} onChange={e=> setFilter(e.target.value)}/>
        </div>
        <Button onClick={addLead} className="gap-2">+ Nuevo lead</Button>
      </div>

      <Card>
        <CardHeader><CardTitle>Leads</CardTitle></CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead><tr className="text-left text-slate-500"><th className="py-2 pr-4">ID</th><th className="py-2 pr-4">Empresa</th><th className="py-2 pr-4">Estado</th><th className="py-2 pr-4">Valor</th><th className="py-2 pr-4">Acciones</th></tr></thead>
              <tbody>{filtered.map(l=>(
                <tr key={l.id} className={classNames('border-t hover:bg-slate-50 cursor-pointer', selectedId===l.id && 'bg-slate-50')} onClick={()=> setSelectedId(l.id)}>
                  <td className="py-2 pr-4">{l.id}</td>
                  <td className="py-2 pr-4 font-medium" onClick={(e)=> e.stopPropagation()}>
                    {editingName.id===l.id ? (
                      <Input autoFocus className="h-8" value={editingName.value} onChange={e=> setEditingName({id:l.id, value:e.target.value})}
                             onBlur={()=>{ updateLead(l.id, { empresa: editingName.value }); setEditingName({id:null, value:''}); }}
                             onKeyDown={(e)=>{ if(e.key==='Enter'){ updateLead(l.id, { empresa: editingName.value }); setEditingName({id:null, value:''}); } if(e.key==='Escape'){ setEditingName({id:null, value:''}); }}} />
                    ) : (
                      <div className="flex items-center gap-2">
                        <span>{l.empresa}</span>
                        <Button size="icon" variant="outline" className="h-7 w-7" onClick={()=> setEditingName({id:l.id, value:l.empresa})}>✎</Button>
                      </div>
                    )}
                  </td>
                  <td className="py-2 pr-4">
                    <div className="flex items-center gap-2" onClick={(e)=> e.stopPropagation()}>
                      <Badge intent={l.estado === 'Ganado' ? 'success' : l.estado === 'Perdido' ? 'danger' : 'default'}>{l.estado}</Badge>
                      <Button size="sm" variant="outline" onClick={()=> changeStatus(l.id)}>Cambiar estado</Button>
                    </div>
                  </td>
                  <td className="py-2 pr-4" onClick={(e)=> e.stopPropagation()}>
                    {editingPrice.id===l.id ? (
                      <div className="flex items-center gap-2">
                        <Input type="number" min={0} className="h-8 w-32" value={editingPrice.value} onChange={e=> setEditingPrice({id:l.id, value:e.target.value})}
                               onBlur={()=>{ updateLead(l.id, { valor: Math.max(0, Math.round(parseFloat(editingPrice.value||'0'))) }); setEditingPrice({id:null, value:''}); }}
                               onKeyDown={(e)=>{ if(e.key==='Enter'){ updateLead(l.id, { valor: Math.max(0, Math.round(parseFloat(editingPrice.value||'0'))) }); setEditingPrice({id:null, value:''}); } if(e.key==='Escape'){ setEditingPrice({id:null, value:''}); }}} />
                        <span className="text-xs text-slate-500">EUR</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span>€{l.valor.toLocaleString()}</span>
                        <Button size="icon" variant="outline" className="h-7 w-7" onClick={()=> setEditingPrice({id:l.id, value:String(l.valor)})}>✎</Button>
                      </div>
                    )}
                  </td>
                  <td className="py-2 pr-4">
                    <div className="flex items-center gap-2" onClick={(e)=> e.stopPropagation()}>
                      <Button size="sm" variant="outline" className="gap-1" onClick={async()=>{ const text = prompt('Nueva nota'); if(text){ await addNote(l.id, text); if(selectedId===l.id){ const n = await api<string[]>(`/api/leads/${l.id}/notes`); setDetailNotes(n); } }}}>Nota</Button>
                      <Button size="sm" variant="outline" className="gap-1" onClick={async()=>{ const title = prompt('Documento (título o URL)'); if(title){ await addDoc(l.id, title); if(selectedId===l.id){ const d = await api<string[]>(`/api/leads/${l.id}/docs`); setDetailDocs(d); } }}}>Docs</Button>
                    </div>
                  </td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {selectedId && (
        <Card>
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between"><CardTitle>Detalle del lead</CardTitle></div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-2xl border p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">Notas</div>
                  <Button size="sm" variant="outline" onClick={async()=>{ const t = prompt('Nueva nota'); if(t){ await addNote(selectedId, t); const n = await api<string[]>(`/api/leads/${selectedId}/notes`); setDetailNotes(n); }}}>Añadir nota</Button>
                </div>
                <ul className="space-y-2 text-sm">
                  {detailNotes.map((n,i)=>(<li key={`n${i}`} className="flex items-center justify-between rounded-lg border p-2">📝 {n}<Button size="sm" variant="destructive" className="h-7" onClick={async()=>{ await delNote(selectedId, i); const nn = await api<string[]>(`/api/leads/${selectedId}/notes`); setDetailNotes(nn); }}>Eliminar</Button></li>))}
                  {detailNotes.length===0 && <li className="text-xs text-slate-400">Sin notas</li>}
                </ul>
              </div>
              <div className="rounded-2xl border p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">Documentos</div>
                  <Button size="sm" variant="outline" onClick={async()=>{ const t = prompt('Documento (título o URL)'); if(t){ await addDoc(selectedId, t); const d = await api<string[]>(`/api/leads/${selectedId}/docs`); setDetailDocs(d); }}}>Subir documento</Button>
                </div>
                <ul className="space-y-2 text-sm">
                  {detailDocs.map((d,i)=>(<li key={`d${i}`} className="flex items-center justify-between rounded-lg border p-2">📄 {d}<Button size="sm" variant="destructive" className="h-7" onClick={async()=>{ await delDoc(selectedId, i); const dd = await api<string[]>(`/api/leads/${selectedId}/docs`); setDetailDocs(dd); }}>Eliminar</Button></li>))}
                  {detailDocs.length===0 && <li className="text-xs text-slate-400">Sin documentos</li>}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

const NavItem = ({ label, active, onClick }:{ label:string; active?:boolean; onClick:()=>void }) => (
  <button onClick={onClick} className={classNames('flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition', active ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100')}>
    {label}
  </button>
);

export default function AppPage(){
  const [active, setActive] = useState<'dashboard'|'clientes'|'leads'>('dashboard');
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="sticky top-0 z-20 flex items-center gap-3 border-b bg-white/80 backdrop-blur px-4 py-2">
        <div className="flex items-center gap-2"><div className="rounded-xl bg-slate-900 text-white px-2.5 py-1 text-xs font-semibold">APP</div><div className="text-sm font-medium text-slate-700">Demo</div></div>
        <div className="ml-auto w-full max-w-sm"><Input placeholder="Buscar..." /></div>
        <Button className="ml-2">Nueva ficha</Button>
      </div>

      <div className="mx-auto container px-4 py-6 grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-6">
        <aside className="lg:sticky lg:top-[60px] h-max">
          <div className="rounded-2xl border bg-white p-3">
            <div className="mb-2 text-xs uppercase tracking-wide text-slate-500">Menú</div>
            <div className="flex flex-col gap-2">
              <NavItem label="Dashboard" active={active==='dashboard'} onClick={()=> setActive('dashboard')} />
              <NavItem label="Clientes" active={active==='clientes'} onClick={()=> setActive('clientes')} />
              <NavItem label="Leads" active={active==='leads'} onClick={()=> setActive('leads')} />
            </div>
          </div>
        </aside>
        <main>
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{opacity:0, y:6}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-6}} transition={{duration:0.2}}>
              {active==='dashboard' && <Dashboard/>}
              {active==='clientes' && <Clientes/>}
              {active==='leads' && <Leads/>}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <footer className="py-6 text-center text-xs text-slate-500">Vista previa — Dashboard · Clientes · Leads</footer>
    </div>
  );
}
