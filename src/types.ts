export type TaskCategory = 'Trabalho' | 'Urgente' | 'Materiais' | 'Outros';

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  location?: string;
  time?: string;
  completed: boolean;
  priority: 'Alta' | 'Média' | 'Rotina' | 'Crítico';
  createdAt: string;
}
