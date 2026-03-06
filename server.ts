import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  // For now, we'll use an in-memory store that resets on server restart
  // This is the "prepared for the future" part where we'd use better-sqlite3
  let tasks: any[] = [
    {
      id: "1",
      title: "Concluir manutenção",
      category: "Trabalho",
      location: "Setor 7",
      time: "10:30",
      completed: false,
      priority: "Alta",
      createdAt: new Date().toISOString(),
    },
    {
      id: "2",
      title: "Verificar equipamentos",
      category: "Materiais",
      location: "Galpão C",
      time: "13:00",
      completed: false,
      priority: "Rotina",
      createdAt: new Date().toISOString(),
    },
    {
      id: "3",
      title: "Reparo de vazamento",
      category: "Urgente",
      location: "Área Residencial 4",
      time: "09:00",
      completed: false,
      priority: "Crítico",
      createdAt: new Date().toISOString(),
    }
  ];

  app.get("/api/tasks", (req, res) => {
    res.json(tasks);
  });

  app.post("/api/tasks", (req, res) => {
    const newTask = {
      id: Math.random().toString(36).substring(7),
      ...req.body,
      createdAt: new Date().toISOString(),
    };
    tasks.push(newTask);
    res.status(201).json(newTask);
  });

  app.patch("/api/tasks/:id", (req, res) => {
    const { id } = req.params;
    tasks = tasks.map(t => t.id === id ? { ...t, ...req.body } : t);
    res.json({ success: true });
  });

  app.delete("/api/tasks/:id", (req, res) => {
    const { id } = req.params;
    tasks = tasks.filter(t => t.id !== id);
    res.status(204).send();
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
