import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  CheckCircle2, 
  Circle, 
  Clock, 
  MapPin, 
  Bell, 
  ChevronRight, 
  Briefcase, 
  AlertCircle, 
  Package, 
  MoreHorizontal,
  LayoutDashboard,
  ClipboardList,
  Calendar,
  BarChart3,
  PlusCircle,
  Eye
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, TaskCategory } from './types';

const CATEGORIES: { id: TaskCategory; icon: any; label: string }[] = [
  { id: 'Trabalho', icon: Briefcase, label: 'Trabalho' },
  { id: 'Urgente', icon: AlertCircle, label: 'Urgente' },
  { id: 'Materiais', icon: Package, label: 'Materiais' },
  { id: 'Outros', icon: MoreHorizontal, label: 'Outros' },
];

export default function App() {
  const [view, setView] = useState<'list' | 'create'>('list');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Create Task Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('Trabalho');
  const [location, setLocation] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error('Error fetching tasks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async () => {
    if (!title.trim()) return;

    const priorityMap: Record<TaskCategory, Task['priority']> = {
      'Trabalho': 'Alta',
      'Urgente': 'Crítico',
      'Materiais': 'Rotina',
      'Outros': 'Média'
    };

    const newTask = {
      title,
      category,
      location,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      completed: false,
      priority: priorityMap[category]
    };

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask)
      });
      if (res.ok) {
        setTitle('');
        setLocation('');
        setCategory('Trabalho');
        setView('list');
        fetchTasks();
      }
    } catch (err) {
      console.error('Error creating task:', err);
    }
  };

  const toggleTask = async (id: string, completed: boolean) => {
    try {
      await fetch(`/api/tasks/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: !completed })
      });
      setTasks(tasks.map(t => t.id === id ? { ...t, completed: !completed } : t));
    } catch (err) {
      console.error('Error toggling task:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col max-w-md mx-auto relative shadow-2xl overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between bg-white px-6 py-4 sticky top-0 z-50 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="size-10 flex items-center justify-center bg-primary rounded-xl text-white shadow-lg shadow-primary/20">
            <CheckCircle2 size={24} />
          </div>
          <h2 className="text-xl font-black leading-tight tracking-tight uppercase text-slate-900">TaskField</h2>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center justify-center rounded-full size-11 bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors">
            <Bell size={22} />
          </button>
          <div className="size-11 rounded-full overflow-hidden border-2 border-primary p-0.5">
            <img 
              alt="Perfil" 
              className="w-full h-full object-cover rounded-full" 
              src="https://picsum.photos/seed/user/100/100"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto pb-24 px-6 py-6">
        <AnimatePresence mode="wait">
          {view === 'list' ? (
            <motion.div 
              key="list"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight">Minhas Tarefas</h1>
                <p className="text-slate-500 font-medium">
                  {tasks.filter(t => !t.completed).length} tarefas pendentes para hoje
                </p>
              </div>

              {/* Tabs */}
              <div className="flex border-b border-slate-200 gap-6 overflow-x-auto scrollbar-hide">
                <button className="border-b-4 border-primary text-slate-900 pb-3 pt-2 px-2 whitespace-nowrap">
                  <span className="text-xs font-bold tracking-widest uppercase">Ativas</span>
                </button>
                <button className="border-b-4 border-transparent text-slate-400 pb-3 pt-2 px-2 whitespace-nowrap">
                  <span className="text-xs font-bold tracking-widest uppercase">Concluídas</span>
                </button>
                <button className="border-b-4 border-transparent text-slate-400 pb-3 pt-2 px-2 whitespace-nowrap">
                  <span className="text-xs font-bold tracking-widest uppercase">Agendadas</span>
                </button>
              </div>

              {/* Task List */}
              <div className="flex flex-col gap-4">
                {loading ? (
                  <div className="py-20 flex justify-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  </div>
                ) : tasks.length === 0 ? (
                  <div className="py-20 text-center text-slate-400 font-medium">
                    Nenhuma tarefa encontrada.
                  </div>
                ) : (
                  tasks.map((task) => (
                    <motion.div 
                      layout
                      key={task.id}
                      className={`flex items-start gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm transition-all ${task.completed ? 'opacity-60 grayscale' : ''}`}
                    >
                      <button 
                        onClick={() => toggleTask(task.id, task.completed)}
                        className="flex shrink-0 items-center justify-center pt-1 text-primary"
                      >
                        {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} className="text-slate-300" />}
                      </button>
                      <div className="flex flex-col flex-1 gap-2">
                        <h3 className={`text-lg font-bold leading-tight ${task.completed ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                          {task.title}
                        </h3>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500 text-sm font-medium">
                          {task.time && (
                            <span className="flex items-center gap-1.5">
                              <Clock size={16} /> {task.time}
                            </span>
                          )}
                          {task.location && (
                            <span className="flex items-center gap-1.5">
                              <MapPin size={16} /> {task.location}
                            </span>
                          )}
                        </div>
                        <div className="mt-1">
                          <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded ${
                            task.priority === 'Crítico' ? 'bg-red-100 text-red-600' : 
                            task.priority === 'Alta' ? 'bg-blue-50 text-primary' : 
                            'bg-slate-100 text-slate-500'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="create"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col gap-8"
            >
              <nav className="flex items-center gap-2 text-slate-400 font-bold text-xs uppercase tracking-wider">
                <button onClick={() => setView('list')} className="hover:text-primary">Tarefas</button>
                <ChevronRight size={14} />
                <span className="text-slate-900">Nova Tarefa</span>
              </nav>

              <div className="flex flex-col gap-1">
                <h1 className="text-4xl font-black text-slate-900 tracking-tight">Nova Tarefa</h1>
                <p className="text-lg text-slate-500 leading-snug">Preencha os detalhes para criar uma nova atividade em campo.</p>
              </div>

              <div className="flex flex-col gap-8">
                <div className="flex flex-col gap-3">
                  <label className="text-xl font-extrabold text-slate-900" htmlFor="task-title">Título da Tarefa</label>
                  <input 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-2xl border-2 border-slate-100 bg-white h-20 px-6 text-xl font-bold placeholder:text-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                    id="task-title" 
                    placeholder="O que precisa ser feito?" 
                    type="text"
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <span className="text-xl font-extrabold text-slate-900">Categoria</span>
                  <div className="grid grid-cols-2 gap-3">
                    {CATEGORIES.map((cat) => (
                      <button 
                        key={cat.id}
                        onClick={() => setCategory(cat.id)}
                        className={`flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 transition-all ${
                          category === cat.id 
                            ? 'border-primary bg-primary text-white shadow-lg shadow-primary/20' 
                            : 'border-slate-100 bg-white text-slate-400 hover:border-primary/30'
                        }`}
                      >
                        <cat.icon size={32} />
                        <span className="font-black text-lg">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <label className="text-xl font-extrabold text-slate-900" htmlFor="location">Localização (Opcional)</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={24} />
                    <input 
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full rounded-2xl border-2 border-slate-100 bg-white h-16 pl-14 pr-6 text-lg font-bold placeholder:text-slate-300 focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all" 
                      id="location" 
                      placeholder="Endereço da obra ou local" 
                      type="text"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    onClick={handleCreateTask}
                    disabled={!title.trim()}
                    className="flex w-full items-center justify-center rounded-2xl h-24 bg-primary text-white gap-4 text-2xl font-black uppercase tracking-wider hover:brightness-110 active:scale-[0.97] transition-all shadow-xl shadow-primary/30 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    <PlusCircle size={32} />
                    <span>Adicionar Tarefa</span>
                  </button>
                  <p className="text-center mt-6 text-slate-400 font-bold uppercase text-[10px] tracking-widest">Passo 1 de 2: Detalhes Básicos</p>
                </div>
              </div>

              {/* High Visibility Mode Tip */}
              <div className="flex items-start gap-4 p-6 rounded-2xl bg-slate-100 border-l-8 border-primary">
                <Eye className="text-primary shrink-0" size={28} />
                <div className="flex flex-col gap-1">
                  <p className="font-black text-slate-900 uppercase text-xs">Modo de Alta Visibilidade</p>
                  <p className="text-slate-500 text-sm leading-relaxed">Contraste elevado e botões ampliados para facilitar o uso sob luz solar intensa.</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-100 flex justify-around items-center h-20 px-2 z-50">
        <button className="flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-primary transition-colors">
          <LayoutDashboard size={24} />
          <span className="text-[10px] font-bold uppercase">Início</span>
        </button>
        <button 
          onClick={() => setView('list')}
          className={`flex flex-col items-center justify-center gap-1 transition-colors ${view === 'list' ? 'text-primary' : 'text-slate-400'}`}
        >
          <ClipboardList size={24} />
          <span className="text-[10px] font-bold uppercase">Tarefas</span>
        </button>
        <button className="flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-primary transition-colors">
          <Calendar size={24} />
          <span className="text-[10px] font-bold uppercase">Agenda</span>
        </button>
        <button className="flex flex-col items-center justify-center gap-1 text-slate-400 hover:text-primary transition-colors">
          <BarChart3 size={24} />
          <span className="text-[10px] font-bold uppercase">Relatórios</span>
        </button>
      </nav>

      {/* FAB */}
      {view === 'list' && (
        <button 
          onClick={() => setView('create')}
          className="fixed bottom-24 right-6 size-16 bg-primary text-white rounded-full shadow-2xl active:scale-95 hover:scale-105 transition-all flex items-center justify-center z-50"
        >
          <Plus size={36} />
        </button>
      )}
    </div>
  );
}
