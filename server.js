const express = require('express');
const cors = require('cors');
const app = express();
const port = 3000;

app.use(cors());
app.use(express.json()); // JSON 요청 본문을 파싱하기 위한 미들웨어

let todos = [ // let으로 변경하여 수정 가능하게 함
  { id: 1, task: 'Learn Node.js', completed: false },
  { id: 2, task: 'Create an Express server', completed: true },
  { id: 3, task: 'Add a todo list endpoint', completed: false }
];

app.get('/api/todos', (req, res) => {
  res.json(todos);
});

// 새로운 할 일을 추가하는 POST 요청 핸들러
app.post('/api/todos', (req, res) => {
  const { task } = req.body;
  if (!task) {
    return res.status(400).json({ error: 'Task is required' });
  }

  const newTodo = {
    id: todos.length > 0 ? Math.max(...todos.map(t => t.id)) + 1 : 1,
    task,
    completed: false
  };

  todos.push(newTodo);
  res.status(201).json(newTodo);
});

// 특정 ID의 할 일을 삭제하는 DELETE 요청 핸들러
app.delete('/api/todos/:id', (req, res) => {
  const { id } = req.params;
  const initialLength = todos.length;
  todos = todos.filter(t => t.id !== Number(id));

  if (todos.length === initialLength) {
    return res.status(404).json({ error: 'Todo not found' });
  }

  res.status(204).send();
});

// 특정 ID의 할 일 상태를 수정하는 PUT 요청 핸들러
app.put('/api/todos/:id', (req, res) => {
    const { id } = req.params;
    const { completed } = req.body; // 클라이언트에서 completed 상태만 받음

    const todo = todos.find(t => t.id === Number(id));

    if (!todo) {
        return res.status(404).json({ error: 'Todo not found' });
    }

    // completed 값이 유효한지 확인
    if (typeof completed !== 'boolean') {
        return res.status(400).json({ error: 'Invalid completed status' });
    }

    todo.completed = completed;
    res.json(todo);
});

app.get('/', (req, res) => {
  res.send('Hello from the kitchen!');
});

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});
